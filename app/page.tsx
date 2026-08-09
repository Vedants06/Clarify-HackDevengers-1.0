'use client';

import { useState, useRef } from 'react';
import { FileText, Zap, Shield, Globe, Loader2, AlertTriangle, Calendar, IndianRupee, MapPin, ChevronRight, Upload } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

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

export default function Home() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        body: JSON.stringify({ text }),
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
      const text = await extractTextFromPdf(file);
      await analyzeText(text, file.name);
    } catch (err) {
      console.error(err);
      setError('Failed to read PDF. Please try another file.');
      setUploading(false);
    }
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
    if (file) handleFile(file);
  };

  const urgencyColors: Record<string, string> = {
    URGENT: 'bg-red-100 text-red-900 border-red-300',
    HIGH: 'bg-orange-100 text-orange-900 border-orange-300',
    MEDIUM: 'bg-yellow-100 text-yellow-900 border-yellow-300',
    LOW: 'bg-green-100 text-green-900 border-green-300',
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
          <div className="text-sm text-slate-600 font-medium">Hack Devengers 1.0</div>
        </div>
      </header>

      {/* Show upload OR results */}
      {!analysis ? (
        <>
          {/* Hero */}
          <section className="max-w-4xl mx-auto px-6 pt-16 md:pt-20 pb-12 md:pb-16 text-center">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold mb-6 md:mb-8">
              <Zap className="w-4 h-4" />
              AI-Powered Legal Assistant
            </div>

            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 mb-4 md:mb-6">
              Understand any government
              <br className="hidden md:block" />
              {' '}notice in <span className="text-blue-600">5 seconds</span>
            </h1>

            <p className="text-lg md:text-xl text-slate-700 mb-8 md:mb-12 max-w-2xl mx-auto leading-relaxed">
              Upload any government document. Get plain-language explanation,
              action items, deadlines, and next steps — in English and Hindi.
            </p>

            {/* Upload Zone */}
            <div className="max-w-2xl mx-auto">
              <div
                onClick={() => !uploading && fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className={`border-2 border-dashed rounded-2xl p-10 md:p-16 transition cursor-pointer ${
                  uploading
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-300 bg-slate-50 hover:border-blue-500 hover:bg-blue-50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                  className="hidden"
                />

                {uploading ? (
                  <>
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                    <p className="text-lg font-semibold text-slate-900 mb-1">Analyzing document...</p>
                    <p className="text-slate-600">AI is reading your document</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                    <p className="text-lg font-semibold text-slate-900 mb-1">Drop your document here</p>
                    <p className="text-slate-600 mb-4">or click to upload a PDF</p>
                    <button
                      type="button"
                      className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
                    >
                      Choose File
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

              <p className="text-sm text-slate-600 mt-6">
                Don&apos;t have a document?{' '}
                <button
                  onClick={handleSample}
                  disabled={uploading}
                  className="text-blue-600 underline font-semibold hover:text-blue-800"
                >
                  Try with a sample notice
                </button>
              </p>
            </div>
          </section>

          {/* Features */}
          <section className="max-w-5xl mx-auto px-6 py-16 md:py-20 border-t border-slate-200">
            <div className="grid md:grid-cols-3 gap-6 md:gap-8">
              {[
                { icon: Zap, title: 'Instant Analysis', desc: 'Get plain-language explanation in seconds, not hours' },
                { icon: Globe, title: 'Hindi + English', desc: "Understand in the language you're comfortable with" },
                { icon: Shield, title: 'Action Items', desc: "Know exactly what to do, when, and what happens if you don't" },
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
          {/* Back button */}
          <button
            onClick={() => { setAnalysis(null); setError(null); }}
            className="text-sm text-blue-600 hover:text-blue-800 font-semibold mb-6 flex items-center gap-1"
          >
            ← Analyze another document
          </button>

          {/* Document header */}
          <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 mb-4">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className={`px-3 py-1.5 rounded-full text-sm font-bold border ${
                urgencyColors[analysis.urgencyLevel] || urgencyColors.LOW
              }`}>
                {analysis.urgencyLevel}
              </span>
              <span className="text-sm text-slate-600 font-medium">{fileName}</span>
            </div>

            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">{analysis.documentType}</h2>
            <p className="text-slate-700 mb-6">
              Issued by: <span className="font-semibold">{analysis.issuedBy}</span>
              {analysis.date && <span> &bull; {analysis.date}</span>}
            </p>

            {/* English Summary */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-4">
              <p className="text-base md:text-lg leading-relaxed text-slate-900">{analysis.summary}</p>
            </div>

            {/* Hindi Summary */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
              <p className="text-xs font-bold text-blue-800 uppercase tracking-wide mb-2">हिंदी में</p>
              <p className="text-base leading-relaxed text-slate-900">{analysis.summaryHindi}</p>
            </div>
          </div>

          {/* Action Required */}
          {analysis.actionRequired?.hasAction && (
            <div className="bg-white rounded-2xl shadow-sm border-l-4 border-blue-600 p-6 md:p-8 mb-4">
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2 text-slate-900">
                <Zap className="w-5 h-5 text-blue-600" />
                Action Required
              </h3>
              <p className="mb-4 text-slate-800 leading-relaxed">{analysis.actionRequired.description}</p>

              <div className="grid md:grid-cols-2 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">Deadline</p>
                  <p className="font-bold text-slate-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    {analysis.actionRequired.deadline}
                  </p>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-xs font-bold text-red-700 uppercase tracking-wide mb-1">If Ignored</p>
                  <p className="font-bold text-red-800">
                    {analysis.actionRequired.consequenceOfNoAction}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Key Points */}
          {analysis.keyPoints?.length > 0 && (
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 mb-4">
              <h3 className="text-lg font-bold mb-4 text-slate-900">Key Points</h3>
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

          {/* Amounts & Dates Row */}
          {(analysis.amountsMentioned?.length > 0 || analysis.importantDates?.length > 0) && (
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              {analysis.amountsMentioned?.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                  <h3 className="text-base font-bold mb-4 flex items-center gap-2 text-slate-900">
                    <IndianRupee className="w-5 h-5 text-blue-600" />
                    Amounts Mentioned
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
                    Important Dates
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
              <h3 className="text-base font-bold mb-3 text-slate-900">Legal References</h3>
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
                Where to Respond
              </h3>
              <p className="text-slate-800 leading-relaxed">{analysis.whereToRespond}</p>
            </div>
          )}

          {/* Next Steps */}
          {analysis.suggestedNextSteps?.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 md:p-8 mb-4">
              <h3 className="text-lg font-bold mb-4 text-blue-900">What You Should Do</h3>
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
                Warnings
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

          {/* Analyze another */}
          <div className="text-center mt-8">
            <button
              onClick={() => { setAnalysis(null); setError(null); }}
              className="bg-blue-600 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition"
            >
              Analyze Another Document
            </button>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-5xl mx-auto px-6 py-6 text-center text-sm text-slate-600">
          Built for Indian citizens who deserve to understand their own documents
        </div>
      </footer>
    </main>
  );
}