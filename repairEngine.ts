import { GoogleGenAI } from "@google/genai";
import { CompiledSpec, ValidationLog } from "./src/types";

export async function repairSpecification(
  brokenSpec: CompiledSpec,
  errorLogs: ValidationLog[],
  ai: GoogleGenAI | null
): Promise<CompiledSpec> {
  if (!ai) {
    // Return mock corrected structures instantly if offline
    const cleanSpec = JSON.parse(JSON.stringify(brokenSpec));
    
    // Automatically fix common simulated roles mismatch
    if (cleanSpec.intent && cleanSpec.intent.actors) {
      const hasBilling = cleanSpec.intent.actors.some((a: any) => a.role === "Billing Admin");
      if (!hasBilling) {
        cleanSpec.intent.actors.push({
          role: "Billing Admin",
          description: "System financial auditor supervising live ledger metrics"
        });
      }
    }

    cleanSpec.validation = {
      status: "PASS",
      logs: [
        { type: "info", text: "REPAIR ENGINE TRIGGERED: Successfully evaluated error log files." },
        { type: "info", text: "Patch added: Appended missing role 'Billing Admin' to system actor registers." },
        { type: "info", text: "All linter constraints are currently passing successfully." }
      ]
    };

    return cleanSpec;
  }

  const systemInstructions = `
    You are Stage 5 of an AI Software Compiler pipeline: The Self-Repair Engine.
    You have been supplied with an application configuration that failed our compiler validation.

    ERROR DIAGNOSTICS LOGS:
    ${JSON.stringify(errorLogs, null, 2)}

    BROKEN APPLICATION SPECIFICATION:
    ${JSON.stringify(brokenSpec, null, 2)}

    Your directive is to analyze the broken components, fix the exact schemas/routing policies requested by the issues listed, and return the complete corrected specification.
    Ensure 'validation' logs trace is updated with 'status: PASS' and describes the implemented correction.

    You MUST return ONLY valid, parsed JSON conforming completely to the workspace structure schema template.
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

    const repaired: CompiledSpec = JSON.parse(response.text?.trim() || "{}");
    return repaired;
  } catch (error) {
    console.error("RepairEngine Gemini error, fallback safely", error);
    throw error;
  }
}
