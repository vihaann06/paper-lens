📌 Project Name

PaperLens (AI-powered research paper reader with inline intelligent interactions)

(If you prefer another name, swap it—this file is name-agnostic.)

🎯 Project Overview

LumenRead is a web platform that allows users to upload research papers (PDFs) and read them with AI-augmented comprehension tools.

The primary goal:
Reduce cognitive load and accelerate understanding for researchers, students, and engineers.

The platform transforms passive reading into active understanding by enabling intelligent interactions directly on the text.

🔑 Core Features (MVP)
1. PDF Upload + Viewing

Users upload a PDF (research paper).

System converts it to a readable, selectable HTML/text layer.

Must support:

regular highlighting

paragraph selection

smooth scrolling

annotation anchors

2. Inline Highlight Actions

When a user highlights any text inside the paper, show a contextual toolbar with four actions:

(a) Ask for Explanation

AI returns a plain-English explanation of the selected text.

Should support different complexity levels later (“beginner,” “expert,” “analogy”).

(b) Ask for Summary

AI returns a concise summary (1–3 sentences) of the selected text.

Should preserve core meaning and avoid hallucinations.

(c) Run Reference Check

AI attempts to:

validate if claims match the cited references

detect unsupported or suspicious claims

optionally extract cited paper titles/DOIs if present

This feature must be non-destructive: return warnings, not authoritative judgments.

(d) Add to Highlights

Saves selected text into a user highlight list.

Highlights should be grouped by section.

A future exported summary is generated from these.

📝 3. Highlight Summary (End of Paper)

Users can open a “My Highlights” view.

AI generates a structured summary from all highlights, including:

key concepts

contributions

methods

results

limitations

Should avoid duplication and respect ordering of the paper.

🤖 AI Integration Requirements

All AI calls must be deterministic: pass full text context where needed.

Avoid hallucinating citations or claims.

When checking references, prepend disclaimer:
“Based on the text provided; may not fully reflect original sources.”

AI endpoints (example placeholder):

POST /api/ai/explain
POST /api/ai/summarize
POST /api/ai/reference-check
POST /api/ai/highlight-summary

🧱 Tech Stack (recommended, but flexible)

Frontend: Next.js + React

PDF handling: PDF.js → HTML/text extraction

Backend: Node.js or Python (FastAPI / Flask)

Database: Firestore / PostgreSQL / Supabase

AI: OpenAI GPT models or Anthropic Claude

📁 Core Frontend Components

PdfViewer – renders PDF pages in text-selectable form

HighlightMenu – contextual floating toolbar

SidebarHighlights – list of user highlights

AIResponsePanel – shows generated outputs

UploadPage – uploads PDFs

ReaderPage – main interface

📂 Core Backend Modules

pdfParser – extracts clean text and maintains paragraph/page structure

aiController – wraps AI calls in a safe, structured manner

referenceChecker – parses citations, matches patterns, checks consistency

highlightService – stores and retrieves highlight metadata

🔒 Important Constraints

Do not lose original paper structure (sections, headings, figures).

Highlighting must work across line breaks and multi-column PDFs.

No hallucinated references; must phrase uncertainty clearly.

Strictly keep user data isolated (per session or account).

Summaries/explanations must be grounded only in the selected text + local context (not entire model training).

🧭 UX Principles

Reading must feel familiar (like PDF viewer / Notion-style page).

Inline interactions must feel natural, fast, and minimal.

AI responses should appear in a side panel, not in-line with text.

Keep interactions “one tap away”.

🧪 Stretch Goals (future versions)

Cross-paper linking

Auto-citation graph

“Explain this figure” using image extraction

Section-level personas (researcher / CTO / student)

Multi-paper literature review generator