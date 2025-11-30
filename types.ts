export enum AgentRole {
    CURATOR = 'Content Curator',
    TUTOR = 'Tutor',
    ORCHESTRATOR = 'Meta-Orchestrator',
    ANALYST = 'Analyst'
}

export interface PlaybookSection {
    id: string;
    title: string;
    subsections: {
        title: string;
        content: string;
    }[];
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'model' | 'system';
    text: string;
    timestamp: number;
    agent?: AgentRole;
}

export interface TelemetryPoint {
    timestamp: string;
    understanding: number;
    engagement: number;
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
}