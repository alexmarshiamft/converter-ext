// Background service worker for LLM File Converter extension.
// All conversion logic runs in the popup; this file exists only to
// satisfy the Manifest V3 service-worker requirement.

chrome.runtime.onInstalled.addListener(() => {
  console.log('LLM File Converter installed.');
});
