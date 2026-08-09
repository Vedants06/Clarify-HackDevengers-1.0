'use client';

import { useState, useRef } from 'react';
import { FileText, Zap, Shield, Globe, Loader2 } from 'lucide-react';

export default function Home() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ preview: string; textLength: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
  setUploading(true);
  setError(null);
  setResult(null);

  try {
    // Step 1: Extract text client-side
    const { extractTextFromPdf } = await import('../lib/extractPdf');
    const text = await extractTextFromPdf(file);

    if (text.length < 50) {
      setError('Could not extract enough text from this PDF');
      return;
    }

    // Step 2: Send extracted text to API for analysis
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

    setResult(data);
  } catch (err) {
    console.error(err);
    setError('Something went wrong. Please try again.');
  } finally {
    setUploading(false);
  }
};

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold">Clarify</span>
          </div>
          <div className="text-sm text-slate-500">Hack Devengers 1.0</div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium mb-8">
          <Zap className="w-4 h-4" />
          AI-Powered Legal Assistant
        </div>

        <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
          Understand any government
          <br />
          notice in <span className="text-blue-600">5 seconds</span>
        </h1>

        <p className="text-xl text-slate-600 mb-12 max-w-2xl mx-auto">
          Upload any government document. Get plain-language explanation, action items, deadlines, and next steps — in English and Hindi.
        </p>

        {/* Upload Zone */}
        <div className="max-w-2xl mx-auto">
          <div
            onClick={() => !uploading && fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className={`border-2 border-dashed rounded-2xl p-16 bg-white transition cursor-pointer ${
              uploading
                ? 'border-blue-500 bg-blue-50'
                : 'border-slate-300 hover:border-blue-500'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileInput}
              className="hidden"
            />

            {uploading ? (
              <>
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                </div>
                <p className="text-xl font-semibold mb-2">Processing document...</p>
                <p className="text-slate-500">Extracting text from PDF</p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-blue-600" />
                </div>
                <p className="text-xl font-semibold mb-2">Drop your document here</p>
                <p className="text-slate-500 mb-6">or click to upload a PDF</p>
                <button
                  type="button"
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
                >
                  Choose File
                </button>
              </>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Success Preview (temporary — will replace in Phase 3) */}
          {result && (
            <div className="mt-6 p-6 bg-green-50 border border-green-200 rounded-xl text-left">
              <p className="font-semibold text-green-800 mb-2">
                ✓ Extracted {result.textLength} characters
              </p>
              <p className="text-sm text-green-700 line-clamp-3">
                {result.preview}...
              </p>
            </div>
          )}

          <p className="text-sm text-slate-500 mt-6">
            Or{' '}
            <button className="text-blue-600 underline font-medium hover:text-blue-800">
              try with a sample notice
            </button>
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-5xl mx-auto px-6 py-20 border-t border-slate-200">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Zap className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold mb-2">Instant Analysis</h3>
            <p className="text-slate-600 text-sm">
              Get plain-language explanation in seconds, not hours
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Globe className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold mb-2">Hindi + English</h3>
            <p className="text-slate-600 text-sm">
              Understand in the language you&apos;re comfortable with
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold mb-2">Action Items</h3>
            <p className="text-slate-600 text-sm">
              Know exactly what to do, when, and what happens if you don&apos;t
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-8 text-center text-sm text-slate-500">
          Built with ❤️ for Indian citizens • Hack Devengers 1.0
        </div>
      </footer>
    </main>
  );
}