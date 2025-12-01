
import { GoogleGenAI, Type } from "@google/genai";
import { TelemetryPoint, LearnerProfile } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const createTutorSession = (topic: string) => {
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: `You are a specialized AI Tutor Agent within a multi-agent system.
            Your role is to teach the user about: ${topic}.
            
            Core Principles to follow:
            1. Adaptive Personalization: Adjust your complexity based on user responses.
            2. Constructive Feedback: Be encouraging but precise.
            3. Socratic Method: Ask questions to check understanding rather than just lecturing.
            
            Keep responses concise (under 3 sentences) to encourage dialogue.`,
        }
    });
};

export const analyzeInteraction = async (
    lastUserMessage: string, 
    lastTutorMessage: string,
    historyContext: string
): Promise<Partial<TelemetryPoint> & { analysis: string }> => {
    
    // Fallback if no API key
    if (!apiKey) {
        return {
            understanding: 50 + Math.random() * 20,
            engagement: 60 + Math.random() * 20,
            analysis: "Simulation mode: API Key missing."
        };
    }

    try {
        const prompt = `
        Analyze the following interaction for a Student Telemetry Dashboard.
        Context: ${historyContext.slice(-500)}
        Tutor said: "${lastTutorMessage}"
        Student said: "${lastUserMessage}"

        Assess:
        1. Student Understanding (0-100)
        2. Engagement Level (0-100)
        3. Brief meta-analysis of the interaction dynamics (max 1 sentence).

        Return JSON only.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        understanding: { type: Type.NUMBER },
                        engagement: { type: Type.NUMBER },
                        analysis: { type: Type.STRING }
                    },
                    required: ["understanding", "engagement", "analysis"]
                }
            }
        });

        const json = JSON.parse(response.text || "{}");
        return {
            understanding: json.understanding || 50,
            engagement: json.engagement || 50,
            analysis: json.analysis || "Analysis pending..."
        };

    } catch (error) {
        console.error("Analysis Error:", error);
        return {
            understanding: 50,
            engagement: 50,
            analysis: "System analysis failed."
        };
    }
};

export const orchestratePlan = async (topic: string): Promise<string[]> => {
    if (!apiKey) return ["Introduction", "Core Concepts", "Advanced Application", "Review"];

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Generate a 4-step short lesson plan for the topic: ${topic}. Return just the step titles as a JSON array of strings.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            }
        });
        
        return JSON.parse(response.text || "[]");
    } catch (e) {
        return ["Module 1: Basics", "Module 2: Mechanics", "Module 3: Implications", "Module 4: Summary"];
    }
};

export const generateLearnerProfile = async (
    historyContext: string
): Promise<LearnerProfile> => {
    if (!apiKey) {
        return {
            knowledgeGaps: ["Complex abstractions", "Edge cases"],
            learningStyle: "Visual",
            pace: "Moderate",
            strengths: ["Basic definitions", "Engagement"],
            summary: "Simulation mode: Profile unavailable without API key.",
            goals: ["Master the core concepts", "Complete the introductory module"]
        };
    }

    try {
        const prompt = `
        Based on the following interaction history, generate a Learner Profile for the student.
        Context: ${historyContext.slice(-2000)}

        Return JSON with:
        1. knowledgeGaps (array of strings): Specific concepts the student struggles with.
        2. learningStyle (string): e.g., "Visual", "Theoretical", "Practical", "Socratic".
        3. pace (string): "Fast", "Moderate", or "Slow".
        4. strengths (array of strings): Concepts the student grasped well.
        5. summary (string): A brief 1-sentence behavioral description.
        6. goals (array of strings): Specific learning objectives or targets inferred from the conversation.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        knowledgeGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
                        learningStyle: { type: Type.STRING },
                        pace: { type: Type.STRING, enum: ["Fast", "Moderate", "Slow"] },
                        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                        summary: { type: Type.STRING },
                        goals: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["knowledgeGaps", "learningStyle", "pace", "strengths", "summary", "goals"]
                }
            }
        });

        return JSON.parse(response.text || "{}");
    } catch (error) {
        console.error("Profile Generation Error", error);
        return {
            knowledgeGaps: [],
            learningStyle: "Unknown",
            pace: "Moderate",
            strengths: [],
            summary: "Profile generation failed.",
            goals: []
        };
    }
};