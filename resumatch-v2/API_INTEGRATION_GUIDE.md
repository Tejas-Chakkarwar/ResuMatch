# API Integration Guide

This guide explains how to integrate ResuMatch with your external model endpoint.

## Overview

ResuMatch automatically sends user data to your external endpoint at three key moments:

1. **Resume Parsed** - When a resume is successfully uploaded and analyzed
2. **Job Search Results** - When relevant jobs are found and validated
3. **Job Evaluation** - When a user evaluates their match with a specific job

## Quick Start

### 1. Set Up Environment Variables

Create a `.env.local` file in the project root:

```env
# Required - Your existing API keys
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_TAVILY_API_KEY=your_tavily_api_key

# Optional - External endpoint configuration
EXTERNAL_MODEL_ENDPOINT=https://your-endpoint.com/api/process
EXTERNAL_EVALUATION_ENDPOINT=https://your-endpoint.com/api/evaluate
EXTERNAL_MODEL_API_KEY=your_api_key_for_authentication
```

### 2. Start the Application

```bash
npm install
npm run dev
```

The application will now automatically send data to your configured endpoints.

### 3. Test Your Integration

Use the provided test script:

```bash
# Install tsx if you haven't
npm install -g tsx

# Run the test
npx tsx scripts/test-external-endpoint.ts
```

## API Routes

### `/api/process-resume`

Handles:
- Resume parsing data
- Job search results

**Request Format:**
```typescript
POST /api/process-resume
Content-Type: application/json

{
  "type": "resume_parsed" | "job_search_results",
  "target_role": string,
  "resume_data": ResumeData,
  // ... other fields based on type
}
```

**Response Format:**
```typescript
{
  "success": boolean,
  "data"?: any,
  "message"?: string
}
```

### `/api/evaluate-match`

Handles:
- Job evaluation data

**Request Format:**
```typescript
POST /api/evaluate-match
Content-Type: application/json

{
  "type": "job_evaluation",
  "target_role": string,
  "resume_data": ResumeData,
  "job": Job,
  "evaluation": JobEvaluation,
  "timestamp": string
}
```

## Data Types

All TypeScript type definitions are available in `/types/external-api.ts`:

```typescript
import type { 
  ResumeParsedPayload, 
  JobSearchResultsPayload, 
  JobEvaluationPayload,
  ExternalAPIPayload 
} from '@/types/external-api';
```

### ResumeData
```typescript
{
  skills: string[];
  experience_years: number;
  education: string[];
  summary: string;
}
```

### Job
```typescript
{
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  url: string;
  description: string;
  skills: string[];
  salary: string;
}
```

### JobEvaluation
```typescript
{
  overall_score: number;
  match_percentage: number;
  summary: string;
  categories: CategoryEvaluation[];
  top_matching_skills: string[];
  critical_missing_skills: string[];
  keywords_to_add: string[];
  key_suggestions: string[];
}
```

See `types/external-api.ts` for complete type definitions.

## External Endpoint Implementation

Your external endpoint should:

### 1. Accept POST Requests

```python
# Example Flask endpoint
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route('/api/process', methods=['POST'])
def process_data():
    data = request.get_json()
    
    # Get the type of data
    data_type = data.get('type')
    
    # Process based on type
    if data_type == 'resume_parsed':
        return handle_resume_parsed(data)
    elif data_type == 'job_search_results':
        return handle_job_search(data)
    elif data_type == 'job_evaluation':
        return handle_evaluation(data)
    
    return jsonify({'success': False, 'error': 'Unknown data type'})
```

### 2. Handle Authentication (Optional)

If you set `EXTERNAL_MODEL_API_KEY`, requests will include an Authorization header:

```python
@app.route('/api/process', methods=['POST'])
def process_data():
    # Verify API key
    auth_header = request.headers.get('Authorization')
    if auth_header:
        api_key = auth_header.replace('Bearer ', '')
        if api_key != YOUR_API_KEY:
            return jsonify({'success': False, 'error': 'Unauthorized'}), 401
    
    # Process request...
```

### 3. Return Proper Response

```python
return jsonify({
    'success': True,
    'data': {
        'processed': True,
        'message': 'Data received and processed'
    }
})
```

## Example Implementations

### Python (Flask)

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import logging

app = Flask(__name__)
CORS(app)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.route('/api/process', methods=['POST'])
def process_resume_data():
    try:
        data = request.get_json()
        data_type = data.get('type')
        
        logger.info(f"Received {data_type} data")
        
        if data_type == 'resume_parsed':
            resume_data = data.get('resume_data')
            target_role = data.get('target_role')
            
            # Your ML model processing here
            # result = your_model.process(resume_data, target_role)
            
            return jsonify({
                'success': True,
                'data': {
                    'processed': True,
                    'resume_id': 'generated_id',
                    'message': 'Resume data processed successfully'
                }
            })
            
        elif data_type == 'job_search_results':
            jobs = data.get('jobs')
            resume_data = data.get('resume_data')
            
            # Your matching algorithm here
            # matches = your_model.match_jobs(resume_data, jobs)
            
            return jsonify({
                'success': True,
                'data': {
                    'processed': True,
                    'matches_found': len(jobs)
                }
            })
            
        elif data_type == 'job_evaluation':
            evaluation = data.get('evaluation')
            job = data.get('job')
            
            # Store evaluation or further processing
            # your_model.save_evaluation(evaluation, job)
            
            return jsonify({
                'success': True,
                'data': {
                    'processed': True,
                    'evaluation_id': 'generated_id'
                }
            })
        
        return jsonify({
            'success': False,
            'error': 'Unknown data type'
        }), 400
        
    except Exception as e:
        logger.error(f"Error processing request: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
```

### Node.js (Express)

```javascript
const express = require('express');
const app = express();

app.use(express.json());

app.post('/api/process', async (req, res) => {
  try {
    const { type, ...data } = req.body;
    
    console.log(`Received ${type} data`);
    
    switch (type) {
      case 'resume_parsed':
        // Process resume data
        const { resume_data, target_role } = data;
        // await yourModel.processResume(resume_data, target_role);
        break;
        
      case 'job_search_results':
        // Process job search results
        const { jobs, resume_data } = data;
        // await yourModel.matchJobs(resume_data, jobs);
        break;
        
      case 'job_evaluation':
        // Process evaluation
        const { evaluation, job } = data;
        // await yourModel.saveEvaluation(evaluation, job);
        break;
        
      default:
        return res.status(400).json({
          success: false,
          error: 'Unknown data type'
        });
    }
    
    res.json({
      success: true,
      data: {
        processed: true,
        message: 'Data received successfully'
      }
    });
    
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.listen(5000, () => {
  console.log('Server running on port 5000');
});
```

## Testing

### Manual Testing

1. Start your external endpoint
2. Set the environment variable: `EXTERNAL_MODEL_ENDPOINT=http://localhost:5000/api/process`
3. Run the Next.js app: `npm run dev`
4. Upload a resume and watch the console logs

### Automated Testing

Run the test script:

```bash
# Test with default endpoint
npx tsx scripts/test-external-endpoint.ts

# Test with custom endpoint
EXTERNAL_MODEL_ENDPOINT=https://your-endpoint.com/api npx tsx scripts/test-external-endpoint.ts
```

### Test Without External Endpoint

The application works without an external endpoint configured. It will:
- Log all data to the console
- Continue functioning normally
- Show a message that no external endpoint is configured

This allows development and testing of the frontend without requiring a backend.

## Data Flow Diagram

```
User Action          →  Frontend            →  API Route           →  External Endpoint
─────────────────────────────────────────────────────────────────────────────────────────

1. Upload Resume     →  parseResume()       →  /api/process-resume  →  POST /api/process
                        - Extracts text         - Validates data        - Stores resume
                        - Parses with AI        - Logs to console       - Processes with ML
                        - Sends to API          - Forwards to endpoint  - Returns result

2. Search Jobs       →  searchJobs()        →  /api/process-resume  →  POST /api/process
                        - Queries Tavily        - Validates data        - Analyzes matches
                        - Validates results     - Logs to console       - Ranks jobs
                        - Sends to API          - Forwards to endpoint  - Returns insights

3. Check Match       →  calculateMatch()    →  /api/evaluate-match  →  POST /api/evaluate
                        - Evaluates with AI     - Validates data        - Deep analysis
                        - Displays results      - Logs to console       - Stores evaluation
                        - Sends to API          - Forwards to endpoint  - Returns feedback
```

## Monitoring and Debugging

### Console Logs

Check the Next.js console for logs:
```bash
npm run dev
# Look for:
# "Received data: ..."
# "External endpoint response: ..."
```

### Network Tab

Open browser DevTools → Network tab → Filter by "api" to see API calls

### External Endpoint Logs

Check your external endpoint logs to verify data is being received

## Troubleshooting

### Issue: "No external endpoint configured"

**Solution:** Add `EXTERNAL_MODEL_ENDPOINT` to your `.env.local` file

### Issue: "Failed to send to external endpoint"

**Possible causes:**
1. External endpoint is not running
2. Wrong URL in environment variable
3. Network/firewall issues
4. CORS issues (if external endpoint on different domain)

**Solution:** 
- Verify endpoint is running: `curl -X POST http://your-endpoint/api/process`
- Check URL in `.env.local`
- Add CORS headers to your endpoint
- Check network connectivity

### Issue: "401 Unauthorized"

**Solution:** Verify `EXTERNAL_MODEL_API_KEY` matches your endpoint's expected key

### Issue: Data not being sent

**Check:**
1. Console logs in Next.js app
2. Network tab in browser DevTools
3. Logs in your external endpoint
4. Environment variables are loaded correctly

## Security Best Practices

1. **Use HTTPS** in production for `EXTERNAL_MODEL_ENDPOINT`
2. **Implement authentication** using `EXTERNAL_MODEL_API_KEY`
3. **Validate all input** on your external endpoint
4. **Rate limit** your external endpoint to prevent abuse
5. **Don't commit** `.env.local` to version control
6. **Use environment variables** for all sensitive data
7. **Implement request signing** for additional security
8. **Monitor and log** all requests for security auditing

## Advanced Configuration

### Separate Endpoints for Different Events

```env
# Resume processing endpoint
EXTERNAL_MODEL_ENDPOINT=https://api.example.com/resume/process

# Separate evaluation endpoint
EXTERNAL_EVALUATION_ENDPOINT=https://api.example.com/jobs/evaluate
```

### Custom Headers

Modify the API routes to add custom headers:

```typescript
// In app/api/process-resume/route.ts
const response = await fetch(externalEndpoint, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Custom-Header': 'value',
    'Authorization': `Bearer ${process.env.EXTERNAL_MODEL_API_KEY}`
  },
  body: JSON.stringify(data),
});
```

### Timeout Configuration

Add timeout to prevent hanging requests:

```typescript
const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), 10000); // 10 seconds

try {
  const response = await fetch(externalEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: controller.signal
  });
  // Process response...
} finally {
  clearTimeout(timeout);
}
```

## Support

For issues or questions:
1. Check this guide and `EXTERNAL_ENDPOINT_CONFIG.md`
2. Review console logs and network requests
3. Test with the provided test script
4. Verify environment variables are set correctly

## Additional Resources

- **Type Definitions:** `/types/external-api.ts`
- **Detailed Payload Examples:** `EXTERNAL_ENDPOINT_CONFIG.md`
- **Test Script:** `/scripts/test-external-endpoint.ts`
- **API Routes:** `/app/api/process-resume/route.ts` and `/app/api/evaluate-match/route.ts`

