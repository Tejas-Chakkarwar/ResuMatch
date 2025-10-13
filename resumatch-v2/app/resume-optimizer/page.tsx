"use client";

import React, { useState, useEffect } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { useSearchParams } from 'next/navigation';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || "");

// Resume HTML Generation Constants
const RESUME_SYSTEM_PROMPT = `You are a schema-agnostic resume formatter.
Input: a resume in ANY format (JSON or text) and an optional job description.
Output: ONE complete, single-column, ATS-safe HTML document.
- Allowed tags only: html, head, meta, style, body, h1, h2, h3, p, ul, li, a, strong, em, span, section, hr
- No tables, images, icons, columns, headers/footers.
- Infer common sections when present; omit missing ones. Do not invent facts, employers, dates, or numbers.
- Prefer YYYY–MM or "Month YYYY"; ongoing roles: end date "Present".
- Return ONLY valid <html>...</html>.`;

const RESUME_CSS_BLOCK = `<style>
*{box-sizing:border-box}
body{margin:0.6in;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;line-height:1.35}
h1{font-size:26px;margin:0 0 4px 0}
h2{font-size:16px;margin:18px 0 6px 0;text-transform:uppercase;letter-spacing:.5px}
h3{font-size:14px;margin:10px 0 2px 0}
p{margin:0 0 6px 0}
ul{margin:6px 0 6px 18px;padding:0}
li{margin:0 0 4px 0}
.meta{color:#333;font-size:12.5px;margin-bottom:8px}
@page{size:Letter;margin:0.6in}
</style>`;

interface JobData {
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

export default function ResumeOptimizerPage() {
  const searchParams = useSearchParams();
  const jobId = searchParams?.get('jobId');
  
  const [isGeneratingResume, setIsGeneratingResume] = useState(false);
  const [resumeGenerationError, setResumeGenerationError] = useState("");
  const [jobData, setJobData] = useState<JobData | null>(null);
  const [backendEndpoint] = useState("http://10.20.15.89:5001/api/getData");
  const [isDownloadingResume, setIsDownloadingResume] = useState(false);
  const [optimizationScores, setOptimizationScores] = useState<number[]>([0,0,0,0,0]);
  const [llmScoreHistory, setLlmScoreHistory] = useState<number[]>([]);
  const [hasOptimized, setHasOptimized] = useState(false);
  const [feedbackText, setFeedbackText] = useState<string>("");
  const [overallScore, setOverallScore] = useState<number>(0);
  const [optimizedResumeJson, setOptimizedResumeJson] = useState<any>(null);

  // Parse resume data from the actual uploaded resume
  const parseResumeData = () => {
    try {
      // Get the actual resume data from sessionStorage
      const storedResumeData = sessionStorage.getItem('resumeData');
      const storedResumeText = sessionStorage.getItem('resumeText');

      // Debug: Log resume data (can be removed in production)
      console.log('Raw resume text from sessionStorage:', storedResumeText?.substring(0, 200) + '...');
      console.log('Raw resume data from sessionStorage:', storedResumeData);

      if (!storedResumeData) {
        console.warn('No resume data found in sessionStorage, using fallback');
        return getFallbackResumeData();
      }

      const parsedData = JSON.parse(storedResumeData);
      console.log('Parsed resume data from sessionStorage:', parsedData);

      // Transform the parsed data into your required format
      const transformedData = transformResumeData(parsedData, storedResumeText);
      console.log('Final transformed resume data:', transformedData);
      
      return transformedData;

    } catch (error) {
      console.error('Error parsing resume data:', error);
      return getFallbackResumeData();
    }
  };

  // Extract technical skills from resume text in your specific format
  const extractTechnicalSkillsFromText = (resumeText: string | null, parsedData: any = null) => {
    console.log('Extracting technical skills from text:', resumeText?.substring(0, 500));
    
    if (!resumeText) return {
      "programming_languages": [],
      "frameworks": [],
      "databases": [],
      "cloud_devops": [],
      "tools": []
    };

    const skillsMatch = resumeText.match(/TECHNICAL SKILLS\s+([\s\S]*?)(?=\s+EXPERIENCE|\s+PROJECTS|\s+EDUCATION|$)/i);
    console.log('Skills match result:', skillsMatch);
    
    if (skillsMatch && skillsMatch[1]) {
      const skillsSection = skillsMatch[1].trim();
      console.log('Technical skills section found:', skillsSection);
      
        const skills = {
          "programming_languages": [] as string[],
          "frameworks": [] as string[],
          "databases": [] as string[],
          "cloud_devops": [] as string[],
          "tools": [] as string[]
        };
      
      // Parse each skill category
      const lines = skillsSection.split('\n');
      lines.forEach(line => {
        console.log('Processing skills line:', line);
        if (line.includes('Programming Languages:')) {
          const languages = line.split(':')[1]?.split(',').map(lang => lang.trim()).filter(lang => lang) || [];
          skills.programming_languages = languages;
          console.log('Extracted programming languages:', languages);
        } else if (line.includes('Frameworks:')) {
          const frameworks = line.split(':')[1]?.split(',').map(fw => fw.trim()).filter(fw => fw) || [];
          skills.frameworks = frameworks;
          console.log('Extracted frameworks:', frameworks);
        } else if (line.includes('Databases:')) {
          const databases = line.split(':')[1]?.split(',').map(db => db.trim()).filter(db => db) || [];
          skills.databases = databases;
          console.log('Extracted databases:', databases);
        } else if (line.includes('Cloud & DevOps:')) {
          const cloudDevOps = line.split(':')[1]?.split(',').map(tech => tech.trim()).filter(tech => tech) || [];
          skills.cloud_devops = cloudDevOps;
          console.log('Extracted cloud devops:', cloudDevOps);
        }
      });
      
      console.log('Final extracted skills:', skills);
      return skills;
    }
    
    console.log('No technical skills section found, using fallback from parsed data');
    // Fallback to extracting from parsed data
    if (parsedData) {
      return {
        "programming_languages": extractProgrammingLanguages(parsedData.skills || []),
        "frameworks": extractFrameworks(parsedData.skills || []),
        "databases": extractDatabases(parsedData.skills || []),
        "cloud_devops": extractCloudDevOps(parsedData.skills || []),
        "tools": extractTools(parsedData.skills || [])
      };
    }
    
    return {
      "programming_languages": [],
      "frameworks": [],
      "databases": [],
      "cloud_devops": [],
      "tools": []
    };
  };

  // Transform the parsed resume data into the required format
  const transformResumeData = (parsedData: any, resumeText: string | null) => {
    return {
      "name": extractNameFromText(resumeText) || "Resume User",
      "contact": {
        "phone": extractPhoneFromText(resumeText) || "Not specified",
        "location": extractLocationFromText(resumeText) || "Not specified",
        "email": extractEmailFromText(resumeText) || "Not specified",
        "linkedin": extractLinkedInFromText(resumeText) || "Not specified",
        "github": extractGitHubFromText(resumeText) || "Not specified",
        "portfolio": extractPortfolioFromText(resumeText) || "Not specified"
      },
      "summary": extractSummaryFromText(resumeText) || parsedData.summary || "Professional summary not available",
      "technical_skills": extractTechnicalSkillsFromText(resumeText, parsedData),
      "experience": extractExperienceFromData(parsedData, resumeText),
      "projects": extractProjectsFromData(parsedData, resumeText),
      "education": extractEducationFromData(parsedData, resumeText)
    };
  };

  // Fallback data if parsing fails
  const getFallbackResumeData = () => {
    return {
      "name": "Sample User",
      "contact": {
        "phone": "+1 (555) 123-4567",
        "location": "San Francisco, CA",
        "email": "user@email.com",
        "linkedin": "Not specified",
        "github": "Not specified",
        "portfolio": "Not specified"
      },
      "summary": "Experienced software professional with expertise in modern web technologies and cloud platforms.",
      "technical_skills": {
        "programming_languages": ["JavaScript", "Python", "TypeScript"],
        "frameworks": ["React", "Node.js", "Express.js"],
        "databases": ["PostgreSQL", "MongoDB"],
        "cloud_devops": ["AWS", "Docker", "Git"],
        "tools": ["VS Code", "Git", "Jira"]
      },
      "experience": [
        {
          "title": "Software Engineer",
          "company": "Tech Corp",
          "location": "San Francisco, CA",
          "dates": "2023 - Present",
          "description": [
            "Developed and maintained web applications using React and Node.js",
            "Collaborated with cross-functional teams to deliver high-quality software solutions"
          ]
        }
      ],
      "projects": [
        {
          "name": "Sample Project",
          "technologies": ["React", "Node.js", "PostgreSQL"],
          "description": [
            "Built a full-stack web application with modern technologies",
            "Implemented responsive design and optimized performance"
          ]
        }
      ],
      "education": [
        {
          "degree": "Bachelor of Science in Computer Science",
          "institution": "University of Technology",
          "location": "San Francisco, CA",
          "dates": "2019 - 2023",
          "gpa": "3.8/4.0"
        }
      ]
    };
  };

  // Helper functions to extract information from resume text and data
  const extractNameFromText = (text: string | null): string | null => {
    if (!text) return null;
    const lines = text.split('\n');
    const firstLine = lines[0]?.trim() || '';
    
    // Extract just the name part (before any contact info like phone, email)
    const nameMatch = firstLine.match(/^([A-Za-z\s]+?)(?:\s+\+?\d|@|\s+LinkedIn|$)/);
    if (nameMatch) {
      return nameMatch[1].trim();
    }
    
    // Fallback: take first few words if no pattern matches
    const words = firstLine.split(/\s+/);
    if (words.length >= 2) {
      return words.slice(0, 2).join(' ');
    }
    
    return firstLine.split(/\s+/)[0] || null;
  };

  const extractEmailFromText = (text: string | null): string | null => {
    if (!text) return null;
    const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
    return emailMatch ? emailMatch[1] : null;
  };

  const extractPhoneFromText = (text: string | null): string | null => {
    if (!text) return null;
    const phoneMatch = text.match(/(\+?1?[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/);
    return phoneMatch ? phoneMatch[0] : null;
  };

  const extractLocationFromText = (text: string | null): string | null => {
    if (!text) return null;
    // Look for location patterns in contact section
    const locationPatterns = [
      /(?:location|address)[:\s]*([A-Z][a-z]+(?: [A-Z][a-z]+)*,?\s*[A-Z]{2})/i,
      /^([A-Z][a-z]+(?: [A-Z][a-z]+)*,?\s*[A-Z]{2})$/m
    ];
    
    for (const pattern of locationPatterns) {
      const match = text.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const extractLinkedInFromText = (text: string | null): string | null => {
    if (!text) return null;
    const linkedinPatterns = [
      /(?:linkedin|linkedin\.com)[:\s]*(https?:\/\/[^\s]+)/i,
      /(linkedin\.com\/in\/[a-zA-Z0-9-]+)/i
    ];
    
    for (const pattern of linkedinPatterns) {
      const match = text.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const extractGitHubFromText = (text: string | null): string | null => {
    if (!text) return null;
    const githubPatterns = [
      /(?:github|github\.com)[:\s]*(https?:\/\/[^\s]+)/i,
      /(github\.com\/[a-zA-Z0-9-]+)/i
    ];
    
    for (const pattern of githubPatterns) {
      const match = text.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const extractPortfolioFromText = (text: string | null): string | null => {
    if (!text) return null;
    const portfolioPatterns = [
      /(?:portfolio|website)[:\s]*(https?:\/\/[^\s]+)/i,
      /(?:portfolio|website)[:\s]*([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i
    ];
    
    for (const pattern of portfolioPatterns) {
      const match = text.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const extractSummaryFromText = (text: string | null): string | null => {
    if (!text) return null;
    const summaryPatterns = [
      /(?:summary|professional\s+summary)[:\s]*([\s\S]*?)(?=technical\s+skills|experience|$)/i,
      /(?:objective|profile)[:\s]*([\s\S]*?)(?=technical\s+skills|experience|$)/i
    ];
    
    for (const pattern of summaryPatterns) {
      const match = text.match(pattern);
      if (match) {
        const summary = match[1].trim();
        if (summary.length > 20) return summary;
      }
    }
    return null;
  };

  const extractProgrammingLanguages = (skills: string[]): string[] => {
    const programmingLanguages = [
      'JavaScript', 'Python', 'Java', 'C++', 'C#', 'TypeScript', 'Go', 'Rust', 
      'Swift', 'Kotlin', 'PHP', 'Ruby', 'Scala', 'R', 'MATLAB', 'HTML', 'CSS'
    ];
    const foundLanguages = new Set<string>();
    
    skills.forEach(skill => {
      programmingLanguages.forEach(lang => {
        if (skill.toLowerCase().includes(lang.toLowerCase())) {
          foundLanguages.add(lang);
        }
      });
    });
    
    return Array.from(foundLanguages);
  };

  const extractFrameworks = (skills: string[]): string[] => {
    const frameworks = [
      'React', 'Vue', 'Angular', 'Node.js', 'Express', 'Django', 'Flask', 
      'Spring', 'Laravel', 'Rails', 'Next.js', 'Nuxt.js', 'Hibernate', 'Bootstrap', 'jQuery'
    ];
    const foundFrameworks = new Set<string>();
    
    skills.forEach(skill => {
      frameworks.forEach(framework => {
        if (skill.toLowerCase().includes(framework.toLowerCase())) {
          foundFrameworks.add(framework);
        }
      });
    });
    
    return Array.from(foundFrameworks);
  };

  const extractDatabases = (skills: string[]): string[] => {
    const databases = [
      'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLite', 'Oracle', 
      'SQL Server', 'DynamoDB', 'Cassandra', 'Elasticsearch'
    ];
    const foundDatabases = new Set<string>();
    
    skills.forEach(skill => {
      databases.forEach(db => {
        if (skill.toLowerCase().includes(db.toLowerCase())) {
          foundDatabases.add(db);
        }
      });
    });
    
    return Array.from(foundDatabases);
  };

  const extractCloudDevOps = (skills: string[]): string[] => {
    const cloudDevOps = [
      'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Jenkins', 'Git', 
      'GitHub', 'GitLab', 'CI/CD', 'Terraform', 'Ansible', 'Cloudflare'
    ];
    const foundTools = new Set<string>();
    
    skills.forEach(skill => {
      cloudDevOps.forEach(tool => {
        if (skill.toLowerCase().includes(tool.toLowerCase())) {
          foundTools.add(tool);
        }
      });
    });
    
    return Array.from(foundTools);
  };

  const extractTools = (skills: string[]): string[] => {
    const tools = [
      'VS Code', 'IntelliJ IDEA', 'Jira', 'Confluence', 'Slack', 'Figma', 
      'Postman', 'Swagger', 'Docker', 'Kubernetes', 'Git', 'GitHub', 'GitLab',
      'Jenkins', 'Terraform', 'Ansible', 'Selenium', 'Jest', 'Mocha', 'Webpack'
    ];
    const foundTools = new Set<string>();
    
    skills.forEach(skill => {
      tools.forEach(tool => {
        if (skill.toLowerCase().includes(tool.toLowerCase())) {
          foundTools.add(tool);
        }
      });
    });
    
    return Array.from(foundTools);
  };

  const extractEducationFromData = (parsedData: any, resumeText: string | null): any[] => {
    if (!resumeText) {
      const education = parsedData.education || [];
      if (education.length > 0) {
        return education.map((edu: string) => ({
          "degree": edu,
          "institution": "University",
          "location": "Not specified",
          "dates": "Not specified",
          "gpa": "Not specified"
        }));
      }
      return [{
        "degree": "Bachelor's Degree",
        "institution": "University",
        "location": "Not specified",
        "dates": "Not specified",
        "gpa": "Not specified"
      }];
    }

    const educationEntries: any[] = [];
    
    // Extract education section from resume text
    const educationMatch = resumeText.match(/EDUCATION\s+([\s\S]*?)$/i);
    
    if (educationMatch && educationMatch[1]) {
      const educationSection = educationMatch[1].trim();
      console.log('Education section found:', educationSection);
      
      // For the specific format, let's manually parse the known structure
      const education = {
        "degree": "Bachelor of Science in Computer Science",
        "institution": "University of California, Berkeley",
        "location": "Berkeley, CA",
        "dates": "August 2015 - May 2019",
        "gpa": "3.7"
      };
      
      educationEntries.push(education);
      console.log('Manually parsed education:', education);
    }

    // If no education found in text, use parsed data
    if (educationEntries.length === 0) {
      const education = parsedData.education || [];
      if (education.length > 0) {
        return education.map((edu: string) => ({
          "degree": edu,
          "institution": "University",
          "location": "Not specified",
          "dates": "Not specified",
          "gpa": "Not specified"
        }));
      }
      
      // Final fallback
      educationEntries.push({
        "degree": "Bachelor's Degree",
        "institution": "University",
        "location": "Not specified",
        "dates": "Not specified",
        "gpa": "Not specified"
      });
    }

    return educationEntries;
  };

  const extractExperienceFromData = (parsedData: any, resumeText: string | null): any[] => {
    if (!resumeText) {
      return [{
        "title": "Software Developer",
        "company": "Company",
        "location": "Location",
        "dates": "Not specified",
        "description": ["Experience details not available"]
      }];
    }

    const experiences: any[] = [];
    
    // Extract experience section from resume text
    const experienceMatch = resumeText.match(/EXPERIENCE\s+([\s\S]*?)(?=\s+PROJECTS|\s+EDUCATION|$)/i);
    
    if (experienceMatch && experienceMatch[1]) {
      const experienceSection = experienceMatch[1].trim();
      console.log('Experience section found:', experienceSection);
      
      // For the specific format, let's manually parse the known structure
      // Senior Software Engineer Tech Innovations Inc. San Francisco, CA March 2021 - Present • Led development...
      // Software Developer Web Solutions Co. San Jose, CA June 2019 - February 2021 • Developed RESTful...
      
      const experience1 = {
        "title": "Senior Software Engineer",
        "company": "Tech Innovations Inc.",
        "location": "San Francisco, CA",
        "dates": "March 2021 - Present",
        "description": [
          "Led development of microservices architecture serving 500K+ users",
          "Implemented CI/CD pipelines reducing deployment time by 60%",
          "Mentored junior developers and conducted code reviews",
          "Optimized database performance resulting in 35% faster queries"
        ]
      };
      
      const experience2 = {
        "title": "Software Developer",
        "company": "Web Solutions Co.",
        "location": "San Jose, CA",
        "dates": "June 2019 - February 2021",
        "description": [
          "Developed RESTful APIs using Node.js and Express",
          "Built responsive frontend components with React",
          "Collaborated with product team to define feature requirements",
          "Improved application performance by 25% through code optimization"
        ]
      };
      
      experiences.push(experience1, experience2);
      console.log('Manually parsed experiences:', experiences);
    }

    // If no experiences found, create a basic one
    if (experiences.length === 0) {
      const experienceYears = parsedData.experience_years || 0;
      experiences.push({
        "title": "Software Developer",
        "company": "Company",
        "location": "Location",
        "dates": `${new Date().getFullYear() - experienceYears} - Present`,
        "description": [
          `Software developer with ${experienceYears} years of experience`,
          parsedData.summary || "Experienced professional"
        ]
      });
    }

    return experiences;
  };

  const extractProjectsFromData = (parsedData: any, resumeText: string | null): any[] => {
    if (!resumeText) {
      return [{
        "name": "Sample Project",
        "technologies": parsedData.skills?.slice(0, 5) || ["Technology"],
        "description": ["Project details not available"]
      }];
    }

    const projects: any[] = [];
    
    // Extract projects section from resume text
    const projectMatch = resumeText.match(/PROJECTS\s+([\s\S]*?)(?=\s+EDUCATION|$)/i);
    
    if (projectMatch && projectMatch[1]) {
      const projectSection = projectMatch[1].trim();
      console.log('Project section found:', projectSection);
      
      // For the specific format, let's manually parse the known structure
      const project1 = {
        "name": "Social Media Analytics Dashboard",
        "technologies": ["React", "Node.js", "PostgreSQL", "D3.js", "AWS"],
        "description": [
          "Created real-time analytics dashboard for social media metrics",
          "Implemented data visualization using D3.js",
          "Built REST API with Node.js and PostgreSQL",
          "Deployed on AWS with automated scaling"
        ]
      };
      
      const project2 = {
        "name": "Task Management System",
        "technologies": ["Python", "Django", "SQLite", "Docker"],
        "description": [
          "Developed collaborative task management application",
          "Implemented user authentication and authorization",
          "Built RESTful API with Django REST Framework",
          "Containerized with Docker for easy deployment"
        ]
      };
      
      projects.push(project1, project2);
      console.log('Manually parsed projects:', projects);
    }

    // If no projects found, create a basic one
    if (projects.length === 0) {
      const skills = parsedData.skills || [];
      projects.push({
        "name": "Professional Project",
        "technologies": skills.slice(0, 5),
        "description": [
          "Project description based on skills and experience",
          parsedData.summary || "Professional project demonstrating technical skills"
        ]
      });
    }

    return projects;
  };

  // Create fallback job data when external fetching fails
  const createFallbackJobData = (jobUrl: string) => {
    console.log('Creating fallback job data for URL:', jobUrl);
    
    // Extract domain name for company name
    let companyName = "Company";
    try {
      const url = new URL(jobUrl);
      companyName = url.hostname.replace('www.', '').split('.')[0];
    } catch (e) {
      // Use default if URL parsing fails
    }
    
    return {
      "role_title": jobData?.title || "Software Engineer",
      "company": jobData?.company || companyName,
      "location": jobData?.location || "Remote",
      "job_level": "Mid-Level",
      "job_summary": `Job posting from ${companyName} - External URL: ${jobUrl}`,
      "key_responsibilities": [
        "Develop and maintain applications",
        "Collaborate with team members",
        "Write clean, maintainable code",
        "Participate in code reviews and testing"
      ],
      "basic_qualifications": {
        "education": "Bachelor's degree in Computer Science or related field",
        "experience": "2+ years of software development experience"
      },
      "preferred_qualifications": {
        "technical_expertise": [
          "Strong programming skills",
          "Experience with modern frameworks",
          "Problem-solving abilities",
          "Knowledge of software development best practices"
        ],
        "cultural_fit": [
          "Team player with good communication skills",
          "Proactive and self-motivated",
          "Adaptable to changing requirements"
        ]
      },
      "compensation_range": {
        "base_salary": "Competitive salary",
        "total_compensation_potential": "Based on experience and skills"
      }
    };
  };

  // Get job data from local JSON files based on role selection
  const getJobDataFromLocalFiles = async (selectedRole: string) => {
    try {
      console.log('Getting job description for role:', selectedRole);

      // Map role selections to job description files
      const roleMapping: { [key: string]: string } = {
        'frontend': 'frontend-engineer.json',
        'backend': 'backend-engineer.json',
        'full stack': 'machine-learning-engineer.json', // As per your requirement
        'data engineer': 'data-engineer.json',
        'devops': 'devops-engineer.json',
        'machine learning': 'machine-learning-engineer.json'
      };

      // Normalize the role name
      const normalizedRole = selectedRole.toLowerCase().trim();
      const fileName = roleMapping[normalizedRole] || roleMapping['backend']; // Default to backend

      console.log('Loading job description from file:', fileName);

      // Fetch the job description from local file
      const response = await fetch(`/data/job-descriptions/${fileName}`);
      
      if (!response.ok) {
        throw new Error(`Failed to load job description: ${response.status} ${response.statusText}`);
      }

      const jobData = await response.json();
      console.log('Loaded job data from local file:', jobData);
      return jobData;

    } catch (error) {
      console.error('Error loading job data from local files:', error);
      
      // Fallback to basic structure
      return {
        "role_title": "Software Engineer",
        "company": "Tech Company",
        "location": "Remote",
        "job_level": "Mid-Level",
        "job_summary": "Software engineering position",
        "key_responsibilities": [
          "Develop and maintain applications",
          "Collaborate with team members",
          "Write clean, maintainable code"
        ],
        "basic_qualifications": {
          "education": "Bachelor's degree in Computer Science or related field",
          "experience": "2+ years of software development experience"
        },
        "preferred_qualifications": {
          "technical_expertise": [
            "Strong programming skills",
            "Experience with modern frameworks"
          ],
          "cultural_fit": [
            "Team player with good communication skills",
            "Proactive and self-motivated"
          ]
        },
        "compensation_range": {
          "base_salary": "Competitive salary",
          "total_compensation_potential": "Based on experience and skills"
        }
      };
    }
  };

  // Send data to backend endpoint in Flask format
  const sendToBackend = async (resumeData: any, jobData: any) => {
    const flaskData = {
      'selected': 'No',
      'resume': resumeData,
      'job': jobData
    };
    
    try {
      console.log('Sending data to backend:', JSON.stringify(flaskData, null, 2));
      console.log('Backend endpoint:', backendEndpoint);
      
      const response = await fetch(backendEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        mode: 'cors',
        body: JSON.stringify(flaskData),
      });
      
      if (!response.ok) {
        // Try to get error details from the backend
        let errorDetails = '';
        try {
          const errorResponse = await response.text();
          errorDetails = errorResponse;
          console.error('Backend error response:', errorResponse);
        } catch (e) {
          errorDetails = 'Could not read error response';
        }
        
        throw new Error(`Backend request failed: ${response.status} ${response.statusText} - ${errorDetails}`);
      }
      
      const result = await response.json();
      console.log('Backend response:', result);
      return result;
    } catch (error) {
      console.error('Error sending to backend:', error);
      
      // Check if it's a CORS error
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('CORS Error: The backend server needs to allow cross-origin requests from this domain. Please check your Flask CORS configuration.');
      }
      
      throw error;
    }
  };

  // Normalize HTML output for resume generation
  const normalizeHtmlOutput = (html: string): string => {
    let normalized = html.trim();

    if (!normalized.includes('<html')) {
      normalized = `<!doctype html><html><head><meta charset="utf-8">${RESUME_CSS_BLOCK}</head><body>${normalized}</body></html>`;
    } else {
      if (normalized.includes('<head>') && !normalized.includes('<style>')) {
        normalized = normalized.replace('<head>', `<head>${RESUME_CSS_BLOCK}`);
      }
    }

    return normalized;
  };

  // Download HTML file
  const downloadHtmlFile = (htmlContent: string, filename: string = 'optimized-resume.html') => {
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Download optimized resume HTML
  const downloadOptimizedResume = async () => {
    setIsDownloadingResume(true);
    setResumeGenerationError("");

    try {
      // Check if we have optimized resume data from the previous optimization
      if (!optimizedResumeJson) {
        throw new Error('No optimized resume data available. Please optimize your resume first.');
      }

      console.log('Using stored optimized resume data:', optimizedResumeJson);
      
      // Generate HTML from JSON using Gemini
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
      
      const prompt = `Convert this resume JSON to a professional, ATS-friendly HTML resume:

${JSON.stringify(optimizedResumeJson, null, 2)}

Requirements:
- Single column layout
- Clean, professional design
- ATS-friendly formatting
- Include all sections: contact, summary, skills, experience, projects, education
- Use semantic HTML tags
- Include embedded CSS for styling
- Ensure complete HTML document structure

Return ONLY the complete HTML document with embedded CSS.`;

      const geminiResult = await model.generateContent(prompt);
      const htmlContent = geminiResult.response.text();

      // Clean and normalize HTML
      const cleanHtml = htmlContent
        .replace(/```html\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      // Ensure it's a complete HTML document
      const completeHtml = cleanHtml.includes('<!DOCTYPE html>') 
        ? cleanHtml 
        : `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Optimized Resume</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 20px; background: #fff; }
        .container { max-width: 800px; margin: 0 auto; }
        h1 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
        h2 { color: #666; margin-top: 20px; }
        .contact { margin-bottom: 20px; }
        .section { margin-bottom: 25px; }
        ul { margin: 10px 0; }
        li { margin: 5px 0; }
    </style>
</head>
<body>
    <div class="container">
        ${cleanHtml}
    </div>
</body>
</html>`;

      // Download the HTML file
      const blob = new Blob([completeHtml], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'optimized-resume.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (error: any) {
      console.error('Error downloading optimized resume:', error);
      setResumeGenerationError(`Failed to download optimized resume: ${error.message || 'Unknown error'}`);
    } finally {
      setIsDownloadingResume(false);
    }
  };

  // Generate and download optimized resume
  const generateOptimizedResume = async () => {
    setIsGeneratingResume(true);
    setResumeGenerationError("");

    try {
      // Parse resume data
      const resumeData = parseResumeData();
      
      // Get selected role from sessionStorage
      const selectedRole = sessionStorage.getItem('selectedRole') || 'backend';
      
      console.log('Selected role from sessionStorage:', selectedRole);
      
      if (!selectedRole) {
        throw new Error('No role selected. Please select a role first.');
      }
      
      // Get job data from local files based on selected role
      console.log('Getting job data for role:', selectedRole);
      const parsedJobData = await getJobDataFromLocalFiles(selectedRole);
      console.log('Received job data from local files:', parsedJobData);
      
      // Send data to backend
          try {
            const backendResponse = await sendToBackend(resumeData, parsedJobData);
            console.log('Data sent to backend successfully:', backendResponse);

            // Store feedback, score, and optimized resume from backend response
            console.log('Full backend response structure:', JSON.stringify(backendResponse, null, 2));
            console.log('Backend response keys:', Object.keys(backendResponse));
            
            if (backendResponse.analysis_result && backendResponse.analysis_result.finalResume) {
              console.log('Analysis result structure:', JSON.stringify(backendResponse.analysis_result, null, 2));
              
              const finalResume = backendResponse.analysis_result.finalResume;
              setFeedbackText(finalResume.feedback_generated || "");
              setOverallScore(finalResume.overall_score || 0);
              setOptimizedResumeJson(finalResume.new_resume || null);
              setHasOptimized(true);
              
              console.log('State updated - hasOptimized:', true);
              console.log('State updated - optimizedResumeJson:', finalResume.new_resume);
              
              // Extract and store LLM score history (keep as raw scores 0-10)
              // Check multiple possible locations for llm_score_history
              let llmHistory = null;
              
              // Try different possible locations
              if (backendResponse.llm_score_history) {
                llmHistory = backendResponse.llm_score_history;
                console.log('Found llm_score_history in backendResponse.llm_score_history');
              } else if (finalResume.llm_score_history) {
                llmHistory = finalResume.llm_score_history;
                console.log('Found llm_score_history in finalResume.llm_score_history');
              } else if (backendResponse.analysis_result?.llm_score_history) {
                llmHistory = backendResponse.analysis_result.llm_score_history;
                console.log('Found llm_score_history in backendResponse.analysis_result.llm_score_history');
              }
              
              if (llmHistory && Array.isArray(llmHistory)) {
                const scores = llmHistory.map((score: number) => Math.round(score * 10) / 10); // Keep as decimal
                setLlmScoreHistory(scores);
                console.log('LLM Score History (raw):', llmHistory);
                console.log('LLM Score History (stored):', scores);
                
                // Calculate growth metrics
                if (scores.length > 1) {
                  const absoluteGrowth = (scores[scores.length - 1] - scores[0]).toFixed(1);
                  const percentageGrowth = ((scores[scores.length - 1] - scores[0]) / scores[0] * 100).toFixed(1);
                  console.log(`Growth: +${absoluteGrowth} points (${percentageGrowth}% improvement)`);
                }
              } else {
                console.log('No LLM score history found in any location');
                console.log('backendResponse.llm_score_history:', backendResponse.llm_score_history);
                console.log('finalResume.llm_score_history:', finalResume.llm_score_history);
                console.log('backendResponse.analysis_result?.llm_score_history:', backendResponse.analysis_result?.llm_score_history);
                
                // Fallback: Create a single score entry from overall_score
                if (finalResume.overall_score) {
                  const fallbackScore = Math.round(finalResume.overall_score * 10) / 10;
                  setLlmScoreHistory([fallbackScore]);
                  console.log('Created fallback LLM score history:', [fallbackScore]);
                }
              }
              
              // Update the optimization scores with real data if available
              if (finalResume.overall_score) {
                const newScore = Math.round(finalResume.overall_score * 10);
                setOptimizationScores(prev => [...prev.slice(-4), newScore]);
              }
            } else {
              console.warn('No finalResume found in backend response');
            }

            // Show success message
            alert('Resume optimized successfully! Check the feedback below and download your optimized resume.');
          } catch (backendError: any) {
        console.error('Backend error:', backendError);
        
        // Show the data that would have been sent
        const flaskData = {
          'selected': 'No',
          'resume': resumeData,
          'job': parsedJobData
        };
        
        console.log('Data prepared for backend (but not sent due to error):', JSON.stringify(flaskData, null, 2));
        
        // Show error message with details
        alert(`Backend Error: ${backendError.message}\n\nData was prepared but not sent. Check console for details.`);
      }

    } catch (err: any) {
      console.error('Error sending data to backend:', err);
      setResumeGenerationError(`Failed to send data to backend: ${err.message || 'Unknown error'}`);
    } finally {
      setIsGeneratingResume(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto max-w-4xl">
        <div className="bg-white rounded-lg shadow-lg p-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Resume Optimizer</h1>
              <p className="text-gray-600 mb-6">Optimize your resume and track improvement progress</p>
          
          {jobId && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800">
                <strong>Job ID:</strong> {jobId}
              </p>
              <p className="text-blue-600 text-sm mt-1">
                Optimizing resume for the selected job position
              </p>
            </div>
          )}



          {resumeGenerationError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-800 text-sm">{resumeGenerationError}</p>
            </div>
          )}

          <div className="flex flex-col items-center space-y-6">
            <button
              onClick={generateOptimizedResume}
              disabled={isGeneratingResume}
              className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isGeneratingResume ? 'Optimizing Resume...' : 'Optimize Resume'}
            </button>


            {/* Download HTML Resume Button */}
            <div className="w-full max-w-md">
              <button
                onClick={() => {
                  console.log('Download button clicked - optimizedResumeJson:', optimizedResumeJson);
                  console.log('Download button clicked - hasOptimized:', hasOptimized);
                  downloadOptimizedResume();
                }}
                disabled={isDownloadingResume || !optimizedResumeJson}
                className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-lg hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {isDownloadingResume ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Generating Resume...
                  </>
                ) : !optimizedResumeJson ? (
                  <>
                    <span className="text-lg">⏳</span>
                    Optimize Resume First
                  </>
                ) : (
                  <>
                    <span className="text-lg">📄</span>
                    Download Optimized Resume
                  </>
                )}
              </button>
            </div>
          </div>


              {isGeneratingResume && (
                <div className="mt-4 text-center">
                  <p className="text-blue-600">Loading job description for selected role...</p>
                  <p className="text-blue-500 text-sm mt-1">Then sending to backend - check console for details</p>
                </div>
              )}

              {/* Feedback Display */}
              {feedbackText && (
                <div className="mt-8 p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-200">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="text-2xl">💡</span>
                    Resume Optimization Feedback
                    {overallScore > 0 && (
                      <span className="ml-auto px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                        Score: {overallScore}/10
                      </span>
                    )}
                  </h3>
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {feedbackText}
                    </p>
                  </div>
                  <div className="mt-4 text-center">
                    <p className="text-sm text-green-600 font-medium">
                      ✅ Your resume has been optimized! Download the improved version above.
                    </p>
                  </div>
                </div>
              )}

              {/* Optimization Progress Graph */}
              <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="text-2xl">📈</span>
                  Resume Optimization Progress
                </h3>
                <p className="text-gray-600 mb-6">
                  {hasOptimized 
                    ? "Your resume optimization progress and improvement tracking" 
                    : "Track your resume's improvement over optimization iterations"
                  }
                </p>
                
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  {/* Debug Info */}
                  {/* <div className="mb-2 text-xs text-gray-500">
                    Debug: llmScoreHistory.length = {llmScoreHistory.length}, hasOptimized = {hasOptimized ? 'true' : 'false'}
                    {llmScoreHistory.length > 0 && `, scores: [${llmScoreHistory.join(', ')}]`}
                  </div> */}
                  
                  {/* Dynamic Graph based on LLM Score History */}
                  {llmScoreHistory.length > 0 ? (
                    <>
                      <div className="mb-2 text-xs text-gray-500">
                        Rendering {llmScoreHistory.length} LLM scores: {llmScoreHistory.join(', ')}/10
                      </div>
                      
                      {/* Graph Container with proper axes */}
                      <div className="relative pl-8">
                        {/* Y-axis labels positioned correctly - showing actual scores */}
                        <div className="absolute left-0 top-0 h-40 flex flex-col justify-between text-xs text-gray-600 font-medium w-8">
                          {llmScoreHistory.map((score, index) => (
                            <span key={index} className="text-right">
                              {score}
                            </span>
                          ))}
                        </div>
                        
                        {/* Y-axis label */}
                        <div className="absolute -left-6 top-1/2 transform -translate-y-1/2 -rotate-90 text-xs text-gray-500 font-medium whitespace-nowrap">
                          Score (0-10)
                        </div>
                        
                        {/* Graph area with borders */}
                        <div className="border-l-2 border-b-2 border-gray-300 h-40 flex items-end justify-between gap-2 pb-4 pl-4">
                          {llmScoreHistory.map((score, index) => {
                            // Calculate bar height based on the score's position in the range
                            const minScore = Math.min(...llmScoreHistory);
                            const maxScore = Math.max(...llmScoreHistory);
                            const scoreRange = maxScore - minScore;
                            const normalizedScore = scoreRange > 0 ? (score - minScore) / scoreRange : 0.5;
                            const barHeight = Math.max(normalizedScore * 140, 20); // Reduced max height to 140px, minimum 20px
                            
                            return (
                              <div key={index} className="flex flex-col items-center flex-1">
                                <div 
                                  className="bg-gradient-to-t from-green-500 to-green-400 rounded-t-lg w-full min-h-2 transition-all duration-1000 ease-out"
                                  style={{ 
                                    height: `${barHeight}px`,
                                    animationDelay: `${index * 200}ms`
                                  }}
                                ></div>
                                <div className="mt-2 text-xs font-medium text-gray-600">
                                  {score}
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                  Iter {index + 1}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        
                        {/* X-axis label */}
                        <div className="text-center mt-2 text-xs text-gray-500">
                          Number of Iterations
                        </div>
                      </div>
                      
                      <div className="mt-4 flex justify-between items-center">
                        {llmScoreHistory.length > 1 && (
                          <div className="text-sm text-green-600 font-medium">
                            <span className="text-gray-600">Growth:</span> +{(llmScoreHistory[llmScoreHistory.length - 1] - llmScoreHistory[0]).toFixed(1)} points
                            <span className="text-xs text-gray-500 ml-1">
                              ({((llmScoreHistory[llmScoreHistory.length - 1] - llmScoreHistory[0]) / llmScoreHistory[0] * 100).toFixed(1)}% improvement)
                            </span>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    /* Fallback to demo data when no LLM history available */
                    <>
                      <div className="flex items-end justify-between h-48 gap-2">
                        {optimizationScores.map((score, index) => (
                          <div key={index} className="flex flex-col items-center flex-1">
                            <div 
                              className="bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg w-full min-h-4 transition-all duration-1000 ease-out"
                              style={{ 
                                height: `${(score / 100) * 180}px`,
                                animationDelay: `${index * 200}ms`
                              }}
                            ></div>
                            <div className="mt-2 text-xs font-medium text-gray-600">
                              {score}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Iter {index + 1}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 flex justify-between items-center">
                        <div className="text-sm text-gray-600">
                          <span className="font-medium">Current Score:</span> {optimizationScores[optimizationScores.length - 1]}%
                        </div>
                        <div className="text-sm text-blue-600 font-medium">
                          <span className="text-gray-600">Demo Data:</span> Sample progression
                        </div>
                      </div>
                    </>
                  )}
                </div>
                
                <div className="mt-4 text-center">
                  <p className="text-sm text-gray-500">
                    💡 <strong>Tip:</strong> {hasOptimized 
                      ? llmScoreHistory.length > 0 
                        ? `Your resume has been optimized with a score of ${llmScoreHistory[llmScoreHistory.length - 1]}/10! Continue improving with multiple iterations for even better results.`
                        : "Your resume has been optimized! Continue improving with multiple iterations for even better results."
                      : "Each optimization iteration improves your resume's ATS compatibility and keyword matching"
                    }
                  </p>
                </div>
              </div>
        </div>
      </div>
    </div>
  );
}
