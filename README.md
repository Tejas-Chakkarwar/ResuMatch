# ResuMatch - AI Resume Optimizer

A beautiful, modern web application that helps job seekers optimize their resumes and find matching job opportunities using AI.

## Features

✨ **Smart Resume Upload** - Drag & drop or browse to upload your resume (PDF, DOC, DOCX)

🎯 **Job Matching** - Get AI-powered job recommendations based on your resume

🎨 **Job Preferences** - Select target role and job type (internship/full-time) for personalized matches

💡 **Resume Improvement** - Receive personalized suggestions to enhance your resume

🌟 **Modern UI** - Beautiful, responsive design with smooth animations

## How to Use

1. Open `index.html` in your web browser
2. **Select your target role** (Frontend, Backend, DevOps, etc.) - Required
3. **Choose job type** (Internship or Full-Time) - Required
4. (Optional) Enter a job application link
5. Upload your resume by dragging & dropping or clicking to browse
6. Click "Analyze Resume" to see matching jobs
7. Browse through the recommended jobs with match percentages
8. Click "Improve Resume" to get AI-powered suggestions
9. Export suggestions or apply them to optimize your resume

## Technology Stack

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with animations and gradients
- **Vanilla JavaScript** - No frameworks, pure JS for interactions
- **Tavily API** - Real-time job search and parsing from multiple job boards
- **Mock Data** - Fallback data when API is not configured

## File Structure

```
├── index.html      # Main HTML structure
├── styles.css      # All styling and animations
├── script.js       # JavaScript functionality and Tavily integration
├── config.js       # API configuration (add your Tavily API key here)
├── .gitignore      # Git ignore file
└── README.md       # Project documentation
```

## Setup Instructions

### Option 1: Use Mock Data (No Setup Required)
The app works out of the box with mock data. Just open `index.html` in your browser!

### Option 2: Connect to Tavily API (Recommended)

**📖 See [TAVILY_SETUP.md](TAVILY_SETUP.md) for detailed setup instructions**

1. **Get Tavily API Key**
   - Visit [https://tavily.com](https://tavily.com)
   - Sign up for a free account
   - Get your API key from the dashboard

2. **Configure the App**
   - Open `config.js`
   - Replace `YOUR_TAVILY_API_KEY_HERE` with your actual API key
   - Set `USE_MOCK_DATA: false` to enable real job search

3. **Run the App**
   - Open `index.html` in your browser
   - Check the footer status indicator:
     - 🟡 Yellow dot = Using Mock Data
     - 🟢 Green dot = Tavily API Connected
   - The app will now fetch real job postings from:
     - LinkedIn Jobs
     - Indeed
     - Glassdoor
     - Monster
     - Dice
     - SimplyHired

### Tavily Integration Features

✅ **Real-time Job Search** - Fetches current job postings based on your preferences

✅ **Smart Filtering** - Automatically filters out:
- Category pages (e.g., "1000+ jobs")
- Search result pages
- Generic job listing pages
- Only shows actual individual job postings

✅ **Smart Parsing** - Automatically extracts:
- Clean job titles (removes site names)
- Actual company names (from Greenhouse, Lever, Workday, etc.)
- Locations
- Salary ranges (when available)
- Required skills/technologies
- Work type (Remote/Hybrid/On-site)

✅ **Clickable Links** - "Apply Now" button opens actual job posting in new tab

✅ **Fallback Support** - Gracefully falls back to mock data if no actual postings found

### How the Job Search Works

1. **Query Construction**: Builds specific query like "Frontend Developer full time position at specific company apply now 2024"
2. **API Call**: Tavily searches the web for matching job postings
3. **Smart Filtering**: Removes category pages and keeps only individual job postings
4. **Data Extraction**: Parses company names, locations, salaries, skills from content
5. **Display**: Shows up to 10 clean, actionable job opportunities

**Note**: Check the browser console (F12 → Console) to see filtering statistics like "Filtered 15 results down to 8 actual job postings"

## Features in Detail

### Job Preferences (Mandatory)
- **Target Role Selection**: Choose from 11+ roles including:
  - Frontend Developer
  - Backend Developer
  - Full Stack Developer
  - DevOps Engineer
  - Mobile Developer
  - Data Scientist
  - Machine Learning Engineer
  - Cloud Architect
  - UI/UX Designer
  - QA Engineer
  - Product Manager
- **Job Type Selection**: Internship or Full-Time with beautiful radio card UI
- Form validation ensures all preferences are selected before analysis

### Resume Upload
- Drag & drop support
- File type validation (PDF, DOC, DOCX)
- File size validation (max 10MB)
- Upload progress animation
- File preview with size display
- Easy file removal and re-upload

### Job Matching (Powered by Tavily)
- Real-time job search from multiple job boards
- Up to 10 relevant job postings per search
- Results personalized based on selected role and job type
- Each job shows:
  - Company name and logo
  - Job title and location
  - Match percentage (AI-calculated)
  - Salary range (when available)
  - Required skills/tags (auto-extracted)
  - Work type (Remote/Hybrid/On-site)
  - Direct link to job posting

### Resume Improvement
- 4 categories of suggestions:
  - Quantifiable achievements
  - Technical skills enhancement
  - Keyword optimization
  - Action verb improvements
- Export suggestions to text file
- Apply suggestions functionality (placeholder for ML backend)

## Future Enhancements

- 🔌 Backend integration for real ML model for resume analysis
- 📊 Advanced analytics dashboard
- ✅ ~~Real job API integration~~ (DONE - Using Tavily API)
- 💾 User account and saved searches
- 📧 Job alerts via email
- 🤝 LinkedIn integration
- 🎯 Better match scoring using actual resume content
- 🔍 Advanced filtering (salary range, experience level, etc.)
- 📍 Location-based search
- 💼 Application tracking system

## Browser Compatibility

Works on all modern browsers:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## License

MIT License - Feel free to use for your projects!