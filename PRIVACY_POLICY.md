# Privacy Policy — The Key

**Last updated: April 2026**

## Summary

The Key does not collect, transmit, or store any personal data.  
All file processing happens entirely within your browser — nothing ever leaves your device.

---

## File processing

When you drop a file onto The Key, the extension reads it using the browser's native File API. The file contents are processed locally using the open-source libraries listed below to produce a Markdown or plain-text output. **No file contents, file names, metadata, or any other information is sent to any server at any time.**

## Data storage

The Key does not use cookies, `localStorage`, `IndexedDB`, or any other persistent storage mechanism. No data is retained between sessions.

## Network requests

The Key makes **zero network requests**. It operates entirely offline once installed. There is no backend, no analytics service, and no telemetry of any kind.

## Permissions

The Key requests no special browser permissions. It does not access your browsing history, tabs, or any web page you visit.

## Third-party libraries

All conversion work is performed by the following open-source libraries, which run locally in your browser:

| Library | Purpose | Source |
|---------|---------|--------|
| [PDF.js](https://github.com/mozilla/pdf.js) | PDF text extraction | Mozilla |
| [Mammoth](https://github.com/mwilliamson/mammoth.js) | DOCX → Markdown | mwilliamson |
| [JSZip](https://github.com/Stuk/jszip) | ZIP file reading (XLSX, PPTX) | Stuk |

None of these libraries transmit any data.

## Children's privacy

The Key does not knowingly collect data from anyone, including children under the age of 13.

## Changes to this policy

If this policy is updated, the new version will be published in this repository. The "Last updated" date at the top of this document will reflect the change.

## Contact

For questions or concerns, please open an issue in the GitHub repository.
