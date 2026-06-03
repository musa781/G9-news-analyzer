import { NextResponse } from 'next/server';
import { analyzeContent } from '@/lib/analyzer';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text, url } = body;

    const cleanedText = (text || '').trim();
    const cleanedUrl = (url || '').trim();

    if (!cleanedText && !cleanedUrl) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Please provide either a text block or a URL to analyze.' 
        },
        { status: 400 }
      );
    }

    // Call the content analysis helper
    const analysis = analyzeContent(cleanedText, cleanedUrl);

    return NextResponse.json(analysis);
  } catch (error: any) {
    console.error('API Error in analyze route:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'An internal server error occurred while processing your request.' 
      },
      { status: 500 }
    );
  }
}
