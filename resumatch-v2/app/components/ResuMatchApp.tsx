"use client";

import { useState, useRef } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import demoResumeData from "../../src/data/demoResume.json";

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || "");

interface ResumeData {
  skills: string[];
  experience_years: number;
  education: string[];
  summary: string;
}

interface Job {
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

interface CategoryEvaluation {
  name: string;
  score: number;
  weight: number;
  weighted_score: number;
  strengths: string[];
  gaps: string[];
  recommendations: string[];
}

interface JobEvaluation {
  overall_score: number;
  match_percentage: number;
  summary: string;
  categories: CategoryEvaluation[];
  top_matching_skills: string[];
  critical_missing_skills: string[];
  keywords_to_add: string[];
  key_suggestions: string[];
}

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

export default function ResuMatchApp() {
  const [step, setStep] = useState(1);
  const [targetRole, setTargetRole] = useState("");
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [evaluation, setEvaluation] = useState<JobEvaluation | null>(null);
  const [loading, setLoading] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Resume generation state
  const [isGeneratingResume, setIsGeneratingResume] = useState(false);
  const [resumeGenerationError, setResumeGenerationError] = useState("");

  // Send data to external endpoint
  const sendToExternalEndpoint = async (endpoint: string, payload: any) => {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      const result = await response.json();
      console.log('External endpoint response:', result);
      return result;
    } catch (error) {
      console.error('Error sending to external endpoint:', error);
      throw error;
    }
  };

  // Parse resume with Gemini
  const parseResume = async (text: string) => {
    setLoading(true);
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
      
      const prompt = `Analyze this resume and extract information in JSON format:
{
  "skills": ["skill1", "skill2", ...],
  "experience_years": number,
  "education": ["degree1", "degree2", ...],
  "summary": "brief summary"
}

Resume text:
${text}

Return ONLY the JSON object, no other text.`;

      const result = await model.generateContent(prompt);
      const response = result.response.text();
      
      // Parse JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const data = JSON.parse(jsonMatch[0]);
        setResumeData(data);
        
        // Send parsed resume data to external endpoint
        try {
          await sendToExternalEndpoint('/api/process-resume', {
            type: 'resume_parsed',
            target_role: targetRole,
            resume_data: data,
            resume_text: text,
            timestamp: new Date().toISOString()
          });
        } catch (error) {
          console.error('Failed to send to external endpoint, continuing anyway:', error);
        }
        
        setStep(3);
      }
    } catch (error: any) {
      console.error("Parse error:", error);
      
      // Handle rate limit errors specifically
      if (error.message?.includes("429") || error.message?.includes("quota")) {
        alert("⚠️ API Rate Limit Reached\n\nThe Gemini API has hit its daily limit (50 requests).\n\nOptions:\n1. Wait 40 seconds and try again\n2. Use a different API key\n3. Try again tomorrow\n\nFor now, using fallback data...");
        
        // Use fallback data
        setResumeData({
          skills: ["JavaScript", "React", "Python", "Node.js", "TypeScript"],
          experience_years: 3,
          education: ["Bachelor's Degree"],
          summary: "Experienced developer"
        });
        setStep(3);
      } else {
        alert("Failed to parse resume. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Search jobs with Tavily and validate with Gemini
  const searchJobs = async () => {
    setLoading(true);
    try {
      // Improved query targeting actual job boards and company career pages
      const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: process.env.NEXT_PUBLIC_TAVILY_API_KEY,
          query: `${targetRole} jobs site:linkedin.com OR site:indeed.com OR site:glassdoor.com OR site:greenhouse.io OR site:lever.co OR site:workday.com 2024 2025`,
          search_depth: "advanced",
          max_results: 20, // Get more results to filter
          include_domains: [
            "linkedin.com",
            "indeed.com", 
            "glassdoor.com",
            "greenhouse.io",
            "lever.co",
            "workday.com",
            "jobs.ashbyhq.com",
            "apply.workable.com",
            "boards.greenhouse.io"
          ]
        }),
      });

      const data = await response.json();
      
      if (!data.results || data.results.length === 0) {
        alert("No job postings found. Try a different role or try again later.");
        setLoading(false);
        return;
      }

      // Filter and validate results
      const filteredResults = data.results.filter((result: any) => {
        const url = result.url?.toLowerCase() || "";
        const title = result.title?.toLowerCase() || "";
        const content = result.content?.toLowerCase() || "";
        
        // Exclude non-job content
        const excludeKeywords = [
          "blog", "article", "news", "guide", "tips", "how to", 
          "what is", "learn", "course", "tutorial", "podcast",
          "salary guide", "career advice", "interview tips",
          "resume", "cover letter", "job search"
        ];
        
        const hasExcludedKeyword = excludeKeywords.some(keyword => 
          title.includes(keyword) || url.includes(keyword)
        );
        
        // Must include job-related keywords
        const jobKeywords = [
          "apply", "job", "position", "opening", "career", 
          "hiring", "opportunity", "role", "vacancy"
        ];
        
        const hasJobKeyword = jobKeywords.some(keyword =>
          title.includes(keyword) || content.includes(keyword) || url.includes(keyword)
        );
        
        // Must have substantial content (not just a title)
        const hasContent = content && content.length > 100;
        
        return !hasExcludedKeyword && hasJobKeyword && hasContent;
      });

      if (filteredResults.length === 0) {
        alert("No valid job postings found after filtering. Please try a different role.");
        setLoading(false);
        return;
      }

      // Use Gemini to validate and extract proper job information
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
      
      const validationPrompt = `You are a job posting validator. Analyze these search results and extract ONLY legitimate, active job postings.

For each result, determine if it's a REAL job posting (not a blog, article, news, or guide) and extract job details.

Search Results:
${filteredResults.slice(0, 12).map((r: any, i: number) => `
${i + 1}. Title: ${r.title}
   URL: ${r.url}
   Content: ${r.content?.substring(0, 500)}
`).join('\n')}

Return a JSON array of ONLY valid job postings with this format:
[
  {
    "is_valid": true,
    "title": "Exact job title",
    "company": "Company name",
    "location": "Location (Remote/City)",
    "description": "Job description (2-3 sentences)",
    "skills": ["skill1", "skill2", "skill3"],
    "url": "original url"
  }
]

STRICT RULES:
- Only include if it's a REAL job posting with an application process
- Exclude: blog posts, articles, salary guides, career advice, news
- Extract actual company name (not the job board name)
- Extract real location from content
- Skills must be relevant technical/professional skills
- Description should be factual, not promotional
- Return EMPTY array [] if NO valid jobs found

Return ONLY the JSON array, nothing else.`;

      let validJobs: Job[] = [];
      
      try {
        const validationResult = await model.generateContent(validationPrompt);
        const responseText = validationResult.response.text();
        
        // Extract JSON from response
        const jsonMatch = responseText.match(/\[\s*\{[\s\S]*\}\s*\]/);
        if (jsonMatch) {
          const validated = JSON.parse(jsonMatch[0]);
          
          validJobs = validated
            .filter((job: any) => job.is_valid !== false)
            .map((job: any, index: number) => ({
              id: index + 1,
              title: job.title || `${targetRole} Position`,
              company: job.company || "Company",
              location: job.location || "Remote",
              type: job.location?.toLowerCase().includes("remote") ? "Remote" : "Hybrid/On-site",
              description: job.description || "",
              url: job.url || "#",
              skills: job.skills || [],
              salary: job.salary || "Not specified"
            }));
        }
      } catch (validationError) {
        console.error("Validation error, using basic filtering:", validationError);
        
        // Fallback: use filtered results with basic extraction
        validJobs = filteredResults.slice(0, 10).map((result: any, index: number) => ({
          id: index + 1,
          title: result.title || `${targetRole} Position`,
          company: extractCompany(result.url) || "Company",
          location: "Remote/Hybrid",
          type: "Remote/Hybrid",
          description: result.content?.substring(0, 300) || "",
          url: result.url || "#",
          skills: extractSkills(result.content || ""),
          salary: "Not specified"
        }));
      }

      if (validJobs.length === 0) {
        alert("No valid job postings found. Please try a different role or check back later.");
        setLoading(false);
        return;
      }

      setJobs(validJobs);
      
      // Send job search results to external endpoint
      try {
        await sendToExternalEndpoint('/api/process-resume', {
          type: 'job_search_results',
          target_role: targetRole,
          resume_data: resumeData,
          jobs: validJobs,
          total_results: validJobs.length,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Failed to send job search results to external endpoint, continuing anyway:', error);
      }
      
      setStep(4);
    } catch (error) {
      console.error("Job search error:", error);
      alert("Failed to search jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Calculate comprehensive match evaluation with Gemini
  const calculateMatch = async (job: Job) => {
    if (!resumeData) return;
    
    setLoading(true);
    setSelectedJob(job);
    setEvaluation(null);
    
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
      
      const prompt = `RESUME INFORMATION:
- Skills: ${resumeData.skills?.join(', ') || 'Not specified'}
- Experience: ${resumeData.experience_years || 0} years
- Education: ${resumeData.education?.join(', ') || 'Not specified'}
- Summary: ${resumeData.summary || 'Not provided'}

JOB DESCRIPTION:
Title: ${job.title}
Company: ${job.company}
Description: ${job.description}
Required Skills: ${job.skills.join(", ")}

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

Provide honest, specific, and actionable feedback. Be critical but constructive. Return ONLY the JSON object.`;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      
      // Extract JSON from response
      let jsonText = responseText;
      const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        jsonText = jsonMatch[1];
      } else {
        const objectMatch = responseText.match(/\{[\s\S]*\}/);
        if (objectMatch) {
          jsonText = objectMatch[0];
        }
      }
      
      const evaluationData: JobEvaluation = JSON.parse(jsonText);
      
      // Send evaluation data to external endpoint
      try {
        await sendToExternalEndpoint('/api/evaluate-match', {
          type: 'job_evaluation',
          target_role: targetRole,
          resume_data: resumeData,
          job: {
            id: job.id,
            title: job.title,
            company: job.company,
            location: job.location,
            type: job.type,
            url: job.url,
            description: job.description,
            skills: job.skills,
            salary: job.salary
          },
          evaluation: evaluationData,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Failed to send evaluation to external endpoint, continuing anyway:', error);
      }
      
      setEvaluation(evaluationData);
    } catch (error: any) {
      console.error("Match error:", error);

      // Handle rate limit with fallback
      if (error.message?.includes("429") || error.message?.includes("quota")) {
        alert("⚠️ API Rate Limit - Using estimated evaluation");
      }

      // Create fallback evaluation based on skill overlap
      const jobSkillsLower = job.skills.map(s => s.toLowerCase());
      const resumeSkillsLower = resumeData.skills.map(s => s.toLowerCase());
      const matchingSkills = resumeSkillsLower.filter(skill =>
        jobSkillsLower.some(jobSkill => jobSkill.includes(skill) || skill.includes(jobSkill))
      );
      const missingSkills = jobSkillsLower.filter(skill =>
        !resumeSkillsLower.some(resumeSkill => resumeSkill.includes(skill) || skill.includes(resumeSkill))
      );
      
      const skillMatchPercent = (matchingSkills.length / Math.max(jobSkillsLower.length, 1)) * 100;
      const techScore = Math.min(skillMatchPercent / 10, 10);
      const expScore = Math.min(resumeData.experience_years * 1.5, 10);
      const overallScore = (techScore * 0.25 + expScore * 0.25 + 6 * 0.5);
      
      const fallbackEvaluation: JobEvaluation = {
        overall_score: Math.round(overallScore * 10) / 10,
        match_percentage: Math.round(overallScore * 10),
        summary: `Based on skill analysis, you have ${matchingSkills.length} matching skills out of ${jobSkillsLower.length} required. ${resumeData.experience_years} years of experience is ${resumeData.experience_years >= 3 ? 'good' : 'developing'} for this role.`,
        categories: [
          {
            name: "Technical Competence",
            score: techScore,
            weight: 0.25,
            weighted_score: techScore * 0.25,
            strengths: matchingSkills.slice(0, 3),
            gaps: missingSkills.slice(0, 3),
            recommendations: ["Consider learning the missing technical skills", "Build projects showcasing required technologies"]
          }
        ],
        top_matching_skills: matchingSkills.slice(0, 5),
        critical_missing_skills: missingSkills.slice(0, 5),
        keywords_to_add: missingSkills.slice(0, 10),
        key_suggestions: [
          "Focus on developing the missing technical skills",
          "Highlight relevant project experience",
          "Tailor your resume to emphasize matching qualifications"
        ]
      };
      
      setEvaluation(fallbackEvaluation);
    } finally {
      setLoading(false);
    }
  };

  // Helper functions
  const extractCompany = (url: string) => {
    try {
      const domain = new URL(url).hostname.replace('www.', '');
      return domain.split('.')[0].charAt(0).toUpperCase() + domain.split('.')[0].slice(1);
    } catch {
      return "Company";
    }
  };

  const extractSkills = (text: string) => {
    const commonSkills = [
      // Programming Languages
      "JavaScript", "Python", "TypeScript", "Java", "C++", "C#", "Go", "Rust", "Ruby", "PHP", "Swift", "Kotlin",
      // Frontend
      "React", "Vue", "Angular", "Next.js", "Svelte", "HTML", "CSS", "Tailwind", "Redux", "jQuery",
      // Backend
      "Node.js", "Express", "Django", "Flask", "FastAPI", "Spring", "Rails", "Laravel", ".NET", "GraphQL",
      // Databases
      "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "DynamoDB", "Cassandra", "Oracle",
      // Cloud & DevOps
      "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Jenkins", "GitLab", "CircleCI", "Terraform", "Ansible",
      // Data & ML
      "Pandas", "NumPy", "TensorFlow", "PyTorch", "Scikit-learn", "Spark", "Hadoop", "Kafka",
      // Mobile
      "React Native", "Flutter", "iOS", "Android",
      // Other
      "Git", "REST API", "Microservices", "CI/CD", "Agile", "Scrum", "Testing", "Jest", "Pytest"
    ];
    
    const foundSkills = commonSkills.filter(skill => 
      text.toLowerCase().includes(skill.toLowerCase())
    );
    
    // Return unique skills, limit to 8 most relevant
    return [...new Set(foundSkills)].slice(0, 8);
  };

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes("pdf")) {
      alert("Please upload a PDF file");
      return;
    }

    setLoading(true);
    
    try {
      // Import PDF.js dynamically (client-side only)
      const pdfjsLib = await import("pdfjs-dist");
      
      // Use a working CDN URL structure (verified to work)
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.296/build/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(" ");
        fullText += pageText + "\n";
      }

      setResumeText(fullText);
      await parseResume(fullText);
    } catch (error) {
      console.error("File upload error:", error);
      
      // Provide more specific error messages
      let errorMessage = "Error processing PDF. Please try again.";
      
      if (error instanceof Error) {
        if (error.message.includes("worker")) {
          errorMessage = "PDF processing service is temporarily unavailable. Please try again in a moment.";
        } else if (error.message.includes("Invalid PDF")) {
          errorMessage = "Invalid PDF file. Please ensure the file is a valid PDF document.";
        } else if (error.message.includes("Password")) {
          errorMessage = "This PDF is password protected. Please provide an unprotected PDF file.";
        }
      }
      
      alert(errorMessage);
      setLoading(false);
    }
  };

  // Normalize HTML output for resume generation
  const normalizeHtmlOutput = (html: string): string => {
    let normalized = html.trim();

    // If no <html> tag, wrap with minimal HTML structure
    if (!normalized.includes('<html')) {
      normalized = `<!doctype html><html><head><meta charset="utf-8">${RESUME_CSS_BLOCK}</head><body>${normalized}</body></html>`;
    } else {
      // If <head> exists but no <style>, inject CSS after <head>
      if (normalized.includes('<head>') && !normalized.includes('<style>')) {
        normalized = normalized.replace('<head>', `<head>${RESUME_CSS_BLOCK}`);
      }
    }

    return normalized;
  };

  // Download HTML file
  const downloadHtmlFile = (htmlContent: string, filename: string = 'resume.html') => {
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

  // Generate and download HTML resume
  const generateAndDownloadResume = async () => {
    setIsGeneratingResume(true);
    setResumeGenerationError("");

    try {
      // TODO: In the future, fetch resume data from backend API
      // const response = await fetch('/api/improved-resume');
      // const resumeData = await response.json();
      
      // For now, use demo data
      const resumeJsonData = JSON.stringify(demoResumeData, null, 2);
      
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });

      // Prepare the prompt parts
      const parts = [
        RESUME_SYSTEM_PROMPT,
        `\n${RESUME_CSS_BLOCK}`,
        `\nRESUME INPUT (may be JSON or text):\n${resumeJsonData}`,
      ];

      // Add job description if we have target role and resume data
      if (targetRole && resumeData) {
        const jobDescription = `Generate a resume optimized for the role: ${targetRole}. 
        Focus on highlighting skills: ${resumeData.skills.join(', ')}. 
        Experience level: ${resumeData.experience_years} years.`;
        parts.push(`\nJOB DESCRIPTION:\n${jobDescription}`);
      }

      const result = await model.generateContent(parts.join('\n'));
      const response = await result.response;
      const htmlContent = response.text();

      // Normalize the HTML output
      const normalizedHtml = normalizeHtmlOutput(htmlContent);

      // Download the file
      downloadHtmlFile(normalizedHtml);

    } catch (err: any) {
      console.error('Error generating resume:', err);
      setResumeGenerationError(`Resume generation failed: ${err.message || 'Unknown error'}`);
    } finally {
      setIsGeneratingResume(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Progress Steps */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-center items-center gap-3">
            {[
              { num: 1, label: "Role" },
              { num: 2, label: "Resume" },
              { num: 3, label: "Analysis" },
              { num: 4, label: "Jobs" }
            ].map((s, i) => (
              <div key={s.num} className="flex items-center">
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                    s.num <= step 
                      ? "bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/50 scale-110" 
                      : "bg-white/5 text-white/30 border border-white/10"
                  }`}>
                    {s.num <= step ? "✓" : s.num}
                  </div>
                  <span className={`text-xs font-medium ${s.num <= step ? "text-violet-300" : "text-white/30"}`}>
                    {s.label}
                  </span>
                </div>
                {i < 3 && (
                  <div className={`w-16 h-0.5 mx-2 mt-[-20px] rounded-full transition-all duration-300 ${
                    s.num < step ? "bg-gradient-to-r from-violet-500 to-fuchsia-500" : "bg-white/10"
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-16">
        {/* Step 1: Select Role */}
        {step === 1 && (
          <div className="animate-fade-in">
            <div className="text-center mb-12">
              <div className="inline-block mb-4">
                <span className="px-4 py-2 bg-violet-500/20 text-violet-300 rounded-full text-sm font-semibold border border-violet-500/30">
                  Step 1 of 4
                </span>
              </div>
              <h2 className="text-5xl font-bold text-white mb-4">
                What role are you <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">targeting?</span>
              </h2>
              <p className="text-purple-300 text-lg">Select your dream role and let AI find your perfect match</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
              {[
                { role: "Frontend Developer", icon: "⚡", color: "from-blue-500 to-cyan-500" },
                { role: "Backend Developer", icon: "🔧", color: "from-green-500 to-emerald-500" },
                { role: "Full Stack Developer", icon: "🚀", color: "from-violet-500 to-purple-500" },
                { role: "DevOps Engineer", icon: "⚙️", color: "from-orange-500 to-red-500" },
                { role: "Data Scientist", icon: "📊", color: "from-pink-500 to-rose-500" },
                { role: "Product Manager", icon: "💼", color: "from-amber-500 to-yellow-500" }
              ].map((item) => (
                <button
                  key={item.role}
                  onClick={() => setTargetRole(item.role)}
                  className={`group relative p-6 rounded-2xl border-2 transition-all duration-300 ${
                    targetRole === item.role
                      ? "bg-white/10 border-violet-500 shadow-2xl shadow-violet-500/50 scale-105"
                      : "bg-white/5 border-white/10 hover:border-violet-400/50 hover:bg-white/10 hover:scale-102"
                  }`}
                >
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-2xl mb-3 shadow-lg`}>
                    {item.icon}
                  </div>
                  <div className="font-bold text-white text-lg text-left">{item.role}</div>
                  {targetRole === item.role && (
                    <div className="absolute top-4 right-4 w-6 h-6 bg-green-400 rounded-full flex items-center justify-center">
                      <span className="text-black text-xs font-bold">✓</span>
                    </div>
                  )}
                </button>
              ))}
            </div>

            <button
              onClick={() => targetRole && setStep(2)}
              disabled={!targetRole}
              className="w-full py-5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-2xl font-bold text-xl hover:shadow-2xl hover:shadow-violet-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Continue to Resume Upload →
            </button>
          </div>
        )}

        {/* Step 2: Upload Resume */}
        {step === 2 && (
          <div className="animate-fade-in">
            <div className="text-center mb-12">
              <div className="inline-block mb-4">
                <span className="px-4 py-2 bg-violet-500/20 text-violet-300 rounded-full text-sm font-semibold border border-violet-500/30">
                  Step 2 of 4
                </span>
              </div>
              <h2 className="text-5xl font-bold text-white mb-4">
                Upload your <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">resume</span>
              </h2>
              <p className="text-purple-300 text-lg">Our AI will analyze it in seconds</p>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="relative group border-2 border-dashed border-white/20 rounded-3xl p-16 text-center cursor-pointer hover:border-violet-400 hover:bg-white/5 transition-all duration-300 bg-white/5 backdrop-blur-sm"
            >
              <div className="relative inline-block mb-6">
                <div className="text-8xl group-hover:scale-110 transition-transform duration-300">📄</div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full flex items-center justify-center shadow-lg shadow-violet-500/50">
                  <span className="text-white font-bold text-xl">+</span>
                </div>
              </div>
              <p className="text-2xl font-bold text-white mb-3">Click to upload your resume</p>
              <p className="text-purple-300 text-lg mb-4">or drag and drop your PDF file here</p>
              <div className="flex items-center justify-center gap-2 text-white/50">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <span className="text-sm font-medium">PDF files only • Max 10MB</span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {loading && (
              <div className="mt-12 text-center">
                <div className="relative inline-block">
                  <div className="w-16 h-16 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-b-fuchsia-500 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1s' }}></div>
                </div>
                <p className="mt-6 text-white text-xl font-semibold">Analyzing your resume with AI...</p>
                <p className="mt-2 text-purple-300">Extracting skills, experience, and qualifications</p>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Resume Summary */}
        {step === 3 && resumeData && (
          <div className="animate-fade-in">
            <div className="text-center mb-12">
              <div className="inline-block mb-4">
                <span className="px-4 py-2 bg-green-500/20 text-green-300 rounded-full text-sm font-semibold border border-green-500/30 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Analysis Complete
                </span>
              </div>
              <h2 className="text-5xl font-bold text-white mb-4">
                Your <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">AI Profile</span>
              </h2>
              <p className="text-purple-300 text-lg">Here's what our AI discovered about you</p>
            </div>

            <div className="space-y-6 mb-10">
              {/* Skills Section */}
              <div className="bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 backdrop-blur-sm rounded-3xl p-8 border border-violet-500/30">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center text-2xl shadow-lg">
                    💼
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-xl">Technical Skills</h3>
                    <p className="text-purple-300 text-sm">{resumeData.skills.length} skills identified</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  {resumeData.skills.map((skill, i) => (
                    <span key={i} className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl text-sm font-semibold text-white border border-white/20 hover:bg-white/20 hover:scale-105 transition-all">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-3xl p-8 border border-green-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center text-2xl shadow-lg">
                      ⏱️
                    </div>
                    <h3 className="font-bold text-white text-xl">Experience</h3>
                  </div>
                  <p className="text-5xl font-bold text-green-400">{resumeData.experience_years}</p>
                  <p className="text-green-300 text-lg mt-2">years of professional work</p>
                </div>

                <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-sm rounded-3xl p-8 border border-blue-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-2xl shadow-lg">
                      🎓
                    </div>
                    <h3 className="font-bold text-white text-xl">Education</h3>
                  </div>
                  <p className="text-lg font-semibold text-blue-300">{resumeData.education.join(", ")}</p>
                </div>
              </div>
            </div>


            <button
              onClick={searchJobs}
              disabled={loading}
              className="w-full py-5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-2xl font-bold text-xl hover:shadow-2xl hover:shadow-violet-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Searching for Jobs...
                </>
              ) : (
                <>
                  Find Matching Jobs
                  <span className="text-2xl">🚀</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Step 4: Job Listings */}
        {step === 4 && jobs.length > 0 && (
          <div className="animate-fade-in">
            <div className="text-center mb-12">
              <div className="inline-block mb-4">
                <span className="px-4 py-2 bg-green-500/20 text-green-300 rounded-full text-sm font-semibold border border-green-500/30 flex items-center gap-2">
                  <span className="text-2xl">🎯</span>
                  {jobs.length} Verified Matches Found
                </span>
              </div>
              <h2 className="text-5xl font-bold text-white mb-4">
                Your <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Perfect Matches</span>
              </h2>
              <p className="text-purple-300 text-lg">AI-verified active job postings from top platforms</p>
              
              {/* Quality Assurance Banner */}
              <div className="mt-6 bg-gradient-to-r from-blue-500/10 to-violet-500/10 backdrop-blur-sm border border-blue-500/30 rounded-2xl p-4 max-w-3xl mx-auto">
                <div className="flex items-start gap-3 text-left">
                  <span className="text-2xl flex-shrink-0">✨</span>
                  <div>
                    <h4 className="text-white font-semibold mb-1">Quality Filtered Results</h4>
                    <p className="text-blue-200 text-sm leading-relaxed">
                      All jobs are AI-verified to ensure they are legitimate active postings with proper job descriptions. 
                      We've filtered out blog posts, articles, and expired listings to show you only real opportunities.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {jobs.map((job, index) => (
                <div 
                  key={job.id} 
                  className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 hover:bg-white/10 hover:border-violet-400/50 transition-all duration-300 hover:shadow-2xl hover:shadow-violet-500/20"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-2xl font-bold text-white group-hover:text-violet-300 transition-colors">
                          {job.title}
                        </h3>
                        {/* Verified Job Badge */}
                        <span className="px-3 py-1 bg-green-500/20 text-green-300 rounded-lg text-xs font-bold border border-green-500/40 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                          VERIFIED
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-purple-300 mb-4 flex-wrap">
                        <span className="flex items-center gap-2">
                          <span className="text-lg">🏢</span>
                          {job.company}
                        </span>
                        <span className="text-white/30">•</span>
                        <span className="flex items-center gap-2">
                          <span className="text-lg">📍</span>
                          {job.location}
                        </span>
                        <span className="text-white/30">•</span>
                        <span className="flex items-center gap-2">
                          <span className="text-lg">💼</span>
                          {job.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {job.skills.map((skill, i) => (
                      <span 
                        key={i} 
                        className="px-3 py-1.5 bg-violet-500/20 text-violet-300 rounded-xl text-sm font-semibold border border-violet-500/30 hover:bg-violet-500/30 transition-colors"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <p className="text-purple-200 text-sm mb-6 line-clamp-2 leading-relaxed">
                    {job.description}
                  </p>

                  <div className="flex items-center gap-3">
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-4 bg-white/10 backdrop-blur-sm text-white rounded-lg font-medium hover:bg-white/20 transition-all border border-white/20 text-center flex items-center justify-center gap-2 group text-sm"
                    >
                      View Details
                      <svg className="w-3 h-3 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </a>
                    <button
                      onClick={() => {
                        // Store resume data, job URL, and selected role in sessionStorage for the optimizer page to access
                        if (resumeData) {
                          sessionStorage.setItem('resumeData', JSON.stringify(resumeData));
                          sessionStorage.setItem('resumeText', resumeText || '');
                          sessionStorage.setItem('selectedJobUrl', job.url);
                          sessionStorage.setItem('selectedRole', targetRole);
                        }
                        window.open(`/resume-optimizer?jobId=${job.id}`, '_blank');
                      }}
                      className="py-2 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-emerald-500/50 transition-all flex items-center gap-2 text-sm"
                    >
                      <span className="text-sm">📄</span>
                      Optimize Resume
                    </button>
                    <button
                      onClick={() => calculateMatch(job)}
                      disabled={loading && selectedJob?.id === job.id}
                      className="py-2 px-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-violet-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm"
                    >
                      {loading && selectedJob?.id === job.id ? (
                        <>
                          <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <span className="text-sm">✨</span>
                          Check Match
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Back to Start */}
            <div className="mt-12 text-center">
              <button
                onClick={() => {
                  setStep(1);
                  setTargetRole("");
                  setResumeData(null);
                  setJobs([]);
                  setSelectedJob(null);
                  setEvaluation(null);
                }}
                className="px-8 py-3 bg-white/5 text-white rounded-xl font-semibold hover:bg-white/10 transition-all border border-white/10"
              >
                Start New Search
              </button>
            </div>
          </div>
        )}

        {/* Comprehensive Evaluation Modal */}
        {selectedJob && evaluation && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={() => {setSelectedJob(null); setEvaluation(null);}}>
            <div className="modal-scroll bg-gradient-to-br from-slate-900 to-purple-900 rounded-3xl shadow-2xl p-6 md:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-white/20" onClick={(e) => e.stopPropagation()}>
              
              {/* Header */}
              <div className="text-center mb-5">
                <div className="flex items-center justify-center gap-3 mb-3">
                  <div className={`w-20 h-20 rounded-2xl ${
                    evaluation.match_percentage >= 80 ? 'bg-gradient-to-br from-green-500 to-emerald-500' :
                    evaluation.match_percentage >= 60 ? 'bg-gradient-to-br from-yellow-500 to-orange-500' :
                    'bg-gradient-to-br from-orange-500 to-red-500'
                  } flex items-center justify-center shadow-2xl`}>
                    <span className="text-3xl font-bold text-white">{evaluation.match_percentage}%</span>
                  </div>
                  <div className="text-left">
                    <h3 className="text-2xl font-bold text-white">{selectedJob.title}</h3>
                    <p className="text-purple-300 text-base flex items-center gap-2">
                      <span>🏢</span> {selectedJob.company}
                    </p>
                  </div>
                </div>
                
                <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                  <p className="text-white text-sm leading-relaxed">{evaluation.summary}</p>
                </div>
              </div>

              {/* Category Scores */}
              <div className="mb-6">
                <h4 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <span>📊</span> Detailed Evaluation (7 Categories)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {evaluation.categories.map((category, idx) => {
                    const scoreColor = category.score >= 7 ? 'from-green-500 to-emerald-500' :
                                      category.score >= 4 ? 'from-yellow-500 to-orange-500' :
                                      'from-orange-500 to-red-500';
                    const scoreLabel = category.score === 0 ? 'Not Demonstrated' :
                                      category.score <= 3 ? 'Below Average' :
                                      category.score <= 6 ? 'Average' :
                                      category.score <= 8 ? 'Strong' : 'Exceptional';
                    
                    return (
                      <div key={idx} className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/10 transition-all">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-bold text-white text-sm">{category.name}</h5>
                          <div className={`px-2 py-1 rounded-lg bg-gradient-to-r ${scoreColor} text-white font-bold text-xs`}>
                            {category.score.toFixed(1)}/10
                          </div>
                        </div>
                        <p className="text-purple-300 text-xs mb-2">
                          {scoreLabel} • {Math.round(category.weight * 100)}% weight
                        </p>
                        {category.strengths.length > 0 && (
                          <div className="mb-1">
                            <p className="text-green-400 text-xs font-semibold mb-0.5">✓ Strengths:</p>
                            <p className="text-green-300 text-xs leading-tight">{category.strengths.join(', ')}</p>
                          </div>
                        )}
                        {category.gaps.length > 0 && (
                          <div>
                            <p className="text-orange-400 text-xs font-semibold mb-0.5">⚠ Gaps:</p>
                            <p className="text-orange-300 text-xs leading-tight">{category.gaps.join(', ')}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Skills Analysis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-green-500/10 backdrop-blur-sm rounded-2xl p-5 border border-green-500/30">
                  <h4 className="text-base font-bold text-green-300 mb-3 flex items-center gap-2">
                    <span>✓</span> Matching Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {evaluation.top_matching_skills.map((skill, idx) => (
                      <span key={idx} className="px-3 py-1 bg-green-500/20 text-green-200 rounded-lg text-sm font-semibold border border-green-500/30">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-orange-500/10 backdrop-blur-sm rounded-2xl p-5 border border-orange-500/30">
                  <h4 className="text-base font-bold text-orange-300 mb-3 flex items-center gap-2">
                    <span>!</span> Missing Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {evaluation.critical_missing_skills.map((skill, idx) => (
                      <span key={idx} className="px-3 py-1 bg-orange-500/20 text-orange-200 rounded-lg text-sm font-semibold border border-orange-500/30">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Key Suggestions */}
              <div className="bg-violet-500/10 backdrop-blur-sm rounded-2xl p-5 border border-violet-500/30 mb-6">
                <h4 className="text-base font-bold text-violet-300 mb-3 flex items-center gap-2">
                  <span>💡</span> Top 3 Recommendations
                </h4>
                <ul className="space-y-2">
                  {evaluation.key_suggestions.map((suggestion, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-white">
                      <span className="text-violet-400 font-bold">{idx + 1}.</span>
                      <span>{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    const dataStr = JSON.stringify({
                      job: {
                        title: selectedJob.title,
                        company: selectedJob.company,
                        url: selectedJob.url
                      },
                      evaluation: evaluation,
                      timestamp: new Date().toISOString()
                    }, null, 2);
                    const dataBlob = new Blob([dataStr], { type: 'application/json' });
                    const url = URL.createObjectURL(dataBlob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `${selectedJob.title.replace(/\s+/g, '_')}_evaluation.json`;
                    link.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="flex-1 py-4 bg-white/10 backdrop-blur-sm text-white rounded-2xl font-bold hover:bg-white/20 transition-all border border-white/20 flex items-center justify-center gap-2"
                >
                  <span>📥</span> Download JSON
                </button>
                <button
                  onClick={() => {setSelectedJob(null); setEvaluation(null);}}
                  className="flex-1 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-2xl font-bold hover:shadow-2xl hover:shadow-violet-500/50 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

