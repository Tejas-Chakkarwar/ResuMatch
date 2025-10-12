"use client";

import React from 'react';
import ResumeHtmlGenerator from '../features/resume/ResumeHtmlGenerator';

export default function ResumeTool() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto">
        <ResumeHtmlGenerator />
      </div>
    </div>
  );
}
