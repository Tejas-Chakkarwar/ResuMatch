# Example External Server

This is a simple example server that demonstrates how to receive and process data from the ResuMatch application.

## Quick Start

### 1. Install Dependencies

```bash
cd example-server
pip install -r requirements.txt
```

Or install directly:
```bash
pip install flask flask-cors
```

### 2. Run the Server

```bash
python server.py
```

The server will start on `http://localhost:5000`

### 3. Configure ResuMatch

Add to your `.env.local` in the `resumatch-v2` directory:

```env
EXTERNAL_MODEL_ENDPOINT=http://localhost:5000/api/process
EXTERNAL_EVALUATION_ENDPOINT=http://localhost:5000/api/evaluate
```

### 4. Test the Integration

1. Start this example server: `python example-server/server.py`
2. In another terminal, start ResuMatch: `npm run dev`
3. Upload a resume and search for jobs
4. Watch the example server console for incoming data

## Endpoints

### `GET /`
Health check and server info

### `POST /api/process`
Main endpoint for receiving resume and job search data

**Accepts:**
- `resume_parsed` - Parsed resume data
- `job_search_results` - Job search results
- `job_evaluation` - Job evaluation data

### `POST /api/evaluate`
Dedicated endpoint for job evaluations

### `GET /api/stats`
View statistics about processed data

### `POST /api/clear`
Clear all stored data (useful for testing)

## What This Server Does

This example server:

1. **Receives Data** - Accepts POST requests from ResuMatch
2. **Logs Everything** - Prints detailed information to console
3. **Stores in Memory** - Keeps data in memory for the session
4. **Returns Success** - Sends back confirmation responses
5. **Provides Stats** - Shows what data has been received

## Console Output

When data is received, you'll see formatted output like:

```
============================================================
📄 RESUME PARSED
============================================================
Target Role: Full Stack Developer
Skills: JavaScript, React, Node.js, Python, TypeScript
Experience: 5 years
Education: Bachelor's Degree
Summary: Experienced developer
Resume Text Length: 2341 characters
============================================================
```

## Extending This Example

This is a basic example. For production use, you should:

1. **Add Database Storage** - Store data in PostgreSQL, MongoDB, etc.
2. **Implement ML Models** - Add your resume matching/analysis models
3. **Add Authentication** - Verify requests with API keys
4. **Add Rate Limiting** - Prevent abuse
5. **Add Error Handling** - Better error handling and validation
6. **Add Logging** - Use proper logging framework
7. **Add Tests** - Unit and integration tests
8. **Deploy** - Deploy to cloud (AWS, GCP, Azure, etc.)

## Example: Adding Database Storage

```python
import psycopg2
from psycopg2.extras import Json

# Connect to database
conn = psycopg2.connect(
    dbname="resumatch",
    user="postgres",
    password="password",
    host="localhost"
)

def handle_resume_parsed(data):
    resume_data = data.get('resume_data', {})
    target_role = data.get('target_role', 'Unknown')
    
    # Store in database
    with conn.cursor() as cur:
        cur.execute(
            """
            INSERT INTO resumes (target_role, data, created_at)
            VALUES (%s, %s, NOW())
            RETURNING id
            """,
            (target_role, Json(resume_data))
        )
        resume_id = cur.fetchone()[0]
        conn.commit()
    
    return jsonify({
        'success': True,
        'data': {'resume_id': resume_id}
    })
```

## Example: Adding ML Model

```python
from transformers import AutoTokenizer, AutoModel
import torch

# Load model
tokenizer = AutoTokenizer.from_pretrained("sentence-transformers/all-MiniLM-L6-v2")
model = AutoModel.from_pretrained("sentence-transformers/all-MiniLM-L6-v2")

def handle_job_search_results(data):
    resume_data = data.get('resume_data', {})
    jobs = data.get('jobs', [])
    
    # Create resume embedding
    resume_text = ' '.join(resume_data.get('skills', []))
    resume_inputs = tokenizer(resume_text, return_tensors="pt", padding=True, truncation=True)
    with torch.no_grad():
        resume_embedding = model(**resume_inputs).last_hidden_state.mean(dim=1)
    
    # Match with jobs
    matches = []
    for job in jobs:
        job_text = ' '.join(job.get('skills', []))
        job_inputs = tokenizer(job_text, return_tensors="pt", padding=True, truncation=True)
        with torch.no_grad():
            job_embedding = model(**job_inputs).last_hidden_state.mean(dim=1)
        
        # Calculate similarity
        similarity = torch.nn.functional.cosine_similarity(resume_embedding, job_embedding)
        matches.append({
            'job_id': job.get('id'),
            'similarity': float(similarity),
            'match_percentage': float(similarity * 100)
        })
    
    return jsonify({
        'success': True,
        'data': {'matches': matches}
    })
```

## Troubleshooting

### Port Already in Use

If port 5000 is in use, change it in `server.py`:
```python
app.run(debug=True, port=5001, host='0.0.0.0')
```

And update your `.env.local`:
```env
EXTERNAL_MODEL_ENDPOINT=http://localhost:5001/api/process
```

### CORS Errors

The server includes CORS support. If you still have issues:
```python
CORS(app, resources={r"/api/*": {"origins": "http://localhost:3000"}})
```

### Connection Refused

Make sure:
1. The server is running
2. The URL in `.env.local` matches the server
3. No firewall blocking localhost connections

## Testing

Test the endpoints directly:

```bash
# Test health check
curl http://localhost:5000/

# Test process endpoint
curl -X POST http://localhost:5000/api/process \
  -H "Content-Type: application/json" \
  -d '{"type":"resume_parsed","target_role":"Developer","resume_data":{"skills":["Python"],"experience_years":3,"education":["BS"],"summary":"Test"},"resume_text":"test","timestamp":"2024-01-01T00:00:00Z"}'

# Get stats
curl http://localhost:5000/api/stats

# Clear data
curl -X POST http://localhost:5000/api/clear
```

## Production Deployment

For production deployment, consider:

1. **Use Production WSGI Server** - Use Gunicorn instead of Flask development server
   ```bash
   pip install gunicorn
   gunicorn -w 4 -b 0.0.0.0:5000 server:app
   ```

2. **Use Environment Variables** - Don't hardcode configuration
   ```python
   import os
   
   app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY')
   DATABASE_URL = os.environ.get('DATABASE_URL')
   ```

3. **Add HTTPS** - Use a reverse proxy like nginx
4. **Add Monitoring** - Use tools like Sentry, Datadog, etc.
5. **Add Logging** - Send logs to centralized service
6. **Scale Horizontally** - Run multiple instances behind load balancer

## Resources

- Flask Documentation: https://flask.palletsprojects.com/
- Flask-CORS: https://flask-cors.readthedocs.io/
- Gunicorn: https://gunicorn.org/
- PostgreSQL: https://www.postgresql.org/
- Redis: https://redis.io/

