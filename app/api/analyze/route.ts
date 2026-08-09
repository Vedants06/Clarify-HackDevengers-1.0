import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

function getPrompt(language: string): string {
  const isHindi = language === 'hi';
  
  const responseLanguage = isHindi 
    ? 'Respond ENTIRELY in Hindi (Devanagari script). All fields including keyPoints, suggestedNextSteps, warnings, description — everything must be in Hindi. Only keep amounts, dates, and legal section numbers in English/numerals.'
    : 'Respond in English. Include a Hindi translation in the summaryHindi field only.';

  return `You are a legal assistant helping ordinary Indian citizens understand government documents.

${responseLanguage}

Analyze the document below and return a JSON response with this EXACT structure:

{
  "documentType": "${isHindi ? 'दस्तावेज़ का प्रकार (जैसे: आयकर नोटिस, RTI जवाब)' : 'What type of document'}",
  "issuedBy": "${isHindi ? 'किस विभाग ने जारी किया' : 'Which department or authority issued this'}",
  "date": "Date mentioned on the document, or '${isHindi ? 'निर्दिष्ट नहीं' : 'Not specified'}'",
  "summary": "${isHindi ? '2-3 वाक्यों में सरल हिंदी में समझाएँ' : '2-3 sentence plain English explanation'}",
  "summaryHindi": "${isHindi ? 'Same summary in English for reference' : 'Same summary translated to Hindi (Devanagari script)'}",
  "urgencyLevel": "LOW or MEDIUM or HIGH or URGENT",
  "keyPoints": [
    "${isHindi ? 'सरल हिंदी में महत्वपूर्ण बिंदु 1' : 'Important point 1 in simple language'}",
    "${isHindi ? 'सरल हिंदी में महत्वपूर्ण बिंदु 2' : 'Important point 2 in simple language'}"
  ],
  "actionRequired": {
    "hasAction": true,
    "description": "${isHindi ? 'क्या करना है, सरल कदमों में बताएँ' : 'What the recipient needs to do, in simple steps'}",
    "deadline": "${isHindi ? 'समय सीमा' : 'Specific deadline if mentioned'}",
    "consequenceOfNoAction": "${isHindi ? 'अनदेखा करने पर क्या होगा' : 'What happens if this is ignored'}"
  },
  "importantDates": [
    { "date": "DD/MM/YYYY", "event": "${isHindi ? 'इस तिथि का अर्थ' : 'What this date means'}" }
  ],
  "amountsMentioned": [
    { "amount": "Rs. X,XXX", "purpose": "${isHindi ? 'यह राशि किसलिए है' : 'What this amount is for'}" }
  ],
  "legalReferences": [
    "Section numbers and act names (keep in English)"
  ],
  "whereToRespond": "${isHindi ? 'जवाब कहाँ भेजें' : 'Office address or website'}",
  "suggestedNextSteps": [
    "${isHindi ? 'कदम 1: व्यावहारिक सलाह' : 'Step 1: Practical action'}",
    "${isHindi ? 'कदम 2: अगला कदम' : 'Step 2: Next action'}"
  ],
  "warnings": [
    "${isHindi ? 'सावधानी की बातें' : 'Things to be careful about'}"
  ]
}

IMPORTANT RULES:
- ${isHindi ? 'सब कुछ हिंदी (देवनागरी) में लिखें, केवल संख्या और कानूनी धारा अंग्रेज़ी में रखें' : 'Write in simple language a 10th grader can understand'}
- Do NOT invent information not present in the document
- If a field doesnt apply, use null or empty array []
- Be accurate with dates, amounts, and legal references
- urgencyLevel should be URGENT if there is a close deadline or legal consequence

Document text:
"""
DOCUMENT_TEXT_HERE
"""

Return ONLY valid JSON. No explanation before or after.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, language = 'en' } = body;

    if (!text || text.length < 50) {
      return NextResponse.json(
        { error: 'Not enough text to analyze' },
        { status: 400 }
      );
    }

    const truncatedText = text.slice(0, 6000);
    const prompt = getPrompt(language).replace('DOCUMENT_TEXT_HERE', truncatedText);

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