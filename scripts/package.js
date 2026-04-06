#!/usr/bin/env node
/**
 * scripts/package.js
 *
 * Builds the Chrome Web Store submission ZIP:
 *   dist/the-key-v<version>.zip
 *
 * Usage: npm run package
 *
 * Only the files the extension actually needs are included.
 * Development files (package.json, README, scripts/, store/, etc.) are excluded.
 */

'use strict';

const fs   = require('fs');
const path = require('path');
const JSZip = require('jszip');

const ROOT    = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
const VERSION  = manifest.version;
const OUT_DIR  = path.join(ROOT, 'dist');
const OUT_FILE = path.join(OUT_DIR, `the-key-v${VERSION}.zip`);

// Files and directories to include in the submission package
const INCLUDE = [
  'manifest.json',
  'popup.html',
  'popup.js',
  'popup.css',
  'background.js',
  'icons',
  'libs',
];

function addEntry(zip, fsPath, zipPath) {
  const stat = fs.statSync(fsPath);
  if (stat.isDirectory()) {
    for (const entry of fs.readdirSync(fsPath)) {
      addEntry(zip, path.join(fsPath, entry), `${zipPath}/${entry}`);
    }
  } else {
    zip.file(zipPath, fs.readFileSync(fsPath));
  }
}

async function main() {
  const zip = new JSZip();

  for (const item of INCLUDE) {
    const fsPath = path.join(ROOT, item);
    if (!fs.existsSync(fsPath)) {
      console.warn(`⚠  Skipping missing entry: ${item}`);
      continue;
    }
    addEntry(zip, fsPath, item);
    console.log(`  + ${item}`);
  }

  const content = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, content);

  const kb = (content.length / 1024).toFixed(1);
  console.log(`\n✅  Built: dist/the-key-v${VERSION}.zip  (${kb} KB)`);
  console.log('   Upload this file at: https://chrome.google.com/webstore/devconsole\n');
}

main().catch(err => { console.error(err); process.exit(1); });
