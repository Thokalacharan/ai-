import { GoogleGenAI } from "@google/genai";
import { IntentSpec, SimulationSpec } from "./src/types";

export async function synthesizeSimulationData(
  intent: IntentSpec,
  ai: GoogleGenAI | null
): Promise<SimulationSpec> {
  if (!ai) {
    // Elegant fallback simulation values
    return {
      contacts: [
        { id: "1", name: "Sarah Connor", company: "Cyberdyne Systems", email: "s.connor@cyberdyne.io", stage: "Lead", revenue_potential: 15400 },
        { id: "2", name: "Tony Stark", company: "Stark Industries", email: "tony@stark.com", stage: "Demo Scheduled", revenue_potential: 245000 },
        { id: "3", name: "Bruce Wayne", company: "Wayne Enterprises", email: "bruce@wayne.tech", stage: "Proposal Sent", revenue_potential: 120000 }
      ],
      pipelineStats: {
        leadCount: 8,
        demoScheduled: 4,
        proposalSent: 5,
        contractSigned: 11,
        totalPipelineRevenue: 380400
      },
      invoices: [
        { id: "INV-001", client: "Stark Industries", amount: 15000, status: "paid", date: "2026-06-18" },
        { id: "INV-002", client: "Wayne Enterprises", amount: 8500, status: "pending", date: "2026-06-20" }
      ]
    };
  }

  const systemInstructions = `
    You are Stage 6 of an AI Software Compiler pipeline: The Runtime Simulation Seed Synthesizer.
    Your task is to review the user requirements intent and produce highly-realistic mock databases tailored to those specs.

    Project details: ${JSON.stringify(intent, null, 2)}

    You MUST return JSON matching this exact structure:
    {
      "contacts": [
        {
          "id": "Numeric sequence string",
          "name": "Standard real-sounding human name matching domain",
          "company": "Company business name",
          "email": "Valid structure email matching person",
          "stage": "Can be strictly one of: Lead, Demo Scheduled, Proposal Sent, Contract",
          "revenue_potential": 5000
        }
      ],
      "pipelineStats": {
        "leadCount": 12,
        "demoScheduled": 4,
        "proposalSent": 5,
        "contractSigned": 9,
        "totalPipelineRevenue": 150000
      },
      "invoices": [
        {
          "id": "INV-xxx format",
          "client": "Company name representation",
          "amount": 4000,
          "status": "paid, pending or overdue",
          "date": "2026-06-xx format string"
        }
      ]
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

    const parsed: SimulationSpec = JSON.parse(response.text?.trim() || "{}");
    return parsed;
  } catch (error) {
    console.warn("Simulation Synthesizer Gemini error, serving fallback", error);
    throw error;
  }
}
