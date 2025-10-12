"""Resume Parser Agent using Gemini"""
import google.generativeai as genai
import os
import json
from dotenv import load_dotenv
from typing import Dict, Any

load_dotenv()

class ResumeParserAgent:
    """Agent that parses resumes and extracts key information"""
    
    def __init__(self, model_name: str = "gemini-2.0-flash-exp"):
        genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
        self.model = genai.GenerativeModel(
            model_name=model_name,
            generation_config={
                "temperature": 0.7,
                "max_output_tokens": 2048,
            }
        )
    
    async def parse_resume(self, resume_text: str) -> Dict[str, Any]:
        """Parse resume text and extract structured information"""
        
        prompt = f"""You are an expert resume parser. Analyze this resume and extract key information.

Resume Text:
{resume_text}

Extract and return ONLY a valid JSON object with this exact structure:
{{
  "skills": ["skill1", "skill2", ...],
  "experience_years": number,
  "education": ["degree1", "degree2", ...],
  "summary": "brief professional summary",
  "strengths": ["strength1", "strength2", ...],
  "suggestions": ["improvement1", "improvement2", ...]
}}

Focus on:
1. Technical skills, tools, and frameworks
2. Accurate experience calculation
3. Education level and relevant coursework
4. Actionable improvement suggestions

Return ONLY the JSON, no markdown formatting."""

        try:
            response = self.model.generate_content(prompt)
            response_text = response.text.strip()
            
            # Try to find JSON in the response
            if "```json" in response_text:
                json_start = response_text.find("```json") + 7
                json_end = response_text.find("```", json_start)
                json_text = response_text[json_start:json_end].strip()
            elif "{" in response_text and "}" in response_text:
                json_start = response_text.find("{")
                json_end = response_text.rfind("}") + 1
                json_text = response_text[json_start:json_end]
            else:
                json_text = response_text
            
            parsed_data = json.loads(json_text)
            return parsed_data
            
        except Exception as e:
            print(f"Error parsing resume: {e}")
            return {
                "skills": [],
                "experience_years": 0,
                "education": [],
                "summary": "Unable to parse resume",
                "strengths": [],
                "suggestions": ["Please upload a valid resume file"]
            }
