import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const testData = {
      "selected": "No",
      "resume": {
        "name": "Test User",
        "contact": {
          "phone": "+1 (555) 123-4567",
          "location": "Test Location",
          "email": "test@example.com"
        }
      },
      "job": {
        "role_title": "Test Engineer",
        "company": "Test Company",
        "location": "Test Location"
      }
    };

    console.log('Testing backend with simple data:', testData);

    const response = await fetch('http://10.0.0.92:5001/api/getData', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(testData),
    });

    console.log('Backend response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Backend error:', errorText);
      return NextResponse.json({
        success: false,
        status: response.status,
        error: errorText
      }, { status: response.status });
    }

    const result = await response.json();
    console.log('Backend success response:', result);

    return NextResponse.json({
      success: true,
      status: response.status,
      result: result
    });

  } catch (error: any) {
    console.error('Test backend error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Test failed',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
