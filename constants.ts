
import { PlaybookSection } from './types';

export const PLAYBOOK_CONTENT: PlaybookSection[] = [
    {
        id: "1",
        title: "1. Core Principles",
        subsections: [
            {
                title: "1.1 Multi-Agent Architecture",
                content: "Design AI tutors as ensembles of specialized agents with explicit roles (e.g., content delivery, student modeling). Enable dynamic coordination to adapt strategies in real-time.",
                details: "Example: The 'Content Curator' fetches relevant articles via RAG, while the 'Pedagogical Adversary' challenges the student's assumptions. These are coordinated by the 'Orchestrator' which ensures the debate remains productive and aligned with learning goals, rather than chaotic."
            },
            {
                title: "1.2 Adaptive Personalization",
                content: "Continuously model learner profiles using semantic telemetry. Tailor content difficulty, pacing, and modality to individual needs.",
                details: "Deep Dive: By analyzing response latency and error patterns (e.g., 'near-miss' vs. 'fundamental misunderstanding'), the system distinguishes between carelessness and knowledge gaps. It then dynamically adjusts the Zone of Proximal Development (ZPD) for the very next interaction."
            },
            {
                title: "1.3 Meta-Cognitive Orchestration",
                content: "Implement higher-level agents that monitor and regulate lower-level tutoring agents. Use recursive synthesis to refine workflows.",
                details: "Mechanism: This functions as the 'Teacher's Inner Monologue'. It doesn't speak to the student. Instead, it observes the Tutor agent and whispers instructions like 'The student is frustrated; switch strategy from Socratic Questioning to Direct Instruction' or 'Engagement is dropping; inject a gamified challenge'."
            },
            {
                title: "1.4 Ethical and Transparent AI",
                content: "Embed fairness, accountability, and transparency. Provide explainable AI outputs to learners and educators.",
                details: "Implementation: Every tutor response includes a hidden 'Reasoning Trace' and confidence score. If the AI is unsure, it explicitly flags the uncertainty to the student. Educators can view a 'Decision Log' to see exactly why the AI chose a specific feedback style."
            }
        ]
    },
    {
        id: "2",
        title: "2. System Design and Workflow",
        subsections: [
            {
                title: "2.1 Agent Roles and Lifecycle",
                content: "Roles: Content Curator, Knowledge Assessor, Feedback Provider, Motivation Coach, Meta-Orchestrator. Map lifecycles from initialization to reflection."
            },
            {
                title: "2.2 Generational Process Design",
                content: "Use generational AI workflows to evolve strategies. Incorporate feedback loops from learner outcomes."
            },
            {
                title: "2.3 Semantic Telemetry",
                content: "Collect multi-modal data: text, quiz results, emotional cues. Use semantic analysis for insights."
            },
            {
                title: "2.4 Meta-Temporal Phases",
                content: "Explicitly structure sessions: Priming (Plan), Warmup (Alignment), Micro-cycle Loops (Learning), Adaptation Windows (Refinement), Consolidation (Review), Closure, and Reflection."
            }
        ]
    },
    {
        id: "3",
        title: "3. Implementation Guidelines",
        subsections: [
            {
                title: "3.1 Modular Kernel Design",
                content: "Build modular AI components. Ensure interoperability through standardized APIs."
            },
            {
                title: "3.2 Scalability and Robustness",
                content: "Architect for horizontal scaling. Implement fault-tolerant mechanisms."
            },
            {
                title: "3.3 Continuous Learning",
                content: "Integrate online learning for real-time updates. Schedule meta-level evaluations."
            }
        ]
    },
    {
        id: "4",
        title: "4. User Experience",
        subsections: [
            {
                title: "4.1 Multi-Modal Engagement",
                content: "Support text, voice, and visual interaction. Adapt style based on preferences."
            },
            {
                title: "4.2 Feedback and Motivation",
                content: "Provide timely, constructive feedback. Incorporate motivational agents."
            },
            {
                title: "4.3 Explainability",
                content: "Allow learners to query AI decisions. Provide educator dashboards."
            }
        ]
    },
    {
        id: "5",
        title: "5. Governance & Ethics",
        subsections: [
            {
                title: "5.1 Data Privacy",
                content: "Enforce strict protection policies. Anonymize learner data."
            },
            {
                title: "5.2 Bias Mitigation",
                content: "Regularly audit models. Engage diverse stakeholders."
            },
            {
                title: "5.3 Accountability",
                content: "Define responsibility boundaries. Maintain logs and audit trails."
            }
        ]
    },
    {
        id: "6",
        title: "6. Future Directions",
        subsections: [
            {
                title: "Directions",
                content: "Explore meta-temporal coordination, hybrid human-AI tutoring, and open standards for interoperability."
            }
        ]
    }
];