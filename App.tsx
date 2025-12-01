import React, { useState } from 'react';
import Header from './components/Header';
import PlaybookView from './components/PlaybookView';
import PrototypeView from './components/PrototypeView';

export default function App() {
    const [activeTab, setActiveTab] = useState('Playbook');

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-blue-500/30 font-sans">
            <Header activeTab={activeTab} setActiveTab={setActiveTab} />
            <main>
                {activeTab === 'Playbook' ? <PlaybookView /> : <PrototypeView />}
            </main>
        </div>
    );
}