// Color palettes for company logos
const logoColors = [
    "linear-gradient(135deg, #667eea, #764ba2)",
    "linear-gradient(135deg, #f093fb, #f5576c)",
    "linear-gradient(135deg, #4facfe, #00f2fe)",
    "linear-gradient(135deg, #43e97b, #38f9d7)",
    "linear-gradient(135deg, #fa709a, #fee140)",
    "linear-gradient(135deg, #30cfd0, #330867)",
    "linear-gradient(135deg, #a8edea, #fed6e3)",
    "linear-gradient(135deg, #ff9a9e, #fecfef)",
    "linear-gradient(135deg, #ffecd2, #fcb69f)",
    "linear-gradient(135deg, #a1c4fd, #c2e9fb)"
];

// Mock job data (used when USE_MOCK_DATA is true)
const mockJobs = [
    {
        id: 1,
        title: "Senior Full Stack Developer",
        company: "TechCorp",
        location: "San Francisco, CA",
        salary: "$140k - $180k",
        match: 95,
        logo: "TC",
        logoColor: "linear-gradient(135deg, #667eea, #764ba2)",
        tags: ["React", "Node.js", "AWS", "TypeScript"],
        type: "Remote"
    },
    {
        id: 2,
        title: "Machine Learning Engineer",
        company: "AI Innovations",
        location: "New York, NY",
        salary: "$150k - $200k",
        match: 92,
        logo: "AI",
        logoColor: "linear-gradient(135deg, #f093fb, #f5576c)",
        tags: ["Python", "TensorFlow", "PyTorch", "ML"],
        type: "Hybrid"
    },
    {
        id: 3,
        title: "Frontend Developer",
        company: "DesignHub",
        location: "Austin, TX",
        salary: "$110k - $150k",
        match: 88,
        logo: "DH",
        logoColor: "linear-gradient(135deg, #4facfe, #00f2fe)",
        tags: ["React", "TypeScript", "CSS", "UI/UX"],
        type: "Remote"
    },
    {
        id: 4,
        title: "DevOps Engineer",
        company: "CloudScale",
        location: "Seattle, WA",
        salary: "$130k - $170k",
        match: 87,
        logo: "CS",
        logoColor: "linear-gradient(135deg, #43e97b, #38f9d7)",
        tags: ["Docker", "Kubernetes", "AWS", "CI/CD"],
        type: "On-site"
    },
    {
        id: 5,
        title: "Data Scientist",
        company: "DataDrive",
        location: "Boston, MA",
        salary: "$120k - $160k",
        match: 85,
        logo: "DD",
        logoColor: "linear-gradient(135deg, #fa709a, #fee140)",
        tags: ["Python", "SQL", "Machine Learning", "Statistics"],
        type: "Hybrid"
    },
    {
        id: 6,
        title: "Backend Engineer",
        company: "ServerPro",
        location: "Denver, CO",
        salary: "$125k - $165k",
        match: 83,
        logo: "SP",
        logoColor: "linear-gradient(135deg, #30cfd0, #330867)",
        tags: ["Node.js", "PostgreSQL", "GraphQL", "REST"],
        type: "Remote"
    },
    {
        id: 7,
        title: "Mobile Developer",
        company: "AppWorks",
        location: "Los Angeles, CA",
        salary: "$115k - $155k",
        match: 80,
        logo: "AW",
        logoColor: "linear-gradient(135deg, #a8edea, #fed6e3)",
        tags: ["React Native", "iOS", "Android", "Mobile"],
        type: "Remote"
    },
    {
        id: 8,
        title: "Cloud Architect",
        company: "SkyNet Solutions",
        location: "Chicago, IL",
        salary: "$160k - $210k",
        match: 78,
        logo: "SS",
        logoColor: "linear-gradient(135deg, #ff9a9e, #fecfef)",
        tags: ["AWS", "Azure", "Architecture", "Security"],
        type: "Hybrid"
    }
];

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const resumeUpload = document.getElementById('resumeUpload');
const uploadProgress = document.getElementById('uploadProgress');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const uploadedFile = document.getElementById('uploadedFile');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const removeFile = document.getElementById('removeFile');
const analyzeBtn = document.getElementById('analyzeBtn');
const uploadSection = document.getElementById('uploadSection');
const resultsSection = document.getElementById('resultsSection');
const jobsGrid = document.getElementById('jobsGrid');
const resultsCount = document.getElementById('resultsCount');
const improveBtn = document.getElementById('improveBtn');
const suggestionsModal = document.getElementById('suggestionsModal');
const closeModal = document.getElementById('closeModal');
const exportSuggestions = document.getElementById('exportSuggestions');
const applySuggestions = document.getElementById('applySuggestions');
const targetRole = document.getElementById('targetRole');
const jobTypeInputs = document.querySelectorAll('input[name="jobType"]');

let uploadedResume = null;
let selectedJobType = null;
let selectedRole = null;
let fetchedJobs = [];

// Update API status indicator
function updateAPIStatus() {
    const apiStatus = document.getElementById('apiStatus');
    const statusDot = apiStatus.querySelector('.status-dot');
    const statusText = apiStatus.querySelector('.status-text');
    
    if (typeof CONFIG === 'undefined' || CONFIG.USE_MOCK_DATA || !CONFIG.TAVILY_API_KEY || CONFIG.TAVILY_API_KEY === 'YOUR_TAVILY_API_KEY_HERE') {
        statusDot.classList.add('mock');
        statusDot.classList.remove('live');
            statusText.textContent = 'Demo Mode';
    } else {
        statusDot.classList.add('live');
        statusDot.classList.remove('mock');
            statusText.textContent = 'Live Jobs';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateAPIStatus();
});

// Validation function
function validateForm() {
    const hasResume = uploadedResume !== null;
    const hasRole = targetRole.value !== '';
    const hasJobType = selectedJobType !== null;
    
    analyzeBtn.disabled = !(hasResume && hasRole && hasJobType);
}

// Target role change handler
targetRole.addEventListener('change', (e) => {
    selectedRole = e.target.value;
    validateForm();
    
    // Add animation
    targetRole.parentElement.classList.add('valid-input');
});

// Job type change handler
jobTypeInputs.forEach(input => {
    input.addEventListener('change', (e) => {
        selectedJobType = e.target.value;
        validateForm();
    });
});

// Upload area click handler
uploadArea.addEventListener('click', () => {
    if (!uploadedResume) {
        resumeUpload.click();
    }
});

// Drag and drop handlers
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFileUpload(files[0]);
    }
});

// File input change handler
resumeUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        handleFileUpload(file);
    }
});

// Handle file upload
function handleFileUpload(file) {
    // Validate file type
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
        alert('Please upload a PDF, DOC, or DOCX file.');
        return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        alert('File is too large. Please upload a file smaller than 10MB.');
        return;
    }

    // Show upload progress
    const uploadContent = uploadArea.querySelector('.upload-content');
    uploadContent.style.display = 'none';
    uploadProgress.style.display = 'block';

    // Simulate upload progress
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress > 100) {
            progress = 100;
        }
        
        progressFill.style.width = progress + '%';
        progressText.textContent = `Uploading ${Math.round(progress)}%`;
        
        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                // Hide upload area and show uploaded file
                uploadArea.style.display = 'none';
                uploadedFile.style.display = 'flex';
                
                // Display file info
                fileName.textContent = file.name;
                fileSize.textContent = formatFileSize(file.size);
                
                uploadedResume = file;
                
                // Store file info for evaluation reports
                window.uploadedFileName = file.name;
                window.resumeAnalyzedAt = new Date().toISOString();
                
                // Show parsing status UI
                showParsingStatus();
                
                // Parse resume with Gemini
                parseResumeWithGemini(file).then(result => {
                    if (result) {
                        console.log('✓ Resume parsed successfully by Gemini AI');
                    }
                });
                
                validateForm();
            }, 500);
        }
    }, 100);
}

// Parse resume using Gemini API
async function parseResumeWithGemini(file) {
    // Check if Gemini API is configured
    if (typeof CONFIG === 'undefined' || !CONFIG.GEMINI_API_KEY || CONFIG.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
        console.log('Gemini API not configured. Skipping resume parsing.');
        updateParsingStatus('complete', 0, 'API not configured');
        return null;
    }

    try {
        console.log('📄 Starting text extraction from file...');
        console.log('File type:', file.type);
        console.log('File size:', formatFileSize(file.size));
        updateParsingStep(1, 'active');
        
        // Read file as text (uses PDF.js for PDFs)
        let text;
        try {
            text = await extractTextFromFile(file);
            console.log('✓ Extraction completed successfully');
        } catch (extractError) {
            console.error('Extraction failed:', extractError);
            updateParsingStatus('error', 0, 'Text extraction failed');
            showNotification('Failed to extract text from file', 'error');
            return null;
        }
        
        if (!text || text.length < 50) {
            console.warn('Could not extract meaningful text from file');
            console.warn('Text length:', text?.length || 0);
            updateParsingStatus('error', 0, 'No text found');
            showNotification('No readable text found in file', 'error');
            return null;
        }
        
        console.log(`✓ Text extracted: ${text.length} characters`);
        updateParsingStep(1, 'complete');
        updateTextLength(text.length);
        
        // Small delay for UX
        await new Promise(resolve => setTimeout(resolve, 500));
        
        console.log('🤖 Sending to Gemini AI for analysis...');
        updateParsingStep(2, 'active');

        // Call Gemini API to parse resume
        const prompt = `Analyze this resume and extract key information in JSON format:

Resume text:
${text}

Extract and return a JSON object with the following structure:
{
  "skills": ["skill1", "skill2", ...],
  "experience_years": number,
  "education": ["degree1", "degree2", ...],
  "summary": "brief professional summary",
  "strengths": ["strength1", "strength2", ...],
  "suggestions": ["improvement1", "improvement2", ...]
}

Focus on technical skills, years of experience, education level, and provide actionable suggestions for improvement.`;

        const response = await fetch(`${CONFIG.GEMINI_API_URL}?key=${CONFIG.GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 2048,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();
        const parsedText = data.candidates[0].content.parts[0].text;
        
        // Extract JSON from markdown code blocks if present
        let jsonText = parsedText;
        const jsonMatch = parsedText.match(/```json\n([\s\S]*?)\n```/);
        if (jsonMatch) {
            jsonText = jsonMatch[1];
        } else {
            // Try to find JSON object in the response
            const objectMatch = parsedText.match(/\{[\s\S]*\}/);
            if (objectMatch) {
                jsonText = objectMatch[0];
            }
        }
        
        const resumeData = JSON.parse(jsonText);
        console.log('✓ Resume parsed successfully by Gemini!');
        console.log('📊 Extracted data:', {
            skills: resumeData.skills?.length || 0,
            experience: resumeData.experience_years,
            suggestions: resumeData.suggestions?.length || 0
        });
        
        updateParsingStep(2, 'complete');
        await new Promise(resolve => setTimeout(resolve, 300));
        updateParsingStep(3, 'active');
        await new Promise(resolve => setTimeout(resolve, 500));
        updateParsingStep(3, 'complete');
        
        // Store parsed data globally for use in job matching
        window.parsedResume = resumeData;
        
        // Update UI with results
        updateParsingResults(resumeData);
        updateParsingStatus('complete', resumeData.skills?.length || 0);
        
        // Show success notification
        showNotification('Resume analyzed by AI! ✓', 'success');
        
        return resumeData;
        
    } catch (error) {
        console.error('Error parsing resume with Gemini:', error);
        updateParsingStatus('error', 0, error.message);
        return null;
    }
}

// Show parsing status UI
function showParsingStatus() {
    const parsingStatus = document.getElementById('parsingStatus');
    if (parsingStatus) {
        parsingStatus.style.display = 'block';
        // Reset all steps
        document.querySelectorAll('.parsing-step').forEach(step => {
            step.classList.remove('active', 'complete');
        });
        document.getElementById('parsingResults').style.display = 'none';
        document.getElementById('parsingBadge').textContent = 'Analyzing...';
        document.getElementById('parsingBadge').className = 'parsing-badge';
    }
}

// Update parsing step status
function updateParsingStep(stepNumber, status) {
    const step = document.getElementById(`step${stepNumber}`);
    if (step) {
        step.classList.remove('active', 'complete');
        if (status === 'active') {
            step.classList.add('active');
        } else if (status === 'complete') {
            step.classList.add('complete');
        }
    }
}

// Update text length display
function updateTextLength(length) {
    const textLengthEl = document.getElementById('textLength');
    if (textLengthEl) {
        textLengthEl.textContent = `${length.toLocaleString()} chars`;
    }
}

// Update parsing results
function updateParsingResults(data) {
    const resultsDiv = document.getElementById('parsingResults');
    if (!resultsDiv) return;
    
    document.getElementById('skillsCount').textContent = data.skills?.length || 0;
    document.getElementById('experienceYears').textContent = data.experience_years 
        ? `${data.experience_years} years` 
        : 'Not specified';
    document.getElementById('suggestionsCount').textContent = data.suggestions?.length || 0;
    
    resultsDiv.style.display = 'grid';
}

// Update overall parsing status
function updateParsingStatus(status, skillsCount = 0, message = '') {
    const badge = document.getElementById('parsingBadge');
    if (!badge) return;
    
    badge.classList.remove('complete', 'error');
    
    if (status === 'complete') {
        badge.classList.add('complete');
        badge.textContent = '✓ Complete';
    } else if (status === 'error') {
        badge.classList.add('error');
        badge.textContent = '✗ Error';
    }
}

// Extract text from file (PDF, DOC, DOCX)
async function extractTextFromFile(file) {
    const fileType = file.type;
    console.log('Extracting text from file type:', fileType);
    
    try {
        if (fileType === 'application/pdf') {
            console.log('Detected PDF file, using PDF.js...');
            return await extractTextFromPDF(file);
        } else if (fileType === 'application/msword' || 
                   fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            console.log('Detected Word document...');
            return await extractTextFromWord(file);
        } else {
            console.log('Unknown file type, attempting plain text read...');
            // Fallback: try to read as plain text
            return await readAsText(file);
        }
    } catch (error) {
        console.error('❌ Error in extractTextFromFile:', error);
        throw error; // Re-throw to be caught by caller
    }
}

// Extract text from PDF using PDF.js
async function extractTextFromPDF(file) {
    console.log('📖 Starting PDF extraction...');
    
    // Check if PDF.js is loaded
    if (typeof pdfjsLib === 'undefined') {
        console.error('PDF.js library not loaded!');
        throw new Error('PDF.js library not loaded. Please refresh the page.');
    }
    
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = async function(e) {
            try {
                console.log('📄 File loaded into memory, parsing PDF...');
                const typedArray = new Uint8Array(e.target.result);
                
                // Load PDF document
                console.log('Loading PDF document...');
                const loadingTask = pdfjsLib.getDocument(typedArray);
                const pdf = await loadingTask.promise;
                console.log(`PDF loaded! Pages: ${pdf.numPages}`);
                
                let fullText = '';
                
                // Extract text from each page
                for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                    console.log(`Extracting page ${pageNum}/${pdf.numPages}...`);
                    const page = await pdf.getPage(pageNum);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items.map(item => item.str).join(' ');
                    fullText += pageText + '\n\n';
                }
                
                console.log(`✓ PDF extraction complete! Text length: ${fullText.length} characters`);
                
                if (fullText.length < 50) {
                    console.warn('Warning: Very little text extracted. PDF might be image-based or empty.');
                }
                
                resolve(fullText);
                
            } catch (error) {
                console.error('❌ Error parsing PDF:', error);
                reject(error);
            }
        };
        
        reader.onerror = function(e) {
            console.error('❌ Error reading file:', e);
            reject(e);
        };
        
        console.log('Reading file as ArrayBuffer...');
        reader.readAsArrayBuffer(file);
    });
}

// Extract text from Word documents (basic implementation)
async function extractTextFromWord(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            // Note: This is a simplified version. For better Word parsing, use mammoth.js
            // For now, we'll try to read basic text
            const text = e.target.result;
            
            // Try to extract readable text (basic approach)
            const cleanText = text.replace(/[^\x20-\x7E\n]/g, ' ').trim();
            
            if (cleanText.length > 50) {
                console.log('Word document text extracted. Length:', cleanText.length);
                resolve(cleanText);
            } else {
                console.warn('Could not extract meaningful text from Word document');
                resolve('Unable to extract text from Word document. Please use PDF format for best results.');
            }
        };
        
        reader.onerror = function(e) {
            reject(e);
        };
        
        reader.readAsText(file);
    });
}

// Read file as plain text
async function readAsText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            resolve(e.target.result);
        };
        
        reader.onerror = function(e) {
            reject(e);
        };
        
        reader.readAsText(file);
    });
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Remove file handler
removeFile.addEventListener('click', () => {
    uploadedResume = null;
    uploadedFile.style.display = 'none';
    uploadArea.style.display = 'block';
    
    const uploadContent = uploadArea.querySelector('.upload-content');
    uploadContent.style.display = 'block';
    uploadProgress.style.display = 'none';
    progressFill.style.width = '0%';
    
    // Hide parsing status
    const parsingStatus = document.getElementById('parsingStatus');
    if (parsingStatus) {
        parsingStatus.style.display = 'none';
    }
    
    // Clear parsed data
    window.parsedResume = null;
    
    validateForm();
    resumeUpload.value = '';
});

// Analyze button handler
analyzeBtn.addEventListener('click', () => {
    // Validate one more time before submitting
    if (!selectedRole || !selectedJobType || !uploadedResume) {
        alert('Missing info! Need:\n• Target role\n• Job type\n• Resume file');
        return;
    }
    
    // Add loading state
    analyzeBtn.innerHTML = `
        <span class="loading">Searching...</span>
        <svg class="loading" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 3V7M10 13V17M17 10H13M7 10H3M14.95 14.95L12.12 12.12M7.88 7.88L5.05 5.05M14.95 5.05L12.12 7.88M7.88 12.12L5.05 14.95" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
    `;
    analyzeBtn.disabled = true;

    // Fetch jobs from Tavily or use mock data
    fetchJobPostings()
        .then(jobs => {
            fetchedJobs = jobs;
            
            // Hide upload section and show results
            uploadSection.style.display = 'none';
            resultsSection.style.display = 'block';
            
            // Display jobs
            displayJobs();
            
            // Show notification about data source
            const isUsingMock = jobs === mockJobs || jobs.length === mockJobs.length;
            if (isUsingMock && !CONFIG.USE_MOCK_DATA) {
                console.warn('Using mock data as fallback - no actual job postings found');
            }
            
            // Scroll to results
            resultsSection.scrollIntoView({ behavior: 'smooth' });
            
            // Reset button state
            analyzeBtn.innerHTML = `
                <span>Find Jobs Now</span>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M5 10H15M15 10L11 6M15 10L11 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `;
        })
        .catch(error => {
            console.error('Error fetching jobs:', error);
            alert('Connection failed. Showing demo jobs.');
            fetchedJobs = mockJobs;
            
            // Hide upload section and show results
            uploadSection.style.display = 'none';
            resultsSection.style.display = 'block';
            
            // Display jobs
            displayJobs();
            
            // Scroll to results
            resultsSection.scrollIntoView({ behavior: 'smooth' });
            
            // Reset button state
            analyzeBtn.innerHTML = `
                <span>Find Jobs Now</span>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M5 10H15M15 10L11 6M15 10L11 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `;
            analyzeBtn.disabled = false;
        });
});

// Fetch job postings using Tavily API
async function fetchJobPostings() {
    // Check if we should use mock data
    if (typeof CONFIG === 'undefined' || CONFIG.USE_MOCK_DATA || !CONFIG.TAVILY_API_KEY || CONFIG.TAVILY_API_KEY === 'YOUR_TAVILY_API_KEY_HERE') {
        console.log('Using mock data. To use Tavily API, add your API key in config.js');
        return new Promise((resolve) => {
            setTimeout(() => resolve(mockJobs), 2000);
        });
    }
    
    try {
        // Build search query based on user preferences
        const roleNames = {
            'frontend': 'Frontend Developer',
            'backend': 'Backend Developer',
            'fullstack': 'Full Stack Developer',
            'devops': 'DevOps Engineer',
            'mobile': 'Mobile Developer',
            'data-science': 'Data Scientist',
            'ml-engineer': 'Machine Learning Engineer',
            'cloud-architect': 'Cloud Architect',
            'ui-ux': 'UI/UX Designer',
            'qa': 'QA Engineer',
            'product-manager': 'Product Manager'
        };
        
        const jobTypeQuery = selectedJobType === 'internship' ? 'internship position' : 'full time position';
        const roleQuery = roleNames[selectedRole] || selectedRole;
        
        // More specific query to get actual job postings
        const searchQuery = `${roleQuery} ${jobTypeQuery} at specific company apply now 2024`;
        
        console.log('Searching Tavily for:', searchQuery);
        
        // Call Tavily API
        const response = await fetch(CONFIG.TAVILY_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                api_key: CONFIG.TAVILY_API_KEY,
                query: searchQuery,
                search_depth: CONFIG.SEARCH_DEPTH,
                max_results: CONFIG.MAX_RESULTS,
                include_answer: true
                // Removed include_domains to get broader, more specific results
            })
        });
        
        if (!response.ok) {
            throw new Error(`Tavily API error: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Tavily response:', data);
        
        // Parse Tavily results into job format
        return parseTavilyResults(data.results);
        
    } catch (error) {
        console.error('Error fetching from Tavily:', error);
        throw error;
    }
}

// Parse Tavily search results into job card format
function parseTavilyResults(results) {
    if (!results || results.length === 0) {
        return mockJobs;
    }
    
    // Filter out category/search pages
    const filteredResults = results.filter(result => {
        const title = result.title.toLowerCase();
        const url = result.url.toLowerCase();
        
        // Exclude if it's clearly a category/search page
        const isCategoryPage = 
            title.includes('jobs, employment') ||
            title.includes('job search') ||
            title.includes('search results') ||
            title.includes('browse jobs') ||
            title.includes('find jobs') ||
            title.includes('- indeed') && !url.includes('/viewjob') ||
            title.includes('job listings') ||
            url.includes('/jobs/search') ||
            url.includes('/jobs?') ||
            url.includes('browse-jobs') ||
            // Check if title is just a generic category
            /^\d+\+?\s+\w+.*jobs/i.test(title);
            
        return !isCategoryPage;
    });
    
    console.log(`Filtered ${results.length} results down to ${filteredResults.length} actual job postings`);
    
    // If we filtered out everything, fall back to mock data
    if (filteredResults.length === 0) {
        console.warn('No actual job postings found, using mock data');
        return mockJobs;
    }
    
    return filteredResults.slice(0, 10).map((result, index) => {
        // Extract company name from URL or title
        let company = 'Company';
        let location = 'Remote';
        let salary = 'Competitive';
        let workType = 'Remote';
        
        // Try to extract actual company name from title or content
        // Look for patterns like "Company Name hiring" or "at Company Name"
        const companyPatterns = [
            /(?:at|@)\s+([A-Z][a-zA-Z0-9\s&.,-]+?)(?:\s+[-|•]|\s+is|\s+hiring|\s+seeks|$)/,
            /([A-Z][a-zA-Z0-9\s&.,-]+?)\s+(?:is hiring|seeks|hiring|looking for)/i,
            /^([A-Z][a-zA-Z0-9\s&.,-]+?)\s+[-:]/, // Company name at start of title
        ];
        
        for (const pattern of companyPatterns) {
            const match = result.title.match(pattern) || result.content?.match(pattern);
            if (match && match[1] && match[1].length < 50) {
                company = match[1].trim();
                break;
            }
        }
        
        // Fallback: extract from URL
        if (company === 'Company') {
            if (result.url.includes('greenhouse.io')) {
                const match = result.url.match(/boards\.greenhouse\.io\/([^/]+)/);
                if (match) company = match[1].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            } else if (result.url.includes('lever.co')) {
                const match = result.url.match(/jobs\.lever\.co\/([^/]+)/);
                if (match) company = match[1].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            } else if (result.url.includes('workday.com')) {
                const match = result.url.match(/([a-z0-9-]+)\.wd\d+\.myworkdayjobs\.com/);
                if (match) company = match[1].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            } else {
                // Generic domain extraction
                const urlParts = new URL(result.url).hostname.split('.');
                company = urlParts[0] === 'www' ? urlParts[1] : urlParts[0];
                company = company.charAt(0).toUpperCase() + company.slice(1);
            }
        }
        
        // Extract location from content if available
        const locationMatch = result.content?.match(/(?:in|at|location:?)\s+([A-Z][a-z]+(?:,?\s+[A-Z]{2})?)/i);
        if (locationMatch) {
            location = locationMatch[1];
        }
        
        // Extract salary from content if available
        const salaryMatch = result.content?.match(/\$[\d,]+k?\s*-?\s*\$?[\d,]+k?/i);
        if (salaryMatch) {
            salary = salaryMatch[0];
        }
        
        // Determine work type from content
        if (result.content?.toLowerCase().includes('remote')) {
            workType = 'Remote';
        } else if (result.content?.toLowerCase().includes('hybrid')) {
            workType = 'Hybrid';
        } else if (result.content?.toLowerCase().includes('on-site') || result.content?.toLowerCase().includes('onsite')) {
            workType = 'On-site';
        }
        
        // Extract skills/tags from content
        const commonSkills = ['React', 'Python', 'JavaScript', 'TypeScript', 'Node.js', 'AWS', 'Docker', 'Kubernetes', 'SQL', 'Java', 'Go', 'Ruby', 'Vue', 'Angular', 'CSS', 'HTML', 'Git', 'Linux', 'Azure', 'GCP'];
        const tags = commonSkills.filter(skill => 
            result.content?.toLowerCase().includes(skill.toLowerCase())
        ).slice(0, 4);
        
        if (tags.length === 0) {
            tags.push('View Details');
        }
        
        // Clean up job title - remove company name and site suffixes
        let jobTitle = result.title;
        
        // Remove common suffixes
        jobTitle = jobTitle.replace(/\s*[-|•]\s*(LinkedIn|Indeed|Glassdoor|Monster|Dice|SimplyHired|AngelList|Built In|ZipRecruiter).*$/i, '');
        jobTitle = jobTitle.replace(/\s*[-|•]\s*\d+\s*reviews?.*$/i, '');
        
        // Remove company name from title if it's at the end
        if (company !== 'Company') {
            const companyRegex = new RegExp(`\\s*[-|•@]?\\s*${company.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i');
            jobTitle = jobTitle.replace(companyRegex, '');
        }
        
        // Remove "at [company]" pattern
        jobTitle = jobTitle.replace(/\s+at\s+[A-Z][a-zA-Z0-9\s&.,-]+$/i, '');
        
        // Trim and clean up
        jobTitle = jobTitle.trim();
        if (!jobTitle) jobTitle = result.title; // Fallback to original if we cleaned too much
        
        // Calculate match score (random for now, but you can use ML model later)
        const match = Math.floor(Math.random() * 20) + 75; // 75-95%
        
        // Generate logo initials
        const logo = company.substring(0, 2).toUpperCase();
        const logoColor = logoColors[index % logoColors.length];
        
        return {
            id: index + 1,
            title: jobTitle,
            company: company,
            location: location,
            salary: salary,
            match: match,
            logo: logo,
            logoColor: logoColor,
            tags: tags,
            type: workType,
            url: result.url,
            description: result.content?.substring(0, 200) + '...' || 'No description available'
        };
    });
}

// Display jobs
function displayJobs() {
    jobsGrid.innerHTML = '';
    
    // Get role name for display
    const roleNames = {
        'frontend': 'Frontend Developer',
        'backend': 'Backend Developer',
        'fullstack': 'Full Stack Developer',
        'devops': 'DevOps Engineer',
        'mobile': 'Mobile Developer',
        'data-science': 'Data Scientist',
        'ml-engineer': 'Machine Learning Engineer',
        'cloud-architect': 'Cloud Architect',
        'ui-ux': 'UI/UX Designer',
        'qa': 'QA Engineer',
        'product-manager': 'Product Manager'
    };
    
    const jobTypeDisplay = selectedJobType === 'internship' ? 'internship' : 'full-time';
    const roleDisplay = roleNames[selectedRole] || selectedRole;
    
    const jobsToDisplay = fetchedJobs.length > 0 ? fetchedJobs : mockJobs;
    resultsCount.textContent = `${jobsToDisplay.length} ${jobTypeDisplay} ${roleDisplay} jobs found`;
    
    jobsToDisplay.forEach((job, index) => {
        const jobCard = createJobCard(job);
        jobCard.style.animationDelay = `${index * 0.1}s`;
        jobsGrid.appendChild(jobCard);
    });
}

// Create job card
function createJobCard(job) {
    const card = document.createElement('div');
    card.className = 'job-card';
    
    card.innerHTML = `
        <div class="job-header">
            <div class="company-logo" style="background: ${job.logoColor}">
                ${job.logo}
            </div>
            <div class="match-badge">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M10 3L4.5 8.5L2 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                ${job.match}% Match
            </div>
        </div>
        <h3 class="job-title">${job.title}</h3>
        <p class="company-name">${job.company}</p>
        <p class="job-location">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 7.5C7.82843 7.5 8.5 6.82843 8.5 6C8.5 5.17157 7.82843 4.5 7 4.5C6.17157 4.5 5.5 5.17157 5.5 6C5.5 6.82843 6.17157 7.5 7 7.5Z" stroke="currentColor" stroke-width="1.5"/>
                <path d="M7 12C7 12 11 9 11 6C11 3.79086 9.20914 2 7 2C4.79086 2 3 3.79086 3 6C3 9 7 12 7 12Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            ${job.location} • ${job.type}
        </p>
        <div class="job-tags">
            ${job.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
        </div>
        <div class="job-meta">
            <span class="salary">${job.salary}</span>
            <div class="job-actions">
                <button class="optimize-btn" onclick="optimizeForJob(${job.id})" title="Optimize resume for this job">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M10 3V10M10 10L7 7M10 10L13 7" stroke="currentColor" stroke-width="2" stroke-linecap="square"/>
                        <path d="M17 10V15C17 16.1046 16.1046 17 15 17H5C3.89543 17 3 16.1046 3 15V10" stroke="currentColor" stroke-width="2" stroke-linecap="square"/>
                    </svg>
                    Optimize
                </button>
                <button class="apply-btn" onclick="applyToJob(${job.id})">Apply Now</button>
            </div>
        </div>
    `;
    
    return card;
}

// Apply to job (placeholder)
function applyToJob(jobId) {
    const jobsToSearch = fetchedJobs.length > 0 ? fetchedJobs : mockJobs;
    const job = jobsToSearch.find(j => j.id === jobId);
    
    if (job.url) {
        // Open the actual job posting in a new tab
        window.open(job.url, '_blank');
    } else {
        alert(`[TRANSMISSION SENT]\nTARGET: ${job.title}\nCOMPANY: ${job.company}\n\n[DEMO MODE - NO DATA TRANSMITTED]`);
    }
}

// Optimize resume for specific job
async function optimizeForJob(jobId) {
    const jobsToSearch = fetchedJobs.length > 0 ? fetchedJobs : mockJobs;
    const job = jobsToSearch.find(j => j.id === jobId);
    if (!job) return;
    
    // Check if resume is parsed
    if (!window.parsedResume) {
        showNotification('Please upload and analyze resume first!', 'error');
        return;
    }
    
    // Check if Gemini is configured
    if (typeof CONFIG === 'undefined' || !CONFIG.GEMINI_API_KEY || CONFIG.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
        showNotification('Gemini API not configured', 'error');
        return;
    }
    
    // Show loading modal
    showJobOptimizationModal(job, 'loading');
    
    try {
        // Create job description from available data
        const jobDescription = `
Job Title: ${job.title}
Company: ${job.company}
Location: ${job.location}
Type: ${job.type}
Required Skills: ${job.tags.join(', ')}
Salary: ${job.salary}
Description: ${job.description || 'Apply your skills to this exciting opportunity.'}
        `.trim();
        
        console.log('🎯 Optimizing resume for job:', job.title);
        console.log('Job Description:', jobDescription);
        
        // Call Gemini to compare resume with JD
        const suggestions = await compareResumeWithJob(window.parsedResume, jobDescription, job);
        
        // Show suggestions in modal
        showJobOptimizationModal(job, 'success', suggestions);
        
    } catch (error) {
        console.error('Error optimizing for job:', error);
        showJobOptimizationModal(job, 'error');
    }
}

// Compare resume with job description using Gemini
async function compareResumeWithJob(resumeData, jobDescription, job) {
    const prompt = `You are an expert technical recruiter evaluating a candidate's resume against a job description. Perform a comprehensive analysis using the following weighted scoring framework.

RESUME SUMMARY:
- Skills: ${resumeData.skills?.join(', ') || 'Not specified'}
- Experience: ${resumeData.experience_years || 0} years
- Education: ${resumeData.education?.join(', ') || 'Not specified'}
- Summary: ${resumeData.summary || 'Not provided'}
- Strengths: ${resumeData.strengths?.join(', ') || 'Not specified'}

JOB DESCRIPTION:
${jobDescription}

EVALUATION FRAMEWORK:
Evaluate the candidate across these 7 categories with weighted importance:

1. Technical Competence (25% weight) - Score 0-10 on:
   - Technical Skills Match
   - Depth vs Breadth of Knowledge
   - Project Complexity
   - Quantified Impact (metrics, performance gains)
   - Tooling and Framework Relevance
   - Coding Foundations (algorithms, data structures)

2. Experience and Professional Impact (25% weight) - Score 0-10 on:
   - Relevance of Past Roles
   - Achievements and Contributions
   - Responsibility Level (ownership vs support)
   - Career Progression and Growth
   - Industry or Domain Fit

3. Projects and Research (20% weight) - Score 0-10 on:
   - Innovation and Creativity
   - End-to-End Execution
   - Scalability and Optimization
   - Collaboration and Team Involvement
   - Reproducibility and Documentation Quality

4. Communication and Presentation (10% weight) - Score 0-10 on:
   - Clarity and Conciseness
   - Grammar and Formatting
   - Storytelling (problem–approach–impact)
   - Resume or Cover Letter Customization

5. Education and Academic Foundation (10% weight) - Score 0-10 on:
   - Relevance of Degree or Major
   - Academic Performance (GPA or equivalent)
   - University or Program Rigor
   - Key Coursework Alignment
   - Research, Publications, or Thesis Work

6. Soft Skills and Cultural Fit (10% weight) - Score 0-10 on:
   - Leadership and Mentorship Experience
   - Teamwork and Collaboration
   - Initiative and Proactiveness
   - Adaptability and Continuous Learning
   - Communication and Professionalism

7. Application-Specific Factors (10% weight) - Score 0-10 on:
   - Portfolio, GitHub, or LinkedIn Completeness
   - Certifications and Credibility
   - Online Presence (blog, talks, open-source)

SCORING SCALE:
0 = Not Demonstrated
1-3 = Below Average
4-6 = Average
7-8 = Strong
9-10 = Exceptional

Return a JSON object with this EXACT structure:
{
  "overall_score": 7.5,
  "match_percentage": 75,
  "summary": "Brief 2-3 sentence overall assessment",
  "categories": [
    {
      "name": "Technical Competence",
      "score": 8.0,
      "weight": 0.25,
      "weighted_score": 2.0,
      "strengths": ["strength1", "strength2"],
      "gaps": ["gap1", "gap2"],
      "recommendations": ["rec1", "rec2"]
    }
  ],
  "top_matching_skills": ["skill1", "skill2", "skill3"],
  "critical_missing_skills": ["skill1", "skill2"],
  "keywords_to_add": ["keyword1", "keyword2", "keyword3"],
  "key_suggestions": [
    "Most important suggestion 1",
    "Most important suggestion 2",
    "Most important suggestion 3"
  ]
}

Provide honest, specific, and actionable feedback. Be critical but constructive.`;

    const response = await fetch(`${CONFIG.GEMINI_API_URL}?key=${CONFIG.GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: prompt
                }]
            }],
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 2048,
            }
        })
    });

    if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const resultText = data.candidates[0].content.parts[0].text;
    
    // Extract JSON from response
    let jsonText = resultText;
    const jsonMatch = resultText.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
        jsonText = jsonMatch[1];
    } else {
        const objectMatch = resultText.match(/\{[\s\S]*\}/);
        if (objectMatch) {
            jsonText = objectMatch[0];
        }
    }
    
    const analysis = JSON.parse(jsonText);
    console.log('✓ Job comparison complete:', analysis);
    
    return analysis;
}

// Show job optimization modal
function showJobOptimizationModal(job, state, suggestions = null) {
    const modal = document.getElementById('suggestionsModal');
    const modalBody = document.querySelector('.modal-body');
    const modalHeader = document.querySelector('.modal-header h2');
    
    modalHeader.textContent = `Optimize for: ${job.title}`;
    
    // Store suggestions for download
    if (suggestions) {
        window.currentJobEvaluation = {
            job: {
                title: job.title,
                company: job.company,
                location: job.location,
                type: job.type,
                salary: job.salary,
                tags: job.tags,
                url: job.url
            },
            evaluation: suggestions,
            timestamp: new Date().toISOString(),
            resume_info: {
                name: window.uploadedFileName || 'Unknown',
                analyzed_at: window.resumeAnalyzedAt || new Date().toISOString()
            }
        };
    }
    
    if (state === 'loading') {
        modalBody.innerHTML = `
            <div style="text-align: center; padding: 3rem;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">🤖</div>
                <h3 style="font-weight: 700; text-transform: uppercase; margin-bottom: 1rem;">Analyzing Job Match...</h3>
                <p style="font-weight: 500; color: var(--text-secondary);">Comparing your resume with job requirements</p>
                <div style="margin-top: 2rem; padding: 1rem; background: var(--bg-yellow); border: 3px solid var(--border);">
                    <div style="font-weight: 700; text-transform: uppercase; animation: pulse 2s infinite;">Processing...</div>
                </div>
            </div>
        `;
    } else if (state === 'error') {
        modalBody.innerHTML = `
            <div style="text-align: center; padding: 3rem;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">❌</div>
                <h3 style="font-weight: 700; text-transform: uppercase; margin-bottom: 1rem;">Analysis Failed</h3>
                <p style="font-weight: 500; color: var(--text-secondary);">Unable to analyze job requirements. Please try again.</p>
            </div>
        `;
    } else if (state === 'success' && suggestions) {
        const matchPercent = suggestions.match_percentage || Math.round(suggestions.overall_score * 10);
        const matchColor = matchPercent >= 75 ? 'var(--success)' : 
                          matchPercent >= 50 ? 'var(--accent)' : 'var(--primary)';
        
        const getScoreColor = (score) => {
            if (score >= 7) return 'var(--success)';
            if (score >= 4) return 'var(--accent)';
            return 'var(--primary)';
        };
        
        const getScoreLabel = (score) => {
            if (score === 0) return 'Not Demonstrated';
            if (score <= 3) return 'Below Average';
            if (score <= 6) return 'Average';
            if (score <= 8) return 'Strong';
            return 'Exceptional';
        };
        
        modalBody.innerHTML = `
            <div class="job-optimization-result" style="max-height: 70vh; overflow-y: auto; padding-right: 0.5rem;">
                <!-- Overall Score -->
                <div style="padding: 1.5rem; background: ${matchColor}; border: 3px solid var(--border); margin-bottom: 1.5rem; box-shadow: var(--shadow);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                        <div>
                            <div style="font-size: 0.875rem; font-weight: 700; text-transform: uppercase; margin-bottom: 0.25rem;">Overall Match</div>
                            <div style="font-size: 3rem; font-weight: 700; line-height: 1;">${matchPercent}%</div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-size: 0.875rem; font-weight: 700; text-transform: uppercase; margin-bottom: 0.25rem;">Score</div>
                            <div style="font-size: 2rem; font-weight: 700; line-height: 1;">${suggestions.overall_score?.toFixed(1) || '0.0'}/10</div>
                        </div>
                    </div>
                    <div style="font-size: 0.9375rem; font-weight: 500; padding-top: 1rem; border-top: 2px solid var(--border);">${suggestions.summary}</div>
                </div>
                
                <!-- Quick Overview -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem;">
                    <div style="padding: 1rem; background: var(--bg-green); border: 3px solid var(--border);">
                        <div style="font-weight: 700; font-size: 0.875rem; text-transform: uppercase; margin-bottom: 0.75rem;">✓ Top Skills</div>
                        <div style="font-size: 0.8125rem; font-weight: 600;">${suggestions.top_matching_skills?.slice(0, 4).join(', ') || 'None'}</div>
                    </div>
                    <div style="padding: 1rem; background: var(--bg-pink); border: 3px solid var(--border);">
                        <div style="font-weight: 700; font-size: 0.875rem; text-transform: uppercase; margin-bottom: 0.75rem;">⚠ Critical Gaps</div>
                        <div style="font-size: 0.8125rem; font-weight: 600;">${suggestions.critical_missing_skills?.slice(0, 4).join(', ') || 'None'}</div>
                    </div>
                </div>
                
                <!-- Category Breakdown -->
                <div style="font-weight: 700; font-size: 1.125rem; text-transform: uppercase; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 3px solid var(--border);">📊 Detailed Evaluation</div>
                
                ${suggestions.categories?.map((cat, idx) => `
                    <div style="margin-bottom: 1.5rem; padding: 1.25rem; background: var(--bg-primary); border: 3px solid var(--border); box-shadow: var(--shadow-sm);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                            <h4 style="font-size: 1rem; font-weight: 700; text-transform: uppercase; margin: 0;">${cat.name}</h4>
                            <div style="display: flex; align-items: center; gap: 0.75rem;">
                                <span style="font-size: 0.75rem; font-weight: 600; text-transform: uppercase; color: var(--text-secondary);">Weight: ${Math.round(cat.weight * 100)}%</span>
                                <span style="background: ${getScoreColor(cat.score)}; border: 2px solid var(--border); padding: 0.375rem 0.75rem; font-weight: 700; font-size: 0.875rem;">
                                    ${cat.score?.toFixed(1)}/10
                                </span>
                            </div>
                        </div>
                        
                        <div style="font-size: 0.8125rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.75rem; text-transform: uppercase;">
                            ${getScoreLabel(cat.score)} • Weighted: ${cat.weighted_score?.toFixed(2)}
                        </div>
                        
                        ${cat.strengths?.length > 0 ? `
                        <div style="margin-bottom: 0.75rem;">
                            <div style="font-weight: 700; font-size: 0.8125rem; text-transform: uppercase; margin-bottom: 0.375rem; color: var(--success);">✓ Strengths</div>
                            <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.8125rem; font-weight: 500;">
                                ${cat.strengths.map(s => `<li style="margin-bottom: 0.25rem;">${s}</li>`).join('')}
                            </ul>
                        </div>
                        ` : ''}
                        
                        ${cat.gaps?.length > 0 ? `
                        <div style="margin-bottom: 0.75rem;">
                            <div style="font-weight: 700; font-size: 0.8125rem; text-transform: uppercase; margin-bottom: 0.375rem; color: var(--primary);">⚠ Gaps</div>
                            <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.8125rem; font-weight: 500;">
                                ${cat.gaps.map(g => `<li style="margin-bottom: 0.25rem;">${g}</li>`).join('')}
                            </ul>
                        </div>
                        ` : ''}
                        
                        ${cat.recommendations?.length > 0 ? `
                        <div>
                            <div style="font-weight: 700; font-size: 0.8125rem; text-transform: uppercase; margin-bottom: 0.375rem; color: var(--secondary);">💡 Recommendations</div>
                            <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.8125rem; font-weight: 500;">
                                ${cat.recommendations.map(r => `<li style="margin-bottom: 0.25rem;">${r}</li>`).join('')}
                            </ul>
                        </div>
                        ` : ''}
                    </div>
                `).join('') || '<div style="padding: 1rem; text-align: center; font-weight: 600;">No detailed breakdown available</div>'}
                
                <!-- Keywords to Add -->
                ${suggestions.keywords_to_add?.length > 0 ? `
                <div style="padding: 1.5rem; background: var(--bg-yellow); border: 3px solid var(--border); margin-bottom: 1.5rem;">
                    <div style="font-weight: 700; text-transform: uppercase; margin-bottom: 0.75rem;">🔑 ATS Keywords to Add</div>
                    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                        ${suggestions.keywords_to_add.map(kw => `
                            <span style="background: var(--bg-primary); border: 2px solid var(--border); padding: 0.375rem 0.75rem; font-weight: 600; font-size: 0.8125rem;">${kw}</span>
                        `).join('')}
                    </div>
                </div>
                ` : ''}
                
                <!-- Key Actions -->
                <div style="padding: 1.5rem; background: var(--secondary); border: 3px solid var(--border); box-shadow: var(--shadow);">
                    <div style="font-weight: 700; font-size: 1.125rem; text-transform: uppercase; margin-bottom: 1rem;">🎯 Priority Actions</div>
                    ${suggestions.key_suggestions?.map((sug, idx) => `
                        <div style="display: flex; gap: 0.75rem; margin-bottom: 0.75rem; padding: 0.75rem; background: var(--bg-primary); border: 2px solid var(--border);">
                            <div style="font-weight: 700; font-size: 1.125rem; flex-shrink: 0; width: 1.5rem;">${idx + 1}.</div>
                            <div style="font-weight: 500; font-size: 0.9375rem;">${sug}</div>
                        </div>
                    `).join('') || '<div style="font-weight: 500;">No specific suggestions available</div>'}
                </div>
                
                <!-- Download Button -->
                <div style="margin-top: 1.5rem; text-align: center;">
                    <button onclick="downloadJobEvaluation()" style="background: var(--accent); color: var(--text-primary); border: 3px solid var(--border); padding: 1rem 2rem; font-weight: 700; font-size: 1rem; cursor: pointer; text-transform: uppercase; letter-spacing: -0.01em; box-shadow: var(--shadow-sm); display: inline-flex; align-items: center; gap: 0.75rem; transition: all 0.15s ease;">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style="flex-shrink: 0;">
                            <path d="M10 3V13M10 13L7 10M10 13L13 10" stroke="currentColor" stroke-width="2.5" stroke-linecap="square"/>
                            <path d="M17 13V15C17 16.1046 16.1046 17 15 17H5C3.89543 17 3 16.1046 3 15V13" stroke="currentColor" stroke-width="2.5" stroke-linecap="square"/>
                        </svg>
                        Download JSON Report
                    </button>
                </div>
            </div>
        `;
    }
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Download job evaluation as JSON
function downloadJobEvaluation() {
    if (!window.currentJobEvaluation) {
        showNotification('No evaluation data available', 'error');
        return;
    }
    
    try {
        const data = window.currentJobEvaluation;
        const jsonString = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        // Generate filename
        const jobTitle = data.job.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const company = data.job.company.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const date = new Date().toISOString().split('T')[0];
        const filename = `resumatch_${company}_${jobTitle}_${date}.json`;
        
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        showNotification('Evaluation report downloaded! ✓', 'success');
        console.log('📥 Downloaded evaluation:', filename);
    } catch (error) {
        console.error('Error downloading evaluation:', error);
        showNotification('Download failed', 'error');
    }
}

// Improve button handler
improveBtn.addEventListener('click', () => {
    // Update modal with parsed resume data if available
    if (window.parsedResume && window.parsedResume.suggestions) {
        updateSuggestionsModal(window.parsedResume);
    }
    
    suggestionsModal.classList.add('active');
    document.body.style.overflow = 'hidden';
});

// Update suggestions modal with Gemini-parsed data
function updateSuggestionsModal(resumeData) {
    const modalBody = document.querySelector('.modal-body');
    
    if (!resumeData.suggestions || resumeData.suggestions.length === 0) {
        return; // Keep default suggestions
    }
    
    // Create suggestion cards from Gemini data
    const suggestionsHTML = resumeData.suggestions.map((suggestion, index) => {
        const iconTypes = ['success', 'warning', 'info', 'success'];
        const iconType = iconTypes[index % iconTypes.length];
        
        return `
            <div class="suggestion-card">
                <div class="suggestion-icon ${iconType}">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
                <div class="suggestion-content">
                    <h3>AI Suggestion ${index + 1}</h3>
                    <p>${suggestion}</p>
                </div>
            </div>
        `;
    }).join('');
    
    // Add summary if available
    let summaryHTML = '';
    if (resumeData.summary) {
        summaryHTML = `
            <div class="resume-summary" style="padding: 1.5rem; background: var(--bg-pink); border: 3px solid var(--border); margin-bottom: 1.5rem; box-shadow: var(--shadow-sm);">
                <h3 style="font-weight: 700; margin-bottom: 0.5rem; text-transform: uppercase;">Resume Analysis</h3>
                <p style="font-weight: 500; margin-bottom: 1rem;">${resumeData.summary}</p>
                ${resumeData.skills ? `<p style="font-weight: 600; font-size: 0.875rem;"><strong>KEY SKILLS:</strong> ${resumeData.skills.slice(0, 5).join(', ')}</p>` : ''}
                ${resumeData.experience_years ? `<p style="font-weight: 600; font-size: 0.875rem; margin-top: 0.5rem;"><strong>EXPERIENCE:</strong> ${resumeData.experience_years} years</p>` : ''}
            </div>
        `;
    }
    
    modalBody.innerHTML = summaryHTML + suggestionsHTML;
}

// Show notification helper
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    const bgColor = type === 'success' ? 'var(--success)' : 
                     type === 'error' ? 'var(--primary)' : 
                     'var(--accent)';
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${bgColor};
        color: var(--text-primary);
        padding: 1rem 1.5rem;
        border: 3px solid var(--border);
        box-shadow: var(--shadow);
        font-weight: 700;
        font-size: 0.9375rem;
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        text-transform: uppercase;
        max-width: 300px;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove after 4 seconds for errors, 3 for others
    const duration = type === 'error' ? 4000 : 3000;
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

// Close modal handlers
closeModal.addEventListener('click', () => {
    suggestionsModal.classList.remove('active');
    document.body.style.overflow = 'auto';
});

suggestionsModal.addEventListener('click', (e) => {
    if (e.target === suggestionsModal) {
        suggestionsModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
});

// Export suggestions handler
exportSuggestions.addEventListener('click', () => {
    const suggestions = [
        "Add Quantifiable Achievements - Include specific metrics and numbers to showcase your impact.",
        "Enhance Technical Skills Section - Add more relevant technical skills that match job requirements.",
        "Optimize Keywords - Include industry-specific keywords that ATS systems look for.",
        "Improve Action Verbs - Start bullet points with strong action verbs."
    ];
    
    const blob = new Blob([suggestions.join('\n\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resume-suggestions.txt';
    a.click();
    URL.revokeObjectURL(url);
    
    // Show success message
    const originalText = exportSuggestions.innerHTML;
    exportSuggestions.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M16.67 6.33L8 15L3.33 10.33" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        DATA EXPORTED
    `;
    setTimeout(() => {
        exportSuggestions.innerHTML = originalText;
    }, 2000);
});

// Apply suggestions handler
applySuggestions.addEventListener('click', () => {
    applySuggestions.innerHTML = `
        <span class="loading">Applying...</span>
    `;
    applySuggestions.disabled = true;
    
    setTimeout(() => {
        alert('Done! Tips downloaded.');
        suggestionsModal.classList.remove('active');
        document.body.style.overflow = 'auto';
        
        applySuggestions.innerHTML = 'Apply Now';
        applySuggestions.disabled = false;
    }, 2000);
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && suggestionsModal.classList.contains('active')) {
        suggestionsModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
});

// Add smooth scroll behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add animation on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe job cards for animation
setTimeout(() => {
    document.querySelectorAll('.job-card').forEach(card => {
        observer.observe(card);
    });
}, 100);

// ===========================
// AI COPILOT FUNCTIONALITY
// ===========================

const copilotToggle = document.getElementById('copilotToggle');
const copilotChat = document.getElementById('copilotChat');
const copilotClose = document.getElementById('copilotClose');
const copilotInput = document.getElementById('copilotInput');
const copilotSend = document.getElementById('copilotSend');
const copilotMessages = document.getElementById('copilotMessages');
const copilotSuggestions = document.getElementById('copilotSuggestions');

let copilotConversation = [];

// Toggle copilot chat
copilotToggle.addEventListener('click', () => {
    copilotChat.classList.toggle('active');
    if (copilotChat.classList.contains('active')) {
        copilotInput.focus();
        console.log('🤖 Copilot opened');
    }
});

copilotClose.addEventListener('click', () => {
    copilotChat.classList.remove('active');
    console.log('🤖 Copilot closed');
});

// Enable/disable send button based on input
copilotInput.addEventListener('input', () => {
    const hasText = copilotInput.value.trim().length > 0;
    copilotSend.disabled = !hasText;
    
    // Auto-resize textarea
    copilotInput.style.height = 'auto';
    copilotInput.style.height = Math.min(copilotInput.scrollHeight, 120) + 'px';
});

// Send message on Enter (Shift+Enter for new line)
copilotInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (!copilotSend.disabled) {
            sendCopilotMessage();
        }
    }
});

// Send button click
copilotSend.addEventListener('click', sendCopilotMessage);

// Quick action buttons
copilotSuggestions.addEventListener('click', (e) => {
    if (e.target.classList.contains('suggestion-chip')) {
        const action = e.target.dataset.action;
        handleQuickAction(action);
    }
});

// Send message
async function sendCopilotMessage() {
    const message = copilotInput.value.trim();
    if (!message) return;
    
    console.log('🤖 User message:', message);
    
    // Add user message to UI
    addCopilotMessage(message, 'user');
    
    // Clear input
    copilotInput.value = '';
    copilotInput.style.height = 'auto';
    copilotSend.disabled = true;
    
    // Show typing indicator
    showTypingIndicator();
    
    // Get AI response
    try {
        const response = await getCopilotResponse(message);
        removeTypingIndicator();
        
        if (response && response.trim()) {
            addCopilotMessage(response, 'ai');
        } else {
            // Fallback if empty response
            addCopilotMessage(getStaticResponse(message), 'ai');
        }
    } catch (error) {
        console.error('❌ Copilot error:', error);
        removeTypingIndicator();
        // Use static response as fallback
        try {
            const fallbackResponse = getStaticResponse(message);
            addCopilotMessage(fallbackResponse, 'ai');
        } catch (fallbackError) {
            console.error('❌ Fallback also failed:', fallbackError);
            addCopilotMessage('I can help you with resume optimization, job searching, and career advice. What would you like to know?', 'ai');
        }
    }
}

// Handle quick actions
async function handleQuickAction(action) {
    let message = '';
    
    switch (action) {
        case 'analyze':
            if (!window.parsedResume) {
                message = 'Please upload your resume first so I can analyze it!';
            } else {
                message = `I analyzed your resume! You have ${window.parsedResume.skills?.length || 0} skills listed, ${window.parsedResume.experience_years || 0} years of experience, and ${window.parsedResume.suggestions?.length || 0} suggestions for improvement. Would you like me to explain any specific part?`;
            }
            addCopilotMessage(message, 'ai');
            break;
            
        case 'improve':
            if (!window.parsedResume || !window.parsedResume.suggestions) {
                message = 'Upload your resume and I\'ll provide improvement suggestions!';
                addCopilotMessage(message, 'ai');
            } else {
                message = `Here are my top suggestions to improve your resume:\n\n${window.parsedResume.suggestions.slice(0, 3).map((s, i) => `${i + 1}. ${s}`).join('\n\n')}\n\nWould you like more detailed advice on any of these?`;
                addCopilotMessage(message, 'ai');
            }
            break;
            
        case 'jobs':
            const jobs = fetchedJobs.length > 0 ? fetchedJobs : mockJobs;
            if (jobs.length === 0) {
                message = 'Please find jobs first! Upload your resume, set your preferences, and click "Find Jobs Now".';
            } else {
                message = `I found ${jobs.length} jobs for you! The top matches are:\n\n${jobs.slice(0, 3).map((j, i) => `${i + 1}. ${j.title} at ${j.company}\n   ${j.location} • ${j.salary}`).join('\n\n')}\n\nClick "Optimize" on any job to see how well you match!`;
            }
            addCopilotMessage(message, 'ai');
            break;
            
        case 'explain':
            if (!window.currentJobEvaluation) {
                message = 'Optimize your resume for a specific job first, then I can explain your score in detail!';
                addCopilotMessage(message, 'ai');
            } else {
                const eval_data = window.currentJobEvaluation.evaluation;
                message = `Your match score is ${eval_data.match_percentage}% (${eval_data.overall_score}/10). This means:\n\n• Technical Competence: ${eval_data.categories?.[0]?.score || 'N/A'}/10\n• Experience & Impact: ${eval_data.categories?.[1]?.score || 'N/A'}/10\n• Projects: ${eval_data.categories?.[2]?.score || 'N/A'}/10\n\nYour strongest skills are: ${eval_data.top_matching_skills?.slice(0, 3).join(', ') || 'Not specified'}\n\nAreas to improve: ${eval_data.critical_missing_skills?.slice(0, 3).join(', ') || 'None'}\n\nWant more details on any category?`;
                addCopilotMessage(message, 'ai');
            }
            break;
    }
}

// Get AI response from Gemini
async function getCopilotResponse(userMessage) {
    // Check if Gemini is configured
    if (typeof CONFIG === 'undefined' || !CONFIG.GEMINI_API_KEY || CONFIG.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
        console.log('🤖 Gemini not configured, using static response');
        return getStaticResponse(userMessage);
    }
    
    // Build context
    const context = buildCopilotContext();
    
    const prompt = `You are ResuMatch AI, a helpful career assistant. You help users with resume optimization, job searching, and career advice.

CONTEXT:
${context}

USER MESSAGE: ${userMessage}

Provide a helpful, concise response (max 150 words). Use a friendly, encouraging tone. Format with line breaks for readability. If referencing data, be specific.`;

    try {
        console.log('🤖 Calling Gemini API for copilot response...');
        const response = await fetch(`${CONFIG.GEMINI_API_URL}?key=${CONFIG.GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { 
                    temperature: 0.8, 
                    maxOutputTokens: 300,
                    topP: 0.95,
                    topK: 40
                }
            })
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('Gemini API error:', response.status, errorText);
            throw new Error(`Gemini API error: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('🤖 Gemini response received:', data);
        
        // Check if response has expected structure
        if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
            console.warn('Unexpected Gemini response structure:', data);
            throw new Error('Invalid response structure');
        }
        
        const aiResponse = data.candidates[0].content.parts[0].text;
        console.log('✓ Copilot response:', aiResponse.substring(0, 100) + '...');
        return aiResponse;
        
    } catch (error) {
        console.error('❌ Copilot AI error:', error);
        console.log('🔄 Falling back to static response');
        return getStaticResponse(userMessage);
    }
}

// Build context for AI
function buildCopilotContext() {
    let context = '';
    
    if (window.parsedResume) {
        context += `Resume uploaded: ${window.parsedResume.skills?.length || 0} skills, ${window.parsedResume.experience_years || 0} years experience.\n`;
    }
    
    const jobs = fetchedJobs.length > 0 ? fetchedJobs : mockJobs;
    if (jobs.length > 0) {
        context += `Found ${jobs.length} job matches.\n`;
    }
    
    if (window.currentJobEvaluation) {
        const eval_data = window.currentJobEvaluation.evaluation;
        context += `Latest evaluation: ${eval_data.match_percentage}% match for ${window.currentJobEvaluation.job.title} at ${window.currentJobEvaluation.job.company}.\n`;
    }
    
    if (targetRoleSelect.value) {
        context += `Target role: ${targetRoleSelect.options[targetRoleSelect.selectedIndex].text}.\n`;
    }
    
    return context || 'No resume uploaded yet.';
}

// Fallback static responses
function getStaticResponse(message) {
    try {
        const lowerMsg = message.toLowerCase();
        
        if (lowerMsg.includes('resume') && lowerMsg.includes('improve')) {
            return 'To improve your resume:\n\n1. Use action verbs (Led, Built, Improved)\n2. Quantify achievements (e.g., "Increased sales by 30%")\n3. Tailor to each job description\n4. Keep it concise (1-2 pages)\n5. Proofread carefully\n\nUpload your resume and I can give you specific suggestions!';
        }
        
        if (lowerMsg.includes('job') && (lowerMsg.includes('find') || lowerMsg.includes('search'))) {
            return 'To find the best jobs:\n\n1. Upload your resume\n2. Select your target role and job type\n3. Click "Find Jobs Now"\n4. Use the "Optimize" button on each job to see your match score\n\nI\'ll help you identify which roles are the best fit!';
        }
        
        if (lowerMsg.includes('score') || lowerMsg.includes('match')) {
            return 'Your match score is based on 7 weighted categories:\n\n• Technical Skills (25%)\n• Experience (25%)\n• Projects (20%)\n• Communication (10%)\n• Education (10%)\n• Soft Skills (10%)\n• Application Quality (10%)\n\nOptimize for a specific job to see your detailed score!';
        }
        
        if (lowerMsg.includes('interview')) {
            return 'Interview prep tips:\n\n1. Research the company thoroughly\n2. Prepare STAR format stories\n3. Practice technical questions\n4. Prepare questions to ask them\n5. Follow up within 24 hours\n\nWant help preparing for a specific role?';
        }
        
        if (lowerMsg.includes('skill')) {
            return 'To identify and highlight your skills:\n\n1. List technical skills (languages, frameworks, tools)\n2. Include soft skills (leadership, communication)\n3. Match skills to job descriptions\n4. Provide context with examples\n5. Keep skills section updated\n\nUpload your resume to analyze your skills!';
        }
        
        return 'I can help you with:\n\n• Resume analysis and optimization\n• Finding the best job matches\n• Understanding your scores\n• Interview preparation\n• Career advice\n\nWhat would you like to work on?';
    } catch (error) {
        console.error('Error in getStaticResponse:', error);
        return 'I\'m here to help with your job search! Upload your resume, find jobs, and get personalized advice.';
    }
}

// Add message to UI
function addCopilotMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `copilot-message copilot-message-${sender}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = sender === 'user' ? '👤' : '🤖';
    
    const content = document.createElement('div');
    content.className = 'message-content';
    
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.innerHTML = text.replace(/\n/g, '<br>');
    
    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    content.appendChild(bubble);
    content.appendChild(time);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    
    copilotMessages.appendChild(messageDiv);
    copilotMessages.scrollTop = copilotMessages.scrollHeight;
    
    // Store in conversation
    copilotConversation.push({ sender, text, timestamp: new Date().toISOString() });
    
    console.log(`🤖 ${sender === 'user' ? 'User' : 'AI'}:`, text.substring(0, 50) + '...');
}

// Show typing indicator
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'copilot-typing';
    typingDiv.id = 'typingIndicator';
    
    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="typing-dots">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        </div>
    `;
    
    copilotMessages.appendChild(typingDiv);
    copilotMessages.scrollTop = copilotMessages.scrollHeight;
}

// Remove typing indicator
function removeTypingIndicator() {
    const typingDiv = document.getElementById('typingIndicator');
    if (typingDiv) typingDiv.remove();
}

console.log('🤖 AI Copilot initialized');

