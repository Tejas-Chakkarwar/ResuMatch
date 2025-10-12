/**
 * Type definitions for external API data payloads
 * These types define the structure of data sent to external endpoints
 */

export interface ResumeData {
  skills: string[];
  experience_years: number;
  education: string[];
  summary: string;
}

export interface Job {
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

export interface CategoryEvaluation {
  name: string;
  score: number;
  weight: number;
  weighted_score: number;
  strengths: string[];
  gaps: string[];
  recommendations: string[];
}

export interface JobEvaluation {
  overall_score: number;
  match_percentage: number;
  summary: string;
  categories: CategoryEvaluation[];
  top_matching_skills: string[];
  critical_missing_skills: string[];
  keywords_to_add: string[];
  key_suggestions: string[];
}

// Payload types for different events

export interface ResumeParsedPayload {
  type: 'resume_parsed';
  target_role: string;
  resume_data: ResumeData;
  resume_text: string;
  timestamp: string;
}

export interface JobSearchResultsPayload {
  type: 'job_search_results';
  target_role: string;
  resume_data: ResumeData;
  jobs: Job[];
  total_results: number;
  timestamp: string;
}

export interface JobEvaluationPayload {
  type: 'job_evaluation';
  target_role: string;
  resume_data: ResumeData;
  job: Job;
  evaluation: JobEvaluation;
  timestamp: string;
}

// Union type for all possible payloads
export type ExternalAPIPayload = 
  | ResumeParsedPayload 
  | JobSearchResultsPayload 
  | JobEvaluationPayload;

// Response type from external endpoint
export interface ExternalAPIResponse {
  success: boolean;
  data?: any;
  error?: string;
  message?: string;
}

