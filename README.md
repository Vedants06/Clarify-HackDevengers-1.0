# Clarify

**Understand any government notice in 5 seconds.**

Clarify is an AI-powered legal document assistant built for Indian citizens. Upload any government notice — or snap a photo of a paper document — and instantly get a plain-language breakdown with urgency detection, action items, deadlines, a ready-to-submit response letter, and interactive Q&A. Works in both English and Hindi.

## Live Demo

**https://clarify-hack-devengers-1-0.vercel.app**

## The Problem

A large share of Indians struggle to understand government notices. Legal language is dense, lawyers are expensive, and most citizens either ignore notices (risking penalties) or panic unnecessarily.

This hits hardest for:
- Elderly citizens who can't read English legal text
- Rural populations with no access to legal advice
- Small business owners who receive tax and compliance notices
- Anyone who has ever stared at a government letter and thought "what does this even mean?"

## The Solution

Clarify turns any government document into a clear, structured, actionable breakdown that anyone can understand — in the language they're comfortable with.

**Upload a notice. Understand it in 5 seconds. Respond with confidence.**

## Features

### Core Analysis Engine
| Feature | Description |
|---------|-------------|
| PDF Upload | Drag-and-drop or click to upload any PDF document |
| Camera/Image Upload | Take a photo of a paper notice with your phone camera |
| Text Paste | Paste document text directly when no file is available |
| 12+ Data Fields | Structured extraction of document type, authority, dates, amounts, legal references, action items |
| Urgency Detection | Automatic classification: LOW / MEDIUM / HIGH / URGENT with color-coded badges |

### Intelligence Layer
| Feature | Description |
|---------|-------------|
| Visual Risk Gauge | Circular risk score + deadline + financial exposure at a glance |
| Deadline Extraction | Important dates identified and highlighted prominently |
| Amount Detection | All financial figures pulled, listed, and totaled |
| Legal Reference Identification | Acts, sections, and clauses cited in the document are extracted |
| Consequence Analysis | "What happens if I ignore this?" answered automatically |

### Response Generation
| Feature | Description |
|---------|-------------|
| AI Response Letter | One-click formal response letter generation ready for submission |
| Copy to Clipboard | Instantly copy the generated letter |
| Download as Text | Download the response letter as a .txt file |
| Letter Disclaimer | Clear notice that the letter is a draft for review |

### Interactive Q&A
| Feature | Description |
|---------|-------------|
| Document Chat | Ask follow-up questions about your document |
| Suggested Questions | Pre-built common questions to get started quickly |
| Context-Aware | AI answers using ONLY information from your document |

### Bilingual Support
| Feature | Description |
|---------|-------------|
| Hindi/English Toggle | One click switches the ENTIRE application — UI, analysis, response letter, chat — between Hindi and English |
| Native Hindi Output | When Hindi is selected, AI responds entirely in Devanagari — not machine-translated, but natively generated |

### Sharing & Utility
| Feature | Description |
|---------|-------------|
| WhatsApp Share | Share document summary directly on WhatsApp with one tap |
| Sample Document | Pre-loaded income tax notice for instant demo |
| Multi-Step Progress | Visual loading indicator showing extraction, analysis, and generation stages |
| Mobile Responsive | Fully functional on phones and tablets |

## Why Clarify vs. a Generic Chatbot

| | Generic AI Chatbot | Clarify |
|---|---------|---------|
| Output format | Unstructured text blob | 12+ structured fields with visual hierarchy |
| Urgency detection | User must ask | Automatic with visual risk gauge |
| Risk assessment | No | Circular gauge + financial exposure + deadline |
| Response letter | User must prompt correctly | One-click generation |
| Camera support | No | Scan paper notices with phone |
| Indian legal focus | Generic global knowledge | Optimized for Income Tax Act, RTI Act, CPC, municipal orders |
| Language support | Per-message basis | App-wide toggle — entire UI switches |
| Technical skill needed | Prompt engineering required | Zero — just upload |
| Paper documents | Not supported | Camera scan on mobile |

## How It Works

```
STEP 1: Input
  User uploads PDF
  OR takes photo of paper notice (mobile camera)
  OR pastes document text directly

STEP 2: Text Extraction
  PDF → Client-side extraction using pdf.js (no server upload needed)
  Image → AI vision model reads text from photograph
  Text → Sent directly

STEP 3: AI Analysis Pipeline
  Custom-engineered analysis pipeline extracts:
    → Document type and issuing authority
    → Urgency level classification
    → Key points in simple language
    → Action items with deadlines
    → Financial amounts and their purposes
    → Legal references (acts, sections, clauses)
    → Consequences of non-compliance
    → Suggested next steps
    → Hindi/English bilingual output

STEP 4: Interactive Features
  → User asks follow-up questions (context-aware Q&A)
  → User generates formal response letter (one click)
  → User shares summary on WhatsApp
  → User downloads response letter

STEP 5: Output
  Structured, visual, actionable — in the user's chosen language
```

## AI Architecture

Clarify is built on four custom-engineered pipelines, each with prompt templates tuned for Indian legal document processing:

**Pipeline 1: Document Analysis Engine**
Extracts 12+ structured data fields from raw legal text. Handles Income Tax notices, RTI responses, court summons, municipal orders, and compliance documents. Includes urgency detection and bilingual output generation.

**Pipeline 2: Interactive Legal Q&A**
Context-aware document chat that answers follow-up questions using only information present in the uploaded document. Grounded in source text to prevent fabricated answers.

**Pipeline 3: Response Letter Generator**
Automated formal letter drafting that references specific clauses, deadlines, and authorities from the original notice. Produces submission-ready responses in English or Hindi with proper formal letter formatting.

**Pipeline 4: Vision Document Reader**
Processes photographs of paper notices, enabling mobile users to scan physical government documents with their phone camera. Extracts text from images and feeds it into Pipeline 1 for full analysis.

All pipelines use custom prompt templates optimized for Indian government document patterns and legal terminology (Income Tax Act 1961, RTI Act 2005, CPC, IPC).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| AI Models | Llama 3.3 70B (text analysis) + Llama 3.2 90B Vision (image reading) |
| PDF Parsing | pdfjs-dist (client-side, no server upload) |
| Icons | Lucide React |
| Deployment | Vercel |

## Supported Document Types

- Income Tax notices (Section 143, 147, 148, 156)
- RTI (Right to Information) responses
- Court summons and legal notices
- Municipal/corporation orders
- Property tax notices
- GST compliance notices
- Labour department notices
- Environmental clearance documents
- Education/university communications
- Any government PDF or paper notice

## Run Locally

```bash
git clone https://github.com/Vedants06/Clarify-HackDevengers-1.0.git
cd Clarify-HackDevengers-1.0
npm install
```


```bash
npm run dev
```

Open http://localhost:3000

## Project Structure

```
clarify/
├── app/
│   ├── page.tsx                    # Main application (upload + results + chat)
│   ├── layout.tsx                  # Root layout with metadata
│   ├── globals.css                 # Global styles
│   └── api/
│       ├── analyze/
│       │   └── route.ts            # Document analysis pipeline
│       ├── analyze-image/
│       │   └── route.ts            # Vision pipeline for photos
│       ├── chat/
│       │   └── route.ts            # Interactive Q&A pipeline
│       └── generate-response/
│           └── route.ts            # Response letter pipeline
├── lib/
│   └── translations.ts            # Hindi/English translation strings
├── public/
│   └── sample-notice.pdf          # Sample document for demo
├── package.json
└── README.md
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/analyze | Analyze document text, return 12+ structured fields |
| POST | /api/analyze-image | Extract text from image and analyze |
| POST | /api/chat | Answer follow-up questions about uploaded document |
| POST | /api/generate-response | Generate formal response letter |

## Key Design Decisions

**Client-side PDF extraction**
PDF text is extracted in the browser using pdf.js, not uploaded to the server. This is faster (no file upload latency), more private (document never leaves the browser until text is sent for analysis), and avoids server-side PDF library compatibility issues.

**Structured JSON output over free-text**
Every analysis returns a fixed JSON schema with 12+ fields. This enables consistent UI rendering, urgency badge coloring, deadline highlighting, and amount extraction — none of which work reliably with unstructured text.

**App-wide language toggle over per-field translation**
When Hindi is selected, the ENTIRE application switches — UI labels, AI analysis output, response letter, chat answers. This avoids the target user having to mentally switch between two languages on the same screen.

**Camera input as first-class feature**
Most Indian government notices exist on paper, not as PDFs. Supporting camera input on mobile makes Clarify usable at the actual government office where the citizen receives the notice. The `capture="environment"` attribute opens the rear camera directly.

**Response letter generation**
Understanding a notice is step one. Knowing how to respond is what citizens actually need. One-click letter generation bridges that gap.

## Limitations

- Analysis quality depends on the clarity of the uploaded document
- Scanned PDFs with poor resolution may not extract text well
- Camera-uploaded images work best with good lighting and focus
- AI-generated response letters are drafts — users should review before submitting
- Currently supports Hindi and English only (more languages planned)
- Very long documents (50+ pages) are truncated for analysis

## Future Scope

- Support for more Indian languages (Marathi, Tamil, Telugu, Bengali)
- Voice input for illiterate users
- Integration with DigiLocker for automatic document import
- SMS-based interface for feature phone users
- Offline mode using on-device models
- Legal professional review marketplace
- Document history and tracking dashboard

## Built At

Hack Devengers 1.0 — August 2026
