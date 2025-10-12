# Server Fix Required - 10.20.15.89:5001

## 🔴 Current Issue

**Endpoint:** `http://10.20.15.89:5001/api/metaData`  
**Error:** 405 Method Not Allowed (even though POST is supposedly allowed)  
**Server:** Werkzeug/3.1.3 Python/3.12.12 (Flask)

### Test Results

```bash
$ curl -X POST http://10.20.15.89:5001/api/metaData \
  -H "Content-Type: application/json" \
  -d '{"type":"test"}'

HTTP/1.1 405 METHOD NOT ALLOWED
Allow: "GET, POST", OPTIONS  # <-- Notice the unusual quotes
```

**Issue:** The `Allow` header shows `"GET, POST"` with quotes, suggesting the Flask route methods might be misconfigured.

---

## ✅ Expected Behavior

The endpoint should:
1. Accept POST requests with JSON body
2. Return 200 with `{"success": true, ...}`
3. Handle three types of data (see below)

---

## 📤 Data Format Being Sent

ResuMatch will send POST requests with one of these formats:

### 1. Resume Parsed
```json
{
  "type": "resume_parsed",
  "target_role": "Full Stack Developer",
  "resume_data": {
    "skills": ["JavaScript", "React", "Node.js"],
    "experience_years": 5,
    "education": ["Bachelor's Degree"],
    "summary": "Experienced developer..."
  },
  "resume_text": "Full resume text...",
  "timestamp": "2025-10-12T03:30:00.000Z"
}
```

### 2. Job Search Results
```json
{
  "type": "job_search_results",
  "target_role": "Full Stack Developer",
  "resume_data": { /* same as above */ },
  "jobs": [
    {
      "id": 1,
      "title": "Senior Developer",
      "company": "TechCorp",
      "skills": ["React", "Node.js"],
      "url": "https://...",
      "description": "...",
      "location": "Remote",
      "type": "Remote",
      "salary": "$120k-$160k"
    }
  ],
  "total_results": 10,
  "timestamp": "2025-10-12T03:35:00.000Z"
}
```

### 3. Job Evaluation
```json
{
  "type": "job_evaluation",
  "target_role": "Full Stack Developer",
  "resume_data": { /* resume data */ },
  "job": { /* job details */ },
  "evaluation": {
    "overall_score": 8.2,
    "match_percentage": 82,
    "categories": [ /* evaluation details */ ],
    "top_matching_skills": ["React", "Node.js"],
    "critical_missing_skills": ["PostgreSQL"],
    "key_suggestions": ["Learn PostgreSQL", "..."]
  },
  "timestamp": "2025-10-12T03:40:00.000Z"
}
```

---

## 🛠️ Fix Required

### Current Code (Likely Broken)

```python
# ❌ WRONG - Check if methods list has quotes or is incorrectly formatted
@app.route('/api/metaData', methods=['GET, POST'])  # Wrong!
def metadata():
    return {"message": "Hello, World!"}
```

### Corrected Code

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import logging

app = Flask(__name__)
CORS(app)  # Important for cross-origin requests

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.route('/api/metaData', methods=['GET', 'POST', 'OPTIONS'])
def metadata():
    """
    Handle resume and job matching data from ResuMatch frontend
    """
    
    # Handle CORS preflight
    if request.method == 'OPTIONS':
        return '', 200
    
    # Handle GET (keep existing functionality)
    if request.method == 'GET':
        return {"message": "Hello, World!"}
    
    # Handle POST (new functionality for ResuMatch)
    if request.method == 'POST':
        try:
            data = request.get_json()
            
            if not data:
                return jsonify({
                    "success": False,
                    "error": "No JSON data provided"
                }), 400
            
            data_type = data.get('type')
            logger.info(f"📥 Received: {data_type}")
            
            # Process based on type
            if data_type == 'resume_parsed':
                logger.info(f"Resume for: {data.get('target_role')}")
                # TODO: Store in database, process with ML model, etc.
                
            elif data_type == 'job_search_results':
                logger.info(f"Jobs found: {data.get('total_results')}")
                # TODO: Process job matches
                
            elif data_type == 'job_evaluation':
                evaluation = data.get('evaluation', {})
                logger.info(f"Match: {evaluation.get('match_percentage')}%")
                # TODO: Store evaluation results
            
            # Return success
            return jsonify({
                "success": True,
                "message": "Data received successfully",
                "data": {
                    "type": data_type,
                    "processed": True
                }
            }), 200
            
        except Exception as e:
            logger.error(f"Error: {str(e)}")
            return jsonify({
                "success": False,
                "error": str(e)
            }), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
```

---

## 🧪 Testing After Fix

### Test Locally on Server
```bash
# On 10.20.15.89
curl -X POST http://localhost:5001/api/metaData \
  -H "Content-Type: application/json" \
  -d '{"type":"resume_parsed","target_role":"Developer","resume_data":{"skills":["Python"],"experience_years":3,"education":["BS"],"summary":"Test"},"resume_text":"test","timestamp":"2025-10-12T00:00:00Z"}'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Data received successfully",
  "data": {
    "type": "resume_parsed",
    "processed": true
  }
}
```

### Test from ResuMatch Machine
Run the provided test script:
```bash
cd /Users/shantanu/Weave-Hackathon/resumatch-v2
./test-connection.sh
```

---

## 📋 Checklist

- [ ] Update Flask route to use `methods=['GET', 'POST', 'OPTIONS']` (separate strings!)
- [ ] Add POST request handling with `if request.method == 'POST':`
- [ ] Install and configure flask-cors: `pip install flask-cors`
- [ ] Test locally on the server
- [ ] Restart Flask application
- [ ] Test from ResuMatch machine using `./test-connection.sh`
- [ ] Monitor logs when ResuMatch sends real data

---

## 🔍 Common Issues

1. **Methods as single string:** `methods=['GET, POST']` ❌ → `methods=['GET', 'POST']` ✅
2. **No POST handling:** Add `if request.method == 'POST':` block
3. **Missing CORS:** Install flask-cors and add `CORS(app)`
4. **Not returning JSON:** Use `jsonify()` for responses

---

## 📞 Contact

Once fixed, test with: `./test-connection.sh`

If still issues, check:
- Flask application logs
- Firewall settings (port 5001 must be open)
- CORS configuration
- JSON parsing in the POST handler

