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
                validateForm();
            }, 500);
        }
    }, 100);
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
            <button class="apply-btn" onclick="applyToJob(${job.id})">Apply Now</button>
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

// Improve button handler
improveBtn.addEventListener('click', () => {
    suggestionsModal.classList.add('active');
    document.body.style.overflow = 'hidden';
});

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

