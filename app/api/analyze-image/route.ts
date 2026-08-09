import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageBase64, language = 'en' } = body;

    if (!imageBase64) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    const isHindi = language === 'hi';

    // Step 1: Extract text from image using vision model
    const extractionResult = await groq.chat.completions.create({
      model: 'llama-3.2-90b-vision-preview',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Extract ALL text from this government document image. Return ONLY the extracted text, nothing else. Preserve the structure and formatting as much as possible.',
            },
            {
              type: 'image_url',
              image_url: {
                url: imageBase64,
              },
            },
          ],
        },
      ],
      temperature: 0.1,
      max_tokens: 3000,
    });

    const extractedText = extractionResult.choices[0]?.message?.content || '';

    if (extractedText.length < 30) {
      return NextResponse.json(
        { error: 'Could not read text from image. Please try a clearer photo.' },
        { status: 400 }
      );
    }

    // Step 2: Analyze the extracted text (same as regular analysis)
    const analysisPrompt = `You are a legal assistant helping ordinary Indian citizens understand government documents.

${isHindi ? 'Respond ENTIRELY in Hindi (Devanagari script). All fields must be in Hindi. Only keep amounts, dates, and legal section numbers in English/numerals.' : 'Respond in English. Include a Hindi translation in the summaryHindi field only.'}

Analyze the document below and return a JSON response with this EXACT structure:

{
  "documentType": "Type of document",
  "issuedBy": "Which department",
  "date": "Date or 'Not specified'",
  "summary": "2-3 sentence explanation",
  "summaryHindi": "${isHindi ? 'Same in English' : 'Same in Hindi'}",
  "urgencyLevel": "LOW or MEDIUM or HIGH or URGENT",
  "keyPoints": ["point 1", "point 2", "point 3"],
  "actionRequired": {
    "hasAction": true,
    "description": "What to do",
    "deadline": "Deadline",
    "consequenceOfNoAction": "What happens if ignored"
  },
  "importantDates": [{"date": "date", "event": "meaning"}],
  "amountsMentioned": [{"amount": "Rs. X", "purpose": "for what"}],
  "legalReferences": ["Section X of Act Y"],
  "whereToRespond": "Where to respond",
  "suggestedNextSteps": ["step 1", "step 2"],
  "warnings": ["warning 1"]
}

Document text:
"""
${extractedText.slice(0, 6000)}
"""

Return ONLY valid JSON.`;

    const analysisResult = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: analysisPrompt }],
      response_format: { type: 'json_object' },
      temperature: 0.2,
      max_tokens: 2000,
    });

    const analysisText = analysisResult.choices[0]?.message?.content;
    if (!analysisText) {
      return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
    }

    const analysis = JSON.parse(analysisText);

    return NextResponse.json({ analysis, extractedText });
  } catch (error) {
    console.error('Image analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze image. Please try again.' },
      { status: 500 }
    );
  }
}