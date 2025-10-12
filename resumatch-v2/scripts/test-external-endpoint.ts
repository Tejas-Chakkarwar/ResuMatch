/**
 * Test script for external endpoint integration
 * 
 * This script sends sample data to your external endpoint to verify it's working correctly.
 * 
 * Usage:
 *   npx tsx scripts/test-external-endpoint.ts
 * 
 * Or with custom endpoint:
 *   EXTERNAL_MODEL_ENDPOINT=https://your-endpoint.com/api npx tsx scripts/test-external-endpoint.ts
 */

import type { ResumeParsedPayload, JobSearchResultsPayload, JobEvaluationPayload } from '../types/external-api';

const EXTERNAL_ENDPOINT = process.env.EXTERNAL_MODEL_ENDPOINT || 'http://localhost:3000/api/process-resume';

// Sample data for testing
const sampleResumeParsed: ResumeParsedPayload = {
  type: 'resume_parsed',
  target_role: 'Full Stack Developer',
  resume_data: {
    skills: ['JavaScript', 'React', 'Node.js', 'Python', 'TypeScript', 'AWS'],
    experience_years: 5,
    education: ["Bachelor's in Computer Science", "Master's in Software Engineering"],
    summary: 'Experienced full-stack developer with a strong background in web technologies'
  },
  resume_text: 'John Doe\nFull Stack Developer\n\nExperience:\n- Software Engineer at TechCorp (2018-2023)\n...',
  timestamp: new Date().toISOString()
};

const sampleJobSearchResults: JobSearchResultsPayload = {
  type: 'job_search_results',
  target_role: 'Full Stack Developer',
  resume_data: sampleResumeParsed.resume_data,
  jobs: [
    {
      id: 1,
      title: 'Senior Full Stack Developer',
      company: 'TechCorp Inc.',
      location: 'Remote',
      type: 'Remote',
      url: 'https://example.com/jobs/senior-full-stack',
      description: 'We are looking for an experienced full-stack developer...',
      skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'AWS'],
      salary: '$120k-$160k'
    },
    {
      id: 2,
      title: 'Full Stack Engineer',
      company: 'StartupXYZ',
      location: 'San Francisco, CA',
      type: 'Hybrid',
      url: 'https://example.com/jobs/full-stack-engineer',
      description: 'Join our fast-growing startup as a full-stack engineer...',
      skills: ['JavaScript', 'React', 'Python', 'Django', 'Docker'],
      salary: '$100k-$140k'
    }
  ],
  total_results: 2,
  timestamp: new Date().toISOString()
};

const sampleJobEvaluation: JobEvaluationPayload = {
  type: 'job_evaluation',
  target_role: 'Full Stack Developer',
  resume_data: sampleResumeParsed.resume_data,
  job: sampleJobSearchResults.jobs[0],
  evaluation: {
    overall_score: 8.2,
    match_percentage: 82,
    summary: 'Strong match with excellent technical skills. Minor gaps in cloud infrastructure knowledge.',
    categories: [
      {
        name: 'Technical Competence',
        score: 8.5,
        weight: 0.25,
        weighted_score: 2.125,
        strengths: ['Strong React and TypeScript skills', 'Solid Node.js backend experience'],
        gaps: ['Limited PostgreSQL experience mentioned'],
        recommendations: ['Highlight any database optimization work', 'Add PostgreSQL projects to portfolio']
      },
      {
        name: 'Experience and Professional Impact',
        score: 8.0,
        weight: 0.25,
        weighted_score: 2.0,
        strengths: ['5 years of relevant experience', 'Progressive career growth'],
        gaps: ['Limited senior-level project leadership mentioned'],
        recommendations: ['Emphasize leadership and mentorship experience']
      },
      {
        name: 'Education and Academic Foundation',
        score: 9.0,
        weight: 0.10,
        weighted_score: 0.9,
        strengths: ['Advanced degree in relevant field', 'Strong educational background'],
        gaps: [],
        recommendations: []
      }
    ],
    top_matching_skills: ['React', 'Node.js', 'TypeScript', 'AWS'],
    critical_missing_skills: ['PostgreSQL'],
    keywords_to_add: ['PostgreSQL', 'Database optimization', 'Senior leadership', 'Team mentorship'],
    key_suggestions: [
      'Add specific PostgreSQL projects or experience to your resume',
      'Highlight any team leadership or mentorship roles',
      'Emphasize cloud infrastructure work with AWS'
    ]
  },
  timestamp: new Date().toISOString()
};

async function testEndpoint(payload: any, testName: string) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Testing: ${testName}`);
  console.log(`${'='.repeat(60)}\n`);
  
  try {
    console.log('Sending payload:', JSON.stringify(payload, null, 2));
    
    const response = await fetch(EXTERNAL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.EXTERNAL_MODEL_API_KEY && {
          'Authorization': `Bearer ${process.env.EXTERNAL_MODEL_API_KEY}`
        })
      },
      body: JSON.stringify(payload),
    });
    
    const result = await response.json();
    
    console.log('\nResponse status:', response.status);
    console.log('Response body:', JSON.stringify(result, null, 2));
    
    if (response.ok) {
      console.log('\n✅ Test passed!');
    } else {
      console.log('\n❌ Test failed!');
    }
    
    return { success: response.ok, result };
  } catch (error) {
    console.error('\n❌ Error:', error);
    return { success: false, error };
  }
}

async function runAllTests() {
  console.log('External Endpoint Test Suite');
  console.log(`Target Endpoint: ${EXTERNAL_ENDPOINT}`);
  
  const results = [];
  
  // Test 1: Resume Parsed
  results.push(await testEndpoint(sampleResumeParsed, 'Resume Parsed'));
  
  // Test 2: Job Search Results
  results.push(await testEndpoint(sampleJobSearchResults, 'Job Search Results'));
  
  // Test 3: Job Evaluation
  results.push(await testEndpoint(sampleJobEvaluation, 'Job Evaluation'));
  
  // Summary
  console.log(`\n${'='.repeat(60)}`);
  console.log('Test Summary');
  console.log(`${'='.repeat(60)}\n`);
  
  const passed = results.filter(r => r.success).length;
  const total = results.length;
  
  console.log(`Tests passed: ${passed}/${total}`);
  
  if (passed === total) {
    console.log('\n✅ All tests passed! Your external endpoint is working correctly.');
  } else {
    console.log('\n❌ Some tests failed. Please check your external endpoint configuration.');
  }
}

// Run tests
runAllTests().catch(console.error);

