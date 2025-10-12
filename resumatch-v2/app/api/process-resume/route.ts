import { NextRequest, NextResponse } from 'next/server';
import type { ExternalAPIPayload, ExternalAPIResponse } from '@/types/external-api';

export async function POST(request: NextRequest) {
  try {
    const data: ExternalAPIPayload = await request.json();
    
    // Log the received data
    console.log('Received data:', JSON.stringify(data, null, 2));
    
    // External endpoint URL - configure this as an environment variable
    const externalEndpoint = process.env.EXTERNAL_MODEL_ENDPOINT;
    
    if (!externalEndpoint) {
      console.warn('EXTERNAL_MODEL_ENDPOINT not configured, returning data without forwarding');
      return NextResponse.json({ 
        success: true, 
        message: 'Data received but no external endpoint configured',
        data 
      });
    }
    
    // Forward to external endpoint
    const response = await fetch(externalEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Add any authentication headers if needed
        ...(process.env.EXTERNAL_MODEL_API_KEY && {
          'Authorization': `Bearer ${process.env.EXTERNAL_MODEL_API_KEY}`
        })
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error(`External endpoint returned ${response.status}: ${response.statusText}`);
    }
    
    const result = await response.json();
    
    return NextResponse.json({ 
      success: true, 
      data: result 
    });
    
  } catch (error: any) {
    console.error('Error processing resume:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to process resume' 
      },
      { status: 500 }
    );
  }
}

