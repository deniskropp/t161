import React, { useState, useEffect, useRef } from 'react';
import { 
    Cpu, 
    Activity, 
    Zap, 
    Terminal, 
    GitBranch, 
    Sparkles, 
    Workflow, 
    Layers, 
    RotateCcw, 
    Send, 
    Flag, 
    BrainCircuit, 
    User,
    Play
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';
import { AgentRole, ChatMessage, TelemetryPoint, LearnerProfile, SessionPhase, Strategy } from '../types';
import { createTutorSession, analyzeInteraction, orchestratePlan, generateLearnerProfile, evolveStrategy } from '../services/gemini';
import LearnerProfileCard from './LearnerProfileCard';
import PhaseIndicator from './PhaseIndicator';

const PrototypeView = () => {
    const [topic, setTopic] = useState('');
    const [phase, setPhase] = useState<SessionPhase>(SessionPhase.PRIMING);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [telemetry, setTelemetry] = useState<TelemetryPoint[]>([]);
    const [agents, setAgents] = useState<Record<string, string>>({
        [AgentRole.ORCHESTRATOR]: 'idle',
        [AgentRole.TUTOR]: 'idle',
        [AgentRole.ANALYST]: 'idle'
    });
    const [lessonPlan, setLessonPlan] = useState<string[]>([]);
    const [learnerProfile, setLearnerProfile] = useState<LearnerProfile | null>(null);
    const [sidebarTab, setSidebarTab] = useState<'system' | 'learner'>('system');
    const [strategy, setStrategy] = useState<Strategy>({
        name: "Standard Initializer",
        description: "Baseline engagement protocol.",
        reasoning: "Session start default.",
        generation: 1
    });
    
    // Neural Logs (Generation 3 Feature)
    const [neuralLogs, setNeuralLogs] = useState<{agent: string, thought: string}[]>([]);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatSession = useRef<any>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, phase, neuralLogs]);

    const addNeuralLog = (agent: string, thought: string) => {
        setNeuralLogs(prev => [...prev.slice(-4), { agent, thought }]);
        // Also add to chat as a special type for "Thought Visibility"
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: 'system',
            text: thought,
            agent: agent as AgentRole,
            timestamp: Date.now(),
            isThought: true
        }]);
    };

    const handleStart = async () => {
        if (!topic.trim()) return;
        
        setPhase(SessionPhase.WARMUP);
        
        // Orchestrator Action
        setAgents(prev => ({ ...prev, [AgentRole.ORCHESTRATOR]: 'active' }));
        addNeuralLog(AgentRole.ORCHESTRATOR, `Analyzing ontology for topic: "${topic}". Generating optimal curriculum path.`);
        
        const plan = await orchestratePlan(topic);
        setLessonPlan(plan);
        setAgents(prev => ({ ...prev, [AgentRole.ORCHESTRATOR]: 'idle' }));

        // Tutor Init
        chatSession.current = createTutorSession(topic);
        const initialMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'model',
            agent: AgentRole.TUTOR,
            text: `Hello! I'm your Gen-3 Meta-Tutor. I've constructed a dynamic path to master **${topic}**. \n\nWe'll begin with: **${plan[0]}**. \n\nReady to dive in?`,
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, initialMsg]);
        
        setTelemetry([{
            timestamp: new Date().toLocaleTimeString([], { second: '2-digit', minute: '2-digit' }),
            understanding: 50,
            engagement: 50,
            cognitiveLoad: 40,
            event: 'Session Start'
        }]);
    };

    const handleSend = async (manualPhaseOverride?: SessionPhase) => {
        const textToSend = input.trim();
        if (!textToSend && !manualPhaseOverride) return;
        
        if (phase === SessionPhase.WARMUP) setPhase(SessionPhase.LOOP);

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            text: textToSend || (manualPhaseOverride === SessionPhase.CONSOLIDATION ? "Summarize progress." : "End session."),
            timestamp: Date.now()
        };
        
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        
        setAgents(prev => ({ ...prev, [AgentRole.TUTOR]: 'active' }));

        try {
            // Send to Tutor
            const result = await chatSession.current.sendMessage({ message: userMsg.text });
            const responseText = result.text;
            
            setAgents(prev => ({ ...prev, [AgentRole.TUTOR]: 'idle' }));

            const tutorMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'model',
                agent: AgentRole.TUTOR,
                text: responseText,
                timestamp: Date.now()
            };
            setMessages(prev => [...prev, tutorMsg]);

            // --- Async Meta-Cognition Layer ---
            const prevPhase = phase;
            if (phase === SessionPhase.LOOP) setPhase(SessionPhase.ADAPTATION); 
            
            setAgents(prev => ({ ...prev, [AgentRole.ANALYST]: 'active' }));
            
            const historyContext = messages.map(m => `${m.role}: ${m.text}`).join('\n') + `\nuser: ${userMsg.text}\nmodel: ${responseText}`;
            
            // 1. Analyze
            const analysis = await analyzeInteraction(userMsg.text, responseText, historyContext);
            setTelemetry(prev => [...prev.slice(-19), {
                timestamp: new Date().toLocaleTimeString([], { second: '2-digit', minute: '2-digit' }),
                understanding: analysis.understanding || 50,
                engagement: analysis.engagement || 50,
                cognitiveLoad: analysis.cognitiveLoad || 50,
                event: 'Interaction'
            }]);

            // 2. Profile Update
            const profile = await generateLearnerProfile(historyContext);
            setLearnerProfile(profile);

            // 3. Strategy Evolution Check (Generation 3 Feature)
            // Evolve strategy every 3 messages or if metrics are extreme
            if (messages.length % 6 === 0) { // roughly every 3 turns
                setAgents(prev => ({ ...prev, [AgentRole.ORCHESTRATOR]: 'active' }));
                addNeuralLog(AgentRole.ORCHESTRATOR, "Micro-cycle complete. Evaluating strategy efficacy...");
                
                const newStrategy = await evolveStrategy(historyContext, profile, strategy.generation);
                if (newStrategy.generation > strategy.generation) {
                     setStrategy(newStrategy);
                     addNeuralLog(AgentRole.ORCHESTRATOR, `Strategy evolved to Gen-${newStrategy.generation}: ${newStrategy.name}. Reasoning: ${newStrategy.reasoning}`);
                     
                     // Inject strategy update into chat context silently (simulated by system instruction update in next turn, here just logged)
                     await chatSession.current.sendMessage({ 
                         message: `[SYSTEM_INSTRUCTION_UPDATE]: Adjust teaching strategy to "${newStrategy.name}". ${newStrategy.description}` 
                     });
                }
                setAgents(prev => ({ ...prev, [AgentRole.ORCHESTRATOR]: 'idle' }));
            }
            
            setAgents(prev => ({ ...prev, [AgentRole.ANALYST]: 'idle' }));
            
            // Phase Restoration
            if (manualPhaseOverride === SessionPhase.CLOSURE) {
                setPhase(SessionPhase.REFLECTION);
            } else if (prevPhase === SessionPhase.LOOP) {
                setPhase(SessionPhase.LOOP);
            } else if (manualPhaseOverride === SessionPhase.CONSOLIDATION) {
                setPhase(SessionPhase.LOOP);
            }

        } catch (error) {
            console.error("Chat error", error);
            setAgents(prev => ({ ...prev, [AgentRole.TUTOR]: 'idle', [AgentRole.ANALYST]: 'idle', [AgentRole.ORCHESTRATOR]: 'idle' }));
        }
    };

    const triggerConsolidation = () => handleSend(SessionPhase.CONSOLIDATION);
    const triggerClosure = () => handleSend(SessionPhase.CLOSURE);

    if (phase === SessionPhase.PRIMING) {
        return (
            <div className="h-[calc(100vh-4rem)] flex items-center justify-center pt-16 px-6 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
                <div className="w-full max-w-lg relative">
                    <div className="absolute -top-20 -left-20 w-72 h-72 bg-blue-600/20 rounded-full blur-[100px] -z-10"></div>
                    <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-purple-600/20 rounded-full blur-[100px] -z-10"></div>
                    
                    <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 p-10 rounded-3xl shadow-2xl">
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mb-8 mx-auto shadow-lg shadow-blue-500/30">
                            <Sparkles className="w-10 h-10 text-white" />
                        </div>
                        <h2 className="text-3xl font-bold text-white text-center mb-3">Initialize Session</h2>
                        <p className="text-slate-400 text-center mb-8 text-sm leading-relaxed">
                            Configure the Meta-Orchestrator to generate a specialized, adaptive curriculum for your learning goals.
                        </p>
                        <div className="space-y-4">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="Enter topic (e.g., General Relativity)"
                                    className="w-full bg-slate-950/80 border border-slate-700 text-white pl-5 pr-12 py-4 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-inner"
                                    onKeyDown={(e) => e.key === 'Enter' && handleStart()}
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600">
                                    <Terminal className="w-5 h-5" />
                                </div>
                            </div>
                            <button
                                onClick={handleStart}
                                disabled={!topic.trim()}
                                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg shadow-blue-900/40 hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <Zap className="w-5 h-5 fill-current" />
                                Initiate Neural Link
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (phase === SessionPhase.REFLECTION) {
        return (
            <div className="pt-28 pb-12 px-6 max-w-7xl mx-auto h-screen overflow-y-auto">
                 <div className="text-center mb-16">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 mb-6 shadow-xl shadow-emerald-900/20">
                        <Flag className="w-10 h-10 text-emerald-400" />
                    </div>
                    <h2 className="text-4xl font-bold text-white mb-3">Session Complete</h2>
                    <p className="text-slate-400">Post-session telemetry synthesis and cognitive profile update.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur-sm">
                        <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
                            <Activity className="w-6 h-6 text-blue-400" /> 
                            Session Telemetry
                        </h3>
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={telemetry}>
                                    <defs>
                                        <linearGradient id="colorUnd" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorEng" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorCog" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                    <XAxis dataKey="timestamp" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis domain={[0, 100]} stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }} 
                                        itemStyle={{ color: '#e2e8f0', fontSize: '12px' }}
                                    />
                                    <Area type="monotone" dataKey="understanding" stroke="#3b82f6" fillOpacity={1} fill="url(#colorUnd)" strokeWidth={3} />
                                    <Area type="monotone" dataKey="engagement" stroke="#10b981" fillOpacity={1} fill="url(#colorEng)" strokeWidth={3} />
                                    <Area type="monotone" dataKey="cognitiveLoad" stroke="#f59e0b" fillOpacity={1} fill="url(#colorCog)" strokeWidth={2} strokeDasharray="5 5" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    
                    <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur-sm">
                         <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
                            <User className="w-6 h-6 text-emerald-400" /> Final Profile
                        </h3>
                        <LearnerProfileCard profile={learnerProfile} />
                    </div>
                </div>

                 <div className="flex justify-center">
                    <button 
                        onClick={() => window.location.reload()}
                        className="flex items-center gap-3 px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-all border border-slate-700 hover:border-slate-600 shadow-lg"
                    >
                        <RotateCcw className="w-5 h-5" /> Initialize New Session
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="pt-16 h-screen flex flex-col md:flex-row overflow-hidden bg-slate-950">
            {/* Left: Chat Interface */}
            <div className="flex-1 flex flex-col h-full border-r border-slate-800/50 relative">
                {/* Noise overlay */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none select-none"></div>

                <PhaseIndicator currentPhase={phase} />
                
                <div className="flex-1 overflow-y-auto p-8 space-y-8 pb-32 relative z-10">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.isThought ? (
                                <div className="w-full max-w-2xl mx-auto mb-4 animate-in fade-in slide-in-from-bottom-2">
                                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono mb-1 uppercase tracking-wider pl-2">
                                        <Cpu className="w-3 h-3" />
                                        {msg.agent} :: Neural Process
                                    </div>
                                    <div className="bg-slate-900/40 border border-slate-800/50 rounded-lg p-3 text-xs font-mono text-emerald-400/80 shadow-inner">
                                        <span className="mr-2 opacity-50">$</span>
                                        {msg.text}
                                    </div>
                                </div>
                            ) : (
                                <div className={`relative max-w-[85%] group ${msg.role === 'user' ? 'ml-auto' : 'mr-auto'}`}>
                                    {msg.agent && msg.role !== 'user' && (
                                        <div className="absolute -top-5 left-0 flex items-center gap-2">
                                             <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{msg.agent}</span>
                                        </div>
                                    )}
                                    <div className={`rounded-3xl px-6 py-5 shadow-xl ${
                                        msg.role === 'user' 
                                        ? 'bg-blue-600 text-white rounded-br-sm shadow-blue-900/20' 
                                        : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-sm'
                                    }`}>
                                        <p className="text-sm leading-7 whitespace-pre-wrap">{msg.text}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
                
                {/* Chat Controls */}
                <div className="p-6 bg-slate-950/80 border-t border-slate-800/50 absolute bottom-0 left-0 right-0 backdrop-blur-xl z-20">
                    <div className="flex gap-4 max-w-4xl mx-auto">
                        <div className="flex-1 relative group">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Input response..."
                                className="w-full bg-slate-900/80 border border-slate-700 text-white px-6 py-4 rounded-2xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-inner"
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-2">
                                <button 
                                    onClick={triggerConsolidation}
                                    title="Trigger Knowledge Consolidation"
                                    className="p-2 hover:bg-slate-700 rounded-lg text-slate-500 hover:text-blue-400 transition-colors"
                                >
                                    <BrainCircuit className="w-5 h-5" />
                                </button>
                                <button 
                                    onClick={triggerClosure}
                                    title="End Session"
                                    className="p-2 hover:bg-slate-700 rounded-lg text-slate-500 hover:text-red-400 transition-colors"
                                >
                                    <Flag className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                        <button
                            onClick={() => handleSend()}
                            disabled={!input.trim()}
                            className="bg-blue-600 hover:bg-blue-500 text-white p-4 rounded-2xl transition-all disabled:opacity-50 hover:scale-105 active:scale-95 shadow-lg shadow-blue-900/30"
                        >
                            <Send className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Right: Dashboard */}
            <div className="w-full md:w-[450px] bg-slate-950 flex flex-col h-full overflow-hidden border-l border-slate-800 shadow-2xl z-40">
                {/* Tabs */}
                <div className="flex border-b border-slate-800 bg-slate-900/50">
                    <button
                        onClick={() => setSidebarTab('system')}
                        className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
                            sidebarTab === 'system' ? 'bg-slate-950 text-blue-400 border-b-2 border-blue-500' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'
                        }`}
                    >
                        <Workflow className="w-4 h-4" /> Logic Engine
                    </button>
                    <button
                        onClick={() => setSidebarTab('learner')}
                        className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
                            sidebarTab === 'learner' ? 'bg-slate-950 text-emerald-400 border-b-2 border-emerald-500' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'
                        }`}
                    >
                        <User className="w-4 h-4" /> Learner Model
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {sidebarTab === 'system' ? (
                        <div className="p-6 space-y-8">
                             {/* Strategy Engine Status */}
                            <div className="relative overflow-hidden rounded-2xl border border-slate-700 bg-slate-900/50 p-5">
                                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl"></div>
                                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2 relative z-10">
                                    <GitBranch className="w-3 h-3 text-blue-400" /> Strategy Generation: {strategy.generation}.0
                                </h3>
                                
                                <div className="relative z-10">
                                    <div className="text-xl font-bold text-white mb-1">{strategy.name}</div>
                                    <p className="text-xs text-slate-400 mb-3 leading-relaxed">{strategy.description}</p>
                                    <div className="flex items-start gap-2 text-[10px] text-blue-300/80 bg-blue-900/20 p-2 rounded border border-blue-500/20">
                                        <Terminal className="w-3 h-3 shrink-0 mt-0.5" />
                                        Reasoning: {strategy.reasoning}
                                    </div>
                                </div>
                            </div>

                            {/* Agent Swarm */}
                            <div>
                                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <Cpu className="w-3 h-3" /> Agent Matrix
                                </h3>
                                <div className="space-y-2">
                                    {Object.entries(agents).map(([role, status]) => (
                                        <div key={role} className="flex items-center justify-between bg-slate-900 p-3 rounded-lg border border-slate-800">
                                            <span className="text-xs font-semibold text-slate-300">{role}</span>
                                            <div className={`flex items-center gap-2 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 ${
                                                status === 'active' 
                                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' 
                                                : 'bg-slate-800 text-slate-600'
                                            }`}>
                                                {status === 'active' && <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse shadow-[0_0_8px_rgba(96,165,250,0.8)]"></span>}
                                                {status}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Telemetry Chart */}
                            <div className="h-48">
                                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <Activity className="w-3 h-3" /> Real-time Telemetry
                                </h3>
                                <div className="h-full w-full bg-slate-900/30 rounded-xl border border-slate-800 p-2">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={telemetry}>
                                            <Line type="step" dataKey="understanding" stroke="#3b82f6" strokeWidth={2} dot={false} />
                                            <Line type="step" dataKey="engagement" stroke="#10b981" strokeWidth={2} dot={false} />
                                            <Line type="step" dataKey="cognitiveLoad" stroke="#f59e0b" strokeWidth={2} strokeDasharray="3 3" dot={false} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="flex justify-between px-2 mt-3">
                                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                                        <div className="w-2 h-0.5 bg-blue-500"></div> Und.
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                                        <div className="w-2 h-0.5 bg-emerald-500"></div> Eng.
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                                        <div className="w-2 h-0.5 bg-orange-500 border-t border-dashed border-orange-500"></div> Cog. Load
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="p-6">
                            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                                <Layers className="w-3 h-3" /> Evolving Learner Model
                            </h3>
                            <LearnerProfileCard profile={learnerProfile} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PrototypeView;