import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text } = body;

    if (!text || text.length < 50) {
      return NextResponse.json(
        { error: 'Not enough text to analyze' },
        { status: 400 }
      );
    }

    // For now, just echo back that we received the text
    // Phase 3 will add Groq AI analysis here
    return NextResponse.json({
      success: true,
      textLength: text.length,
      preview: text.slice(0, 500),
    });
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze document' },
      { status: 500 }
    );
  }
}