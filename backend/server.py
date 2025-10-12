from flask import Flask, jsonify, request
import json
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables (added based on your new agent.py)
load_dotenv() 

# Import the agent invocation function
from agent import invoke_agent_with_data 

# Use a standard Python dictionary for holding application data
app_data = {
    'selected' : 'NO',
    'resume': {},
    'job' : {}
}

# --- 2. Flask Application Setup ---
app = Flask(__name__)
# CORS is enabled globally, which handles all OPTIONS requests
CORS(app)

@app.route('/')
def home():
    return "Flask server is running!"

# --- 3. API Endpoint ---
## called by the agent (or just a utility endpoint now)
@app.route('/api/getFeedback', methods=['GET'])
def get_starting_feedback():
    """
    Returns the combined app_data object. 
    (This endpoint is now unused by the agent, but kept for utility.)
    """
    return jsonify(app_data) 


## called from the UI
@app.route('/api/getData', methods=["GET","POST"]) 
def get_user_data():
    """
    1. Receives user data (job and resume) via POST.
    2. Updates the global app_data.
    3. Triggers the AI agent to start processing.
    """
    if request.method == 'POST':
        data = request.get_json()
        print(data)
        if data is None or not isinstance(data, dict):
            return jsonify({"error": "Invalid or missing JSON data."}), 400

        # Update the GLOBAL app_data dictionary
        global app_data 

        if 'job' in data:
            app_data['job'] = data['job']
        if 'resume' in data:
            app_data['resume'] = data['resume']
        if 'selected' in data:
            app_data['selected'] = data['selected']

        # --- INTEGRATION POINT: Invoke the Agent ---
        print("\n--- Invoking Agent for Analysis ---")
        try:
            # FIX: Pass the updated app_data to the agent function.
            # The agent will now process the data directly from the prompt.
            agent_analysis = invoke_agent_with_data(app_data)
            print("Agent Analysis Complete.")
            
            return jsonify({
                "message": "User data received and agent analysis triggered.",
                "analysis_result": agent_analysis # Return the LLM's JSON string
            }), 200

        except Exception as e:
            print(f"Agent Invocation Error: {e}")
            return jsonify({"error": "Agent failed to run analysis.", "details": str(e)}), 500
        
    # Handle GET request: return the current state of the global data
    return jsonify(app_data)


# --- 4. Running the Server ---
if __name__ == '__main__':
    # Run the server on the specified host and port (0.0.0.0:5001)
    app.run(host='0.0.0.0', port=5001, debug=True)