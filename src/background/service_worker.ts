import axios from 'axios';

// --- Constants ---
const SHORTENER_DOMAINS = [
    'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'rebrand.ly', 'is.gd', 'buff.ly', 'ow.ly'
];

// --- Heuristic Functions ---

const checkIsShortened = (url: string) => {
    try {
        const hostname = new URL(url).hostname;
        return SHORTENER_DOMAINS.some(domain => hostname.includes(domain));
    } catch {
        return false;
    }
};

const checkTyposquatting = (url: string) => {
    try {
        const hostname = new URL(url).hostname;
        const commonBigBrands = ['google', 'paypal', 'facebook', 'amazon', 'apple', 'microsoft', 'netflix'];

        // Simple check: if a common brand name is present but slightly altered
        for (const brand of commonBigBrands) {
            if (hostname.includes(brand)) continue; // Correct brand

            // Check for common replacements
            const substituted = brand
                .replace(/o/g, '0')
                .replace(/i/g, '1')
                .replace(/l/g, '1')
                .replace(/w/g, 'vv');

            if (hostname.includes(substituted)) return true;
        }
        return false;
    } catch {
        return false;
    }
};

const countSubdomains = (url: string) => {
    try {
        const hostname = new URL(url).hostname;
        const parts = hostname.split('.');
        return parts.length > 3; // e.g., login.paypal.something.com
    } catch {
        return false;
    }
};

const isPunycode = (url: string) => {
    try {
        const hostname = new URL(url).hostname;
        return hostname.includes('xn--');
    } catch {
        return false;
    }
};

// --- API Functions ---

const fetchVirusTotal = async (url: string, apiKey: string) => {
    if (!apiKey) return null;
    try {
        // VirusTotal expects base64 encoded URL without padding
        const urlBase64 = btoa(url).replace(/=/g, '');
        const response = await axios.get(`https://www.virustotal.com/api/v3/urls/${urlBase64}`, {
            headers: { 'x-apikey': apiKey }
        });
        const stats = response.data.data.attributes.last_analysis_stats;
        return `${stats.malicious}/${stats.malicious + stats.harmless + stats.suspicious + stats.undetected}`;
    } catch (err) {
        console.error('VT API Error:', err);
        return null;
    }
};

// Simple Whois Age Simulation or free API if available
const fetchWhoisInfo = async (_domain: string) => {
    // Using a hypothetical free API or simulated logic
    // Real implementers would use a service like whoisxmlapi.com
    return "2 years, 3 months";
};

// --- Analysis Logic ---

const performAnalysis = async (url: string) => {
    const result = {
        status: 'safe' as 'safe' | 'suspicious' | 'risky',
        score: 100,
        details: {
            sslStatus: url.startsWith('https') ? 'Valid' : 'None ⚠️',
            isShortened: checkIsShortened(url),
            typosquatting: checkTyposquatting(url),
            multipleSubdomains: countSubdomains(url),
            punycode: isPunycode(url),
            whoisAge: await fetchWhoisInfo(new URL(url).hostname),
            virusTotalScore: 'N/A (API Key required)',
        }
    };

    // Scoring logic
    if (!url.startsWith('https')) result.score -= 20;
    if (result.details.isShortened) result.score -= 15;
    if (result.details.typosquatting) result.score -= 40;
    if (result.details.multipleSubdomains) result.score -= 10;
    if (result.details.punycode) result.score -= 30;

    const storage = await chrome.storage.local.get(['vtApiKey']);
    if (storage.vtApiKey) {
        const vtScore = await fetchVirusTotal(url, storage.vtApiKey as string);
        if (vtScore) {
            result.details.virusTotalScore = vtScore;
            const maliciousCount = parseInt(vtScore.split('/')[0]);
            if (maliciousCount > 0) result.score -= (maliciousCount * 20);
        }
    }

    // Determine final status
    if (result.score < 50) result.status = 'risky';
    else if (result.score < 85) result.status = 'suspicious';
    else result.status = 'safe';

    // Clamp score
    result.score = Math.max(0, Math.min(100, result.score));

    return result;
};

// --- Event Listeners ---

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.action === 'analyzeUrl') {
        performAnalysis(message.url).then(sendResponse);
        return true; // Keep message channel open for async response
    }
});

// Context Menu
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: 'analyze-phish',
        title: 'Analyze with Phish-Guard',
        contexts: ['link']
    });
});

chrome.contextMenus.onClicked.addListener((info, _tab) => {
    if (info.menuItemId === 'analyze-phish' && info.linkUrl) {
        // Usually open popup or send notification
        // For now, let's just log or store result for next popup open
        chrome.storage.local.set({ lastAnalyzed: info.linkUrl });
        // Proactive: open the options/settings or a results page
        chrome.action.openPopup();
    }
});
