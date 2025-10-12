# 🚀 ResuMatch Setup Guide

## Step 1: Create Environment File

**Create the `.env.local` file in the `resumatch-v2` directory:**

```bash
cd /Users/tejaschakkarwar/Documents/Weave-Hackathon/resumatch-v2
touch .env.local
```

## Step 2: Add Environment Variables

**Open `.env.local` and add these variables:**

```env
# ==============================================
# REQUIRED API KEYS
# ==============================================

# Google Gemini API Key
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here

# Tavily API Key  
NEXT_PUBLIC_TAVILY_API_KEY=your_tavily_api_key_here

# ==============================================
# OPTIONAL: External Backend Integration
# ==============================================

# Your external ML model endpoint (optional)
# EXTERNAL_MODEL_ENDPOINT=http://localhost:5001/api/process

# Your external evaluation endpoint (optional)
# EXTERNAL_EVALUATION_ENDPOINT=http://localhost:5001/api/evaluate

# API key for your external endpoint (optional)
# EXTERNAL_MODEL_API_KEY=your_external_api_key
```

## Step 3: Get API Keys

### 🔑 Google Gemini API Key (Required)

1. **Go to**: https://makersuite.google.com/app/apikey
2. **Sign in** with your Google account
3. **Click** "Create API Key"
4. **Copy** the generated API key
5. **Replace** `your_gemini_api_key_here` in `.env.local`

### 🔑 Tavily API Key (Required)

1. **Go to**: https://tavily.com/
2. **Sign up** for a free account
3. **Go to** your dashboard
4. **Copy** your API key
5. **Replace** `your_tavily_api_key_here` in `.env.local`

## Step 4: Test Your Setup

```bash
# Restart the development server
npm run dev

# Open your browser to:
# http://localhost:3000
```

## Step 5: Optional - External Backend

If you want to use the example server:

```bash
# Terminal 1: Start example server
cd example-server
pip install flask flask-cors
python server.py

# Terminal 2: Update .env.local to include:
# EXTERNAL_MODEL_ENDPOINT=http://localhost:5001/api/process
```

## 🎯 What Each API Key Does

- **Gemini API**: Powers the AI resume analysis and job matching
- **Tavily API**: Provides real-time job search results
- **External Endpoint**: Optional backend for your own ML models

## 🔧 Troubleshooting

### App not working?
- Check that `.env.local` exists in the correct directory
- Verify API keys are correct (no extra spaces)
- Restart the development server after adding keys

### API errors?
- Check your API key quotas
- Verify keys are active and have permissions
- Check browser console for specific error messages

## ✅ Success Indicators

When everything is working:
- ✅ App loads at http://localhost:3000
- ✅ You can select a role (Step 1)
- ✅ You can upload a PDF resume (Step 2)
- ✅ AI analyzes your resume (Step 3)
- ✅ Job search works (Step 4)

---

**Need help?** Check the console logs or refer to the main README.md
