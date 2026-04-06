# Chrome Web Store — Submission Guide

Everything you need to publish **The Key** on the Chrome Web Store, in the order you'll fill it in.

---

## Step 0 — One-time setup

1. Go to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Sign in with a Google account
3. Pay the **one-time $5 developer registration fee** (if you haven't already)

---

## Step 1 — Build the submission ZIP

Run this from the repo root:

```bash
npm install        # only needed once
npm run package
```

This produces **`dist/the-key-v1.0.0.zip`** — the file you upload to the store.

---

## Step 2 — Create a new item

In the Developer Dashboard click **"New Item"** and upload `dist/the-key-v1.0.0.zip`.

---

## Step 3 — Store listing copy

Paste these into the corresponding fields in the Dashboard.

### Name
```
The Key
```

### Short description *(132 chars max — shown in search results)*
```
LLM quality starts with clean input. Convert PDFs to Markdown, then paste directly into any AI — no more garbled PDF uploads.
```

### Detailed description *(copy the block below in full)*

---

🔑 **The Key** — Better input. Better AI.

LLM performance is strongly influenced by how you feed it data. Most people drag-and-drop a PDF straight into ChatGPT, Claude, or Gemini — and wonder why the output feels off.

**Here's why: PDFs are catastrophic for LLMs.**

❌ Multi-column layouts scramble word order  
❌ Embedded fonts produce garbled or missing characters  
❌ Page headers, footers, and page numbers pollute every paragraph  
❌ Tables collapse into unreadable blobs of text  
❌ Your entire context window fills up with formatting noise — not content  

**The Key fixes this in seconds.**

---

**HOW IT WORKS:**

1. Drop your PDF (or DOCX, XLSX, PPTX, HTML, CSV, RTF) onto The Key
2. Click **Convert**
3. Click **📋 Copy**
4. Paste directly into your LLM

That's it. No server. No account. No data ever leaves your browser.

---

**WHAT MAKES THE KEY DIFFERENT:**

✅ 100% local — all conversion happens inside your browser  
✅ No uploads, no accounts, no tracking, no subscription  
✅ Preserves document structure as clean Markdown headings, lists, and tables  
✅ Works with ChatGPT, Claude, Gemini, Perplexity, and every other LLM  
✅ Supports PDF, DOCX, DOC, XLSX, XLS, PPTX, HTML, CSV, TXT, and RTF  

---

**SUPPORTED CONVERSIONS:**

• PDF → Markdown (structured per page)  
• DOCX / DOC → Markdown (headings, lists, and tables preserved)  
• XLSX / XLS → CSV (multi-sheet support)  
• PPTX → Markdown (slide-by-slide)  
• HTML → Markdown (clean semantic text)  
• RTF → Plain text  
• CSV / TXT → Pass-through  

---

**PRIVACY FIRST:**

The Key never sends your files anywhere. Every conversion runs entirely within your browser using PDF.js, Mammoth, and JSZip — no backend, no cloud, no risk. See the full privacy policy for details.

---

Clean input is the key to great AI output. 🔑

---

### Category
```
Productivity
```

### Language
```
English
```

### Keywords / search terms *(enter each on its own line in the Dashboard)*
```
pdf to markdown
llm
chatgpt
claude
ai productivity
pdf converter
markdown converter
docx to markdown
file converter
prompt engineering
```

---

## Step 4 — Privacy policy

Google requires a **publicly accessible URL** for your privacy policy.

**Quickest option — GitHub Pages:**

1. In your repo settings → Pages → set Source to `main` branch, `/ (root)`
2. Once enabled, your policy will be live at:
   ```
   https://<your-github-username>.github.io/converter-ext/PRIVACY_POLICY
   ```
   *(GitHub Pages renders `.md` files — use the raw URL if the Dashboard rejects `.md`:*  
   `https://raw.githubusercontent.com/<user>/converter-ext/main/PRIVACY_POLICY.md`*)*

**Alternative:** paste the content of `PRIVACY_POLICY.md` into any free hosting service (e.g. [notion.site](https://notion.site), a simple static page, or your own domain) and use that URL.

Paste the URL into the **"Privacy policy URL"** field in the Dashboard.

---

## Step 5 — Screenshots *(at least 1 required)*

Chrome Web Store requires **1–5 screenshots** at exactly **1280×800 px** or **640×400 px**.

### Recommended shots to capture

Open The Key popup in Chrome (click the extension icon), then take browser screenshots:

| # | What to show | How |
|---|---|---|
| 1 | **Drop zone (idle)** — the empty initial state | Open popup, screenshot immediately |
| 2 | **File selected** — after picking a PDF, before converting | Drop a PDF, screenshot the file info row |
| 3 | **Output ready** — the Markdown result in the text area | Convert a PDF, screenshot the output area |
| 4 | **Copy action** — the "✓ Copied!" confirmation toast | Click Copy, screenshot quickly |
| 5 | **Before/After split** *(optional)* | Side-by-side of the PDF vs the clean Markdown output |

### How to take a 1280×800 screenshot

```bash
# Set Chrome window to exactly 1280×800, then use:
# macOS:   Cmd+Shift+4, drag to the popup window
# Windows: Win+Shift+S or Snipping Tool
# Linux:   gnome-screenshot or scrot
```

> Tip: In Chrome DevTools → ⋮ → More Tools → Sensors you can set device dimensions.  
> Or use the "Capture node screenshot" option in the Elements panel on `body`.

---

## Step 6 — Promotional tile *(optional but strongly recommended)*

The small promo tile (**440×280 px**) appears on the store home page and search results. It significantly improves click-through rate.

**Design brief:**

- Background: deep navy `#1a1a2e` or gradient `#1a1a2e → #4361ee`
- Large 🔑 emoji or key icon, centred or upper-left
- Text: **"The Key"** in white, bold, ~60px
- Sub-text: **"Better input. Better AI."** in light grey, ~24px
- Keep it clean — no screenshots, no fine print

Tools: [Canva](https://canva.com) (free), Figma, or Adobe Express can produce this in minutes at exact pixel dimensions.

Also consider creating:
- **920×680 px** large promo tile (shown on the store detail page)
- **1400×560 px** marquee image (shown if Chrome features the extension)

---

## Step 7 — Pricing & distribution

| Field | Value |
|---|---|
| Visibility | Public |
| Distribution | All regions |
| Pricing | Free |
| Mature content | No |

---

## Step 8 — Privacy practices declaration

In the **"Privacy practices"** tab answer as follows:

| Question | Answer |
|---|---|
| Does the extension collect user data? | **No** |
| Does it use remote code? | **No** |
| Does it inject scripts into web pages? | **No** |
| Is it a single-purpose extension? | **Yes** — converts files to LLM-friendly text |

---

## Step 9 — Submit for review

Click **"Submit for review"**. Google's review typically takes **1–3 business days** for new extensions from new developer accounts. You'll receive an email when it's approved or if changes are requested.

---

## Updating the extension later

1. Bump `"version"` in `manifest.json` (e.g. `1.0.0` → `1.1.0`)
2. Run `npm run package` — produces a new versioned ZIP
3. In the Dashboard: open The Key → **"Package"** tab → **"Upload new package"**
4. Submit for review again

---

## Quick checklist

- [ ] `npm run package` — ZIP built successfully
- [ ] Developer account registered ($5 fee paid)
- [ ] New item created, ZIP uploaded
- [ ] Store listing filled in (name, short desc, detailed desc, category)
- [ ] Privacy policy URL entered
- [ ] At least 1 screenshot uploaded (1280×800 or 640×400)
- [ ] Privacy practices questions answered
- [ ] Submitted for review
