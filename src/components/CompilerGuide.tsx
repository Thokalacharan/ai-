import React, { useState } from "react";
import { 
  FolderTree, 
  Layers, 
  Server, 
  Cpu, 
  Settings, 
  ShieldCheck, 
  Wrench, 
  Play, 
  BarChart, 
  CloudLightning, 
  Terminal, 
  Code 
} from "lucide-react";

export default function CompilerGuide() {
  const [activeSection, setActiveSection] = useState<number>(0);

  const sections = [
    {
      title: "1. Folder Structure",
      icon: <FolderTree className="w-5 h-5" />,
      subtitle: "Simplifying file layout for rapid 2-day developer turnaround",
      content: (
        <div className="space-y-4 text-slate-300">
          <p>
            For a student assignment, avoid complex nesting. Keep files flat and highly separated by concerns.
          </p>
          <div className="p-4 bg-slate-950 font-mono text-xs rounded-xl border border-slate-800 text-emerald-400 overflow-x-auto whitespace-pre">
{`compiler-app/
├── package.json              # Project dependencies & startup scripts
├── server.js                 # Unified Express + Vite proxy gateway
├── .env.example              # Secret variables configuration template
├── src/
│   ├── main.tsx              # React mounting loader
│   ├── App.tsx               # Main layout and screen controller
│   ├── types.ts              # Unified compiler TypeScript structures
│   └── components/
│       ├── PipelineTabs.tsx  # Extracted steps inspector & logging sandbox
│       ├── GuideCard.tsx     # Student task guide visual component
│       └── Simulator.tsx     # Live interactive prototype renderer`}
          </div>
          <div className="p-3 bg-indigo-950/40 rounded-lg border border-indigo-900/60 text-slate-300 text-sm">
            <strong>💡 Pro-tip:</strong> Having types declared in a single <code className="text-pink-400">types.ts</code> file avoids cyclic imports and keeps the codebase incredibly robust while changing pipeline parameters.
          </div>
        </div>
      )
    },
    {
      title: "2. Frontend Architecture",
      icon: <Layers className="w-5 h-5" />,
      subtitle: "Event-based interactive telemetry state management",
      content: (
        <div className="space-y-4 text-slate-300">
          <p>
            The frontend uses single-directional state flow. The compilation pipeline resides in App state, allowing live visualization of step-by-step progress.
          </p>
          <div className="relative border border-slate-800 rounded-xl overflow-hidden bg-slate-900/80 p-5 space-y-3">
            <h4 className="text-white font-semibold flex items-center gap-2">
              <Code className="text-emerald-400 w-4 h-4" /> Data Flow Pipeline
            </h4>
            <div className="flex flex-col md:flex-row items-center justify-between text-xs gap-3 p-3 bg-slate-950 rounded-lg text-center">
              <div className="p-2.5 bg-indigo-900/40 rounded border border-indigo-800 w-full md:w-1/4">
                <span className="font-semibold block text-indigo-300">1. User Inputs Requirements</span>
                <span className="text-slate-400 text-[10px]">Natural Language prompt</span>
              </div>
              <div className="hidden md:block text-slate-500">➜</div>
              <div className="p-2.5 bg-violet-900/40 rounded border border-violet-800 w-full md:w-1/4">
                <span className="font-semibold block text-violet-300">2. Express Proxy Endpoint</span>
                <span className="text-slate-400 text-[10px]">Validates payload, forwards safely</span>
              </div>
              <div className="hidden md:block text-slate-500">➜</div>
              <div className="p-2.5 bg-teal-900/40 rounded border border-teal-800 w-full md:w-1/4">
                <span className="font-semibold block text-teal-300">3. Gemini 3.5 AI Engine</span>
                <span className="text-slate-400 text-[10px]">Extracts structured JSON</span>
              </div>
            </div>
            <p className="text-sm">
              Use standard React hooks (<code className="text-emerald-400">useState</code>, <code className="text-emerald-400">useTransition</code>) to manage loading stages, showing continuous, interactive logs as the server executes individual phases.
            </p>
          </div>
        </div>
      )
    },
    {
      title: "3. Backend Architecture",
      icon: <Server className="w-5 h-5" />,
      subtitle: "Secure server-side API proxy routing with Node.js & Express",
      content: (
        <div className="space-y-4 text-slate-300">
          <p>
            <strong>Crucial Rule:</strong> Never call the Gemini API from the client! We implement a secure server-side Express proxy that:
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-sm pl-2">
            <li>Shields the <code className="text-indigo-300">GEMINI_API_KEY</code> completely from the browser.</li>
            <li>Enables strict validation rules before requesting AI generations.</li>
            <li>Bundles production-ready responses cleanly utilizing Vite's native middlewares.</li>
          </ul>
          <div className="p-4 bg-slate-950 text-emerald-400 font-mono text-xs rounded-xl border border-slate-800 overflow-x-auto max-h-[300px]">
{`// Express API Setup Example
import express from "express";
import { GoogleGenAI } from "@google/genai";

const app = express();
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post("/api/compile", async (req, res) => {
  try {
    const { prompt } = req.body;
    // Call Gemini with strict structured JSON output rules
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Translate prompt into software configurations...",
    });
    res.json({ success: true, result: JSON.parse(response.text) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});`}
          </div>
        </div>
      )
    },
    {
      title: "4. API Endpoints",
      icon: <Settings className="w-5 h-5" />,
      subtitle: "REST API routes serving structured application compiling payloads",
      content: (
        <div className="space-y-4 text-slate-300">
          <p>
            An MVP requires only two highly specified REST API endpoints to drive the compiling pipeline and repair engine.
          </p>
          <table className="w-full text-left text-xs border-collapse rounded-lg overflow-hidden border border-slate-800">
            <thead>
              <tr className="bg-slate-900 border-b border-slate-800 text-slate-200">
                <th className="p-3">Endpoint</th>
                <th className="p-3">HTTP Method</th>
                <th className="p-3">Payload Request</th>
                <th className="p-3">Response Output</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              <tr>
                <td className="p-3 font-mono text-indigo-400 text-nowrap">/api/compile</td>
                <td className="p-3 font-semibold text-emerald-400">POST</td>
                <td className="p-3 text-slate-400">{"{ prompt: string }"}</td>
                <td className="p-3 text-slate-400">Structured application setup JSON (Screens, Schema, Mock Data)</td>
              </tr>
              <tr>
                <td className="p-3 font-mono text-indigo-400 text-nowrap">/api/repair</td>
                <td className="p-3 font-semibold text-amber-400">POST</td>
                <td className="p-3 text-slate-400">{"{ erroneousSpec: JSON, errorLogs: array }"}</td>
                <td className="p-3 text-slate-400">Refactored clean JSON with resolved validation errors</td>
              </tr>
            </tbody>
          </table>
        </div>
      )
    },
    {
      title: "5. Intent Extraction Logic",
      icon: <Cpu className="w-5 h-5" />,
      subtitle: "Converting ambiguous user stories to core behavioral specs",
      content: (
        <div className="space-y-4 text-slate-300">
          <p>
            <strong>Intent Extraction</strong> parses natural language to extract core entities (Actors, Features, and Integrations).
          </p>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono space-y-2">
            <div className="text-zinc-500"># Input:</div>
            <div className="text-white">"I need an online team task tracker with login. Admin can create projects. Users can mark tasks done."</div>
            <div className="text-zinc-500 mt-2">➜ AI Intent Output JSON:</div>
            <div className="text-emerald-400">
{`{
  "projectName": "Team Task Tracker",
  "actors": [
    { "role": "Admin", "description": "Creates projects and assigns tasks" },
    { "role": "User", "description": "Marks tasks as completed" }
  ],
  "integrations": { "auth": true, "database": "PostgreSQL", "payments": "None" }
}`}
            </div>
          </div>
        </div>
      )
    },
    {
      title: "6. Architecture Generation",
      icon: <Layers className="w-5 h-5" />,
      subtitle: "Map layout routing and screen components to user roles",
      content: (
        <div className="space-y-4 text-slate-300">
          <p>
            Generates the layout routing structure. Each screen contains authorization roles and dynamic widgets mapped to logical endpoints.
          </p>
          <div className="p-4 bg-slate-950 font-mono text-xs rounded-xl border border-slate-800 text-purple-300">
{`"architecture": {
  "screens": [
    {
      "id": "scr-tasks",
      "name": "Project Dashboard",
      "route": "/tasks",
      "roleAccess": ["Admin", "User"],
      "components": [
        { "type": "KPICards", "title": "Overall Progress", "props": { "metrics": ["completed_tasks", "pending"] } },
        { "type": "TaskBoard", "title": "My Task Kanban", "props": { "dragDrop": true } }
      ]
    }
  ]
}`}
          </div>
        </div>
      )
    },
    {
      title: "7. Schema Generation Logic",
      icon: <Terminal className="w-5 h-5" />,
      subtitle: "Synthesizing clean relational SQL schema structures",
      content: (
        <div className="space-y-4 text-slate-300">
          <p>
            Translates screens data requirements into relational SQL schema tables. Generates table names, column constraints, database foreign key relations, and custom data-type bindings.
          </p>
          <div className="p-4 bg-slate-950 font-mono text-xs rounded-xl border border-slate-800 text-blue-300">
{`"schema": {
  "tables": [
    {
      "name": "tasks",
      "primaryKey": "id",
      "fields": [
        { "name": "id", "type": "UUID", "constraints": ["PRIMARY_KEY", "NOT_NULL"] },
        { "name": "title", "type": "VARCHAR(255)", "constraints": ["NOT_NULL"] },
        { "name": "status", "type": "VARCHAR(50)", "constraints": ["NOT_NULL"] },
        { "name": "assigned_user_id", "type": "UUID", "constraints": ["FOREIGN_KEY_USERS"] }
      ]
    }
  ],
  "relations": [
    { "from": "tasks.assigned_user_id", "to": "users.id", "relationType": "MANY_TO_ONE" }
  ]
}`}
          </div>
        </div>
      )
    },
    {
      title: "8. Validation Engine Design",
      icon: <ShieldCheck className="w-5 h-5" />,
      subtitle: "Linter rules asserting architectural compliance and safety",
      content: (
        <div className="space-y-3 text-slate-300">
          <p>
            The Validation Engine behaves like a static software linter, asserting logical code correctness on generated specs:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2 text-xs">
            <div className="p-3 bg-red-950/30 rounded border border-red-900/50 space-y-1">
              <span className="font-bold text-red-300 block">✖ Database Integrity Validation</span>
              <p className="text-slate-400">Checks if any component uses a column name or entity missing in the generated Database Schema tables.</p>
            </div>
            <div className="p-3 bg-red-950/30 rounded border border-red-900/50 space-y-1">
              <span className="font-bold text-red-300 block">✖ Screen Security Authorization</span>
              <p className="text-slate-400">Ensures that every defined screen matches at least one credentialed user actor role defined in Stage 1 intents.</p>
            </div>
            <div className="p-3 bg-red-950/30 rounded border border-red-900/50 space-y-1">
              <span className="font-bold text-red-300 block">✖ Missing Primary Keys</span>
              <p className="text-slate-400">Verifies that every compiled database table has an associated valid primary_key reference field.</p>
            </div>
            <div className="p-3 bg-emerald-950/30 rounded border border-emerald-900/50 space-y-1">
              <span className="font-bold text-emerald-300 block">✔ PASS status</span>
              <p className="text-slate-400">If all validation constraints register zero active error logs, the compilation pipeline proceeds into Runtime Simulation.</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "9. Repair Engine Design",
      icon: <Wrench className="w-5 h-5" />,
      subtitle: "Autonomous self-repair agent resolving validation warnings",
      content: (
        <div className="space-y-4 text-slate-300">
          <p>
            When Validation detects an issue, the <strong>Self-Repair Engine</strong> is triggered. Instead of crashing, the compilation context (broken specification + validation error logs) is fed directly to Gemini to correct the errors.
          </p>
          <div className="p-4 bg-slate-950 font-mono text-[11px] rounded-xl border border-slate-800 text-amber-300 relative">
            <span className="absolute top-2 right-2 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-sans font-bold">Auto Repair workflow</span>
{`// Corrective prompt fed back to AI Client
const correctionPrompt = \`
  Resolve error log: "\${errorLogs.join('\\n')}"
  Correct broken JSON specification: \${JSON.stringify(brokenJson)}
  Return ONLY the corrected parseable JSON spec!
\`;`}
          </div>
          <p className="text-sm">
            This creates an elegant closed-loop auto-healing ecosystem, demonstrating high software-engineering architecture capability for your assignment!
          </p>
        </div>
      )
    },
    {
      title: "10. Runtime Simulation Design",
      icon: <Play className="w-5 h-5" />,
      subtitle: "Compiling code specs directly into dynamic interactive mockups",
      content: (
        <div className="space-y-4 text-slate-300">
          <p>
            Rather than trying to spin up real sandboxed containers (which takes hours), use <strong>Dynamic Canvas Mockups</strong>. Create clean, pre-built component maps in React.
          </p>
          <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800 space-y-2 text-sm text-slate-300">
            <h4 className="text-white font-semibold">Standard UI Component Map Mapping:</h4>
            <ul className="list-disc list-inside col-span-2 space-y-1 pl-1 text-xs">
              <li><code className="text-indigo-300">"KPICards"</code> ➜ Maps to responsive KPI stat widgets showing dynamic, calculated database numbers.</li>
              <li><code className="text-indigo-300">"ContactTable"</code> ➜ Maps to an interactive searchable records index with fully functioning state insertion.</li>
              <li><code className="text-indigo-300">"TaskBoard"</code> ➜ Maps to a draggable visual board for complete visual validation.</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      title: "11. Metrics Collection",
      icon: <BarChart className="w-5 h-5" />,
      subtitle: "Measuring resource consumption, request latencies, and token costs",
      content: (
        <div className="space-y-4 text-slate-300">
          <p>
            To evaluate the compiler, implement telemetry logging on both backend and frontend:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-slate-950 rounded border border-slate-800">
              <span className="text-indigo-300 font-bold block">Latency (ms)</span>
              <p className="text-slate-400 mt-1">Measures the absolute time between sending a requirements prompt and receiving structured specs.</p>
            </div>
            <div className="p-3 bg-slate-950 rounded border border-slate-800">
              <span className="text-indigo-300 font-bold block">Token Estimation</span>
              <p className="text-slate-400 mt-1">Estimates the model prompt token footprint based on string length to optimize API expense.</p>
            </div>
            <div className="p-3 bg-slate-950 rounded border border-slate-800">
              <span className="text-indigo-300 font-bold block">Repair Iterations</span>
              <p className="text-slate-400 mt-1">Tracks how many loops are needed for the AI Self-Repair engine to resolve compiler complaints.</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "12. Deployment Strategy",
      icon: <CloudLightning className="w-5 h-5" />,
      subtitle: "Compiling static assets & packing the backend container cleanly",
      content: (
        <div className="space-y-4 text-slate-300">
          <p>
            To deploy the application securely, separate static client compilation from Node.js backend execution.
          </p>
          <div className="space-y-2 text-sm">
            <h4 className="text-white font-semibold">1. Production Build step:</h4>
            <p className="text-slate-400 text-xs text-balance">
              Compile static assets (e.g., using <code className="text-indigo-300">vite build</code>), and compile the backend TypeScript server cleanly into a bundled build using esbuild.
            </p>
            <h4 className="text-white font-semibold">2. Production Host environment:</h4>
            <p className="text-slate-400 text-xs">
              Pack the application inside a lightweight Node Docker container, exposing only port 3000 where our customized Express app manages API routes and proxies static web layouts securely.
            </p>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4">
      {/* Tab select side-nav */}
      <div className="lg:col-span-4 space-y-2">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2 mb-3">
          12-Module MVP Assignment Specifications
        </h3>
        <div className="space-y-1">
          {sections.map((sec, idx) => (
            <button
              key={idx}
              onClick={() => setActiveSection(idx)}
              className={`w-full text-left p-3 rounded-lg flex items-center gap-3 transition-all border ${
                activeSection === idx 
                  ? "bg-indigo-600/15 border-indigo-500/50 text-white shadow-sm shadow-indigo-500/5" 
                  : "bg-slate-900/60 border-transparent hover:border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              <div className={activeSection === idx ? "text-indigo-400" : "text-slate-500"}>
                {sec.icon}
              </div>
              <span className="text-xs font-medium truncate">{sec.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Guide active view */}
      <div className="lg:col-span-8 bg-slate-900/40 rounded-xl border border-slate-800 p-6 space-y-4 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
              {sections[activeSection].icon}
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {sections[activeSection].title}
              </h2>
              <p className="text-xs text-slate-400 font-medium">
                {sections[activeSection].subtitle}
              </p>
            </div>
          </div>
          
          <hr className="border-slate-800 my-2" />

          <div className="pt-2">
            {sections[activeSection].content}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300 bg-slate-900/30 p-3.5 rounded-lg">
          <div>
            <span className="text-slate-400 font-semibold block">2-Day Build Order suggestion:</span>
            <span>Day 1 (Items 1-6) ➜ Day 2 (Items 7-12)</span>
          </div>
          <span className="text-[10px] text-emerald-400 border border-emerald-400/20 bg-emerald-400/5 px-2.5 py-1 rounded-full font-mono uppercase tracking-wider font-semibold">
            Assignment Approved
          </span>
        </div>
      </div>
    </div>
  );
}
