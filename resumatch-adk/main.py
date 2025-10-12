"""FastAPI Server for ResuMatch ADK Backend"""
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, List, Optional
import os
from dotenv import load_dotenv
import PyPDF2
import io

# Load environment variables
load_dotenv()

# Import agents
from agents.resume_parser import ResumeParserAgent
from agents.job_matcher import JobMatcherAgent
from agents.career_copilot import CareerCopilotAgent
from workflows.resume_workflow import ResumeWorkflow
from tools.tavily_search import search_jobs
import asyncio

# Initialize FastAPI
app = FastAPI(title="ResuMatch ADK API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize agents (will be created per request to avoid async issues)
def get_agents():
    return {
        "parser": ResumeParserAgent(),
        "matcher": JobMatcherAgent(),
        "copilot": CareerCopilotAgent(),
        "workflow": ResumeWorkflow()
    }

# Pydantic models
class ChatMessage(BaseModel):
    message: str
    context: Optional[Dict[str, Any]] = None

class JobEvaluation(BaseModel):
    resume_data: Dict[str, Any]
    job_description: Dict[str, Any]

class JobSearch(BaseModel):
    role: str
    job_type: str = "full-time"
    max_results: int = 10

# Routes
@app.get("/")
async def root():
    return {
        "message": "ResuMatch ADK API",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/api/parse-resume")
async def parse_resume(data: Dict[str, Any]):
    """Parse resume text"""
    try:
        resume_text = data.get("resume_text", "")
        if not resume_text:
            raise HTTPException(status_code=400, detail="resume_text is required")
        
        # Parse resume
        agents = get_agents()
        result = await agents["parser"].parse_resume(resume_text)
        
        return {
            "success": True,
            "data": result
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/evaluate-match")
async def evaluate_match(evaluation: JobEvaluation):
    """Evaluate resume against job description"""
    try:
        agents = get_agents()
        result = await agents["matcher"].evaluate_match(
            evaluation.resume_data,
            evaluation.job_description
        )
        
        return {
            "success": True,
            "data": result
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat")
async def chat(message: ChatMessage):
    """Chat with career copilot"""
    try:
        agents = get_agents()
        response = await agents["copilot"].chat(
            message.message,
            message.context
        )
        
        return {
            "success": True,
            "response": response
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/search-jobs")
async def search_jobs_endpoint(search: JobSearch):
    """Search for jobs using Tavily"""
    try:
        jobs = await search_jobs(
            role=search.role,
            job_type=search.job_type,
            max_results=search.max_results
        )
        
        return {
            "success": True,
            "data": jobs,
            "count": len(jobs)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/workflow/analyze-and-match")
async def analyze_and_match(
    file: UploadFile = File(...),
    job_description: str = Form(...)
):
    """Run complete workflow: parse resume and match with job"""
    try:
        # Read file
        content = await file.read()
        
        # Extract text
        if file.filename.endswith('.pdf'):
            pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
            text = ""
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
        else:
            text = content.decode('utf-8')
        
        # Parse job description JSON
        import json
        job_desc = json.loads(job_description)
        
        # Run workflow
        result = await workflow.analyze_and_match(text, job_desc)
        
        return {
            "success": True,
            "data": result
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)

