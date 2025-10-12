# Flask CORS Setup Guide

## Problem
The frontend is getting a "Failed to fetch" error when trying to send data to your Flask backend. This is due to CORS (Cross-Origin Resource Sharing) restrictions.

## Why OPTIONS Request Appears
Browsers send an OPTIONS request (preflight request) before making certain types of requests to different origins. This is normal behavior for:
- POST requests with JSON content
- Requests with custom headers
- Cross-origin requests

## Solution: Configure CORS in Flask

### Option 1: Using flask-cors (Recommended)

1. **Install flask-cors**:
   ```bash
   pip install flask-cors
   ```

2. **Update your Flask app**:
   ```python
   from flask import Flask, request, jsonify
   from flask_cors import CORS

   app = Flask(__name__)
   CORS(app)  # This enables CORS for all routes

   @app.route('/api/getData', methods=['POST', 'OPTIONS'])
   def get_data():
       if request.method == 'OPTIONS':
           # Handle preflight request
           return '', 200
       
       # Handle your actual POST request
       data = request.get_json()
       print("Received data:", data)
       
       # Your processing logic here
       
       return jsonify({"status": "success", "message": "Data received"})

   if __name__ == '__main__':
       app.run(host='0.0.0.0', port=5001, debug=True)
   ```

### Option 2: Manual CORS Headers

If you prefer not to use flask-cors, add these headers manually:

```python
from flask import Flask, request, jsonify
from flask import make_response

app = Flask(__name__)

@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

@app.route('/api/getData', methods=['POST', 'OPTIONS'])
def get_data():
    if request.method == 'OPTIONS':
        return '', 200
    
    # Handle your actual POST request
    data = request.get_json()
    print("Received data:", data)
    
    # Your processing logic here
    
    return jsonify({"status": "success", "message": "Data received"})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
```

### Option 3: Specific Origin (More Secure)

If you want to allow only your frontend domain:

```python
from flask_cors import CORS

app = Flask(__name__)
CORS(app, origins=['http://localhost:3000', 'http://localhost:3001', 'http://10.0.0.50:3000'])
```

## Testing the Fix

1. **Update your Flask app** with one of the CORS configurations above
2. **Restart your Flask server**
3. **Test the frontend** - the error should be resolved

## Expected Flow

1. Browser sends OPTIONS request (preflight)
2. Flask responds with CORS headers
3. Browser sends actual POST request
4. Flask processes the request and responds

## Debugging Tips

- Check browser Network tab to see both OPTIONS and POST requests
- Check Flask console for incoming requests
- Ensure Flask server is running on `0.0.0.0:5001` (not just `127.0.0.1:5001`)

## Common Issues

- **Port binding**: Make sure Flask is accessible from other machines on the network
- **Firewall**: Ensure port 5001 is not blocked
- **Host binding**: Use `host='0.0.0.0'` to accept connections from any IP

The frontend is already configured correctly - the issue is on the Flask backend side.
