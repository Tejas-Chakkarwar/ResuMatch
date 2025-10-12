# Quick Start: External Integration

Get your external endpoint receiving data in 5 minutes!

## 🚀 Super Quick Start (2 minutes)

### 1. Start Example Server
```bash
cd resumatch-v2/example-server
pip install flask flask-cors
python server.py
```

You'll see:
```
🚀 Starting ResuMatch Example Server
Server will listen on: http://localhost:5001
Configuration for .env.local:
  EXTERNAL_MODEL_ENDPOINT=http://localhost:5001/api/process
```

### 2. Configure Environment
```bash
cd ../
echo "EXTERNAL_MODEL_ENDPOINT=http://localhost:5001/api/process" >> .env.local
```

### 3. Start ResuMatch
```bash
npm run dev
```

### 4. Test It!
1. Open http://localhost:3000
2. Upload a resume
3. Watch the example server console - you'll see incoming data!

**That's it!** Your endpoint is now receiving all user data.

---

## 📊 What Data You'll Receive

### Event 1: Resume Uploaded
```json
{
  "type": "resume_parsed",
  "target_role": "Full Stack Developer",
  "resume_data": {
    "skills": ["JavaScript", "React", "Python"],
    "experience_years": 5,
    "education": ["Bachelor's Degree"],
    "summary": "Experienced developer..."
  },
  "resume_text": "Full resume text here...",
  "timestamp": "2024-10-12T10:30:00.000Z"
}
```

### Event 2: Jobs Found
```json
{
  "type": "job_search_results",
  "target_role": "Full Stack Developer",
  "resume_data": { /* same as above */ },
  "jobs": [
    {
      "id": 1,
      "title": "Senior Full Stack Developer",
      "company": "TechCorp",
      "location": "Remote",
      "skills": ["React", "Node.js", "TypeScript"],
      "description": "We are looking for...",
      "url": "https://example.com/job",
      "salary": "$120k-$160k"
    }
  ],
  "total_results": 10,
  "timestamp": "2024-10-12T10:35:00.000Z"
}
```

### Event 3: Match Evaluated
```json
{
  "type": "job_evaluation",
  "target_role": "Full Stack Developer",
  "resume_data": { /* same as above */ },
  "job": { /* job details */ },
  "evaluation": {
    "overall_score": 8.2,
    "match_percentage": 82,
    "summary": "Strong match...",
    "categories": [
      {
        "name": "Technical Competence",
        "score": 8.5,
        "weight": 0.25,
        "strengths": ["Strong React skills"],
        "gaps": ["Missing PostgreSQL"],
        "recommendations": ["Add PostgreSQL projects"]
      }
    ],
    "top_matching_skills": ["React", "Node.js"],
    "critical_missing_skills": ["PostgreSQL"],
    "key_suggestions": ["Learn PostgreSQL", "..."]
  },
  "timestamp": "2024-10-12T10:40:00.000Z"
}
```

---

## 🔧 Use Your Own Endpoint

### Python (Flask)
```python
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/api/process', methods=['POST'])
def process():
    data = request.get_json()
    print(f"Received: {data['type']}")
    
    # Your processing here
    
    return jsonify({'success': True})

app.run(port=5001)
```

### Node.js (Express)
```javascript
const express = require('express');
const app = express();

app.use(express.json());

app.post('/api/process', (req, res) => {
  console.log(`Received: ${req.body.type}`);
  
  // Your processing here
  
  res.json({ success: true });
});

app.listen(5001);
```

### Configure
```bash
# .env.local
EXTERNAL_MODEL_ENDPOINT=http://localhost:5001/api/process
```

---

## ✅ Verify It's Working

### Check 1: Example Server Console
You should see:
```
============================================================
📄 RESUME PARSED
============================================================
Target Role: Full Stack Developer
Skills: JavaScript, React, Node.js
Experience: 5 years
...
```

### Check 2: Browser Console
Open DevTools → Console, you should see:
```javascript
External endpoint response: { success: true, data: {...} }
```

### Check 3: Network Tab
Open DevTools → Network → Filter by "api", you should see:
- POST /api/process-resume (status 200)
- POST /api/evaluate-match (status 200)

---

## 🎯 Common Use Cases

### Store in Database
```python
@app.route('/api/process', methods=['POST'])
def process():
    data = request.get_json()
    
    if data['type'] == 'resume_parsed':
        db.resumes.insert_one({
            'role': data['target_role'],
            'data': data['resume_data'],
            'timestamp': data['timestamp']
        })
    
    return jsonify({'success': True})
```

### Run ML Model
```python
import joblib

model = joblib.load('model.pkl')

@app.route('/api/process', methods=['POST'])
def process():
    data = request.get_json()
    
    if data['type'] == 'job_evaluation':
        # Get features
        features = extract_features(data['resume_data'], data['job'])
        
        # Predict
        prediction = model.predict([features])
        
        return jsonify({
            'success': True,
            'data': {'prediction': float(prediction[0])}
        })
```

### Send to Another Service
```python
import requests

@app.route('/api/process', methods=['POST'])
def process():
    data = request.get_json()
    
    # Forward to your ML service
    response = requests.post(
        'https://your-ml-service.com/analyze',
        json=data
    )
    
    return jsonify(response.json())
```

---

## 📚 Full Documentation

For complete details, see:
- **[INTEGRATION_SUMMARY.md](./INTEGRATION_SUMMARY.md)** - What was implemented
- **[API_INTEGRATION_GUIDE.md](./API_INTEGRATION_GUIDE.md)** - Complete guide
- **[EXTERNAL_ENDPOINT_CONFIG.md](./EXTERNAL_ENDPOINT_CONFIG.md)** - Payload details
- **[example-server/README.md](./example-server/README.md)** - Server setup

---

## 🐛 Troubleshooting

### "Connection refused"
- Make sure your endpoint is running
- Check the URL in `.env.local`
- Try `curl http://localhost:5001/` to verify

### "No data received"
- Check environment variable is set: `cat .env.local | grep EXTERNAL`
- Restart Next.js after changing `.env.local`
- Check browser console for errors

### "CORS error"
- Add CORS headers to your endpoint
- For Flask: `pip install flask-cors`, then `CORS(app)`
- For Express: `npm install cors`, then `app.use(cors())`

### "401 Unauthorized"
- Check `EXTERNAL_MODEL_API_KEY` matches
- Remove API key temporarily to test
- Verify Authorization header format

---

## 💡 Tips

1. **Start with Example Server** - Get familiar with the data structure
2. **Check Console Logs** - Both server and browser show useful info
3. **Test Incrementally** - Upload resume → Check logs → Iterate
4. **Use Type Definitions** - Import from `types/external-api.ts`
5. **Handle Errors Gracefully** - App continues even if endpoint fails

---

## 🎉 Next Steps

Now that data is flowing:

1. **Explore Data Structure** - See what fields are available
2. **Add Your Logic** - Implement your ML models
3. **Store Data** - Add database integration
4. **Return Custom Data** - Send insights back to frontend
5. **Deploy** - Move to production endpoint

---

## ⚡ Production Checklist

Before going live:

- [ ] Use HTTPS endpoint
- [ ] Add authentication (API key)
- [ ] Implement rate limiting
- [ ] Add input validation
- [ ] Set up error monitoring
- [ ] Add logging
- [ ] Configure CORS properly
- [ ] Test with various resumes
- [ ] Set up database
- [ ] Add backup/redundancy

---

**You're all set!** Start the example server and upload a resume to see the magic happen. 🚀

