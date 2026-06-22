import React, { useState } from "react";
import { 
  CompiledSpec, 
  ValidationLog 
} from "../types";
import { 
  Compass, 
  Cpu, 
  Layers, 
  Database, 
  CheckCircle2, 
  AlertTriangle, 
  AlertOctagon, 
  Sparkles, 
  Wrench, 
  Code,
  Terminal,
  CpuIcon
} from "lucide-react";

interface PipelineProps {
  spec: CompiledSpec;
  isSimulated: boolean;
  latencyMs: number;
  tokenEstimate: number;
  onInjectedBug: () => void;
  onRepair: () => void;
  isRepairing: boolean;
}

export default function CompilerPipeline({
  spec,
  isSimulated,
  latencyMs,
  tokenEstimate,
  onInjectedBug,
  onRepair,
  isRepairing
}: PipelineProps) {
  const [activeTab, setActiveTab] = useState<"intent" | "architecture" | "schema" | "validation">("intent");
  const [showJsonDump, setShowJsonDump] = useState<boolean>(false);

  // Intent spec helpers
  const intent = spec.intent;
  const architecture = spec.architecture;
  const schema = spec.schema;
  const validation = spec.validation;

  return (
    <div className="bg-slate-900/60 rounded-xl border border-slate-800 backdrop-blur-md overflow-hidden">
      {/* Telemetry Stats Headers */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-widest block mb-0.5">Project Compiled</span>
          <span className="text-sm font-bold text-white block truncate">{intent?.projectName || "Custom Spec"}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-widest block mb-0.5">Execution Latency</span>
          <span className="text-sm font-bold text-emerald-400 block">{latencyMs} ms</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-widest block mb-0.5">Token Footprint</span>
          <span className="text-sm font-bold text-indigo-400 block">~{tokenEstimate} JSON tokens</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-widest block mb-0.5">Pipeline Status</span>
          <span className={`text-xs font-bold px-2 py-0.5 rounded border inline-block mt-1 ${
            validation?.status === "PASS" 
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
              : "bg-red-500/10 text-red-400 border-red-500/20 animate-pulse"
          }`}>
            {validation?.status === "PASS" ? "● COMPILE_PASS" : "▲ COMPILE_WARN"}
          </span>
        </div>
      </div>

      {/* Main Tabs Selection Navigation */}
      <div className="flex border-b border-slate-800 bg-slate-900/30 overflow-x-auto">
        <button
          onClick={() => setActiveTab("intent")}
          className={`flex-1 min-w-[120px] p-3 text-xs font-medium flex items-center justify-center gap-2 border-b-2 transition-all ${
            activeTab === "intent" 
              ? "border-indigo-500 text-white bg-indigo-500/5" 
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          1. Intent Extraction
        </button>
        <button
          onClick={() => setActiveTab("architecture")}
          className={`flex-1 min-w-[120px] p-3 text-xs font-medium flex items-center justify-center gap-2 border-b-2 transition-all ${
            activeTab === "architecture" 
              ? "border-indigo-500 text-white bg-indigo-500/5" 
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          2. Architecture
        </button>
        <button
          onClick={() => setActiveTab("schema")}
          className={`flex-1 min-w-[120px] p-3 text-xs font-medium flex items-center justify-center gap-2 border-b-2 transition-all ${
            activeTab === "schema" 
              ? "border-indigo-500 text-white bg-indigo-500/5" 
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          3. DB Schema
        </button>
        <button
          onClick={() => setActiveTab("validation")}
          className={`flex-1 min-w-[120px] p-3 text-xs font-medium flex items-center justify-center gap-2 border-b-2 transition-all ${
            activeTab === "validation" 
              ? "border-indigo-500 text-white bg-indigo-500/5" 
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Wrench className="w-3.5 h-3.5" />
          4-5. Validation & Repair
        </button>
      </div>

      {/* Tabs Content Screens */}
      <div className="p-5 min-h-[300px]">
        {/* TAB 1: INTENT EXTRACTION */}
        {activeTab === "intent" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1 bg-slate-900/35 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">Goal Description:</span>
                <p className="text-sm text-slate-200 font-medium">{intent?.primaryGoal || "Translate specification prompt."}</p>
              </div>
              <div className="space-y-1.5 bg-slate-900/35 p-4 rounded-xl border border-slate-850">
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold">System Actors / User Roles:</span>
                <div className="space-y-1.5">
                  {intent?.actors?.map((actor, idx) => (
                    <div key={idx} className="flex justify-between text-xs">
                      <span className="text-indigo-300 font-semibold">{actor.role}</span>
                      <span className="text-slate-400 text-right max-w-xs">{actor.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800">
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold block mb-2">Required Integrations:</span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-slate-950 rounded border border-slate-850 flex justify-between">
                    <span className="text-slate-400">User Login</span>
                    <span className={intent?.integrations?.auth ? "text-emerald-400 font-bold" : "text-amber-500"}>
                      {intent?.integrations?.auth ? "ENABLED" : "NONE"}
                    </span>
                  </div>
                  <div className="p-2 bg-slate-950 rounded border border-slate-850 flex justify-between">
                    <span className="text-slate-400">Database</span>
                    <span className="text-blue-300 font-semibold">{intent?.integrations?.database || "PostgreSQL"}</span>
                  </div>
                  <div className="p-2 bg-slate-950 rounded border border-slate-850 flex justify-between">
                    <span className="text-slate-400">Payments</span>
                    <span className="text-purple-300 truncate pl-2">{intent?.integrations?.payments || "None"}</span>
                  </div>
                  <div className="p-2 bg-slate-950 rounded border border-slate-850 flex justify-between">
                    <span className="text-slate-400">Alerts Server</span>
                    <span className="text-orange-300 truncate pl-1">{intent?.integrations?.notifications || "Console Log"}</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 space-y-1.5">
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold block mb-1">Generated Feature Set:</span>
                <ul className="text-xs text-slate-300 space-y-1 pl-2">
                  {intent?.features?.map((f, i) => (
                    <li key={i} className="list-disc list-inside hover:text-white transition-colors">{f}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ARCHITECTURE */}
        {activeTab === "architecture" && (
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Screen Routing & Component Tree</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {architecture?.screens?.map((scr, idx) => (
                <div key={idx} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center bg-slate-900 p-2 rounded-lg border border-slate-850">
                    <span className="text-xs font-bold text-white">{scr.name}</span>
                    <code className="text-[10px] bg-slate-950 border border-slate-800 px-2 py-0.5 rounded-full text-indigo-300 font-mono">
                      {scr.route}
                    </code>
                  </div>
                  <div className="flex flex-wrap gap-1 text-[10px]">
                    <span className="text-slate-400 font-medium py-0.5">Role Access: </span>
                    {scr.roleAccess?.map((r, rIdx) => (
                      <span key={rIdx} className="bg-transparent text-slate-300 border border-slate-800 px-2 py-0.5 rounded-full">{r}</span>
                    ))}
                  </div>
                  <div className="space-y-1 mt-2">
                    <span className="text-[10px] text-slate-500 font-semibold block uppercase">Attached Interface Blocks:</span>
                    <div className="space-y-1">
                      {scr.components?.map((comp, cIdx) => (
                        <div key={cIdx} className="text-xs bg-slate-900 p-1.5 rounded flex items-center justify-between text-slate-300">
                          <span className="font-semibold">{comp.title}</span>
                          <code className="text-[10px] text-emerald-400">{comp.type}</code>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex justify-between items-center text-xs text-slate-400">
              <span>NPM Dependencies declared count: <strong className="text-white">{(architecture?.dependencies || []).length}</strong></span>
              <div className="flex gap-2">
                {architecture?.dependencies?.slice(0, 3).map((dep, dIdx) => (
                  <span key={dIdx} className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-[10px] text-indigo-300 font-mono">
                    {dep.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SCHEMAS & RELATIONSHIPS */}
        {activeTab === "schema" && (
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Relational ER Diagram & SQL Keys Matrix</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {schema?.tables?.map((tbl, idx) => (
                <div key={idx} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-1.5 mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                      <span className="text-xs font-bold text-white">{tbl.name}</span>
                    </div>
                    <span className="text-[9px] font-mono text-zinc-500 uppercase">table</span>
                  </div>
                  <div className="space-y-2">
                    {tbl.fields?.map((fld, fIdx) => (
                      <div key={fIdx} className="flex justify-between text-xs">
                        <span className="font-mono text-indigo-300 flex items-center gap-1">
                          {fld.name === tbl.primaryKey && <span className="text-amber-400 font-bold">🔑</span>}
                          {fld.name}
                        </span>
                        <div className="flex gap-1">
                          <code className="text-[10px] px-1.5 py-0.2 bg-slate-900 text-slate-400 rounded max-w-[80px] truncate">{fld.type}</code>
                          {fld.constraints?.map((c, cIdx) => (
                            <span key={cIdx} className="text-[10px] font-bold text-xs text-zinc-500 scale-90 translate-y-0.5">{c.substring(0, 3)}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Foreign Key Relations Map */}
            {schema?.relations && schema.relations.length > 0 && (
              <div className="bg-slate-900/30 p-3 rounded-lg border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Foreign Key Linkage Paths:</span>
                <div className="space-y-1">
                  {schema.relations.map((rel, idx) => (
                    <div key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                      <span className="font-mono text-indigo-400">{rel.from}</span>
                      <span className="text-slate-500">➜ MANY_TO_ONE ➜</span>
                      <span className="font-mono text-indigo-400">{rel.to}</span>
                      <span className="text-[10px] text-slate-500 italic">({rel.cascade || "CASCADE"})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: VALIDATION ENGINE & AGENT REPAIR */}
        {activeTab === "validation" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-950/80 border-slate-800">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wider">
                  {validation?.status === "PASS" ? (
                    <span className="text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Pipeline Spec Compliant
                    </span>
                  ) : (
                    <span className="text-red-400 flex items-center gap-1.5 animate-pulse">
                      <AlertOctagon className="w-4 h-4" /> Compiler Constraint Violation
                    </span>
                  )}
                </h4>
                <p className="text-xs text-slate-400">
                  {validation?.status === "PASS" 
                    ? "Your structure contains zero issues. All constraints have passed check validations."
                    : "Validation warning limits breached. Deploy the model Self-Repair loop below to fix the schemas."}
                </p>
              </div>

              {/* Injected Bug & Repair actions */}
              <div className="flex gap-2 text-xs">
                {validation?.status === "PASS" ? (
                  <button
                    onClick={onInjectedBug}
                    className="p-2 py-2 bg-red-950/20 border border-red-900/40 text-red-400 rounded-lg hover:bg-red-950/40 transition-all font-semibold flex items-center gap-1.5"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Simulate Spec Bug
                  </button>
                ) : (
                  <button
                    onClick={onRepair}
                    disabled={isRepairing}
                    className="p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-lg shadow-indigo-500/10 disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
                    {isRepairing ? "Executing AI Repair..." : "Run AI Self-Repair Engine"}
                  </button>
                )}
              </div>
            </div>

            {/* Validation Logs */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold block">Validation Logs Trace:</span>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 max-h-[220px] overflow-y-auto font-mono text-xs">
                {validation?.logs?.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    {log.type === "error" && <span className="text-red-400">✖ [ERROR]</span>}
                    {log.type === "warning" && <span className="text-amber-400">▲ [WARN]</span>}
                    {log.type === "info" && <span className="text-emerald-400">✔ [INFO]</span>}
                    <span className="text-slate-300">{log.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* JSON File Preview System */}
      <div className="bg-slate-950 border-t border-slate-800 p-2.5 px-4 flex justify-between items-center text-xs">
        <button
          onClick={() => setShowJsonDump(!showJsonDump)}
          className="text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-colors"
        >
          <Code className="w-3.5 h-3.5" />
          {showJsonDump ? "Hide Structured Compiler Raw JSON" : "Inspect Raw Complied JSON Specification"}
        </button>
        <span className="text-[10px] text-slate-500 font-mono">
          V1.0.0-MVP
        </span>
      </div>

      {showJsonDump && (
        <div className="p-4 bg-slate-950 border-t border-slate-800">
          <textarea
            readOnly
            value={JSON.stringify(spec, null, 2)}
            className="w-full h-64 bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs font-mono text-indigo-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      )}
    </div>
  );
}
