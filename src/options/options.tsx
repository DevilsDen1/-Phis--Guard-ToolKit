import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { Shield, Key, Save, CheckCircle } from 'lucide-react';
import '../App.css';
import './options.css';

const Options: React.FC = () => {
    const [vtApiKey, setVtApiKey] = useState('');
    const [status, setStatus] = useState('');

    useEffect(() => {
        chrome.storage.local.get(['vtApiKey'], (result: { [key: string]: any }) => {
            if (result.vtApiKey) {
                setVtApiKey(result.vtApiKey as string);
            }
        });
    }, []);

    const saveSettings = () => {
        chrome.storage.local.set({ vtApiKey }, () => {
            setStatus('Settings saved successfully!');
            setTimeout(() => setStatus(''), 3000);
        });
    };

    return (
        <div className="options-container">
            <div className="options-card">
                <header>
                    <div className="logo-area">
                        <Shield className="logo-icon" />
                        <h1>Phish-Guard Settings</h1>
                    </div>
                </header>

                <div className="settings-section">
                    <div className="section-header">
                        <Key size={20} className="text-primary" />
                        <h2>API Integration</h2>
                    </div>
                    <p className="description">
                        To enable deep scanning, please provide your VirusTotal API key.
                        You can get one for free at <a href="https://www.virustotal.com/" target="_blank">virustotal.com</a>.
                    </p>
                    <div className="input-field">
                        <label>VirusTotal API Key</label>
                        <input
                            type="password"
                            placeholder="Paste your API key here..."
                            value={vtApiKey}
                            onChange={(e) => setVtApiKey(e.target.value)}
                        />
                    </div>
                </div>

                <button className="save-btn" onClick={saveSettings}>
                    <Save size={18} />
                    Save Changes
                </button>

                {status && (
                    <div className="save-status">
                        <CheckCircle size={16} />
                        {status}
                    </div>
                )}
            </div>
        </div>
    );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <Options />
    </React.StrictMode>
);
