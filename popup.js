/**
 * popup.js – The Key
 *
 * LLM performance is strongly shaped by the quality of its input.
 * Throwing a raw PDF at an AI wastes context and degrades output.
 * The Key converts your files to clean Markdown / plain-text so you
 * can paste structured data directly into any LLM.
 *
 * Conversions powered by:
 *   • PDF.js  (pdfjs-dist)  – PDF  → Markdown
 *   • Mammoth              – DOCX → Markdown
 *   • JSZip + XML parser   – XLSX → CSV / Markdown table
 *   • DOMParser            – HTML → plain text
 *   • Native TextDecoder   – CSV / TXT pass-through
 */

// ─── File-type helpers ───────────────────────────────────────────────────────

const FILE_TYPES = {
  pdf:  { icon: '📕', label: 'PDF',  outputExt: 'md',  outputLabel: 'Markdown' },
  docx: { icon: '📘', label: 'DOCX', outputExt: 'md',  outputLabel: 'Markdown' },
  doc:  { icon: '📘', label: 'DOC',  outputExt: 'txt', outputLabel: 'TXT' },
  xlsx: { icon: '📗', label: 'XLSX', outputExt: 'csv', outputLabel: 'CSV' },
  xls:  { icon: '📗', label: 'XLS',  outputExt: 'csv', outputLabel: 'CSV' },
  csv:  { icon: '📊', label: 'CSV',  outputExt: 'csv', outputLabel: 'CSV' },
  html: { icon: '🌐', label: 'HTML', outputExt: 'md',  outputLabel: 'Markdown' },
  htm:  { icon: '🌐', label: 'HTML', outputExt: 'md',  outputLabel: 'Markdown' },
  txt:  { icon: '📄', label: 'TXT',  outputExt: 'txt', outputLabel: 'TXT' },
  rtf:  { icon: '📄', label: 'RTF',  outputExt: 'txt', outputLabel: 'TXT' },
  pptx: { icon: '📙', label: 'PPTX', outputExt: 'md',  outputLabel: 'Markdown' },
};

function getExt(filename) {
  return filename.split('.').pop().toLowerCase();
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

// ─── Converters ─────────────────────────────────────────────────────────────

/**
 * PDF → Markdown  (page headings + extracted text)
 * PDF.js is loaded lazily on first use to avoid breaking the popup on startup.
 */
async function convertPDF(file) {
  const pdfjsLib = await import('./libs/pdf.min.mjs');
  pdfjsLib.GlobalWorkerOptions.workerSrc = chrome.runtime.getURL(
    'libs/pdf.worker.min.mjs'
  );
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdf = await loadingTask.promise;
  const parts = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();

    // Group text items into lines by vertical position
    const lines = [];
    let currentY = null;
    let currentLine = [];

    for (const item of content.items) {
      const y = Math.round(item.transform[5]);
      if (currentY === null) {
        currentY = y;
      }
      if (Math.abs(y - currentY) > 2) {
        if (currentLine.length) lines.push(currentLine.join(' ').trim());
        currentLine = [];
        currentY = y;
      }
      if (item.str.trim()) currentLine.push(item.str);
    }
    if (currentLine.length) lines.push(currentLine.join(' ').trim());

    const pageText = lines.filter(Boolean).join('\n');
    if (pageText.trim()) {
      parts.push(`## Page ${i}\n\n${pageText}`);
    }
  }

  return parts.join('\n\n---\n\n');
}

/**
 * DOCX → Markdown  (via Mammoth)
 */
async function convertDOCX(file) {
  const arrayBuffer = await file.arrayBuffer();
  // mammoth is a global injected via <script> tag
  const result = await mammoth.convertToMarkdown({ arrayBuffer });
  const warnings = result.messages
    .filter(m => m.type === 'warning')
    .map(m => `> ⚠ ${m.message}`)
    .join('\n');
  return warnings ? `${result.value}\n\n${warnings}` : result.value;
}

/**
 * XLSX / XLS → CSV  (via JSZip + manual XML parsing)
 *
 * Reads Open XML format (xlsx) without the vulnerable SheetJS library.
 */
async function convertXLSX(file) {
  const arrayBuffer = await file.arrayBuffer();
  // JSZip is a global injected via <script> tag
  const zip = await JSZip.loadAsync(arrayBuffer);

  // 1. Load shared strings table
  const sharedStrings = [];
  const ssFile = zip.file('xl/sharedStrings.xml');
  if (ssFile) {
    const xml = await ssFile.async('string');
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    for (const si of doc.querySelectorAll('si')) {
      const texts = Array.from(si.querySelectorAll('t')).map(t => t.textContent);
      sharedStrings.push(texts.join(''));
    }
  }

  // 2. Enumerate sheets from workbook
  const sheets = [];
  const wbFile = zip.file('xl/workbook.xml');
  if (wbFile) {
    const xml = await wbFile.async('string');
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    for (const sheet of doc.querySelectorAll('sheet')) {
      sheets.push({
        name: sheet.getAttribute('name'),
        id: sheet.getAttribute('r:id') || sheet.getAttribute('sheetId'),
      });
    }
  }

  // 3. Read relationships to map sheet IDs → file paths
  const relMap = {};
  const relFile = zip.file('xl/_rels/workbook.xml.rels');
  if (relFile) {
    const xml = await relFile.async('string');
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    for (const rel of doc.querySelectorAll('Relationship')) {
      relMap[rel.getAttribute('Id')] = rel.getAttribute('Target');
    }
  }

  const csvParts = [];

  // 4. Parse each worksheet
  for (const sheet of sheets) {
    const target = relMap[sheet.id];
    if (!target) continue;
    const wsPath = `xl/${target.replace(/^\.\.\//, '')}`;
    const wsFile = zip.file(wsPath);
    if (!wsFile) continue;

    const xml = await wsFile.async('string');
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    const rowEls = doc.querySelectorAll('sheetData > row');

    const rows = [];
    for (const rowEl of rowEls) {
      const cells = [];
      for (const cellEl of rowEl.querySelectorAll('c')) {
        const t = cellEl.getAttribute('t');   // cell type
        const vEl = cellEl.querySelector('v');
        let value = '';
        if (vEl) {
          value = t === 's'
            ? (sharedStrings[parseInt(vEl.textContent, 10)] ?? '')
            : vEl.textContent;
        }
        // Inline string
        const isEl = cellEl.querySelector('is > t');
        if (isEl) value = isEl.textContent;

        cells.push(escapeCSV(value));
      }
      rows.push(cells.join(','));
    }

    const header = sheets.length > 1 ? `# Sheet: ${sheet.name}\n\n` : '';
    csvParts.push(header + rows.join('\n'));
  }

  // Fallback for older binary .xls (not Open XML)
  if (csvParts.length === 0) {
    return '[Could not parse this XLS file. Please save it as XLSX (Excel 2007+) first.]';
  }

  return csvParts.join('\n\n');
}

function escapeCSV(value) {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * HTML → Markdown  (headings, lists, links, paragraphs)
 */
async function convertHTML(file) {
  const text = await file.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, 'text/html');

  // Remove scripts, styles, nav, footer boilerplate
  for (const el of doc.querySelectorAll('script, style, nav, footer, noscript')) {
    el.remove();
  }

  return nodeToMarkdown(doc.body || doc.documentElement).trim();
}

function nodeToMarkdown(node, depth = 0) {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent.replace(/\s+/g, ' ');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const tag = node.tagName.toLowerCase();
  const children = Array.from(node.childNodes);
  const inner = () => children.map(c => nodeToMarkdown(c, depth)).join('');

  switch (tag) {
    case 'h1': return `\n# ${inner().trim()}\n`;
    case 'h2': return `\n## ${inner().trim()}\n`;
    case 'h3': return `\n### ${inner().trim()}\n`;
    case 'h4': return `\n#### ${inner().trim()}\n`;
    case 'h5': return `\n##### ${inner().trim()}\n`;
    case 'h6': return `\n###### ${inner().trim()}\n`;
    case 'p':  return `\n${inner().trim()}\n`;
    case 'br': return '\n';
    case 'hr': return '\n---\n';
    case 'strong':
    case 'b':  return `**${inner()}**`;
    case 'em':
    case 'i':  return `*${inner()}*`;
    case 'code': return `\`${inner()}\``;
    case 'pre':  return `\n\`\`\`\n${node.textContent}\n\`\`\`\n`;
    case 'blockquote': return `\n> ${inner().trim().replace(/\n/g, '\n> ')}\n`;
    case 'a': {
      const href = node.getAttribute('href') || '';
      const text = inner().trim();
      return href ? `[${text}](${href})` : text;
    }
    case 'ul': {
      return '\n' + children
        .filter(c => c.tagName?.toLowerCase() === 'li')
        .map(li => `- ${nodeToMarkdown(li, depth + 1).trim()}`)
        .join('\n') + '\n';
    }
    case 'ol': {
      return '\n' + children
        .filter(c => c.tagName?.toLowerCase() === 'li')
        .map((li, i) => `${i + 1}. ${nodeToMarkdown(li, depth + 1).trim()}`)
        .join('\n') + '\n';
    }
    case 'table': {
      const rows = Array.from(node.querySelectorAll('tr'));
      if (!rows.length) return '';
      const tableLines = rows.map((row, i) => {
        const cells = Array.from(row.querySelectorAll('th, td'))
          .map(c => c.textContent.replace(/\s+/g, ' ').trim());
        const line = `| ${cells.join(' | ')} |`;
        if (i === 0) {
          const sep = `| ${cells.map(() => '---').join(' | ')} |`;
          return line + '\n' + sep;
        }
        return line;
      });
      return '\n' + tableLines.join('\n') + '\n';
    }
    case 'img': {
      const alt = node.getAttribute('alt') || 'image';
      const src = node.getAttribute('src') || '';
      return `![${alt}](${src})`;
    }
    default:
      return inner();
  }
}

/**
 * PPTX → Markdown  (slide text via JSZip)
 */
async function convertPPTX(file) {
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);

  // Find all slide files
  const slideFiles = Object.keys(zip.files)
    .filter(name => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort((a, b) => {
      const numA = parseInt(a.match(/(\d+)/)[1], 10);
      const numB = parseInt(b.match(/(\d+)/)[1], 10);
      return numA - numB;
    });

  const slides = [];
  for (let i = 0; i < slideFiles.length; i++) {
    const xml = await zip.file(slideFiles[i]).async('string');
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    const texts = Array.from(doc.querySelectorAll('a\\:t, t'))
      .map(t => t.textContent.trim())
      .filter(Boolean);
    if (texts.length) {
      slides.push(`## Slide ${i + 1}\n\n${texts.join('\n')}`);
    }
  }

  return slides.length
    ? slides.join('\n\n---\n\n')
    : '[No text content found in this presentation.]';
}

/**
 * RTF → plain text  (strip RTF control words)
 */
async function convertRTF(file) {
  const text = await file.text();
  // Strip RTF control words, groups, and non-ASCII characters
  return text
    .replace(/\{[^{}]*\}/g, '')          // remove groups
    .replace(/\\[a-z]+\d*\s?/gi, '')     // remove control words
    .replace(/\\\*/g, '')                 // remove \* destinations
    .replace(/[{}\\]/g, '')              // remaining braces / backslashes
    .replace(/\r?\n+/g, '\n')
    .trim();
}

/**
 * CSV / TXT → pass-through  (read as UTF-8)
 */
async function convertText(file) {
  return file.text();
}

// ─── Main dispatcher ─────────────────────────────────────────────────────────

async function convertFile(file) {
  const ext = getExt(file.name);
  switch (ext) {
    case 'pdf':  return convertPDF(file);
    case 'docx': return convertDOCX(file);
    case 'doc':  return convertDOCX(file); // mammoth handles .doc too
    case 'xlsx': return convertXLSX(file);
    case 'xls':  return convertXLSX(file);
    case 'html':
    case 'htm':  return convertHTML(file);
    case 'pptx': return convertPPTX(file);
    case 'rtf':  return convertRTF(file);
    case 'csv':
    case 'txt':
    default:     return convertText(file);
  }
}

// ─── UI logic ────────────────────────────────────────────────────────────────

let currentFile = null;
let convertedText = '';

const dropZone     = document.getElementById('dropZone');
const fileInput    = document.getElementById('fileInput');
const fileInfo     = document.getElementById('fileInfo');
const fileIcon     = document.getElementById('fileIcon');
const fileName     = document.getElementById('fileName');
const fileSize     = document.getElementById('fileSize');
const outputFormat = document.getElementById('outputFormat');
const clearFile    = document.getElementById('clearFile');
const convertBtn   = document.getElementById('convertBtn');
const convertBtnText = document.getElementById('convertBtnText');
const convertSpinner = document.getElementById('convertSpinner');
const errorMsg     = document.getElementById('errorMsg');
const outputSection = document.getElementById('outputSection');
const outputText   = document.getElementById('outputText');
const charCount    = document.getElementById('charCount');
const copyBtn      = document.getElementById('copyBtn');
const downloadBtn  = document.getElementById('downloadBtn');

// Open file picker when drop zone is clicked
dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') fileInput.click();
});

// Drag-and-drop
dropZone.addEventListener('dragover', e => {
  e.preventDefault();
  dropZone.classList.add('drag-over');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', e => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) selectFile(file);
});

fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) selectFile(fileInput.files[0]);
});

clearFile.addEventListener('click', resetUI);

convertBtn.addEventListener('click', runConversion);

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(convertedText);
    copyBtn.textContent = '✓ Copied!';
    setTimeout(() => { copyBtn.textContent = '📋 Copy'; }, 1500);
  } catch {
    copyBtn.textContent = '✗ Failed';
    setTimeout(() => { copyBtn.textContent = '📋 Copy'; }, 1500);
  }
});

downloadBtn.addEventListener('click', () => {
  const ext = FILE_TYPES[getExt(currentFile.name)]?.outputExt ?? 'txt';
  const baseName = currentFile.name.replace(/\.[^.]+$/, '');
  const blob = new Blob([convertedText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${baseName}.${ext}`;
  a.click();
  URL.revokeObjectURL(url);
});

function selectFile(file) {
  currentFile = file;
  const ext = getExt(file.name);
  const meta = FILE_TYPES[ext] ?? { icon: '📄', label: ext.toUpperCase(), outputExt: 'txt', outputLabel: 'TXT' };

  fileIcon.textContent   = meta.icon;
  fileName.textContent   = file.name;
  fileSize.textContent   = formatBytes(file.size);
  outputFormat.textContent = meta.outputLabel;

  fileInfo.classList.remove('hidden');
  convertBtn.classList.remove('hidden');
  errorMsg.classList.add('hidden');
  outputSection.classList.add('hidden');
  convertedText = '';
}

function resetUI() {
  currentFile = null;
  convertedText = '';
  fileInput.value = '';
  fileInfo.classList.add('hidden');
  convertBtn.classList.add('hidden');
  errorMsg.classList.add('hidden');
  outputSection.classList.add('hidden');
  outputText.value = '';
}

function setConverting(converting) {
  convertBtn.disabled = converting;
  convertBtnText.textContent = converting ? 'Converting…' : 'Convert';
  convertSpinner.classList.toggle('hidden', !converting);
}

async function runConversion() {
  if (!currentFile) return;
  setConverting(true);
  errorMsg.classList.add('hidden');
  outputSection.classList.add('hidden');

  try {
    convertedText = await convertFile(currentFile);
    outputText.value = convertedText;
    charCount.textContent = `${convertedText.length.toLocaleString()} characters`;
    outputSection.classList.remove('hidden');
  } catch (err) {
    console.error('Conversion error:', err);
    errorMsg.textContent = `Conversion failed: ${err.message ?? err}`;
    errorMsg.classList.remove('hidden');
  } finally {
    setConverting(false);
  }
}
