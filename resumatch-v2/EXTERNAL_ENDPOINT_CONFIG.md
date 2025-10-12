# External Endpoint Configuration

This document explains how to configure external endpoints for processing user data.

## Environment Variables

Add these to your `.env.local` file:

```env
# API Keys for Resume Parsing and Job Search
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_TAVILY_API_KEY=your_tavily_api_key_here

# External Model Endpoint Configuration
# This is the endpoint where all user data will be sent for model processing
EXTERNAL_MODEL_ENDPOINT=https://your-external-endpoint.com/api/process

# Optional: Separate endpoint for evaluation (if different from main endpoint)
EXTERNAL_EVALUATION_ENDPOINT=https://your-external-endpoint.com/api/evaluate

# Optional: API key for authenticating with external endpoint
EXTERNAL_MODEL_API_KEY=your_external_model_api_key_here
```

## Data Flow

The application sends data to external endpoints at three key points:

### 1. Resume Parsed (`/api/process-resume`)

**Trigger:** After successfully parsing the uploaded resume

**Payload:**
```json
{
  "type": "resume_parsed",
  "target_role": "Full Stack Developer",
  "resume_data": {
    "skills": ["JavaScript", "React", "Python", "Node.js"],
    "experience_years": 3,
    "education": ["Bachelor's Degree"],
    "summary": "Experienced developer"
  },
  "resume_text": "Full text extracted from PDF...",
  "timestamp": "2024-10-12T10:30:00.000Z"
}
```

### 2. Job Search Results (`/api/process-resume`)

**Trigger:** After finding and validating job postings

**Payload:**
```json
{
  "type": "job_search_results",
  "target_role": "Full Stack Developer",
  "resume_data": {
    "skills": ["JavaScript", "React", "Python"],
    "experience_years": 3,
    "education": ["Bachelor's Degree"],
    "summary": "Experienced developer"
  },
  "jobs": [
    {
      "id": 1,
      "title": "Senior Full Stack Developer",
      "company": "Tech Company",
      "location": "Remote",
      "type": "Remote",
      "url": "https://example.com/job",
      "description": "Job description...",
      "skills": ["React", "Node.js", "TypeScript"],
      "salary": "Not specified"
    }
  ],
  "total_results": 10,
  "timestamp": "2024-10-12T10:35:00.000Z"
}
```

### 3. Job Evaluation (`/api/evaluate-match`)

**Trigger:** When user clicks "Check Match" on a specific job

**Payload:**
```json
{
  "type": "job_evaluation",
  "target_role": "Full Stack Developer",
  "resume_data": {
    "skills": ["JavaScript", "React", "Python"],
    "experience_years": 3,
    "education": ["Bachelor's Degree"],
    "summary": "Experienced developer"
  },
  "job": {
    "id": 1,
    "title": "Senior Full Stack Developer",
    "company": "Tech Company",
    "location": "Remote",
    "type": "Remote",
    "url": "https://example.com/job",
    "description": "Job description...",
    "skills": ["React", "Node.js", "TypeScript"],
    "salary": "$120k-$160k"
  },
  "evaluation": {
    "overall_score": 7.5,
    "match_percentage": 75,
    "summary": "Strong match with some areas for improvement",
    "categories": [
      {
        "name": "Technical Competence",
        "score": 8.0,
        "weight": 0.25,
        "weighted_score": 2.0,
        "strengths": ["Strong React skills", "Good JavaScript knowledge"],
        "gaps": ["Missing TypeScript experience"],
        "recommendations": ["Learn TypeScript basics"]
      }
    ],
    "top_matching_skills": ["React", "JavaScript", "Node.js"],
    "critical_missing_skills": ["TypeScript", "Docker"],
    "keywords_to_add": ["TypeScript", "CI/CD", "Microservices"],
    "key_suggestions": [
      "Add TypeScript projects to portfolio",
      "Highlight React experience more prominently",
      "Consider Docker certification"
    ]
  },
  "timestamp": "2024-10-12T10:40:00.000Z"
}
```

## API Routes

### `/api/process-resume`
Handles resume parsing and job search results. Forwards data to `EXTERNAL_MODEL_ENDPOINT`.

### `/api/evaluate-match`
Handles job evaluation data. Forwards data to `EXTERNAL_EVALUATION_ENDPOINT` (or `EXTERNAL_MODEL_ENDPOINT` if not set).

## External Endpoint Requirements

Your external endpoint should:

1. Accept POST requests with `Content-Type: application/json`
2. Handle the JSON payloads described above
3. Return a JSON response in the format:
   ```json
   {
     "success": true,
     "data": { /* your response data */ }
   }
   ```
4. (Optional) Accept Bearer token authentication via the `Authorization` header if `EXTERNAL_MODEL_API_KEY` is configured

## Testing Without External Endpoint

If no external endpoint is configured, the API routes will:
- Log the received data to the console
- Return a success response without forwarding
- Allow the application to continue functioning normally

This allows you to develop and test the application without requiring an external endpoint.

## Example External Endpoint Implementation

Here's a simple example endpoint in Python (Flask):

```python
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route('/api/process', methods=['POST'])
def process_data():
    data = request.get_json()
    
    # Process the data based on type
    data_type = data.get('type')
    
    if data_type == 'resume_parsed':
        # Handle resume data
        resume_data = data.get('resume_data')
        # Your model processing logic here
        
    elif data_type == 'job_search_results':
        # Handle job search results
        jobs = data.get('jobs')
        # Your model processing logic here
        
    elif data_type == 'job_evaluation':
        # Handle evaluation data
        evaluation = data.get('evaluation')
        # Your model processing logic here
    
    return jsonify({
        'success': True,
        'data': {
            'message': 'Data processed successfully',
            'processed_type': data_type
        }
    })

if __name__ == '__main__':
    app.run(debug=True)
```

## Security Considerations

1. **Use HTTPS**: Always use HTTPS for external endpoints to encrypt data in transit
2. **API Key**: Use the `EXTERNAL_MODEL_API_KEY` environment variable to authenticate requests
3. **Rate Limiting**: Implement rate limiting on your external endpoint
4. **Validation**: Validate all incoming data on your external endpoint
5. **Logging**: Log all requests for debugging and monitoring purposes

