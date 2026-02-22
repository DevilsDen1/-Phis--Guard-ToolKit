# Phish-Guard: Modern Chrome Extension for Phishing Detection

Phish-Guard is a React-based Chrome Extension (Manifest V3) designed to protect users from phishing attacks by analyzing URLs using heuristics and external APIs like VirusTotal.

## Project Structure
- `index.html`: Entry point for the popup.
- `options.html`: Entry point for the settings page.
- `src/App.tsx`: Main React component for the popup UI. Contains ASCII identity block.
- `src/App.css`: Premium styling with glassmorphism and modern UI tokens.
- `src/background/service_worker.ts`: Background script handling URL analysis, heuristics, and API calls.
- `src/options/options.tsx`: Settings page to configure VirusTotal API Key.
- `dist/`: Build output directory, ready for loading in Chrome.

## Features implemented:
1. **URL Heuristics**:
   - Shortened URL detection (bit.ly, tinyurl, etc.)
   - Typosquatting detection (e.g., g00gle.com)
   - Multiple subdomain detection (e.g., login.paypal.safe.com)
   - Punycode detection (xn--)
2. **API Integration**:
   - **VirusTotal**: Deep scan for malicious URLs (requires API key in settings).
   - **Whois**: Domain age estimation structure.
3. **Visual Feedback**:
   - Color-coded security status (Green/Safe, Yellow/Suspicious, Red/Risky).
   - Security score percentage.
4. **Chrome Integration**:
   - Context Menu: Right-click any link to analyze.
   - Active Tab Scan: One-click analysis of the current page.

## How to Load in Chrome:
1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable "Developer mode" (top right).
3. Click "Load unpacked".
4. Select the `dist` folder in the project directory.

## Build Instructions:
- Run `npm install` to install dependencies.
- Run `npm run build` to generate the `dist` folder.
- Run `npm run dev` for local development (popup only).
