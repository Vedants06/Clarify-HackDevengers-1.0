# Clarify

**Understand any government notice in 5 seconds.**

Upload any government document (tax notice, RTI response, court summons, municipal order) and instantly get a plain-language breakdown with action items, deadlines, and next steps — in English and Hindi.

## Live Demo

https://clarify-hack-devengers-1-0.vercel.app

## Problem

Indian citizens receive government notices they can't understand. Legal language is complex. Lawyers are expensive. Most people either ignore notices (risking penalties) or panic unnecessarily.

Clarify makes government documents accessible to everyone.

## What It Does

- Upload any PDF government document
- AI extracts and explains in simple language
- Shows urgency level (LOW / MEDIUM / HIGH / URGENT)
- Lists action items with deadlines
- Shows amounts mentioned and important dates
- Cites legal references
- Suggests practical next steps
- Full Hindi and English support (toggle between languages)
- AI responds entirely in the selected language

## How It Works

1. User uploads PDF (or tries sample document)
2. PDF text extracted client-side using pdf.js
3. Text sent to Groq API (Llama 3.3 70B)
4. AI returns structured JSON analysis
5. Beautiful result page displays everything clearly

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **AI:** Groq API (Llama 3.3 70B Versatile)
- **PDF Parsing:** pdfjs-dist (client-side)
- **Icons:** Lucide React
- **Deployment:** Vercel

## Features

- Drag-and-drop PDF upload
- Client-side PDF text extraction (no server upload needed)
- Structured AI analysis with 12+ data fields
- Urgency level detection
- Action items with deadlines and consequences
- Amount and date extraction
- Legal reference identification
- Full Hindi/English language toggle
- Sample document for quick testing
- Mobile responsive
- Fast response (~3-5 seconds via Groq)

## Run Locally

```bash
git clone https://github.com/Vedants06/Clarify-HackDevengers-1.0.git
cd clarify
npm install