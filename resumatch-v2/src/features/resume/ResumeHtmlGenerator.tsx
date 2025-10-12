"use client";

import React, { useState, useEffect } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import demoResumeData from '../../data/demoResume.json';

const SYSTEM_PROMPT = `You are a schema-agnostic resume formatter.
Input: a resume in ANY format (JSON or text) and an optional job description.
Output: ONE complete, single-column, ATS-safe HTML document.
- Allowed tags only: html, head, meta, style, body, h1, h2, h3, p, ul, li, a, strong, em, span, section, hr
- No tables, images, icons, columns, headers/footers.
- Infer common sections when present; omit missing ones. Do not invent facts, employers, dates, or numbers.
- Prefer YYYY–MM or "Month YYYY"; ongoing roles: end date "Present".
- Return ONLY valid <html>...</html>.`;

const CSS_BLOCK = `<style>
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

interface ResumeHtmlGeneratorProps {
  className?: string;
}

type SourceMode = 'demo' | 'backend';

export default function ResumeHtmlGenerator({ className = '' }: ResumeHtmlGeneratorProps) {
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [resumeContent, setResumeContent] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [sourceMode, setSourceMode] = useState<SourceMode>('demo');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [genAI, setGenAI] = useState<GoogleGenerativeAI | null>(null);

  // Load demo resume data on mount
  useEffect(() => {
    if (sourceMode === 'demo') {
      setResumeContent(JSON.stringify(demoResumeData, null, 2));
    } else {
      // TODO: switch to backend JSON via GET /api/improved-resume
      setResumeContent(JSON.stringify(demoResumeData, null, 2));
    }
  }, [sourceMode]);

  // Initialize Gemini AI when API key is provided
  useEffect(() => {
    if (geminiApiKey.trim()) {
      try {
        const ai = new GoogleGenerativeAI(geminiApiKey.trim());
        setGenAI(ai);
        setError('');
      } catch (err) {
        setError('Invalid API key format');
        setGenAI(null);
      }
    } else {
      setGenAI(null);
    }
  }, [geminiApiKey]);

  const normalizeHtmlOutput = (html: string): string => {
    let normalized = html.trim();

    // If no <html> tag, wrap with minimal HTML structure
    if (!normalized.includes('<html')) {
      normalized = `<!doctype html><html><head><meta charset="utf-8">${CSS_BLOCK}</head><body>${normalized}</body></html>`;
    } else {
      // If <head> exists but no <style>, inject CSS after <head>
      if (normalized.includes('<head>') && !normalized.includes('<style>')) {
        normalized = normalized.replace('<head>', `<head>${CSS_BLOCK}`);
      }
    }

    return normalized;
  };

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

  const handleGenerate = async () => {
    if (!genAI) {
      setError('Please enter a valid Gemini API key');
      return;
    }

    if (!resumeContent.trim()) {
      setError('Please provide resume content');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      // Prepare the prompt parts
      const parts = [
        SYSTEM_PROMPT,
        `\n${CSS_BLOCK}`,
        `\nRESUME INPUT (may be JSON or text):\n${resumeContent}`,
      ];

      if (jobDescription.trim()) {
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
      setError(`Generation failed: ${err.message || 'Unknown error'}`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className={`max-w-4xl mx-auto p-6 ${className}`}>
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">HTML Resume Generator</h1>
        
        {/* Source Mode Toggle */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Data Source
          </label>
          <div className="flex space-x-4">
            <label className="flex items-center">
              <input
                type="radio"
                value="demo"
                checked={sourceMode === 'demo'}
                onChange={(e) => setSourceMode(e.target.value as SourceMode)}
                className="mr-2"
              />
              Demo JSON
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                value="backend"
                checked={sourceMode === 'backend'}
                onChange={(e) => setSourceMode(e.target.value as SourceMode)}
                className="mr-2"
              />
              Backend API (TODO)
            </label>
          </div>
          {sourceMode === 'backend' && (
            <p className="text-sm text-gray-500 mt-1">
              TODO: Implement backend JSON fetching from /api/improved-resume
            </p>
          )}
        </div>

        {/* API Key Input */}
        <div className="mb-6">
          <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 mb-2">
            Gemini API Key
          </label>
          <input
            type="password"
            id="apiKey"
            value={geminiApiKey}
            onChange={(e) => setGeminiApiKey(e.target.value)}
            placeholder="Enter your Gemini API key (AIza...)"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Demo only—API key is used client-side. For production, move calls server-side or use Firebase AI Logic/App Check or OAuth.
          </p>
        </div>

        {/* Resume Content */}
        <div className="mb-6">
          <label htmlFor="resumeContent" className="block text-sm font-medium text-gray-700 mb-2">
            Resume Content (JSON or Text)
          </label>
          <textarea
            id="resumeContent"
            value={resumeContent}
            onChange={(e) => setResumeContent(e.target.value)}
            rows={12}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
            placeholder="Paste your resume content here (JSON or plain text)..."
          />
        </div>

        {/* Job Description (Optional) */}
        <div className="mb-6">
          <label htmlFor="jobDescription" className="block text-sm font-medium text-gray-700 mb-2">
            Job Description (Optional)
          </label>
          <textarea
            id="jobDescription"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Paste job description to tailor the resume..."
          />
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {/* Generate Button */}
        <div className="flex justify-center">
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !genAI || !resumeContent.trim()}
            className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isGenerating ? 'Generating...' : 'Generate & Download HTML'}
          </button>
        </div>

        {/* Status */}
        {isGenerating && (
          <div className="mt-4 text-center">
            <p className="text-blue-600">Generating HTML resume with Gemini AI...</p>
          </div>
        )}
      </div>
    </div>
  );
}
