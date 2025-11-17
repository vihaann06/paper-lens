# PaperLens

AI-powered research paper reader with inline intelligent interactions.

## Getting Started

### Prerequisites

- Node.js 18+ and npm (or yarn/pnpm)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- **PDF Upload**: Upload research papers in PDF format
- **PDF Parsing**: Automatically extracts and displays text from PDF files
- **Reading Interface**: Clean 70-30 split layout for paper content and AI panel

## Tech Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- PDF.js for PDF parsing

## Project Structure

```
app/
  ├── page.tsx          # Upload page
  ├── reader/
  │   └── page.tsx      # Reader interface with 70-30 split
  └── layout.tsx        # Root layout
```

## Next Steps

- Add AI features (explanation, summary, reference check)
- Implement text highlighting
- Add highlight management sidebar
- Generate structured summaries from highlights

