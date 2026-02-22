/*
  _____             _ _     _____             
 |  __ \           (_) |   |  __ \            
 | |  | | _____   ___| |___| |  | | ___ _ __  
 | |  | |/ _ \ \ / / | / __| |  | |/ _ \ '_ \ 
 | |__| |  __/\ V /| | \__ \ |__| |  __/ | | |
 |_____/ \___| \_/ |_|_|___/_____/ \___|_| |_|
                                               
           Build. Break. Fix. | @DevilsDen1
*/
// ---------------------------------------------------------
//  Developed by: DevilsDen1 (Vanity projects)
//  Project     : Phish-Guard Chrome Extension
//               ▄︻デ══━一
//  Date        : 17.10.2025
//  "Kalite Tecavüzmüyüz hocam ?" ⚡
// ---------------------------------------------------------

import React, { useState } from 'react';
import { Search, Shield, ShieldAlert, ShieldCheck, Settings, RotateCcw } from 'lucide-react';
import './App.css';

interface AnalysisResult {
  status: 'safe' | 'suspicious' | 'risky';
  details: {
    whoisAge?: string;
    sslStatus?: string;
    isShortened?: boolean;
    phishingDatabase?: boolean;
    typosquatting?: boolean;
    punycode?: boolean;
    multipleSubdomains?: boolean;
    virusTotalScore?: string;
  };
  score: number;
}

const App: React.FC = () => {
  const [url, setUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const analyzeUrl = async (inputUrl: string) => {
    if (!inputUrl) return;
    setIsAnalyzing(true);
    setResult(null);

    // Simulate analysis for UI development
    // In real implementation, this will call the background script
    chrome.runtime.sendMessage({ action: 'analyzeUrl', url: inputUrl }, (response) => {
      setResult(response);
      setIsAnalyzing(false);
    });
  };

  const analyzeActiveTab = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.url) {
        setUrl(tabs[0].url);
        analyzeUrl(tabs[0].url);
      }
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'safe': return <ShieldCheck className="status-icon safe" />;
      case 'suspicious': return <ShieldAlert className="status-icon suspicious" />;
      case 'risky': return <ShieldAlert className="status-icon risky" />;
      default: return <Shield className="status-icon" />;
    }
  };

  return (
    <div className="container">
      <header>
        <div className="logo-area">
          <Shield className="logo-icon" />
          <h1>Phish-Guard</h1>
        </div>
        <button className="icon-btn" onClick={() => window.open('options.html')}>
          <Settings size={18} />
        </button>
      </header>

      <main>
        <div className="input-group">
          <input
            type="text"
            placeholder="Paste URL to analyze..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button
            className="analyze-btn"
            onClick={() => analyzeUrl(url)}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? <RotateCcw className="spin" size={18} /> : <Search size={18} />}
          </button>
        </div>

        <button className="secondary-btn" onClick={analyzeActiveTab}>
          Analyze Active Page
        </button>

        {result && (
          <div className={`result-card ${result.status}`}>
            <div className="result-header">
              {getStatusIcon(result.status)}
              <div>
                <h2>{result.status.toUpperCase()}</h2>
                <p>{result.score}% Security Score</p>
              </div>
            </div>

            <div className="details-grid">
              <div className="detail-item">
                <span>SSL Status</span>
                <span className={result.details.sslStatus === 'Valid' ? 'text-green' : 'text-red'}>
                  {result.details.sslStatus || 'Unknown'}
                </span>
              </div>
              <div className="detail-item">
                <span>Whois Age</span>
                <span>{result.details.whoisAge || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span>Shortened URL</span>
                <span>{result.details.isShortened ? 'Yes ⚠️' : 'No'}</span>
              </div>
              <div className="detail-item">
                <span>VirusTotal</span>
                <span>{result.details.virusTotalScore || '0/90'}</span>
              </div>
            </div>

            {(result.details.typosquatting || result.details.punycode || result.details.multipleSubdomains) && (
              <div className="warning-box">
                {result.details.typosquatting && <p>⚠️ Potential Typosquatting detected</p>}
                {result.details.punycode && <p>⚠️ Punycode manipulation detected</p>}
                {result.details.multipleSubdomains && <p>⚠️ Multiple subdomains (Suspect)</p>}
              </div>
            )}
          </div>
        )}
      </main>

      <footer>
        <p>DevilsDen1 | @2026 Phish-Guard</p>
      </footer>
    </div>
  );
};

export default App;
