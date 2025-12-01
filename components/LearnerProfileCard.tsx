import React from 'react';
import { Activity, BrainCircuit, Gauge, Target, CheckCircle2, AlertTriangle, User } from 'lucide-react';
import { LearnerProfile } from '../types';

const LearnerProfileCard = ({ profile }: { profile: LearnerProfile | null }) => {
    if (!profile) return (
        <div className="p-8 text-center text-slate-600 flex flex-col items-center justify-center h-full border border-slate-800 rounded-2xl border-dashed bg-slate-900/30">
            <User className="w-10 h-10 mb-4 opacity-30" />
            <p className="text-sm font-medium">Awaiting Telemetry</p>
            <p className="text-xs mt-1 opacity-60">Model initialization pending...</p>
        </div>
    );

    return (
        <div className="space-y-5">
             <div className="p-5 bg-slate-900/60 rounded-xl border border-slate-800/60 backdrop-blur-sm">
                <div className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Activity className="w-3 h-3" /> Psychological Summary
                </div>
                <p className="text-sm text-slate-300 italic leading-relaxed pl-3 border-l-2 border-slate-700">"{profile.summary}"</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800/60">
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                        <BrainCircuit className="w-3 h-3" /> Style
                    </div>
                    <div className="text-slate-200 font-semibold text-sm">{profile.learningStyle}</div>
                </div>
                <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800/60">
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                        <Gauge className="w-3 h-3" /> Pace
                    </div>
                    <div className={`font-semibold text-sm ${
                        profile.pace === 'Fast' ? 'text-emerald-400' : 
                        profile.pace === 'Slow' ? 'text-orange-400' : 'text-slate-200'
                    }`}>{profile.pace}</div>
                </div>
            </div>

            <div>
                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Target className="w-3 h-3 text-blue-500" /> Active Learning Goals
                </div>
                <div className="space-y-2">
                    {profile.goals && profile.goals.length > 0 ? profile.goals.map((g, i) => (
                        <div key={i} className="flex items-center gap-3 text-xs text-slate-300 bg-slate-800/40 p-2.5 rounded-lg border border-slate-800">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)] shrink-0"></div>
                            {g}
                        </div>
                    )) : <span className="text-slate-600 text-xs italic">No specific goals detected.</span>}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Strengths
                    </div>
                    <div className="flex flex-col gap-2">
                        {profile.strengths.length > 0 ? profile.strengths.slice(0,3).map((s, i) => (
                            <span key={i} className="px-3 py-1.5 bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 text-[11px] rounded-md truncate">
                                {s}
                            </span>
                        )) : <span className="text-slate-600 text-xs italic">Pending...</span>}
                    </div>
                </div>
                <div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                        <AlertTriangle className="w-3 h-3 text-orange-500" /> Gaps
                    </div>
                    <div className="flex flex-col gap-2">
                        {profile.knowledgeGaps.length > 0 ? profile.knowledgeGaps.slice(0,3).map((g, i) => (
                            <span key={i} className="px-3 py-1.5 bg-orange-500/5 border border-orange-500/10 text-orange-400 text-[11px] rounded-md truncate">
                                {g}
                            </span>
                        )) : <span className="text-slate-600 text-xs italic">Pending...</span>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LearnerProfileCard;