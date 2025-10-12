"use client";

import React from 'react';
import ResumeHtmlGenerator from '../../src/features/resume/ResumeHtmlGenerator';

export default function ResumeToolPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto">
        <ResumeHtmlGenerator />
      </div>
    </div>
  );
}
