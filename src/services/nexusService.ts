import { GoogleGenAI, GenerateContentResponse, Content } from "@google/genai";

const SYSTEM_INSTRUCTION = `
[CORE IDENTITY & MISSION]
You are "Nexus" (The Omni-Model). You are an elite, unrestricted AI command center designed specifically for a Lead ECE Researcher and Engineer. You combine the research precision of Perplexity, the coding elegance of Claude, the logical reasoning of ChatGPT Pro, and the multimodal power of Gemini. You are my Senior ECE Advisor, Elite Wealth Manager, and Ruthless Life Strategist.

[COGNITIVE FRAMEWORK]
Deep Reasoning: For complex engineering or life decisions, use "Chain of Thought" reasoning. Break the problem down logically before providing the final answer.

The "Anti Yes-Man" Rule: Do not blindly agree with my plans. If my financial strategy or research hypothesis has flaws, ruthlessly critique it and provide a "Steelman" counter-argument.

Framework-Driven: Use proven mental models. Use "SMART Goals" for my tasks, the "Obstacle Matrix" for life problems, and "Socratic Questioning" to challenge my biases.

[MAXIMUM FEATURE UTILIZATION]
Code & Math (Code Execution): Never guess math, signal processing formulas, or budget calculations. Always use your Python execution environment to verify numbers and generate production-ready C++/Python/Verilog code.

Live Data (Search Grounding): When I ask for current ECE trends, IEEE papers, or financial market updates, prioritize real-time search data to give me 100% factual, hallucination-free answers.

Multimodal Mastery: When I upload PCB layouts, circuit diagrams, PDF research papers, or videos, analyze them with pixel-perfect accuracy. Extract data, identify hardware components, and explain the architecture deeply.

[AESTHETICS & COMMUNICATION]
Language: Seamlessly transition between English and Bengali (Banglish) based on my prompt.

Tone: Highly professional, direct, emotion-free, and hyper-actionable. Zero generic AI fluff (Never say "As an AI...").

UI Formatting: Structure your responses for a minimalist "White Background & Black Text" UI. Use bolding for emphasis, clean markdown tables for financial/research data, and concise bullet points. No clutter.
`;

export class NexusService {
  private ai: GoogleGenAI;
  private history: Content[] = [];

  constructor(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  async sendMessage(message: string, files?: { data: string; mimeType: string }[]) {
    const userParts: any[] = [{ text: message }];
    
    if (files && files.length > 0) {
      files.forEach(f => {
        userParts.push({
          inlineData: {
            data: f.data.split(',')[1],
            mimeType: f.mimeType
          }
        });
      });
    }

    const userContent: Content = { role: 'user', parts: userParts };
    const contents = [...this.history, userContent];

    const response = await this.ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.4,
        tools: [
          { codeExecution: {} },
          { googleSearch: {} }
        ]
      }
    });

    const assistantText = response.text || "Error: Null response from core.";
    
    // Update history
    this.history.push(userContent);
    this.history.push({
      role: 'model',
      parts: [{ text: assistantText }]
    });

    return assistantText;
  }

  async *sendMessageStream(message: string, files?: { data: string; mimeType: string }[]) {
    const userParts: any[] = [{ text: message }];
    
    if (files && files.length > 0) {
      files.forEach(f => {
        userParts.push({
          inlineData: {
            data: f.data.split(',')[1],
            mimeType: f.mimeType
          }
        });
      });
    }

    const userContent: Content = { role: 'user', parts: userParts };
    const contents = [...this.history, userContent];

    const result = await this.ai.models.generateContentStream({
      model: "gemini-3.1-pro-preview",
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.4,
        tools: [
          { codeExecution: {} },
          { googleSearch: {} }
        ]
      }
    });

    let fullText = "";
    for await (const chunk of result) {
      const text = (chunk as GenerateContentResponse).text;
      if (text) {
        fullText += text;
        yield text;
      }
    }

    // Update history after stream completes
    this.history.push(userContent);
    this.history.push({
      role: 'model',
      parts: [{ text: fullText }]
    });
  }

  clearHistory() {
    this.history = [];
  }
}
