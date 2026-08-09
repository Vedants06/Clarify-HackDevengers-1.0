'use client';

import { useState, useRef } from 'react';
import { FileText, Zap, Shield, Globe, Loader2, AlertTriangle, Calendar, IndianRupee, MapPin, ChevronRight, Upload, Languages, MessageCircle, Download, Copy, Check } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { translations, Language } from '../lib/translations';

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

async function extractTextFromPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);
  const doc = await pdfjsLib.getDocument({ data: uint8Array }).promise;
  let fullText = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ');
    fullText += pageText + '\n';
  }
  return fullText.trim();
}

interface Analysis {
  documentType: string;
  issuedBy: string;
  date: string;
  summary: string;
  summaryHindi: string;
  urgencyLevel: string;
  keyPoints: string[];
  actionRequired: {
    hasAction: boolean;
    description: string;
    deadline: string;
    consequenceOfNoAction: string;
  };
  importantDates: { date: string; event: string }[];
  amountsMentioned: { amount: string; purpose: string }[];
  legalReferences: string[];
  whereToRespond: string;
  suggestedNextSteps: string[];
  warnings: string[];
}

function RiskGauge({ urgency, deadline, amounts, lang }: {
  urgency: string;
  deadline: string;
  amounts: { amount: string; purpose: string }[];
  lang: Language;
}) {
  const riskLevel = urgency === 'URGENT' ? 95 : urgency === 'HIGH' ? 75 : urgency === 'MEDIUM' ? 45 : 20;
  const riskColor = urgency === 'URGENT' ? '#dc2626' : urgency === 'HIGH' ? '#ea580c' : urgency === 'MEDIUM' ? '#ca8a04' : '#2D6A4F';

  const totalAmount = amounts?.reduce((sum, a) => {
    const num = parseFloat(a.amount.replace(/[^\d.]/g, ''));
    return sum + (isNaN(num) ? 0 : num);
  }, 0) || 0;

  const formattedAmount = totalAmount > 0
    ? totalAmount >= 100000
      ? `₹${(totalAmount / 100000).toFixed(1)}L`
      : `₹${totalAmount.toLocaleString('en-IN')}`
    : null;

  return (
    <div className="rounded-2xl bg-white/80 border border-stone-200 p-6 md:p-8 mb-5">
      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <div className="relative w-20 h-20 mx-auto mb-3">
            <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="#e7e5e4" strokeWidth="8" fill="none" />
              <circle cx="50" cy="50" r="40" stroke={riskColor} strokeWidth="8" fill="none"
                strokeDasharray={`${riskLevel * 2.51} 251`} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-bold" style={{ color: riskColor }}>{riskLevel}</span>
            </div>
          </div>
          <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">
            {lang === 'hi' ? 'जोखिम स्कोर' : 'Risk Score'}
          </p>
        </div>
        <div className="flex flex-col items-center justify-center">
          <Calendar className="w-6 h-6 text-stone-400 mb-2" />
          <p className="text-xs font-bold text-stone-800 text-center leading-tight">{deadline || 'No deadline'}</p>
          <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mt-1">
            {lang === 'hi' ? 'समय सीमा' : 'Deadline'}
          </p>
        </div>
        <div className="flex flex-col items-center justify-center">
          <IndianRupee className="w-6 h-6 text-stone-400 mb-2" />
          <p className="text-xl font-bold text-stone-800">{formattedAmount || '—'}</p>
          <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mt-1">
            {lang === 'hi' ? 'जोखिम राशि' : 'At Risk'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [lang, setLang] = useState<Language>('en');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [documentText, setDocumentText] = useState('');
  const [showPaste, setShowPaste] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [loadingStep, setLoadingStep] = useState(0);
  const [letter, setLetter] = useState<string | null>(null);
  const [letterLoading, setLetterLoading] = useState(false);
  const [letterCopied, setLetterCopied] = useState(false);

  const t = translations[lang];

  const resetAll = () => {
    setAnalysis(null);
    setError(null);
    setChatMessages([]);
    setLetter(null);
    setLetterCopied(false);
  };

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'hi' : 'en');
    if (analysis) setAnalysis(null);
  };

  const analyzeText = async (text: string, name: string) => {
    setUploading(true);
    setError(null);
    setAnalysis(null);
    setFileName(name);
    try {
      if (text.length < 50) { setError('Could not extract enough text'); return; }
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: lang }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to analyze'); return; }
      setAnalysis(data.analysis);
    } catch { setError('Something went wrong.'); }
    finally { setUploading(false); }
  };

  const handleFile = async (file: File) => {
    try {
      setUploading(true); setError(null); setAnalysis(null);
      setChatMessages([]); setLetter(null); setLoadingStep(1);
      const text = await extractTextFromPdf(file);
      setDocumentText(text); setLoadingStep(2);
      await analyzeText(text, file.name); setLoadingStep(3);
    } catch { setError('Failed to read PDF.'); }
    finally { setUploading(false); setLoadingStep(0); }
  };

  const handleFileOrImage = async (file: File) => {
    if (file.type === 'application/pdf') { await handleFile(file); return; }
    if (file.type.startsWith('image/')) {
      try {
        setUploading(true); setError(null); setAnalysis(null);
        setChatMessages([]); setLetter(null); setLoadingStep(1);
        setFileName(file.name);
        const reader = new FileReader();
        const base64 = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        setLoadingStep(2);
        const res = await fetch('/api/analyze-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: base64, language: lang }),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error || 'Failed to analyze image'); return; }
        setDocumentText(data.extractedText || '');
        setAnalysis(data.analysis); setLoadingStep(3);
      } catch { setError('Failed to process image.'); }
      finally { setUploading(false); setLoadingStep(0); }
      return;
    }
    setError('Please upload a PDF or image file');
  };

  const handleSample = async () => {
    try {
      const res = await fetch('/sample-notice.pdf');
      const blob = await res.blob();
      const file = new File([blob], 'Sample-Income-Tax-Notice.pdf', { type: 'application/pdf' });
      await handleFile(file);
    } catch { setError('Failed to load sample.'); }
  };

  const handleDrop = (e: React.DragEvent) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFileOrImage(f); };

  const handleChat = async (question?: string) => {
    const q = question || chatInput.trim();
    if (!q || !documentText) return;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: q }]);
    setChatLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, documentText, language: lang }),
      });
      const data = await res.json();
      setChatMessages(prev => [...prev, { role: 'ai', text: res.ok ? data.answer : 'Sorry, could not answer.' }]);
    } catch { setChatMessages(prev => [...prev, { role: 'ai', text: 'Something went wrong.' }]); }
    finally { setChatLoading(false); }
  };

  const handleGenerateLetter = async () => {
    if (!analysis || !documentText) return;
    setLetterLoading(true); setLetter(null);
    try {
      const res = await fetch('/api/generate-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentText, analysis, language: lang }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setLetter(data.letter);
    } catch { setError('Failed to generate letter.'); }
    finally { setLetterLoading(false); }
  };

  const handleCopyLetter = () => {
    if (!letter) return;
    navigator.clipboard.writeText(letter);
    setLetterCopied(true);
    setTimeout(() => setLetterCopied(false), 2000);
  };

  const handleDownloadLetter = () => {
    if (!letter) return;
    const blob = new Blob([letter], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `response-letter.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  const urgencyColors: Record<string, string> = {
    URGENT: 'bg-red-100 text-red-900 border-red-300',
    HIGH: 'bg-orange-100 text-orange-900 border-orange-300',
    MEDIUM: 'bg-amber-100 text-amber-900 border-amber-300',
    LOW: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  };

  return (
    <main className="min-h-screen bg-[#F8F6F1]">
      {/* Header */}
      <header className="border-b border-stone-200/60 bg-[#F8F6F1]/90 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={resetAll}>
            <div className="w-8 h-8 bg-stone-900 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-stone-900 tracking-tight">Clarify</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-stone-200 hover:border-stone-300 transition text-sm font-semibold text-stone-700">
              <Languages className="w-3.5 h-3.5" />
              {t.langToggle}
            </button>
          </div>
        </div>
      </header>

      {!analysis ? (
        <>
          {/* Hero */}
          <section className="max-w-3xl mx-auto px-6 pt-20 md:pt-28 pb-16 text-center">
            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-800 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-8">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              {t.badge}
            </div>

            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-stone-900 mb-5 leading-[1.1]">
              {t.heroTitle1}
              <br className="hidden md:block" />
              {' '}{t.heroTitle2}{' '}
              <span className="text-emerald-700">{t.heroTitle3}</span>
            </h1>

            <p className="text-lg text-stone-600 mb-12 max-w-xl mx-auto leading-relaxed">
              {t.heroSubtitle}
            </p>

            {/* Upload Zone */}
            <div className="max-w-xl mx-auto">
              <div
                onClick={() => !uploading && fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className={`rounded-2xl p-10 md:p-14 transition-all cursor-pointer ${uploading
                    ? 'bg-emerald-50 border-2 border-emerald-300'
                    : 'bg-white border-2 border-stone-200 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-100/50'
                  }`}
              >
                <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png"
                  capture="environment"
                  onChange={(e) => e.target.files?.[0] && handleFileOrImage(e.target.files[0])}
                  className="hidden" />

                {uploading ? (
                  <div className="space-y-4">
                    <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mx-auto" />
                    <p className="text-base font-semibold text-stone-800">
                      {loadingStep === 1 ? t.loadingStep1 : loadingStep === 2 ? t.loadingStep2 : t.loadingStep3}
                    </p>
                    <div className="flex justify-center gap-2">
                      {[1, 2, 3].map((s) => (
                        <div key={s} className={`h-1.5 w-10 rounded-full transition-all ${s <= loadingStep ? 'bg-emerald-600' : 'bg-stone-200'}`} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-14 h-14 bg-stone-100 rounded-2xl flex items-center justify-center mx-auto">
                      <Upload className="w-6 h-6 text-stone-500" />
                    </div>
                    <p className="text-base font-semibold text-stone-800">{t.dropTitle}</p>
                    <p className="text-stone-500 text-sm">{t.dropSubtitle}</p>
                    <p className="text-stone-400 text-xs">{t.acceptedFormats}</p>
                    <button type="button" className="mt-2 bg-stone-900 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-stone-800 transition text-sm">
                      {t.chooseFile}
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 font-medium flex items-center gap-2 text-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm">
                <button onClick={handleSample} disabled={uploading}
                  className="text-emerald-700 underline font-semibold hover:text-emerald-900">{t.trySample}</button>
                <span className="text-stone-300">|</span>
                <button onClick={() => setShowPaste(!showPaste)}
                  className="text-emerald-700 underline font-semibold hover:text-emerald-900">{t.orPasteText}</button>
              </div>

              {showPaste && (
                <div className="mt-4">
                  <textarea value={pasteText} onChange={(e) => setPasteText(e.target.value)}
                    placeholder={t.pasteHere} rows={5}
                    className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 bg-white text-stone-800 resize-none" />
                  <button onClick={() => { if (pasteText.trim().length > 50) { setDocumentText(pasteText); analyzeText(pasteText, 'Pasted Text'); } }}
                    disabled={uploading || pasteText.trim().length < 50}
                    className="mt-2 bg-stone-900 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-stone-800 transition disabled:bg-stone-300 text-sm">
                    {t.analyzeText}
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Features */}
          <section className="max-w-4xl mx-auto px-6 py-16 border-t border-stone-200/60">
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: Zap, title: t.feature1Title, desc: t.feature1Desc },
                { icon: Globe, title: t.feature2Title, desc: t.feature2Desc },
                { icon: Shield, title: t.feature3Title, desc: t.feature3Desc },
              ].map((f, i) => (
                <div key={i} className="text-center">
                  <div className="w-11 h-11 bg-white border border-stone-200 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <f.icon className="w-5 h-5 text-stone-600" />
                  </div>
                  <h3 className="text-base font-bold text-stone-900 mb-1.5">{f.title}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : (
                /* ────────── RESULTS ────────── */
        <section className="max-w-3xl mx-auto px-4 md:px-6 py-8 md:py-12">
          <button onClick={resetAll}
            className="text-sm text-emerald-700 hover:text-emerald-900 font-semibold mb-6 flex items-center gap-1">
            {t.analyzeAnother}
          </button>

          {/* Document Header */}
          <div className="rounded-2xl bg-white/80 border border-stone-200 p-6 md:p-8 mb-5">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${urgencyColors[analysis.urgencyLevel] || urgencyColors.LOW}`}>
                {analysis.urgencyLevel}
              </span>
              <span className="text-xs text-stone-500">{fileName}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-stone-900 mb-1">{analysis.documentType}</h2>
            <p className="text-stone-600 text-sm mb-6">
              {t.issuedBy}: <span className="font-semibold text-stone-800">{analysis.issuedBy}</span>
              {analysis.date && <span> &bull; {analysis.date}</span>}
            </p>
            <div className="bg-[#F8F6F1] rounded-xl p-5 mb-3">
              <p className="text-base leading-relaxed text-stone-800">{analysis.summary}</p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-5">
              <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-1.5">{t.inHindi}</p>
              <p className="text-base leading-relaxed text-stone-800">{analysis.summaryHindi}</p>
            </div>
          </div>

          <RiskGauge urgency={analysis.urgencyLevel} deadline={analysis.actionRequired?.deadline || ''} amounts={analysis.amountsMentioned || []} lang={lang} />

          {/* Action Required */}
          {analysis.actionRequired?.hasAction && (
            <div className="rounded-2xl bg-white/80 border-l-4 border-emerald-600 border-r border-t border-b border-r-stone-200 border-t-stone-200 border-b-stone-200 p-6 md:p-8 mb-5">
              <h3 className="text-base font-bold mb-3 flex items-center gap-2 text-stone-900">
                <Zap className="w-4 h-4 text-emerald-600" /> {t.actionRequired}
              </h3>
              <p className="mb-4 text-stone-700 leading-relaxed text-sm">{analysis.actionRequired.description}</p>
              <div className="grid md:grid-cols-2 gap-3">
                <div className="bg-[#F8F6F1] rounded-xl p-4">
                  <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1">{t.deadline}</p>
                  <p className="font-bold text-stone-900 text-sm flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" /> {analysis.actionRequired.deadline}
                  </p>
                </div>
                <div className="bg-red-50 rounded-xl p-4">
                  <p className="text-[10px] font-bold text-red-600 uppercase tracking-wider mb-1">{t.ifIgnored}</p>
                  <p className="font-bold text-red-800 text-sm">{analysis.actionRequired.consequenceOfNoAction}</p>
                </div>
              </div>
            </div>
          )}

          {/* Key Points */}
          {analysis.keyPoints?.length > 0 && (
            <div className="rounded-2xl bg-white/80 border border-stone-200 p-6 md:p-8 mb-5">
              <h3 className="text-base font-bold mb-4 text-stone-900">{t.keyPoints}</h3>
              <ul className="space-y-3">
                {analysis.keyPoints.map((p, i) => (
                  <li key={i} className="flex gap-3">
                    <ChevronRight className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="text-sm text-stone-700 leading-relaxed">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Amounts & Dates */}
          {(analysis.amountsMentioned?.length > 0 || analysis.importantDates?.length > 0) && (
            <div className="grid md:grid-cols-2 gap-4 mb-5">
              {analysis.amountsMentioned?.length > 0 && (
                <div className="rounded-2xl bg-white/80 border border-stone-200 p-5">
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-stone-900">
                    <IndianRupee className="w-4 h-4 text-emerald-600" /> {t.amountsMentioned}
                  </h3>
                  <ul className="space-y-0.5">
                    {analysis.amountsMentioned.map((a, i) => (
                      <li key={i} className="flex justify-between py-2 border-b border-stone-100 last:border-0 text-sm">
                        <span className="text-stone-600">{a.purpose}</span>
                        <span className="font-bold text-stone-900">{a.amount}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {analysis.importantDates?.length > 0 && (
                <div className="rounded-2xl bg-white/80 border border-stone-200 p-5">
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-stone-900">
                    <Calendar className="w-4 h-4 text-emerald-600" /> {t.importantDates}
                  </h3>
                  <ul className="space-y-0.5">
                    {analysis.importantDates.map((d, i) => (
                      <li key={i} className="flex justify-between py-2 border-b border-stone-100 last:border-0 text-sm">
                        <span className="text-stone-600">{d.event}</span>
                        <span className="font-bold text-stone-900">{d.date}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Legal References */}
          {analysis.legalReferences?.length > 0 && (
            <div className="rounded-2xl bg-white/80 border border-stone-200 p-6 mb-5">
              <h3 className="text-sm font-bold mb-3 text-stone-900">{t.legalReferences}</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.legalReferences.map((r, i) => (
                  <span key={i} className="bg-stone-100 text-stone-800 px-3 py-1.5 rounded-full text-xs font-semibold">{r}</span>
                ))}
              </div>
            </div>
          )}

          {/* Where to Respond */}
          {analysis.whereToRespond && (
            <div className="rounded-2xl bg-white/80 border border-stone-200 p-6 mb-5">
              <h3 className="text-sm font-bold mb-2 flex items-center gap-2 text-stone-900">
                <MapPin className="w-4 h-4 text-emerald-600" /> {t.whereToRespond}
              </h3>
              <p className="text-sm text-stone-700">{analysis.whereToRespond}</p>
            </div>
          )}

          {/* Next Steps */}
          {analysis.suggestedNextSteps?.length > 0 && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 md:p-8 mb-5">
              <h3 className="text-base font-bold mb-4 text-emerald-900">{t.whatYouShouldDo}</h3>
              <ol className="space-y-3">
                {analysis.suggestedNextSteps.map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="w-6 h-6 bg-emerald-700 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
                    <span className="pt-0.5 text-sm text-emerald-900 leading-relaxed">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Warnings */}
          {analysis.warnings?.length > 0 && (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-6 mb-5">
              <h3 className="text-sm font-bold mb-3 text-red-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> {t.warnings}
              </h3>
              <ul className="space-y-2">
                {analysis.warnings.map((w, i) => (
                  <li key={i} className="text-sm text-red-800 flex gap-2"><span>•</span><span>{w}</span></li>
                ))}
              </ul>
            </div>
          )}

          {/* Response Letter */}
          {analysis.actionRequired?.hasAction && (
            <div className="rounded-2xl bg-white/80 border border-stone-200 p-6 md:p-8 mb-5">
              <h3 className="text-base font-bold text-stone-900 mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" /> {t.responseLetter}
              </h3>
              <p className="text-stone-500 text-xs mb-4">{t.responseLetterDesc}</p>
              {!letter && !letterLoading && (
                <button onClick={handleGenerateLetter}
                  className="bg-stone-900 text-white px-5 py-2.5 rounded-full font-semibold hover:bg-stone-800 transition text-sm">
                  {t.generateResponse}
                </button>
              )}
              {letterLoading && (
                <div className="flex items-center gap-2 text-emerald-700 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" /> {t.generatingLetter}
                </div>
              )}
              {letter && (
                <div>
                  <div className="bg-[#F8F6F1] border border-stone-200 rounded-xl p-5 mb-3 whitespace-pre-wrap text-sm leading-relaxed text-stone-700 font-mono max-h-80 overflow-y-auto">
                    {letter}
                  </div>
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3">⚠️ {t.letterDisclaimer}</p>
                  <div className="flex gap-2">
                    <button onClick={handleCopyLetter}
                      className="bg-stone-900 text-white px-4 py-2 rounded-full font-semibold hover:bg-stone-800 transition text-xs flex items-center gap-1.5">
                      {letterCopied ? <><Check className="w-3 h-3" />{t.copied}</> : <><Copy className="w-3 h-3" />{t.copyLetter}</>}
                    </button>
                    <button onClick={handleDownloadLetter}
                      className="bg-white text-stone-800 border border-stone-200 px-4 py-2 rounded-full font-semibold hover:bg-stone-50 transition text-xs flex items-center gap-1.5">
                      <Download className="w-3 h-3" /> {t.downloadLetter}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Chat */}
          <div className="rounded-2xl bg-white/80 border border-stone-200 p-6 md:p-8 mb-5">
            <h3 className="text-base font-bold text-stone-900 mb-4 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-600" /> {t.chatTitle}
            </h3>
            {chatMessages.length === 0 && (
              <div className="mb-4">
                <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-2">{t.suggestedQuestions}</p>
                <div className="flex flex-wrap gap-2">
                  {[t.sq1, t.sq2, t.sq3, t.sq4].map((q, i) => (
                    <button key={i} onClick={() => handleChat(q)} disabled={chatLoading}
                      className="text-xs bg-[#F8F6F1] hover:bg-emerald-50 text-stone-700 hover:text-emerald-800 px-3 py-2 rounded-lg transition text-left border border-stone-200 hover:border-emerald-200">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {chatMessages.length > 0 && (
              <div className="space-y-3 mb-4 max-h-72 overflow-y-auto">
                {chatMessages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      m.role === 'user' ? 'bg-stone-900 text-white rounded-br-md' : 'bg-[#F8F6F1] text-stone-800 rounded-bl-md border border-stone-200'
                    }`}>{m.text}</div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-[#F8F6F1] text-stone-500 px-4 py-3 rounded-2xl rounded-bl-md text-sm flex items-center gap-2 border border-stone-200">
                      <Loader2 className="w-3 h-3 animate-spin" /> {t.asking}
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="flex gap-2">
              <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !chatLoading && handleChat()}
                placeholder={t.askPlaceholder} disabled={chatLoading}
                className="flex-1 border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500 bg-white text-stone-800 placeholder:text-stone-400" />
              <button onClick={() => handleChat()} disabled={chatLoading || !chatInput.trim()}
                className="bg-stone-900 text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-stone-800 transition disabled:bg-stone-300 text-sm">
                {t.askButton}
              </button>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            <button onClick={resetAll}
              className="bg-stone-900 text-white px-7 py-3 rounded-full font-semibold hover:bg-stone-800 transition text-sm">
              {t.analyzeAnotherBtn}
            </button>
            <button onClick={() => {
              const text = `*${analysis.documentType}*%0A%0A${analysis.summary}%0A%0AAnalyzed by Clarify`;
              window.open(`https://wa.me/?text=${text}`, '_blank');
            }}
              className="bg-emerald-700 text-white px-7 py-3 rounded-full font-semibold hover:bg-emerald-800 transition text-sm flex items-center gap-2">
              {t.shareWhatsApp}
            </button>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-stone-200/60 mt-10">
        <div className="max-w-5xl mx-auto px-6 py-6 text-center text-xs text-stone-500">
          {t.footer}
        </div>
      </footer>
    </main>
  );
}