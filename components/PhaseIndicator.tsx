import React from 'react';
import { SessionPhase } from '../types';

const PhaseIndicator = ({ currentPhase }: { currentPhase: SessionPhase }) => {
    const phases = [
        SessionPhase.PRIMING,
        SessionPhase.WARMUP,
        SessionPhase.LOOP,
        SessionPhase.CLOSURE,
        SessionPhase.REFLECTION
    ];

    const getCurrentIndex = () => {
        if (currentPhase === SessionPhase.ADAPTATION || currentPhase === SessionPhase.CONSOLIDATION) return 2;
        return phases.indexOf(currentPhase);
    };

    const currentIndex = getCurrentIndex();

    return (
        <div className="w-full bg-slate-950/80 backdrop-blur-md border-b border-slate-800 p-4 sticky top-0 z-30">
            <div className="flex items-center justify-between max-w-3xl mx-auto relative px-4">
                <div className="absolute left-4 right-4 top-1/2 h-0.5 bg-slate-800 -z-10"></div>
                <div className="absolute left-4 top-1/2 h-0.5 bg-gradient-to-r from-blue-600 to-purple-500 -z-10 transition-all duration-700 ease-out" style={{ width: `${(currentIndex / (phases.length - 1)) * 100}%` }}></div>

                {phases.map((phase, idx) => {
                    const isActive = idx === currentIndex;
                    const isPast = idx < currentIndex;
                    
                    let displayLabel = phase === SessionPhase.LOOP && currentPhase === SessionPhase.ADAPTATION ? 'Adaptation' : 
                                       phase === SessionPhase.LOOP && currentPhase === SessionPhase.CONSOLIDATION ? 'Consolidation' : 
                                       phase;

                    if (displayLabel === SessionPhase.PRIMING) displayLabel = "Priming";
                    if (displayLabel === SessionPhase.WARMUP) displayLabel = "Warmup";
                    if (displayLabel === SessionPhase.LOOP) displayLabel = "Micro-Loop";
                    if (displayLabel === SessionPhase.CLOSURE) displayLabel = "Closure";
                    if (displayLabel === SessionPhase.REFLECTION) displayLabel = "Reflection";

                    return (
                        <div key={phase} className="flex flex-col items-center gap-3 bg-slate-950 px-2 group cursor-default">
                            <div className={`w-3 h-3 rounded-full border-[3px] transition-all duration-500 shadow-lg ${
                                isActive ? 'bg-slate-950 border-blue-500 scale-150 shadow-blue-500/50' : 
                                isPast ? 'bg-blue-500 border-blue-500' : 'bg-slate-900 border-slate-700'
                            }`}></div>
                            <span className={`text-[9px] font-bold uppercase tracking-widest transition-colors duration-300 absolute -bottom-6 w-24 text-center ${
                                isActive ? 'text-blue-400 opacity-100' : 'text-slate-600 opacity-0 group-hover:opacity-100'
                            }`}>
                                {displayLabel}
                            </span>
                        </div>
                    );
                })}
            </div>
            <div className="text-center mt-3 h-4">
                 <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest animate-pulse">
                     {currentPhase === SessionPhase.LOOP && "Active Learning Cycle"}
                     {currentPhase === SessionPhase.ADAPTATION && "Evolving Strategy..."}
                     {currentPhase === SessionPhase.CONSOLIDATION && "Synthesizing Knowledge..."}
                 </span>
            </div>
        </div>
    );
};

export default PhaseIndicator;