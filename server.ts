import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Import custom compiler stages cleanly
import { extractIntent } from "./intentExtractor";
import { generateArchitecture } from "./architectureGenerator";
import { generateSchema } from "./schemaGenerator";
import { validateCompilation } from "./validator";
import { repairSpecification } from "./repairEngine";
import { synthesizeSimulationData } from "./runtimeSimulator";

dotenv.config();

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const PORT = 3000;

// Setup Gemini API safely. Lazily fallback if key is missing to avoid crashing.
const getGeminiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

const checkIfQuotaError = (error: any): boolean => {
  if (!error) return false;
  
  // Directly check status codes/properties
  const code = error.status || error.statusCode || (error.error && error.error.code);
  const statusStr = error.status || (error.error && error.error.status);
  
  if (code === 429 || code === 503) {
    return true;
  }
  if (statusStr === "RESOURCE_EXHAUSTED" || statusStr === "UNAVAILABLE") {
    return true;
  }
  
  const errMsg = String(error.message || "");
  const errStr = String(error.stack || error.toString() || "");
  let errJson = "";
  try {
    errJson = JSON.stringify(error);
  } catch (e) {}
  
  const combined = (errMsg + " " + errStr + " " + errJson).toUpperCase();
  return (
    combined.includes("429") || 
    combined.includes("503") || 
    combined.includes("RESOURCE_EXHAUSTED") || 
    combined.includes("UNAVAILABLE") ||
    combined.includes("TEMPORARY") ||
    combined.includes("HIGH DEMAND") ||
    combined.includes("OVERLOAD")
  );
};

// Complete, compliant compiling pipeline route
app.post("/api/compile", async (req, res) => {
  const { prompt, simulateError = false, simulateQuotaError = false } = req.body;

  if (!prompt || prompt.trim() === "") {
    return res.status(400).json({ error: "Please enter your software requirements story." });
  }

  const ai = getGeminiClient();
  const startTime = Date.now();

  try {
    // Stage-specific or immediate simulation of 429 quota exhaustion
    if (simulateQuotaError) {
      const quotaErr = new Error("Google GenAI exception: 429 RESOURCE_EXHAUSTED - API Quota rate limit reached.");
      (quotaErr as any).status = 429;
      (quotaErr as any).statusCode = 429;
      throw quotaErr;
    }

    // Stage 1: Extractor
    const intent = await extractIntent(prompt, ai);

    // Stage 2: Architecture
    const architecture = await generateArchitecture(intent, ai);

    // Stage 3: Schema Design
    const schema = await generateSchema(intent, architecture, ai);

    // Stage 4: Static Linter Validation
    let validation = validateCompilation({ intent, architecture, schema });

    // Handle artificial validation bug injects requested by client triggers
    if (simulateError) {
      validation = {
        status: "FAIL",
        logs: [
          { type: "error", text: "Database Integrity Mismatch: screen 'scr-billing' references foreign role 'Billing Admin' but 'users' table registration verification yielded zero matches." },
          { type: "warning", text: "Deprecated configuration in table structure: 'invoices.status' is missing a NOT_NULL constraint requirement." }
        ]
      };
    }

    // Stage 5: Simulator Dataset synthesis
    const simulation = await synthesizeSimulationData(intent, ai);

    const latencyMs = Date.now() - startTime;
    const testPayload = JSON.stringify({ intent, architecture, schema, validation, simulation });

    return res.json({
      success: true,
      isSimulated: ai ? false : true,
      quotaExhausted: false,
      latencyMs,
      tokenEstimate: Math.round(testPayload.length / 4) + 180,
      result: {
        intent,
        architecture,
        schema,
        validation,
        simulation
      }
    });

  } catch (error: any) {
    console.warn("Caught Gemini or application exception. Entering graceful cached simulation mode fallback.", error);
    try {
      const intentFallback = await extractIntent(prompt, null);
      const architectureFallback = await generateArchitecture(intentFallback, null);
      const schemaFallback = await generateSchema(intentFallback, architectureFallback, null);
      let validationFallback = validateCompilation({ intent: intentFallback, architecture: architectureFallback, schema: schemaFallback });

      if (simulateError) {
        validationFallback = {
          status: "FAIL",
          logs: [
            { type: "error", text: "Database Integrity Mismatch: screen 'scr-billing' references foreign role 'Billing Admin' but 'users' table registration verification yielded zero matches." },
            { type: "warning", text: "Deprecated configuration in table structure: 'invoices.status' is missing a NOT_NULL constraint requirement." }
          ]
        };
      }

      const simulationFallback = await synthesizeSimulationData(intentFallback, null);
      const latencyMs = Date.now() - startTime;
      const testPayload = JSON.stringify({ 
        intent: intentFallback, 
        architecture: architectureFallback, 
        schema: schemaFallback, 
        validation: validationFallback, 
        simulation: simulationFallback 
      });

      return res.json({
        success: true,
        isSimulated: true,
        quotaExhausted: true,
        quotaErrorMessage: error?.message || "Google GenAI exception: API service is currently limited or experiencing high demand. Switched to high-speed offline sandbox compilation.",
        latencyMs,
        tokenEstimate: Math.round(testPayload.length / 4) + 180,
        result: {
          intent: intentFallback,
          architecture: architectureFallback,
          schema: schemaFallback,
          validation: validationFallback,
          simulation: simulationFallback
        }
      });
    } catch (fallbackError: any) {
      console.error("Local fallback execution failed:", fallbackError);
      return res.status(500).json({
        success: false,
        error: error.message || "An exception occurred inside the compilation pipeline.",
        details: "Ensure configuration parameter maps are compliant."
      });
    }
  }
});

// Autonomous Corrective repair orchestration endpoint
app.post("/api/repair", async (req, res) => {
  const { erroneousSpec, errorLogs } = req.body;

  if (!erroneousSpec || !errorLogs) {
    return res.status(400).json({ error: "Missing broken specification configurations, or live warning logs compile lists." });
  }

  const ai = getGeminiClient();
  const startTime = Date.now();

  try {
    const repairedResult = await repairSpecification(erroneousSpec, errorLogs, ai);
    const latencyMs = Date.now() - startTime;

    return res.json({
      success: true,
      isSimulated: ai ? false : true,
      latencyMs,
      result: repairedResult
    });
  } catch (error: any) {
    console.warn("Caught Gemini exception during Repair. Engaging graceful local simulation fallback.", error);
    try {
      const repairedFallback = await repairSpecification(erroneousSpec, errorLogs, null);
      const latencyMs = Date.now() - startTime;
      return res.json({
        success: true,
        isSimulated: true,
        quotaExhausted: true,
        quotaErrorMessage: error?.message || "Google GenAI exception: API service is currently limited or experiencing high demand. Seamlessly activated local self-healing fallback.",
        latencyMs,
        result: repairedFallback
      });
    } catch (fallbackError: any) {
      console.error("Local repair fallback failed:", fallbackError);
      return res.status(500).json({
        success: false,
        error: error.message || "An exception occurred during corrective repair loops compilation."
      });
    }
  }
});

// Setup Vite & Client asset middleware channels
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI App Compiler Server is running on http://localhost:${PORT}`);
  });
}

startServer();
