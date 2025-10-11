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
        statusText.textContent = 'Using Mock Data';
    } else {
        statusDot.classList.add('live');
        statusDot.classList.remove('mock');
        statusText.textContent = 'Tavily API Connected';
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
        alert('Please upload a PDF or DOC file');
        return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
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
        progressText.textContent = `Uploading... ${Math.round(progress)}%`;
        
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
        alert('Please complete all required fields:\n• Target Role\n• Job Type\n• Resume Upload');
        return;
    }
    
    // Add loading state
    analyzeBtn.innerHTML = `
        <span class="loading">Analyzing Resume...</span>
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
            
            // Scroll to results
            resultsSection.scrollIntoView({ behavior: 'smooth' });
            
            // Reset button state
            analyzeBtn.innerHTML = `
                <span>Analyze Resume</span>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M5 10H15M15 10L11 6M15 10L11 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `;
        })
        .catch(error => {
            console.error('Error fetching jobs:', error);
            alert('Error fetching job postings. Using mock data instead.');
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
                <span>Analyze Resume</span>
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
        
        const jobTypeQuery = selectedJobType === 'internship' ? 'internship' : 'full time';
        const roleQuery = roleNames[selectedRole] || selectedRole;
        const searchQuery = `${roleQuery} ${jobTypeQuery} job openings hiring now 2024`;
        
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
                include_domains: CONFIG.INCLUDE_DOMAINS,
                include_answer: true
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
    
    return results.map((result, index) => {
        // Extract company name from URL or title
        let company = 'Company';
        let location = 'Remote';
        let salary = 'Competitive';
        let workType = 'Remote';
        
        // Try to extract company from URL
        if (result.url.includes('linkedin.com')) {
            company = 'LinkedIn';
        } else if (result.url.includes('indeed.com')) {
            company = 'Indeed';
        } else if (result.url.includes('glassdoor.com')) {
            company = 'Glassdoor';
        } else {
            // Try to extract from domain
            const urlParts = new URL(result.url).hostname.split('.');
            company = urlParts[urlParts.length - 2] || 'Company';
            company = company.charAt(0).toUpperCase() + company.slice(1);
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
        
        // Calculate match score (random for now, but you can use ML model later)
        const match = Math.floor(Math.random() * 20) + 75; // 75-95%
        
        // Generate logo initials
        const logo = company.substring(0, 2).toUpperCase();
        const logoColor = logoColors[index % logoColors.length];
        
        return {
            id: index + 1,
            title: result.title,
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
    
    const jobTypeDisplay = selectedJobType === 'internship' ? 'Internship' : 'Full-Time';
    const roleDisplay = roleNames[selectedRole] || selectedRole;
    
    const jobsToDisplay = fetchedJobs.length > 0 ? fetchedJobs : mockJobs;
    resultsCount.textContent = `Found ${jobsToDisplay.length} ${jobTypeDisplay} ${roleDisplay} positions matching your profile`;
    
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
        alert(`Application submitted for ${job.title} at ${job.company}!\n\nThis is a demo - no actual application was sent.`);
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
        Exported!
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
        alert('Suggestions applied successfully!\n\nYour optimized resume has been generated.\n\nThis is a demo - in production, this would generate an improved resume file.');
        suggestionsModal.classList.remove('active');
        document.body.style.overflow = 'auto';
        
        applySuggestions.innerHTML = 'Apply Suggestions';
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

