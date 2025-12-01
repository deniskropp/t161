import React from 'react';
import { BrainCircuit } from 'lucide-react';

interface HeaderProps {
    activeTab: string;
    setActiveTab: (t: string) => void;
}

const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => (
    <header className="fixed top-0 left-0 right-0 h-16 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800 z-50 flex items-center justify-between px-6 shadow-2xl shadow-black/50">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <div>
                <span className="font-bold text-lg tracking-tight text-white block leading-none">Meta-AI <span className="text-blue-400">Architect</span></span>
                <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Generation 3.0.1</span>
            </div>
        </div>
        <nav className="flex gap-1 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
            {['Playbook', 'Prototype'].map((tab) => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                        activeTab === tab 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                >
                    {tab}
                </button>
            ))}
        </nav>
        <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-full border border-slate-800/50 shadow-inner">
                <div className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </div>
                <span className="text-slate-400 font-medium">Neural Link Active</span>
            </span>
        </div>
    </header>
);

export default Header;