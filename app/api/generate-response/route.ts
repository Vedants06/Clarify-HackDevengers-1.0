import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { documentText, analysis, language = 'en' } = body;

    const isHindi = language === 'hi';

    const prompt = `You are a legal letter writing assistant for Indian citizens.

Based on the government notice below, write a formal response letter that the citizen can submit.

${isHindi ? 'Write the ENTIRE letter in Hindi (Devanagari script).' : 'Write the letter in English.'}

Requirements:
- Use proper formal letter format
- Include: To (authority from notice), Subject, Reference number if available
- Be polite and professional
- Address each point raised in the notice
- Request appropriate time extension if deadline is tight
- Include a line about attaching supporting documents
- End with "Yours faithfully" and placeholder for name/signature
- Keep it concise (under 300 words)

Notice summary:
Document Type: ${analysis.documentType}
Issued By: ${analysis.issuedBy}
Key Issue: ${analysis.summary}
Action Required: ${analysis.actionRequired?.description || 'Not specified'}
Deadline: ${analysis.actionRequired?.deadline || 'Not specified'}

Original notice text (first 3000 chars):
"""
${documentText.slice(0, 3000)}
"""

Write the response letter now:`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 1000,
    });

    const letter = completion.choices[0]?.message?.content || 'Could not generate letter.';

    return NextResponse.json({ letter });
  } catch (error) {
    console.error('Letter generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate response letter' },
      { status: 500 }
    );
  }
}