import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const ANALYSIS_PROMPT = `You are a legal assistant helping ordinary Indian citizens understand government documents.

Analyze the document below and return a JSON response with this EXACT structure:

{
  "documentType": "What type of document (e.g., Income Tax Notice, RTI Response, Court Summons, Property Notice, Municipal Order)",
  "issuedBy": "Which department or authority issued this",
  "date": "Date mentioned on the document, or 'Not specified'",
  "summary": "2-3 sentence plain English explanation that a non-legal person can understand",
  "summaryHindi": "Same summary translated to Hindi (Devanagari script)",
  "urgencyLevel": "LOW or MEDIUM or HIGH or URGENT",
  "keyPoints": [
    "Important point 1 in simple language",
    "Important point 2 in simple language",
    "Important point 3 in simple language"
  ],
  "actionRequired": {
    "hasAction": true,
    "description": "What the recipient needs to do, in simple steps",
    "deadline": "Specific deadline if mentioned, or 'No deadline specified'",
    "consequenceOfNoAction": "What happens if this is ignored"
  },
  "importantDates": [
    { "date": "DD/MM/YYYY or description", "event": "What this date means" }
  ],
  "amountsMentioned": [
    { "amount": "Rs. X,XXX", "purpose": "What this amount is for" }
  ],
  "legalReferences": [
    "Any laws, sections, or acts mentioned (e.g., Section 143(1) of Income Tax Act)"
  ],
  "whereToRespond": "Office address or website where response should be sent",
  "suggestedNextSteps": [
    "Step 1: Practical action to take",
    "Step 2: Next action",
    "Step 3: Follow up action"
  ],
  "warnings": [
    "Any red flags or things to be careful about"
  ]
}

IMPORTANT RULES:
- Write in simple language a 10th grader can understand
- Do NOT invent information not present in the document
- If a field doesn't apply, use null or empty array []
- Hindi summary must be in Devanagari script
- Be accurate with dates, amounts, and legal references
- urgencyLevel should be URGENT if there's a close deadline or legal consequence

Document text:
"""
DOCUMENT_TEXT_HERE
"""

Return ONLY valid JSON. No explanation before or after.`;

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

    // Truncate to avoid token limits (keep first 6000 chars)
    const truncatedText = text.slice(0, 6000);
    const prompt = ANALYSIS_PROMPT.replace('DOCUMENT_TEXT_HERE', truncatedText);

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.2,
      max_tokens: 2000,
    });

    const responseText = completion.choices[0]?.message?.content;

    if (!responseText) {
      return NextResponse.json(
        { error: 'AI returned empty response' },
        { status: 500 }
      );
    }

    const analysis = JSON.parse(responseText);

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze document. Please try again.' },
      { status: 500 }
    );
  }
}