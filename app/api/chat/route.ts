import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { question, documentText, language = 'en' } = body;

    if (!question || !documentText) {
      return NextResponse.json(
        { error: 'Question and document text are required' },
        { status: 400 }
      );
    }

    const isHindi = language === 'hi';

    const prompt = `You are a helpful legal assistant for Indian citizens. 
A user has uploaded a government document and has a question about it.

${isHindi ? 'Respond ENTIRELY in Hindi (Devanagari script). Be conversational and helpful.' : 'Respond in simple English that a non-legal person can understand.'}

Rules:
- Answer ONLY based on the document content below
- If the answer is not in the document, say so honestly
- Keep answers concise (2-4 sentences)
- Be practical and actionable
- ${isHindi ? 'हिंदी में जवाब दें' : 'Use simple language'}

Document content:
"""
${documentText.slice(0, 4000)}
"""

User's question: ${question}

Answer:`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 500,
    });

    const answer = completion.choices[0]?.message?.content || 'Could not generate answer.';

    return NextResponse.json({ answer });
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json(
      { error: 'Failed to answer question' },
      { status: 500 }
    );
  }
}