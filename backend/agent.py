import os
import requests
import json
import uuid
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import StateGraph, END
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import BaseMessage, HumanMessage, SystemMessage
from typing import TypedDict, List, Dict, Any, Literal
from dotenv import load_dotenv

# --- ASSUMED IMPORTS ---
# Assuming knowledgeBase.py defines RESUME_STORE with retrieve_success_examples and store_successful_resume
# Assuming judge.py defines ResumeJudge with evaluate_resume
from knowledgeBase import RESUME_STORE 
from judge import ResumeJudge 

load_dotenv()

# --- INITIALIZATION ---

# Initialize judge (as provided by the user)
JUDGE_AGENT = ResumeJudge(
        api_key=os.environ.get("GOOGLE_API_KEY"),
        strictness="hard",
        weave_project="resume-judge-production"
    )

# Define the server URL (for completeness, though not used in the loop logic)
SERVER_URL = "http://0.0.0.0:5001" 
FEEDBACK_ENDPOINT = f"{SERVER_URL}/api/getFeedback"

# Initialize the model
model = ChatGoogleGenerativeAI(
    model='gemini-2.5-flash',
    api_key=os.environ.get("GOOGLE_API_KEY"),
    temperature=0.2,
)

# --- 1. EXTENDED Graph State (Updated) ---
class ImprovementState(TypedDict):
    retrieved_context: str
    target_company: str
    job_description: str
    messages: List[BaseMessage]
    current_score: float
    resume_improvement_count: int
    prompt: str 
    selected: Literal['YES', 'NO']
    score_history: List[float] # <--- NEW: Stores all LLM internal scores

# --- Helper Functions ---
def fetch_and_parse_final_output(llm_output_string: str) -> Dict[str, Any]:
    """
    Cleans up the LLM output (removing markdown fences) and parses the JSON.
    """
    cleaned_string = llm_output_string.strip()
    
    if cleaned_string.startswith("```json"):
        cleaned_string = cleaned_string[len("```json"):]
    if cleaned_string.endswith("```"):
        cleaned_string = cleaned_string[:-len("```")]
    
    cleaned_string = cleaned_string.strip()

    try:
        final_data = json.loads(cleaned_string)
        
        # Standardize score key and ensure float
        if 'overall-score' in final_data:
             final_data['overall_score'] = float(final_data.pop('overall-score'))
        elif 'overall_score' in final_data:
             final_data['overall_score'] = float(final_data['overall_score'])

        return final_data
        
    except json.JSONDecodeError as e:
        print(f"\n[CRITICAL ERROR] Failed to parse final JSON from LLM: {e}")
        return {"error": "JSON_PARSE_ERROR", "overall_score": 0.0}

# --- 2. Condition Function ---
def should_continue(state: ImprovementState) -> str:
    """Checks the score/selection and iteration count to determine if the loop continues."""
    score = state.get("current_score", 0.0)
    count = state.get("resume_improvement_count", 0)
    selected = state.get("selected", "NO")
    
    if count >4:
        print("\n[LOOP BREAK] Max improvement attempts reached (5). Ending.")
        return "end"
        
    # Main Condition: Continue if score is low OR the Judge rejected the resume
    if score < 9.0 or selected == 'NO':
        print(f"\n[LOOP CONTINUE] Score {score} < 9.0 OR Judge said '{selected}'. Improving resume (Attempt {count + 1}).")
        return "improve"
    else:
        print(f"\n[LOOP END] Final Score: {score} >= 9.0 AND Final Selection : {selected}. Storing and ending.")
        return "store_and_end" 

# --- 3. Parsing and Update Node (Updated) ---
def parse_and_update(state: ImprovementState):
    """Parses the LLM's last JSON output to extract the score, append to history, and increment the count."""
    
    last_message = state["messages"][-1]
    last_output = last_message.content if isinstance(last_message, BaseMessage) else ""
    parsed_json = fetch_and_parse_final_output(last_output)
    
    score = float(parsed_json.get('overall_score', 0.0))
    new_count = state.get("resume_improvement_count", 0) + 1
    
    # --- UPDATE FOR SCORE HISTORY ---
    score_history = state.get("score_history", []).copy() # Get copy of existing history
    score_history.append(score)                          # Append the new score
    # ---------------------------------
    
    return {
        "current_score": score,
        "resume_improvement_count": new_count,
        "score_history": score_history                   # Return the updated list
    }

# --- 4. RAG Node ---
def retrieve_node(state: ImprovementState):
    """Fetches relevant success examples from the long-term store."""
    company = state.get("target_company", "Generic")
    retrieved_context_string = RESUME_STORE.retrieve_success_examples(company)
    return {"retrieved_context": retrieved_context_string}


# --- 5. LLM Improvement Node ---
def improve_resume_node(state: ImprovementState):
    """The main LLM node that improves the resume, now using Judge feedback implicitly."""
    count = state["resume_improvement_count"]
    selected_status = state.get('selected', 'NO')
    target_company = state.get('target_company', 'the target company')
    
    last_resume = None
    if count > 0:
        last_json_content = state["messages"][-1].content
        parsed_data = fetch_and_parse_final_output(last_json_content)
        last_resume = parsed_data.get('new_resume', state['prompt'])
    else:
        last_resume = state['prompt'] 
            
    retrieved_context = state.get("retrieved_context", "No previous success examples retrieved.")
    
    # --- Construct the System Instruction (Includes RAG Context) ---
    system_instruction = f"""
    You are the Resume Refinement Agent. Your goal is to improve the provided resume until the 'overall_score' reaches 9.0 or higher AND the Judge is satisfied ('selected'='YES').

    **CRITICAL CONTEXT: LONG-TERM KNOWLEDGE (SUCCESSFUL EXAMPLES for {target_company}):**
    ---
    {retrieved_context}
    ---
    
    **INSTRUCTIONS:**
    1.  Use the 'LONG-TERM KNOWLEDGE' to guide your refinement, tailoring the structure and bullet points to match the style of high-scoring resumes for this company.
    2.  Generate a new, improved resume text.
    3.  All output MUST be a single, unadorned JSON object (no markdown fences or extra text) with the keys: 'overall-score' (float), 'feedback_generated' (str), and 'new_resume' (dict).
    ---
    """

    # --- Construct the Dynamic Prompt ---
    if count == 0:
        prompt_content = state['prompt']
    else:
        # Prompt focuses on improving score AND satisfying the judge's rejection (if applicable)
        prompt_content = f"The previous score was {state['current_score']} and the Judge's last verdict was '{selected_status}' which requires further improvement. The last generated resume text is:\n\n---\n{last_resume}\n---\n\nBased on the job description and feedback parameters, **refine this resume further to increase the overall-score above 9.0 and satisfy the selection criteria for {target_company}**. Give all outputs in the required JSON format only."
        
    ai_response = model.invoke([
        SystemMessage(content=system_instruction), 
        HumanMessage(content=prompt_content)
    ])
    
    return {"messages": [ai_response]}

# --- 6. Judge Node ---
def judge_node(state: ImprovementState):
    """Sends the latest resume to the external Judge for evaluation."""
    last_message_content = state["messages"][-1].content
    parsed_data = fetch_and_parse_final_output(last_message_content)
    
    latest_resume_dict = parsed_data.get('new_resume', {})
    latest_resume_string = json.dumps(latest_resume_dict, indent=2) 
    job_description = state.get('job_description', 'Job description missing.')
    
    print(f"\n[JUDGE] Sending resume to Judge for evaluation...")
    
    decision_dict = JUDGE_AGENT.evaluate_resume(
        resume_text=latest_resume_string,
        job_description=job_description,
        use_consensus=True,
        n_evaluations=1
    )

    new_selection_status = decision_dict.get("decision", "NO")
    
    print(f"[JUDGE VERDICT] Resume was: {new_selection_status}")
    print(f"[JUDGE SCORES] Total: {decision_dict.get('total_score', 'N/A')}/20, Confidence: {decision_dict.get('confidence', 0.0):.2f}")

    return {"selected": new_selection_status}


# --- 7. Store Node (Conditional) ---
def store_node(state: ImprovementState):
    """
    Stores the successful resume into the long-term knowledge base
    ONLY IF the Judge gives a 'YES' AND the internal score is >= 9.0.
    """
    
    if state.get('selected') == 'YES' and state.get('current_score', 0.0) >= 9.0:
        last_output = state["messages"][-1].content
        parsed_data = fetch_and_parse_final_output(last_output)
        
        final_resume = parsed_data.get('new_resume', {})
        final_score = state['current_score']
        company = state['target_company']
        
        resume_summary = final_resume.get('summary', 'Optimized resume successfully generated.')

        storage_status = RESUME_STORE.store_successful_resume(company, resume_summary, final_score)
        print(f"\n[STORAGE] {storage_status}")
    else:
        print("\n[STORAGE] Resume did not meet final criteria (Score < 9.0 or Selected = NO). Not storing.")
        
    return state 

# --- 8. Build the Graph (The Loop) ---
def create_improvement_loop_graph(model):
    memory = InMemorySaver()
    graph_builder = StateGraph(ImprovementState)
    
    # Add Nodes
    graph_builder.add_node("retrieve_node", retrieve_node)
    graph_builder.add_node("improve", improve_resume_node)
    graph_builder.add_node("parse_and_update", parse_and_update)
    graph_builder.add_node("judge_node", judge_node)
    graph_builder.add_node("store_node", store_node)
    
    # Define Entry and Edges
    graph_builder.set_entry_point("retrieve_node")
    
    # 1. RAG -> Improvement
    graph_builder.add_edge("retrieve_node", "improve")
    
    # 2. Improvement -> Score Parse
    graph_builder.add_edge("improve", "parse_and_update")
    
    # 3. Score Parse -> Judge Node
    graph_builder.add_edge("parse_and_update", "judge_node")
    
    # 4. Judge Verdict -> Conditional Loop Check
    graph_builder.add_conditional_edges(
        "judge_node",
        should_continue,
        {
            "improve": "improve",
            "store_and_end": "store_node",
            "end": END
        }
    )
    
    # 5. Storage -> End
    graph_builder.add_edge("store_node", END)
    
    return graph_builder.compile(checkpointer=memory)

# Compile the final agent
agent_with_memory = create_improvement_loop_graph(model)

# --- 9. The Final Invocation Function (Updated) ---
def invoke_agent_with_data(app_data: Dict[str, Any]):
    """
    Function to be called by the Flask server to start the agent's conditional loop.
    """
    try:
        with open('feedbackParameters.json') as f:
            feedback_parameters = json.load(f)
    except FileNotFoundError:
        feedback_parameters = {"parameters": "default"}
        
    print("\nAgent is starting the resume consultation and improvement loop...")
    
    thread_id = str(uuid.uuid4()) 
    config = {"configurable": {"thread_id": thread_id}}
    
    target_company = app_data.get('company', 'GenericTech')
    job_description_text = app_data.get('job_description', 'Software Engineer role.')
    
    initial_prompt = (
        f"Please review the user data from {app_data}. Give an overall score based in feedback. "
        f"Refine this resume based on the job description provided for the given company: {target_company}. "
        f"The goal is to increase the score above 9.0 and get a 'YES' selection from the Judge. "
        f"Give all your outputs in a json format [ 'overall-score': float, 'feedback_generated': str, 'new_resume': dict ] ONLY."
    )

    # Initialize the state for the graph (Note: score_history starts as empty list)
    initial_state = {
        "messages": [], 
        "current_score": 0.0,
        "resume_improvement_count": 0,
        "prompt": initial_prompt,
        "retrieved_context": "",       
        "target_company": target_company,
        "job_description": job_description_text,
        "selected": 'NO',
        "score_history": [] # <--- Initialized empty
    }

    # Invoke the agent.
    final_state = agent_with_memory.invoke(
        initial_state,
        config=config
    )

    # Retrieve all final results
    raw_llm_output = final_state['messages'][-1].content
    final_parsed_data = fetch_and_parse_final_output(raw_llm_output)

    final_score = final_state.get('current_score', 0.0)
    final_selected = final_state.get('selected', 'NO')
    final_score_history = final_state.get('score_history', []) # <--- Retrieved history

    print(f"\n--- Final Result Summary ---")
    print(f"Final Score: {final_score}")
    print(f"Final Selection: {final_selected}")
    print(f"Score History: {final_score_history}")
    print(f"--------------------------")
    
    # Return the full payload including the score history array
    return {
        'finalResume': final_parsed_data, 
        'selected': final_selected,
        'llm_final_score': final_score,
        'llm_score_history': final_score_history # <--- Included in final output
    }