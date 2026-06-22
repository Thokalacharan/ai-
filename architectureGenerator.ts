import { GoogleGenAI } from "@google/genai";
import { IntentSpec, ArchitectureSpec } from "./src/types";

export async function generateArchitecture(
  intent: IntentSpec,
  ai: GoogleGenAI | null
): Promise<ArchitectureSpec> {
  if (!ai) {
    // Elegant fallback simulation
    const screens = [
      {
        id: "scr-dashboard",
        name: "Insights Board",
        route: "/dashboard",
        roleAccess: intent.actors.map(a => a.role),
        components: [
          { type: "KPICards", title: "Overview Telemetry Metrics", props: { cards: ["active_users", "revenue"] } },
          { type: "RevenueChart", title: "Velocity Performance", props: {} }
        ]
      }
    ];

    if (intent.integrations.payments !== "None") {
      screens.push({
        id: "scr-billing",
        name: "Invoices Register",
        route: "/billing",
        roleAccess: [intent.actors[0]?.role || "Admin"],
        components: [
          { type: "InvoiceList", title: "Live Subscription Logs", props: {} }
        ]
      });
    }

    return {
      screens,
      apis: [
        { path: "/api/v1/auth/login", method: "POST", desc: "Authenticates users securely" },
        { path: "/api/v1/telemetry", method: "GET", desc: "Downloads KPI values" }
      ],
      dependencies: [
        { name: "recharts", version: "^2.12.0", reason: "For metrics rendering visuals" },
        { name: "lucide-react", version: "^0.546.0", reason: "Visual line designs" }
      ]
    };
  }

  const systemInstructions = `
    You are Stage 2 of an AI Software Compiler pipeline: The Architecture Generator.
    You take a compiled Intent specification and map it into real frontend-routing screens, dynamic UI elements, API endpoints, and raw NPM packages.

    Intent data to compile: ${JSON.stringify(intent, null, 2)}

    You MUST return JSON matching this exact structure:
    {
      "screens": [
        {
          "id": "eg: scr-dashboard",
          "name": "Screen display name",
          "route": "Frontend slug path (e.g. /dashboard)",
          "roleAccess": ["List of role names authorized to view this screen, must match roles specified in intent"],
          "components": [
            {
              "type": "Can be strictly one of: KPICards, ContactTable, AddContactModal, KanbanBoard, InvoiceList, RevenueChart, TaskBoard",
              "title": "Human heading description",
              "props": {}
            }
          ]
        }
      ],
      "apis": [
        {
          "path": "Server route string",
          "method": "GET, POST, PATCH or DELETE",
          "desc": "Short functional detail of endpoint"
        }
      ],
      "dependencies": [
        {
          "name": "NPM package name",
          "version": "Semver version code",
          "reason": "Why the component requires this package"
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

    const parsed: ArchitectureSpec = JSON.parse(response.text?.trim() || "{}");
    return parsed;
  } catch (error) {
    console.warn("ArchitectureGenerator Gemini error, employing static fallback", error);
    throw error;
  }
}
