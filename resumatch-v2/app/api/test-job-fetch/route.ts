import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { jobUrl } = await request.json();

    if (!jobUrl) {
      return NextResponse.json(
        { error: 'Job URL is required' },
        { status: 400 }
      );
    }

    console.log('Testing fetch to:', jobUrl);

    let response;
    try {
      // Simple fetch test without parsing
      response = await fetch(jobUrl, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        }
      });
    } catch (fetchError: any) {
      console.error('Fetch error:', fetchError);
      return NextResponse.json({
        error: 'Network error during fetch',
        details: fetchError.message,
        type: fetchError.name
      }, { status: 400 });
    }

    console.log('Response status:', response.status, response.statusText);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      let errorText = '';
      try {
        errorText = await response.text();
      } catch (e) {
        errorText = 'Could not read error response';
      }
      
      return NextResponse.json({
        error: 'Fetch failed',
        status: response.status,
        statusText: response.statusText,
        errorText: errorText.substring(0, 500),
        headers: Object.fromEntries(response.headers.entries())
      }, { status: 400 });
    }

    const html = await response.text();
    console.log('HTML length:', html.length);

    return NextResponse.json({
      success: true,
      status: response.status,
      htmlLength: html.length,
      contentType: response.headers.get('content-type'),
      firstChars: html.substring(0, 200)
    });

  } catch (error: any) {
    console.error('Test fetch error:', error);
    return NextResponse.json(
      { 
        error: 'Test fetch failed',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
