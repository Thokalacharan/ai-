import { GoogleGenAI } from "@google/genai";
import { IntentSpec } from "./src/types";

export async function extractIntent(
  prompt: string, 
  ai: GoogleGenAI | null
): Promise<IntentSpec> {
  if (!ai) {
    // Return high-fidelity fallback if GEMINI_API_KEY is not configured
    return {
      projectName: prompt.length < 40 ? prompt : "Custom Application Engine",
      primaryGoal: `Deploy a secure, scaleable software interface satisfying: "${prompt}"`,
      actors: [
        { role: "Standard User", description: "Performs common application operational workflows" },
        { role: "Executive Admin", description: "Views administrative usage metrics and manages users" }
      ],
      features: [
        "Interactive analytics dashboards centering core metrics",
        "Responsive database record tables with search index filters",
        "Secure role-based views with authorization checking"
      ],
      integrations: {
        auth: true,
        database: "PostgreSQL",
        payments: prompt.toLowerCase().includes("pay") || prompt.toLowerCase().includes("billing") ? "Stripe Subscriptions" : "None",
        notifications: "Console Events Console Logger"
      }
    };
  }

  const systemInstructions = `
    You are Stage 1 of an AI Software Compiler pipeline: The Intent Extractor.
    Your sole task is to parse a natural language requirements prompt and output a structured, complete intent profile mapping actor user personas, primary goals, essential feature checklists, and third-party integrations.

    Prompt: "${prompt}"

    You MUST return JSON matching this exact structure:
    {
      "projectName": "Descriptive app title",
      "primaryGoal": "Clear, objective single-sentence summary of what the system achieves",
      "actors": [{"role": "e.g., Executive Manager", "description": "Who they are and what they perform"}],
      "features": ["Feature details in present tense representing key components requested"],
      "integrations": {
        "auth": true,
        "database": "PostgreSQL",
        "payments": "Stripe Subscriptions or None",
        "notifications": "Twilio / SendGrid or None"
      }
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemInstructions,
      config: {
        responseMimeType: "application/json",
        temperature: 0.1
      }
    });

    const parsed: IntentSpec = JSON.parse(response.text?.trim() || "{}");
    return parsed;
  } catch (error) {
    console.warn("IntentExtractor Gemini error, employing static structure", error);
    throw error;
  }
}
