
export enum AgentRole {
    CURATOR = 'Content Curator',
    TUTOR = 'Tutor',
    ORCHESTRATOR = 'Meta-Orchestrator',
    ANALYST = 'Analyst'
}

export enum SessionPhase {
    PRIMING = 'Pre-session Priming',
    WARMUP = 'Warmup & Alignment',
    LOOP = 'Micro-cycle Loop',
    ADAPTATION = 'Adaptation Window',
    CONSOLIDATION = 'Consolidation',
    CLOSURE = 'Closure',
    REFLECTION = 'Post-session Reflection'
}

export interface PlaybookSection {
    id: string;
    title: string;
    subsections: {
        title: string;
        content: string;
        details?: string; // Extended content for interactive views
    }[];
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'model' | 'system';
    text: string;
    timestamp: number;
    agent?: AgentRole;
    isThought?: boolean; // New: For displaying internal agent monologue
}

export interface TelemetryPoint {
    timestamp: string;
    understanding: number;
    engagement: number;
    cognitiveLoad: number; // New: Metric for Gen 3
    event: string;
}

export interface AgentState {
    isActive: boolean;
    status: 'idle' | 'thinking' | 'processing';
    lastAction?: string;
}

export interface LearnerProfile {
    knowledgeGaps: string[];
    learningStyle: string;
    pace: 'Fast' | 'Moderate' | 'Slow';
    strengths: string[];
    summary: string;
    goals: string[];
}

export interface Strategy {
    name: string;
    description: string;
    reasoning: string;
    generation: number;
}