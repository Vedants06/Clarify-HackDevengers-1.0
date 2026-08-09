'use client';

import { useState, useRef } from 'react';
import { FileText, Zap, Shield, Globe, Loader2, AlertTriangle, Calendar, IndianRupee, MapPin, ChevronRight, Upload, Languages } from 'lucide-react';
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

function RiskGauge({ urgency, deadline, amounts }: {
  urgency: string;
  deadline: string;
  amounts: { amount: string; purpose: string }[]
}) {
  const riskLevel = urgency === 'URGENT' ? 95 : urgency === 'HIGH' ? 75 : urgency === 'MEDIUM' ? 45 : 20;
  const riskColor = urgency === 'URGENT' ? '#dc2626' : urgency === 'HIGH' ? '#ea580c' : urgency === 'MEDIUM' ? '#ca8a04' : '#16a34a';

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
    <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 mb-4">
      <div className="grid grid-cols-3 gap-4 text-center">
        {/* Risk Score */}
        <div>
          <div className="relative w-24 h-24 mx-auto mb-3">
            <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="#e2e8f0" strokeWidth="8" fill="none" />
              <circle
                cx="50" cy="50" r="40"
                stroke={riskColor}
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${riskLevel * 2.51} 251`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold" style={{ color: riskColor }}>{riskLevel}</span>
            </div>
          </div>
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">Risk Score</p>
        </div>

        {/* Deadline */}
        <div className="flex flex-col items-center justify-center">
          <Calendar className="w-8 h-8 text-blue-600 mb-2" />
          <p className="text-sm font-bold text-slate-900 text-center leading-tight">
            {deadline || 'No deadline'}
          </p>
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mt-1">Deadline</p>
        </div>

        {/* Financial Exposure */}
        <div className="flex flex-col items-center justify-center">
          <IndianRupee className="w-8 h-8 text-blue-600 mb-2" />
          <p className="text-2xl font-bold text-slate-900">
            {formattedAmount || '—'}
          </p>
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mt-1">At Risk</p>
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

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'hi' : 'en');
    // If analysis exists, re-analyze in new language
    if (analysis) {
      setAnalysis(null);
    }
  };

  const analyzeText = async (text: string, name: string) => {
    setUploading(true);
    setError(null);
    setAnalysis(null);
    setFileName(name);

    try {
      if (text.length < 50) {
        setError('Could not extract enough text from this PDF');
        return;
      }

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: lang }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to analyze document');
        return;
      }

      setAnalysis(data.analysis);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleFile = async (file: File) => {
    try {
      setUploading(true);
      setError(null);
      setAnalysis(null);
      setChatMessages([]);
      setLoadingStep(1);

      const text = await extractTextFromPdf(file);
      setDocumentText(text);
      setLoadingStep(2);

      await analyzeText(text, file.name);
      setLoadingStep(3);
    } catch (err) {
      console.error(err);
      setError('Failed to read PDF. Please try another file.');
    } finally {
      setUploading(false);
      setLoadingStep(0);
    }
  };

  const handleFileOrImage = async (file: File) => {
    if (file.type === 'application/pdf') {
      await handleFile(file);
      return;
    }

    // Handle image
    if (file.type.startsWith('image/')) {
      try {
        setUploading(true);
        setError(null);
        setAnalysis(null);
        setChatMessages([]);
        setLetter(null);
        setLoadingStep(1);
        setFileName(file.name);

        // Convert image to base64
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

        if (!res.ok) {
          setError(data.error || 'Failed to analyze image');
          return;
        }

        setDocumentText(data.extractedText || '');
        setAnalysis(data.analysis);
        setLoadingStep(3);
      } catch (err) {
        console.error(err);
        setError('Failed to process image. Please try again.');
      } finally {
        setUploading(false);
        setLoadingStep(0);
      }
      return;
    }

    setError('Please upload a PDF or image file (JPG, PNG)');
  };

  const handleSample = async () => {
    try {
      const res = await fetch('/sample-notice.pdf');
      const blob = await res.blob();
      const file = new File([blob], 'Sample-Income-Tax-Notice.pdf', { type: 'application/pdf' });
      await handleFile(file);
    } catch (err) {
      console.error(err);
      setError('Failed to load sample document.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileOrImage(file);
  };

  const urgencyColors: Record<string, string> = {
    URGENT: 'bg-red-100 text-red-900 border-red-300',
    HIGH: 'bg-orange-100 text-orange-900 border-orange-300',
    MEDIUM: 'bg-yellow-100 text-yellow-900 border-yellow-300',
    LOW: 'bg-green-100 text-green-900 border-green-300',
  };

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

      if (!res.ok) {
        setChatMessages(prev => [...prev, { role: 'ai', text: 'Sorry, could not answer that.' }]);
        return;
      }

      setChatMessages(prev => [...prev, { role: 'ai', text: data.answer }]);
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { role: 'ai', text: 'Something went wrong.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleGenerateLetter = async () => {
    if (!analysis || !documentText) return;
    setLetterLoading(true);
    setLetter(null);

    try {
      const res = await fetch('/api/generate-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentText, analysis, language: lang }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to generate letter');
        return;
      }
      setLetter(data.letter);
    } catch (err) {
      console.error(err);
      setError('Failed to generate response letter.');
    } finally {
      setLetterLoading(false);
    }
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
    a.href = url;
    a.download = `response-letter-${fileName || 'document'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => { setAnalysis(null); setError(null); }}
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">Clarify</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition text-sm font-semibold text-slate-800"
            >
              <Languages className="w-4 h-4" />
              {t.langToggle}
            </button>
            <div className="text-sm text-slate-600 font-medium hidden sm:block">Hack Devengers 1.0</div>
          </div>
        </div>
      </header>

      {/* Show upload OR results */}
      {!analysis ? (
        <>
          {/* Hero */}
          <section className="max-w-4xl mx-auto px-6 pt-16 md:pt-20 pb-12 md:pb-16 text-center">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-6 md:mb-8">
              <Zap className="w-4 h-4" />
              {t.badge}
            </div>

            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 mb-4 md:mb-6">
              {t.heroTitle1}
              <br className="hidden md:block" />
              {' '}{t.heroTitle2}{' '}
              <span className="text-blue-600">{t.heroTitle3}</span>
            </h1>

            <p className="text-lg md:text-xl text-slate-700 mb-8 md:mb-12 max-w-2xl mx-auto leading-relaxed">
              {t.heroSubtitle}
            </p>

            {/* Upload Zone */}
            <div className="max-w-2xl mx-auto">
              <div
                onClick={() => !uploading && fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className={`border-2 border-dashed rounded-2xl p-10 md:p-16 transition cursor-pointer ${uploading
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-300 bg-slate-50 hover:border-blue-500 hover:bg-blue-50'
                  }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  capture="environment"
                  onChange={(e) => e.target.files?.[0] && handleFileOrImage(e.target.files[0])}
                  className="hidden"
                />

                {uploading ? (
                  <>
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                    <p className="text-lg font-semibold text-slate-900 mb-1">
                      {loadingStep === 1 ? t.loadingStep1 : loadingStep === 2 ? t.loadingStep2 : t.loadingStep3}
                    </p>
                    <div className="flex justify-center gap-2 mt-4">
                      {[1, 2, 3].map((step) => (
                        <div
                          key={step}
                          className={`h-2 w-12 rounded-full transition-all ${step <= loadingStep ? 'bg-blue-600' : 'bg-slate-200'
                            }`}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                    <p className="text-lg font-semibold text-slate-900 mb-1">{t.dropTitle}</p>
                    <p className="text-slate-600 mb-1">{t.dropSubtitle}</p>
                    <p className="text-slate-400 text-xs mb-4">{t.acceptedFormats}</p>
                    <button
                      type="button"
                      className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
                    >
                      {t.chooseFile}
                    </button>
                  </>
                )}
              </div>

              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="mt-6 space-y-3">
                <p className="text-sm text-slate-600">
                  {t.noDocument}{' '}
                  <button
                    onClick={handleSample}
                    disabled={uploading}
                    className="text-blue-600 underline font-semibold hover:text-blue-800"
                  >
                    {t.trySample}
                  </button>
                </p>

                <p className="text-sm text-slate-600">
                  <button
                    onClick={() => setShowPaste(!showPaste)}
                    className="text-blue-600 underline font-semibold hover:text-blue-800"
                  >
                    {t.orPasteText}
                  </button>
                </p>

                {showPaste && (
                  <div className="max-w-2xl mx-auto mt-4">
                    <textarea
                      value={pasteText}
                      onChange={(e) => setPasteText(e.target.value)}
                      placeholder={t.pasteHere}
                      rows={6}
                      className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none text-slate-900"
                    />
                    <button
                      onClick={() => {
                        if (pasteText.trim().length > 50) {
                          setDocumentText(pasteText);
                          analyzeText(pasteText, 'Pasted Text');
                        }
                      }}
                      disabled={uploading || pasteText.trim().length < 50}
                      className="mt-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition disabled:bg-slate-300 disabled:cursor-not-allowed text-sm"
                    >
                      {t.analyzeText}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

                    {/* Stats */}
          <section className="max-w-4xl mx-auto px-6 py-10 border-t border-slate-200">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {[
                { value: '12+', label: lang === 'hi' ? 'विश्लेषण बिंदु' : 'Data Points Extracted' },
                { value: '< 5s', label: lang === 'hi' ? 'विश्लेषण समय' : 'Analysis Time' },
                { value: '2', label: lang === 'hi' ? 'भाषाएँ' : 'Languages' },
                { value: '₹0', label: lang === 'hi' ? 'कीमत' : 'Cost to You' },
              ].map((stat, i) => (
                <div key={i}>
                  <p className="text-3xl md:text-4xl font-bold text-blue-600">{stat.value}</p>
                  <p className="text-sm text-slate-600 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Features */}
          <section className="max-w-5xl mx-auto px-6 py-16 md:py-20 border-t border-slate-200">
            <div className="grid md:grid-cols-3 gap-6 md:gap-8">
              {[
                { icon: Zap, title: t.feature1Title, desc: t.feature1Desc },
                { icon: Globe, title: t.feature2Title, desc: t.feature2Desc },
                { icon: Shield, title: t.feature3Title, desc: t.feature3Desc },
              ].map((f, i) => (
                <div key={i} className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <f.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-slate-700">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : (
        /* ────────── ANALYSIS RESULTS ────────── */
        <section className="max-w-3xl mx-auto px-4 md:px-6 py-8 md:py-12">
          <button
            onClick={() => { setAnalysis(null); setError(null); }}
            className="text-sm text-blue-600 hover:text-blue-800 font-semibold mb-6 flex items-center gap-1"
          >
            {t.analyzeAnother}
          </button>

          {/* Document header */}
          <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 mb-4">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className={`px-3 py-1.5 rounded-full text-sm font-bold border ${urgencyColors[analysis.urgencyLevel] || urgencyColors.LOW
                }`}>
                {analysis.urgencyLevel}
              </span>
              <span className="text-sm text-slate-600 font-medium">{fileName}</span>
            </div>

            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">{analysis.documentType}</h2>
            <p className="text-slate-700 mb-6">
              {t.issuedBy}: <span className="font-semibold">{analysis.issuedBy}</span>
              {analysis.date && <span> &bull; {analysis.date}</span>}
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-4">
              <p className="text-base md:text-lg leading-relaxed text-slate-900">{analysis.summary}</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
              <p className="text-xs font-bold text-blue-800 uppercase tracking-wide mb-2">{t.inHindi}</p>
              <p className="text-base leading-relaxed text-slate-900">{analysis.summaryHindi}</p>
            </div>
          </div>

          {/* Risk Gauge */}
          <RiskGauge
            urgency={analysis.urgencyLevel}
            deadline={analysis.actionRequired?.deadline || ''}
            amounts={analysis.amountsMentioned || []}
          />

          {/* Action Required */}
          {analysis.actionRequired?.hasAction && (
            <div className="bg-white rounded-2xl shadow-sm border-l-4 border-blue-600 p-6 md:p-8 mb-4">
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2 text-slate-900">
                <Zap className="w-5 h-5 text-blue-600" />
                {t.actionRequired}
              </h3>
              <p className="mb-4 text-slate-800 leading-relaxed">{analysis.actionRequired.description}</p>
              <div className="grid md:grid-cols-2 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">{t.deadline}</p>
                  <p className="font-bold text-slate-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    {analysis.actionRequired.deadline}
                  </p>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-xs font-bold text-red-700 uppercase tracking-wide mb-1">{t.ifIgnored}</p>
                  <p className="font-bold text-red-800">{analysis.actionRequired.consequenceOfNoAction}</p>
                </div>
              </div>
            </div>
          )}

          {/* Key Points */}
          {analysis.keyPoints?.length > 0 && (
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 mb-4">
              <h3 className="text-lg font-bold mb-4 text-slate-900">{t.keyPoints}</h3>
              <ul className="space-y-3">
                {analysis.keyPoints.map((point, i) => (
                  <li key={i} className="flex gap-3">
                    <ChevronRight className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <span className="text-slate-800 leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Amounts & Dates */}
          {(analysis.amountsMentioned?.length > 0 || analysis.importantDates?.length > 0) && (
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              {analysis.amountsMentioned?.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                  <h3 className="text-base font-bold mb-4 flex items-center gap-2 text-slate-900">
                    <IndianRupee className="w-5 h-5 text-blue-600" />
                    {t.amountsMentioned}
                  </h3>
                  <ul className="space-y-1">
                    {analysis.amountsMentioned.map((a, i) => (
                      <li key={i} className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                        <span className="text-slate-800">{a.purpose}</span>
                        <span className="font-bold text-slate-900">{a.amount}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {analysis.importantDates?.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                  <h3 className="text-base font-bold mb-4 flex items-center gap-2 text-slate-900">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    {t.importantDates}
                  </h3>
                  <ul className="space-y-1">
                    {analysis.importantDates.map((d, i) => (
                      <li key={i} className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                        <span className="text-slate-800">{d.event}</span>
                        <span className="font-bold text-slate-900">{d.date}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Legal References */}
          {analysis.legalReferences?.length > 0 && (
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 mb-4">
              <h3 className="text-base font-bold mb-3 text-slate-900">{t.legalReferences}</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.legalReferences.map((ref, i) => (
                  <span key={i} className="bg-slate-200 text-slate-900 px-3 py-1.5 rounded-full text-sm font-semibold">
                    {ref}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Where to Respond */}
          {analysis.whereToRespond && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-4">
              <h3 className="text-base font-bold mb-2 flex items-center gap-2 text-slate-900">
                <MapPin className="w-5 h-5 text-blue-600" />
                {t.whereToRespond}
              </h3>
              <p className="text-slate-800 leading-relaxed">{analysis.whereToRespond}</p>
            </div>
          )}

          {/* Next Steps */}
          {analysis.suggestedNextSteps?.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 md:p-8 mb-4">
              <h3 className="text-lg font-bold mb-4 text-blue-900">{t.whatYouShouldDo}</h3>
              <ol className="space-y-3">
                {analysis.suggestedNextSteps.map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="w-7 h-7 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                      {i + 1}
                    </span>
                    <span className="pt-1 text-blue-900 leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Warnings */}
          {analysis.warnings?.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-4">
              <h3 className="text-base font-bold mb-3 text-red-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                {t.warnings}
              </h3>
              <ul className="space-y-2">
                {analysis.warnings.map((w, i) => (
                  <li key={i} className="text-red-800 flex gap-2 leading-relaxed">
                    <span className="font-bold">•</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Response Letter Generator */}
          {analysis.actionRequired?.hasAction && (
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 mb-4">
              <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                {t.responseLetter}
              </h3>
              <p className="text-slate-600 text-sm mb-4">{t.responseLetterDesc}</p>

              {!letter && !letterLoading && (
                <button
                  onClick={handleGenerateLetter}
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
                >
                  {t.generateResponse}
                </button>
              )}

              {letterLoading && (
                <div className="flex items-center gap-3 text-blue-600">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="font-medium">{t.generatingLetter}</span>
                </div>
              )}

              {letter && (
                <div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-800 font-mono max-h-96 overflow-y-auto">
                    {letter}
                  </div>

                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
                    ⚠️ {t.letterDisclaimer}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleCopyLetter}
                      className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-slate-800 transition text-sm"
                    >
                      {letterCopied ? t.copied : t.copyLetter}
                    </button>
                    <button
                      onClick={handleDownloadLetter}
                      className="bg-white text-slate-900 border border-slate-300 px-5 py-2.5 rounded-xl font-semibold hover:bg-slate-50 transition text-sm"
                    >
                      {t.downloadLetter}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Chat with Document */}
          <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 mb-4">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              {t.chatTitle}
            </h3>

            {/* Suggested questions */}
            {chatMessages.length === 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{t.suggestedQuestions}</p>
                <div className="flex flex-wrap gap-2">
                  {[t.sq1, t.sq2, t.sq3, t.sq4].map((q, i) => (
                    <button
                      key={i}
                      onClick={() => handleChat(q)}
                      disabled={chatLoading}
                      className="text-sm bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 px-3 py-2 rounded-lg transition text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat messages */}
            {chatMessages.length > 0 && (
              <div className="space-y-3 mb-4 max-h-80 overflow-y-auto">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-md'
                      : 'bg-slate-100 text-slate-800 rounded-bl-md'
                      }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 text-slate-600 px-4 py-3 rounded-2xl rounded-bl-md text-sm flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {t.asking}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !chatLoading && handleChat()}
                placeholder={t.askPlaceholder}
                disabled={chatLoading}
                className="flex-1 border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder:text-gray-500 text-slate-900"
              />
              <button
                onClick={() => handleChat()}
                disabled={chatLoading || !chatInput.trim()}
                className="bg-blue-600 text-white px-5 py-3 rounded-xl font-semibold hover:bg-blue-700 transition disabled:bg-slate-300 disabled:cursor-not-allowed text-sm"
              >
                {t.askButton}
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            <button
              onClick={() => { setAnalysis(null); setError(null); setChatMessages([]); setLetter(null); }}
              className="bg-blue-600 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              {t.analyzeAnotherBtn}
            </button>
            <button
              onClick={() => {
                const text = `*${analysis.documentType}*%0A%0A${analysis.summary}%0A%0A*${t.deadline}:* ${analysis.actionRequired?.deadline || 'N/A'}%0A%0AAnalyzed by Clarify: https://clarify-hack-devengers-1-0.vercel.app`;
                window.open(`https://wa.me/?text=${text}`, '_blank');
              }}
              className="bg-green-600 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-green-700 transition flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              {t.shareWhatsApp}
            </button>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-5xl mx-auto px-6 py-6 text-center text-sm text-slate-600">
          {t.footer}
        </div>
      </footer>
    </main>
  );
}