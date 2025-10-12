import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || "");

export async function POST(request: NextRequest) {
  try {
    const { jobUrl } = await request.json();

    if (!jobUrl) {
      return NextResponse.json(
        { error: 'Job URL is required' },
        { status: 400 }
      );
    }

    console.log('Fetching job posting from:', jobUrl);

    // Validate URL
    try {
      new URL(jobUrl);
    } catch (urlError) {
      return NextResponse.json(
        { error: 'Invalid URL provided', details: urlError.message },
        { status: 400 }
      );
    }

    // Fetch the job posting page server-side
    console.log('Starting fetch request to:', jobUrl);
    const response = await fetch(jobUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        'DNT': '1',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
      }
    });

    console.log('Fetch response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Could not read error response');
      console.error('Fetch failed:', response.status, response.statusText, errorText);
      throw new Error(`Failed to fetch job posting: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const html = await response.text();
    console.log('Job posting HTML fetched, length:', html.length);

    if (!html || html.length < 100) {
      throw new Error('Received empty or very short HTML content');
    }

    // Check if Gemini API key is available
    if (!process.env.NEXT_PUBLIC_GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured');
    }

    // Use Gemini to parse the job posting HTML into structured JSON
    console.log('Calling Gemini API to parse job posting...');
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
    
    const prompt = `Parse this job posting HTML and extract information in the following JSON format:

{
  "role_title": "Job Title",
  "company": "Company Name", 
  "location": "Job Location",
  "job_level": "Entry/Mid/Senior Level",
  "job_summary": "Brief job summary",
  "key_responsibilities": ["responsibility1", "responsibility2", ...],
  "basic_qualifications": {
    "education": "Education requirements",
    "experience": "Experience requirements"
  },
  "preferred_qualifications": {
    "technical_expertise": ["skill1", "skill2", ...],
    "cultural_fit": ["trait1", "trait2", ...]
  },
  "compensation_range": {
    "base_salary": "Salary range or 'Not specified'",
    "total_compensation_potential": "Total comp or 'Not specified'"
  }
}

Job posting HTML:
${html.substring(0, 10000)} 

Return ONLY the JSON object, no other text.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    console.log('Gemini response received, length:', responseText.length);
    
    // Parse JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsedJobData = JSON.parse(jsonMatch[0]);
      console.log('Successfully parsed job data:', Object.keys(parsedJobData));
      return NextResponse.json(parsedJobData);
    } else {
      console.error('No valid JSON found in Gemini response:', responseText.substring(0, 500));
      throw new Error('No valid JSON found in Gemini response');
    }

  } catch (error: any) {
    console.error('Error in fetch-job-posting API:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch or parse job posting',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
