# The Key — Chrome Extension

> **LLM performance is strongly influenced by how you feed it data.**
> Uploading a raw PDF to an AI is one of the worst things you can do — PDFs are packed with layout noise, broken text encoding, and invisible junk that degrades every response.
>
> **The Key** unlocks better AI results by converting your files to clean, structured Markdown. Drop in a PDF, copy the output, paste it directly into your LLM. That's it.

## Why it matters

When you dump a PDF into an LLM you get:
- Scrambled word order from multi-column layouts
- Garbled text from embedded fonts and ligatures
- Page headers, footers, and page numbers polluting every paragraph
- Wasted context window on formatting noise instead of actual content

When you paste clean Markdown you get:
- Properly structured headings, lists, and tables the model can reason over
- No layout noise — just the information
- More accurate, more relevant, more useful responses

## How to use it

1. Click the 🔑 **The Key** icon in your Chrome toolbar.
2. **Drag and drop** a file onto the drop zone, or click **Browse** to pick one.
3. Click **Convert**.
4. Click **📋 Copy** to copy the clean Markdown to your clipboard.
5. **Paste directly** into ChatGPT, Claude, Gemini, or any other LLM.

## Supported conversions

| Input | Output | Notes |
|-------|--------|-------|
| PDF   | Markdown | Text extracted per-page via PDF.js |
| DOCX / DOC | Markdown | Heading, list & table structure preserved via Mammoth |
| XLSX / XLS | CSV | Open XML parsed directly — no SheetJS dependency |
| PPTX  | Markdown | Slide text extracted via JSZip |
| HTML / HTM | Markdown | Headings, lists, tables, links converted |
| RTF   | Plain text | Control words stripped |
| CSV / TXT | Pass-through | Read as UTF-8 with no transformation |

## Installation (developer mode)

1. Clone or download this repository.
2. Run `npm install` to install build-time dependencies (only needed to regenerate `libs/`).
3. Open **chrome://extensions** in Chrome.
4. Enable **Developer mode** (top-right toggle).
5. Click **Load unpacked** and select this repository folder.
6. The 🔑 icon appears in the toolbar — click it to open The Key.

## Libraries used

| Library | Version | Purpose |
|---------|---------|---------|
| [pdfjs-dist](https://github.com/mozilla/pdf.js) | 5.6.205 | PDF text extraction |
| [mammoth](https://github.com/mwilliamson/mammoth.js) | 1.12.0 | DOCX → Markdown |
| [jszip](https://github.com/Stuk/jszip) | 3.10.1 | XLSX/PPTX ZIP reading |

No external network requests are made — all conversion happens locally in the browser.

## Project structure

```
the-key/
├── manifest.json          # Chrome Extension Manifest V3
├── popup.html             # Extension popup UI
├── popup.js               # Conversion logic (ES module)
├── popup.css              # Styles
├── background.js          # Service worker (minimal)
├── libs/
│   ├── pdf.min.mjs        # PDF.js browser build
│   ├── pdf.worker.min.mjs # PDF.js worker
│   ├── mammoth.browser.min.js
│   └── jszip.min.js
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```
