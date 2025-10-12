# ResuMatch V2 - AI-Powered Career Matching

A beautiful, modern resume and job matching application built from scratch with React, Next.js, Gemini 2.0 Flash, and Tavily API.

## ✨ Features

- **🎯 AI Resume Analysis** - Upload PDF resumes and get instant AI-powered analysis using Gemini 2.0 Flash
- **💼 Smart Job Matching** - Search for jobs with Tavily and get real-time opportunities
- **📊 Match Scoring** - AI-powered compatibility scoring between your resume and job descriptions
- **🎨 Beautiful UI** - Modern gradient-based design with smooth animations
- **🔌 External API Integration** - Expose all user data to your own ML models via REST API
- **⚡ Flexible Architecture** - Works standalone or integrated with external backends

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- API keys for:
  - Gemini AI (Google)
  - Tavily

### Installation

1. **Navigate to the project:**
   ```bash
   cd /Users/shantanu/Weave-Hackathon/resumatch-v2
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   ```
   http://localhost:3000
   ```

## 🎨 UI Design

### Design Philosophy
- **Clean & Modern** - Gradient backgrounds, smooth animations, glassmorphism effects
- **User-Friendly** - Clear step-by-step workflow with visual progress indicators
- **Responsive** - Works beautifully on desktop and mobile devices
- **Accessible** - Semantic HTML, keyboard navigation, screen reader friendly

### Color Palette
- Primary Gradient: Blue (#3B82F6) to Purple (#9333EA)
- Background: Light blue/indigo/purple gradient
- Accent: Green (#10B981), Yellow (#F59E0B)
- Text: Gray scale for hierarchy

## 🔧 Technical Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **AI Integration:**
  - Gemini 2.0 Flash (Google Generative AI)
- **Job Search:** Tavily API
- **PDF Processing:** PDF.js

## 📱 How It Works

### Step 1: Select Target Role
Choose from common tech roles:
- Frontend Developer
- Backend Developer
- Full Stack Developer
- DevOps Engineer
- Data Scientist
- Product Manager

### Step 2: Upload Resume
- Drag and drop or click to upload PDF
- AI extracts text using PDF.js
- Gemini analyzes and structures the data

### Step 3: Review Analysis
See your:
- Extracted skills
- Years of experience
- Education background
- Professional summary

### Step 4: Browse Jobs
- AI searches Tavily for matching opportunities
- View job title, company, location, and description
- Check skills required for each role
- Click "Check Match" to get AI compatibility score

## 🤖 AI Features

### Resume Parsing (Gemini 2.0 Flash)
```typescript
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
```
- Extracts structured data from resume text
- Identifies skills, experience, education
- Generates professional summary

### Job Matching
- Compares resume skills with job requirements
- Calculates percentage match (0-100%)
- Provides match quality assessment


## 📂 Project Structure

```
resumatch-v2/
├── app/
│   ├── api/                     # API routes for external integration
│   │   ├── process-resume/
│   │   │   └── route.ts         # Resume & job data endpoint
│   │   └── evaluate-match/
│   │       └── route.ts         # Evaluation endpoint
│   ├── components/
│   │   └── ResuMatchApp.tsx    # Main application component
│   ├── globals.css              # Global styles + animations
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Home page
├── types/
│   └── external-api.ts          # TypeScript types for API payloads
├── example-server/              # Example Flask server for testing
│   ├── server.py                # Working example endpoint
│   ├── requirements.txt
│   └── README.md
├── scripts/
│   └── test-external-endpoint.ts # Testing script
├── .env.local                   # API keys (not in git)
├── API_INTEGRATION_GUIDE.md     # Complete integration guide
├── EXTERNAL_ENDPOINT_CONFIG.md  # Endpoint configuration details
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

## 🔑 Environment Variables

Create `.env.local` with:

```env
# Required - AI and Search APIs
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_key_here
NEXT_PUBLIC_TAVILY_API_KEY=your_tavily_key_here

# Optional - External Model Integration
EXTERNAL_MODEL_ENDPOINT=https://your-endpoint.com/api/process
EXTERNAL_EVALUATION_ENDPOINT=https://your-endpoint.com/api/evaluate
EXTERNAL_MODEL_API_KEY=your_external_api_key
```

> **📘 New Feature:** External endpoint integration allows you to send all user data to your own backend/ML model for processing. See [API Integration Guide](./API_INTEGRATION_GUIDE.md) for details.

## 🎯 Key Components

### ResuMatchApp Component
Main application with 4 steps:
1. Role selection
2. Resume upload
3. Analysis review
4. Job listings

**Features:**
- State management with React hooks
- Direct API calls to Gemini and Tavily
- PDF parsing with PDF.js
- Match score calculation

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm run build
vercel --prod
```

### Environment Variables
Set API keys in Vercel dashboard:
- `NEXT_PUBLIC_GEMINI_API_KEY`
- `NEXT_PUBLIC_TAVILY_API_KEY`

## 📊 Performance

- **Initial Load:** <2s
- **Resume Parsing:** 2-4s (Gemini AI)
- **Job Search:** 1-3s (Tavily API)
- **Match Calculation:** 1-2s (Gemini AI)

## 🔒 Security

- ✅ API keys in environment variables
- ✅ No sensitive data stored
- ✅ Client-side PDF processing
- ✅ HTTPS for all API calls

## 🐛 Troubleshooting

### PDF Upload Issues
- Make sure file is actually a PDF
- Check file size (< 10MB recommended)
- Try a text-based PDF (not scanned images)

### API Errors
- Verify API keys in `.env.local`
- Check API key permissions
- Ensure API quotas not exceeded

### Build Errors
- Run `npm install` to ensure all dependencies
- Clear `.next` folder: `rm -rf .next`
- Restart dev server

## 🎨 Customization

### Change Colors
Edit `tailwind.config.ts`:
```typescript
theme: {
  extend: {
    colors: {
      primary: '#your-color',
      // ...
    }
  }
}
```

### Modify AI Prompts
Edit prompts in `ResuMatchApp.tsx`:
- `parseResume()` function
- `calculateMatch()` function

### Add More Roles
Update role list in Step 1:
```typescript
const roles = ["Your Custom Role", ...];
```

## 📝 License

MIT License - feel free to use for your projects!

## 🔌 External API Integration

ResuMatch can send all user data to your external endpoint for custom processing, ML models, or storage.

### Quick Setup

1. **Set environment variable:**
   ```env
   EXTERNAL_MODEL_ENDPOINT=https://your-endpoint.com/api/process
   ```

2. **Test with example server:**
   ```bash
   cd example-server
   pip install -r requirements.txt
   python server.py
   ```

3. **Configure .env.local:**
   ```env
   EXTERNAL_MODEL_ENDPOINT=http://localhost:5000/api/process
   ```

### Data Flow

The app automatically sends data at three key moments:

1. **Resume Parsed** - Structured resume data + raw text
2. **Job Search** - Found jobs + user profile
3. **Job Evaluation** - Detailed match analysis + scores

### Documentation

- **[API Integration Guide](./API_INTEGRATION_GUIDE.md)** - Complete setup guide
- **[External Endpoint Config](./EXTERNAL_ENDPOINT_CONFIG.md)** - Payload details
- **[Example Server](./example-server/README.md)** - Working Flask example
- **[Type Definitions](./types/external-api.ts)** - TypeScript types

### Test Your Integration

```bash
# Run test script
npx tsx scripts/test-external-endpoint.ts

# Or test manually
curl -X POST http://localhost:5000/api/process \
  -H "Content-Type: application/json" \
  -d '{"type":"resume_parsed",...}'
```

## 🤝 Contributing

This is a hackathon project, but contributions welcome!

## 🎉 Credits

Built with:
- Next.js & React
- Tailwind CSS
- Google Gemini AI
- Tavily API
- PDF.js

---

**Made with ❤️ for the Weave Hackathon**

🚀 **Live URL:** http://localhost:3000 (local)

📧 **Questions?** Ask the AI chatbot in the app!
