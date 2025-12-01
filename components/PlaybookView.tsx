import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Info } from 'lucide-react';
import { PLAYBOOK_CONTENT } from '../constants';

const PlaybookView = () => {
    const [expandedItem, setExpandedItem] = useState<string | null>(null);

    const toggleItem = (id: string) => {
        setExpandedItem(prev => prev === id ? null : id);
    };

    return (
        <div className="max-w-5xl mx-auto pt-28 pb-12 px-6">
            <div className="mb-16 text-center relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl -z-10"></div>
                <h1 className="text-5xl font-bold text-white mb-6 tracking-tight">Meta-AI Playbook <span className="text-blue-500">v3.0</span></h1>
                <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
                    The evolved framework for Generational AI Tutoring. Featuring recursive self-improvement, cognitive load modeling, and autonomous strategy evolution.
                </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {PLAYBOOK_CONTENT.map((section) => (
                    <div key={section.id} className="group bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-8 hover:border-blue-500/40 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-900/10 hover:-translate-y-1">
                        <div className="flex items-center gap-4 mb-6">
                            <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-800 text-slate-200 text-sm font-bold border border-slate-700 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-500 transition-colors duration-300 shadow-inner">
                                {section.id}
                            </span>
                            <h2 className="text-xl font-semibold text-slate-100">{section.title.replace(/^\d+\.\s*/, '')}</h2>
                        </div>
                        <div className="space-y-6">
                            {section.subsections.map((sub, idx) => {
                                const itemId = `${section.id}-${idx}`;
                                const isExpanded = expandedItem === itemId;
                                const hasDetails = !!sub.details;

                                return (
                                    <div 
                                        key={idx} 
                                        className={`pl-14 relative ${hasDetails ? 'cursor-pointer' : ''}`}
                                        onClick={() => hasDetails && toggleItem(itemId)}
                                    >
                                        <div className={`absolute left-[20px] top-2.5 w-1.5 h-1.5 rounded-full transition-colors duration-300 ${isExpanded ? 'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]' : 'bg-slate-700 group-hover:bg-blue-500'}`}></div>
                                        <div className="absolute left-[20px] top-4 w-[1px] h-full bg-slate-800 last:hidden"></div>
                                        
                                        <div className="group/item">
                                            <h3 className={`text-sm font-medium mb-1.5 transition-colors duration-200 flex items-center gap-2 ${isExpanded ? 'text-blue-400' : 'text-slate-200 group-hover/item:text-blue-200'}`}>
                                                {sub.title}
                                                {hasDetails && (
                                                    <span className={`text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 transition-all duration-300 ${isExpanded ? 'opacity-100' : 'opacity-0 group-hover/item:opacity-100'}`}>
                                                        {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                                                    </span>
                                                )}
                                            </h3>
                                            <p className="text-sm text-slate-500 leading-relaxed group-hover/item:text-slate-400 transition-colors">{sub.content}</p>
                                            
                                            {isExpanded && sub.details && (
                                                <div className="mt-3 p-3 bg-blue-950/30 border border-blue-900/30 rounded-lg text-xs text-blue-200/80 leading-relaxed animate-in fade-in slide-in-from-top-2">
                                                    <div className="flex gap-2">
                                                        <Info className="w-4 h-4 shrink-0 text-blue-400 mt-0.5" />
                                                        {sub.details}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PlaybookView;