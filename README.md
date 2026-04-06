# LLM File Converter — Chrome Extension

A Chrome extension that converts files to LLM-friendly formats (Markdown / plain text / CSV) so you can paste or upload them directly into any AI assistant.

![LLM File Converter popup](https://github.com/user-attachments/assets/e3fc6297-a47c-4201-8b05-11601e0c49d8)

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
6. The 🤖 icon appears in the toolbar — click it to open the converter.

## Usage

1. Click the extension icon to open the popup.
2. **Drag and drop** a file onto the drop zone, or click **Browse** to pick one.
3. Click **Convert**.
4. Review the converted text in the output area.
5. Click **📋 Copy** to copy to clipboard, or **⬇ Download** to save the converted file.

## Libraries used

| Library | Version | Purpose |
|---------|---------|---------|
| [pdfjs-dist](https://github.com/mozilla/pdf.js) | 5.6.205 | PDF text extraction |
| [mammoth](https://github.com/mwilliamson/mammoth.js) | 1.12.0 | DOCX → Markdown |
| [jszip](https://github.com/Stuk/jszip) | 3.10.1 | XLSX/PPTX ZIP reading |

No external network requests are made — all conversion happens locally in the browser.

## Project structure

```
converter-ext/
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