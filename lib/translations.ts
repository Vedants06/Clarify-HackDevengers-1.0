export const translations = {
  en: {
    // Header
    badge: 'AI-Powered Legal Assistant',
    
    // Hero
    heroTitle1: 'Understand any government',
    heroTitle2: 'notice in',
    heroTitle3: '5 seconds',
    heroSubtitle: 'Upload any government document. Get plain-language explanation, action items, deadlines, and next steps.',
    
    // Upload
    dropTitle: 'Drop your document here',
    dropSubtitle: 'or click to upload a PDF',
    chooseFile: 'Choose File',
    analyzing: 'Analyzing document...',
    analyzingSubtitle: 'AI is reading your document',
    noDocument: "Don't have a document?",
    trySample: 'Try with a sample notice',
    
    // Features
    feature1Title: 'Instant Analysis',
    feature1Desc: 'Get plain-language explanation in seconds, not hours',
    feature2Title: 'Hindi + English',
    feature2Desc: "Understand in the language you're comfortable with",
    feature3Title: 'Action Items',
    feature3Desc: "Know exactly what to do, when, and what happens if you don't",
    
    // Results
    analyzeAnother: '← Analyze another document',
    actionRequired: 'Action Required',
    deadline: 'Deadline',
    ifIgnored: 'If Ignored',
    keyPoints: 'Key Points',
    amountsMentioned: 'Amounts Mentioned',
    importantDates: 'Important Dates',
    legalReferences: 'Legal References',
    whereToRespond: 'Where to Respond',
    whatYouShouldDo: 'What You Should Do',
    warnings: 'Warnings',
    analyzeAnotherBtn: 'Analyze Another Document',
    issuedBy: 'Issued by',
    inHindi: 'हिंदी में',
    
    // Footer
    footer: 'Built for Indian citizens who deserve to understand their own documents',
    
    // Language
    langToggle: 'हिंदी',
  },
  hi: {
    // Header
    badge: 'AI-संचालित कानूनी सहायक',
    
    // Hero
    heroTitle1: 'किसी भी सरकारी नोटिस को',
    heroTitle2: 'समझें बस',
    heroTitle3: '5 सेकंड में',
    heroSubtitle: 'कोई भी सरकारी दस्तावेज़ अपलोड करें। सरल भाषा में समझें, कार्रवाई के बिंदु, समय सीमा, और अगले कदम जानें।',
    
    // Upload
    dropTitle: 'अपना दस्तावेज़ यहाँ डालें',
    dropSubtitle: 'या PDF अपलोड करने के लिए क्लिक करें',
    chooseFile: 'फ़ाइल चुनें',
    analyzing: 'दस्तावेज़ का विश्लेषण हो रहा है...',
    analyzingSubtitle: 'AI आपका दस्तावेज़ पढ़ रहा है',
    noDocument: 'दस्तावेज़ नहीं है?',
    trySample: 'नमूना नोटिस आज़माएँ',
    
    // Features
    feature1Title: 'तुरंत विश्लेषण',
    feature1Desc: 'घंटों नहीं, सेकंडों में सरल भाषा में समझें',
    feature2Title: 'हिंदी + अंग्रेज़ी',
    feature2Desc: 'जिस भाषा में आप सहज हैं, उसमें समझें',
    feature3Title: 'कार्रवाई सूची',
    feature3Desc: 'जानें क्या करना है, कब करना है, और न करने पर क्या होगा',
    
    // Results
    analyzeAnother: '← दूसरा दस्तावेज़ विश्लेषण करें',
    actionRequired: 'कार्रवाई आवश्यक',
    deadline: 'समय सीमा',
    ifIgnored: 'अनदेखा करने पर',
    keyPoints: 'मुख्य बिंदु',
    amountsMentioned: 'उल्लेखित राशि',
    importantDates: 'महत्वपूर्ण तिथियाँ',
    legalReferences: 'कानूनी संदर्भ',
    whereToRespond: 'जवाब कहाँ दें',
    whatYouShouldDo: 'आपको क्या करना चाहिए',
    warnings: 'चेतावनी',
    analyzeAnotherBtn: 'दूसरा दस्तावेज़ विश्लेषण करें',
    issuedBy: 'जारीकर्ता',
    inHindi: 'In English',
    
    // Footer
    footer: 'भारतीय नागरिकों के लिए बनाया गया जो अपने दस्तावेज़ समझने के हकदार हैं',
    
    // Language
    langToggle: 'English',
  },
} as const;

export type Language = 'en' | 'hi';