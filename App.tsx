import React, { useState, useEffect, useRef } from 'react';
import { 
    BookOpen, 
    Cpu, 
    Activity, 
    MessageSquare, 
    Zap, 
    Layout, 
    BrainCircuit,
    Send,
    ChevronRight,
    Terminal,
    BarChart3,
    User,
    Layers,
    AlertTriangle,
    CheckCircle2,
    Gauge
} from 'lucide-react';
import { PLAYBOOK_CONTENT } from './constants';
import { AgentRole, ChatMessage, TelemetryPoint, LearnerProfile } from './types';
import { createTutorSession, analyzeInteraction, orchestratePlan, generateLearnerProfile } from './services/gemini';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

// --- Components ---

const Header = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => (
    <header className="fixed top-0 left-0 right-0 h-16 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 z-50 flex items-center justify-between px-6">
        <div className="flex items-center gap-2 text-blue-400">
            <BrainCircuit className="w-6 h-6" />
            <span className="font-bold text-lg tracking-tight text-white">Meta-AI <span className="text-slate-400 font-normal">Architect</span></span>
        </div>
        <nav className="flex gap-1 bg-slate-800/50 p-1 rounded-lg">
            {['Playbook', 'Prototype'].map((tab) => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                        activeTab === tab 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                    }`}
                >
                    {tab}
                </button>
            ))}
        </nav>
        <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-800 rounded border border-slate-700">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                System Active
            </span>
        </div>
    </header>
);

const PlaybookView = () => (
    <div className="max-w-5xl mx-auto pt-24 pb-12 px-6">
        <div className="mb-12 text-center">
            <h1 className="text-4xl font-bold text-white mb-4">Meta-AI Playbook</h1>
            <p className="text-slate-400 max-w-2xl mx-auto">
                A comprehensive framework for designing, deploying, and continuously improving adaptive multi-agent AI tutoring systems.
            </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PLAYBOOK_CONTENT.map((section) => (
                <div key={section.id} className="group bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-blue-500/30 transition-all hover:shadow-xl hover:shadow-blue-900/10">
                    <div className="flex items-center gap-3 mb-4 text-blue-400">
                        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/10 text-sm font-bold border border-blue-500/20">
                            {section.id}
                        </span>
                        <h2 className="text-lg font-semibold text-slate-100">{section.title.replace(/^\d+\.\s*/, '')}</h2>
                    </div>
                    <div className="space-y-4">
                        {section.subsections.map((sub, idx) => (
                            <div key={idx} className="pl-11 relative">
                                <div className="absolute left-[19px] top-2 w-1.5 h-1.5 rounded-full bg-slate-700 group-hover:bg-blue-500/50 transition-colors"></div>
                                <h3 className="text-sm font-medium text-slate-300 mb-1">{sub.title}</h3>
                                <p className="text-xs text-slate-500 leading-relaxed">{sub.content}</p>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const LearnerProfileCard = ({ profile }: { profile: LearnerProfile | null }) => {
    if (!profile) return (
        <div className="p-8 text-center text-slate-500 flex flex-col items-center justify-center h-64 border border-slate-800 rounded-lg border-dashed">
            <User className="w-8 h-8 mb-3 opacity-50" />
            <p className="text-sm">Not enough data to generate profile.</p>
            <p className="text-xs mt-1">Interact with the tutor to build a model.</p>
        </div>
    );

    return (
        <div className="space-y-6">
             <div className="p-4 bg-slate-900 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Behavioral Summary</div>
                <p className="text-sm text-slate-300 italic leading-relaxed">"{profile.summary}"</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-900 rounded-lg border border-slate-800">
                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                        <BrainCircuit className="w-3.5 h-3.5" /> Style
                    </div>
                    <div className="text-blue-400 font-semibold">{profile.learningStyle}</div>
                </div>
                <div className="p-4 bg-slate-900 rounded-lg border border-slate-800">
                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Gauge className="w-3.5 h-3.5" /> Pace
                    </div>
                    <div className={`font-semibold ${
                        profile.pace === 'Fast' ? 'text-emerald-400' : 
                        profile.pace === 'Slow' ? 'text-orange-400' : 'text-slate-300'
                    }`}>{profile.pace}</div>
                </div>
            </div>

            <div>
                <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Detected Strengths
                </div>
                <div className="flex flex-wrap gap-2">
                    {profile.strengths.length > 0 ? profile.strengths.map((s, i) => (
                        <span key={i} className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-full">
                            {s}
                        </span>
                    )) : <span className="text-slate-600 text-xs italic">Pending detection...</span>}
                </div>
            </div>

            <div>
                <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-orange-500" /> Knowledge Gaps
                </div>
                <div className="space-y-2">
                    {profile.knowledgeGaps.length > 0 ? profile.knowledgeGaps.map((g, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-orange-300/80 bg-orange-500/5 p-2 rounded border border-orange-500/10">
                            <span className="mt-0.5 w-1 h-1 rounded-full bg-orange-500 shrink-0"></span>
                            {g}
                        </div>
                    )) : <span className="text-slate-600 text-xs italic">No gaps detected yet.</span>}
                </div>
            </div>
        </div>
    );
};

const PrototypeView = () => {
    const [topic, setTopic] = useState('');
    const [started, setStarted] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [telemetry, setTelemetry] = useState<TelemetryPoint[]>([]);
    const [agents, setAgents] = useState<Record<string, string>>({
        [AgentRole.ORCHESTRATOR]: 'idle',
        [AgentRole.TUTOR]: 'idle',
        [AgentRole.ANALYST]: 'idle'
    });
    const [lessonPlan, setLessonPlan] = useState<string[]>([]);
    const [metaAnalysis, setMetaAnalysis] = useState<string>("System initialized. Awaiting session start.");
    const [learnerProfile, setLearnerProfile] = useState<LearnerProfile | null>(null);
    const [sidebarTab, setSidebarTab] = useState<'system' | 'learner'>('system');
    
    // Refs for scrolling and chat session
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatSession = useRef<any>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleStart = async () => {
        if (!topic.trim()) return;
        setStarted(true);
        
        // 1. Orchestrator Plan
        setAgents(prev => ({ ...prev, [AgentRole.ORCHESTRATOR]: 'active' }));
        const plan = await orchestratePlan(topic);
        setLessonPlan(plan);
        setAgents(prev => ({ ...prev, [AgentRole.ORCHESTRATOR]: 'idle' }));

        // 2. Initialize Tutor
        chatSession.current = createTutorSession(topic);
        const initialMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'model',
            agent: AgentRole.TUTOR,
            text: `Hello! I'm your Meta-AI Tutor. I've prepared a plan to teach you about **${topic}**. Shall we start with ${plan[0]}?`,
            timestamp: Date.now()
        };
        setMessages([initialMsg]);
        
        setTelemetry([{
            timestamp: new Date().toLocaleTimeString([], { second: '2-digit', minute: '2-digit' }),
            understanding: 50,
            engagement: 50,
            event: 'Session Start'
        }]);
    };

    const handleSend = async () => {
        if (!input.trim() || !chatSession.current) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            text: input,
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        
        setAgents(prev => ({ ...prev, [AgentRole.TUTOR]: 'active' }));

        try {
            // Send to Tutor
            const result = await chatSession.current.sendMessage({ message: userMsg.text });
            const responseText = result.text;
            
            const tutorMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'model',
                agent: AgentRole.TUTOR,
                text: responseText,
                timestamp: Date.now()
            };
            setMessages(prev => [...prev, tutorMsg]);
            setAgents(prev => ({ ...prev, [AgentRole.TUTOR]: 'idle' }));

            // Async Agents Trigger
            setAgents(prev => ({ ...prev, [AgentRole.ANALYST]: 'active' }));
            
            // Construct context from all messages for comprehensive profile analysis
            const historyContext = messages.map(m => `${m.role}: ${m.text}`).join('\n') + `\nuser: ${userMsg.text}\nmodel: ${responseText}`;
            
            // Parallel execution: Telemetry & Learner Profile
            const [analysis, profile] = await Promise.all([
                analyzeInteraction(userMsg.text, responseText, historyContext),
                generateLearnerProfile(historyContext)
            ]);
            
            setTelemetry(prev => {
                const newPoint = {
                    timestamp: new Date().toLocaleTimeString([], { second: '2-digit', minute: '2-digit' }),
                    understanding: analysis.understanding || 50,
                    engagement: analysis.engagement || 50,
                    event: 'Interaction'
                };
                return [...prev.slice(-19), newPoint]; // Keep last 20
            });
            setMetaAnalysis(analysis.analysis || "Analysis complete.");
            setLearnerProfile(profile);
            
            setAgents(prev => ({ ...prev, [AgentRole.ANALYST]: 'idle' }));

        } catch (error) {
            console.error("Chat error", error);
            setAgents(prev => ({ ...prev, [AgentRole.TUTOR]: 'idle', [AgentRole.ANALYST]: 'idle' }));
        }
    };

    if (!started) {
        return (
            <div className="h-[calc(100vh-4rem)] flex items-center justify-center pt-16 px-6">
                <div className="w-full max-w-lg bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl">
                    <div className="w-16 h-16 bg-blue-500/10 rounded-xl flex items-center justify-center mb-6 mx-auto border border-blue-500/20">
                        <Cpu className="w-8 h-8 text-blue-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white text-center mb-2">Initialize Tutor Session</h2>
                    <p className="text-slate-400 text-center mb-8 text-sm">
                        Configure the Meta-Orchestrator to generate a specialized curriculum.
                    </p>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Learning Topic</label>
                            <input
                                type="text"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                placeholder="e.g. Quantum Physics, French Revolution, React Hooks"
                                className="w-full bg-slate-950 border border-slate-700 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                                onKeyDown={(e) => e.key === 'Enter' && handleStart()}
                            />
                        </div>
                        <button
                            onClick={handleStart}
                            disabled={!topic.trim()}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            <Zap className="w-4 h-4" />
                            Launch System
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="pt-16 h-screen flex flex-col md:flex-row overflow-hidden bg-slate-950">
            {/* Left: Chat Interface */}
            <div className="flex-1 flex flex-col h-full border-r border-slate-800">
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] rounded-2xl px-5 py-4 ${
                                msg.role === 'user' 
                                ? 'bg-blue-600 text-white rounded-br-none shadow-lg shadow-blue-900/20' 
                                : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none'
                            }`}>
                                {msg.agent && (
                                    <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-800/50">
                                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">{msg.agent}</span>
                                    </div>
                                )}
                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
                <div className="p-4 bg-slate-900/50 border-t border-slate-800">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Type your response..."
                            className="flex-1 bg-slate-950 border border-slate-700 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                        <button
                            onClick={handleSend}
                            disabled={!input.trim()}
                            className="bg-blue-600 hover:bg-blue-500 text-white px-4 rounded-lg transition-colors disabled:opacity-50"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Right: Dashboard */}
            <div className="w-full md:w-[400px] bg-slate-950 flex flex-col h-full overflow-hidden border-l border-slate-800">
                {/* Tabs */}
                <div className="flex border-b border-slate-800">
                    <button
                        onClick={() => setSidebarTab('system')}
                        className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                            sidebarTab === 'system' ? 'bg-slate-900 text-blue-400 border-b-2 border-blue-500' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900/50'
                        }`}
                    >
                        <Activity className="w-4 h-4" /> System View
                    </button>
                    <button
                        onClick={() => setSidebarTab('learner')}
                        className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                            sidebarTab === 'learner' ? 'bg-slate-900 text-emerald-400 border-b-2 border-emerald-500' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900/50'
                        }`}
                    >
                        <User className="w-4 h-4" /> Learner Model
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {sidebarTab === 'system' ? (
                        <>
                            {/* Agent Status */}
                            <div className="p-6 border-b border-slate-800">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Cpu className="w-4 h-4" /> Agent Swarm Status
                                </h3>
                                <div className="space-y-3">
                                    {Object.entries(agents).map(([role, status]) => (
                                        <div key={role} className="flex items-center justify-between bg-slate-900 p-3 rounded-lg border border-slate-800">
                                            <span className="text-sm font-medium text-slate-300">{role}</span>
                                            <div className={`flex items-center gap-2 px-2 py-0.5 rounded text-xs font-medium ${
                                                status === 'active' 
                                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                                                : 'bg-slate-800 text-slate-500'
                                            }`}>
                                                {status === 'active' && <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping"></div>}
                                                {status.toUpperCase()}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Telemetry Chart */}
                            <div className="p-6 border-b border-slate-800 h-64">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Activity className="w-4 h-4" /> Semantic Telemetry
                                </h3>
                                <div className="h-40 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={telemetry}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                            <XAxis dataKey="timestamp" hide />
                                            <YAxis domain={[0, 100]} hide />
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: '12px' }} 
                                                itemStyle={{ color: '#e2e8f0' }}
                                            />
                                            <Line type="monotone" dataKey="understanding" stroke="#3b82f6" strokeWidth={2} dot={false} />
                                            <Line type="monotone" dataKey="engagement" stroke="#10b981" strokeWidth={2} dot={false} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="flex justify-between px-2 mt-2">
                                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                        <div className="w-2 h-0.5 bg-blue-500"></div> Understanding
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                        <div className="w-2 h-0.5 bg-emerald-500"></div> Engagement
                                    </div>
                                </div>
                            </div>

                            {/* Meta-Analysis Stream */}
                            <div className="p-6">
                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Terminal className="w-4 h-4" /> Meta-Cognitive Stream
                                </h3>
                                <div className="font-mono text-xs text-emerald-400/90 leading-relaxed bg-slate-950 p-4 rounded-lg border border-slate-800/50 shadow-inner min-h-[100px] mb-6">
                                    <span className="text-slate-600 select-none mr-2">$</span>
                                    {metaAnalysis}
                                    <span className="inline-block w-1.5 h-3 bg-emerald-500 ml-1 animate-pulse"></span>
                                </div>

                                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Layout className="w-4 h-4" /> Orchestrated Plan
                                </h3>
                                <div className="space-y-2">
                                    {lessonPlan.map((step, idx) => (
                                        <div key={idx} className="flex items-center gap-3 text-sm text-slate-400">
                                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                                idx === 0 ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500'
                                            }`}>
                                                {idx + 1}
                                            </div>
                                            <span className={idx === 0 ? 'text-slate-200' : ''}>{step}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="p-6">
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-6 flex items-center gap-2">
                                <Layers className="w-4 h-4" /> Dynamic Learner Profile
                            </h3>
                            <LearnerProfileCard profile={learnerProfile} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};


export default function App() {
    const [activeTab, setActiveTab] = useState('Playbook');

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-blue-500/30">
            <Header activeTab={activeTab} setActiveTab={setActiveTab} />
            <main>
                {activeTab === 'Playbook' ? <PlaybookView /> : <PrototypeView />}
            </main>
        </div>
    );
}