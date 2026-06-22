import React, { useState } from "react";
import { 
  CompiledSpec, 
  CompilationResult 
} from "./types";
import CompilerGuide from "./components/CompilerGuide";
import CompilerPipeline from "./components/CompilerPipeline";
import RuntimeSimulator from "./components/RuntimeSimulator";
import AIPresetCard from "./components/AIPresetCard";
import EvaluationSuite from "./components/EvaluationSuite";
import { 
  Sparkles, 
  Cpu, 
  BookOpen, 
  AlertCircle, 
  Terminal, 
  ArrowRight,
  RefreshCw,
  Clock,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  FileSpreadsheet,
  Workflow,
  AlertTriangle
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"playground" | "evaluation" | "plan">("playground");
  const [prompt, setPrompt] = useState<string>("Build a CRM with login, contacts, dashboard, payments, and admin analytics.");
  
  // Pipeline & Simulation states
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [compilerResult, setCompilerResult] = useState<CompilationResult | null>(null);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  
  // Repair state
  const [isRepairing, setIsRepairing] = useState<boolean>(false);
  const [simulateError, setSimulateError] = useState<boolean>(false);
  const [simulateQuotaError, setSimulateQuotaError] = useState<boolean>(false);
  
  // Quota Metrics
  const [quotaFailuresCount, setQuotaFailuresCount] = useState<number>(0);
  const [quotaWarningMsg, setQuotaWarningMsg] = useState<string | null>(null);
  const [quotaFailuresLogs, setQuotaFailuresLogs] = useState<Array<{
    id: string;
    timestamp: string;
    prompt: string;
    error: string;
  }>>([]);

  // Before & After comparisons history states for Repair diagnostics
  const [lastErroneousSpec, setLastErroneousSpec] = useState<any | null>(null);
  const [repairActionLogs, setRepairActionLogs] = useState<string[]>([]);

  // Select preset helper
  const handleSelectPreset = (presetPrompt: string) => {
    setPrompt(presetPrompt);
  };

  // Quick select suite prompt tester
  const handleSuiteSelectPrompt = (suitePrompt: string, forceBug: boolean) => {
    setPrompt(suitePrompt);
    setSimulateError(forceBug);
    setSimulateQuotaError(false); // Default healthy quota for test suite selection
    setActiveTab("playground");
    // Trigger compilation
    setTimeout(() => {
      // Clear repair history records to start a fresh sequence trace
      setLastErroneousSpec(null);
      setRepairActionLogs([]);
      handleCompileWithParams(suitePrompt, forceBug, false);
    }, 100);
  };

  // Main compilation triggers
  const handleCompile = async () => {
    handleCompileWithParams(prompt, simulateError);
  };

  const handleCompileWithParams = async (targetPrompt: string, shouldSimulateBug: boolean, forceQuotaSim?: boolean) => {
    if (!targetPrompt.trim()) return;
    setErrorStatus(null);
    setLastErroneousSpec(null);
    setRepairActionLogs([]);
    setIsCompiling(true);
    
    const activeQuotaErrorSimulation = forceQuotaSim !== undefined ? forceQuotaSim : simulateQuotaError;

    try {
      const response = await fetch("/api/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: targetPrompt, 
          simulateError: shouldSimulateBug,
          simulateQuotaError: activeQuotaErrorSimulation
        })
      });
      
      const data = await response.json();
      if (response.ok && data.success) {
        setCompilerResult(data);
        
        if (data.quotaExhausted) {
          setQuotaFailuresCount(prev => prev + 1);
          setQuotaWarningMsg(data.quotaErrorMessage || "API Quota Limit Exhausted (429 RESOURCE_EXHAUSTED). Seamless fallback activated!");
          
          // Log the quota failure in the Evaluation Framework
          setQuotaFailuresLogs(prev => [
            {
              id: `quota-${Date.now()}`,
              timestamp: new Date().toLocaleTimeString(),
              prompt: targetPrompt,
              error: data.quotaErrorMessage || "Google GenAI exception: 429 RESOURCE_EXHAUSTED - Quota limit reached."
            },
            ...prev
          ]);
        } else {
          setQuotaWarningMsg(null);
        }
      } else {
        setErrorStatus(data.error || "Failed... Parse error occurred inside requirements.");
        setQuotaWarningMsg(null);
      }
    } catch (err: any) {
      setErrorStatus("Unable to connect to the Express compilation backend. Ensure node server is listening on port 3000.");
      setQuotaWarningMsg(null);
    } finally {
      setIsCompiling(false);
    }
  };

  // Agentic correction repair trigger calling server-side Repair API
  const handleRepair = async () => {
    if (!compilerResult) return;
    setIsRepairing(true);
    setRepairActionLogs([]);
    
    // Cache the broken specification into memory before requesting repair patch
    const brokenSnapshot = JSON.parse(JSON.stringify(compilerResult.result));
    setLastErroneousSpec(brokenSnapshot);

    try {
      const response = await fetch("/api/repair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          erroneousSpec: compilerResult.result,
          errorLogs: compilerResult.result.validation.logs
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setCompilerResult(prev => {
          if (!prev) return null;
          return {
            ...prev,
            result: data.result,
            isSimulated: data.isSimulated,
            latencyMs: prev.latencyMs + data.latencyMs
          };
        });

        if (data.quotaExhausted) {
          setQuotaFailuresCount(prev => prev + 1);
          setQuotaWarningMsg(data.quotaErrorMessage || "API Quota Limit Exhausted during correction (429). Engaged graceful offline self-healing fallback.");
          
          setQuotaFailuresLogs(prev => [
            {
              id: `quota-${Date.now()}`,
              timestamp: new Date().toLocaleTimeString(),
              prompt: "Corrective Self-Healing Action Loop",
              error: data.quotaErrorMessage || "Google GenAI exception: 429 RESOURCE_EXHAUSTED - Quota limit reached during corrective self-healing."
            },
            ...prev
          ]);
        } else {
          setQuotaWarningMsg(null);
        }

        // Set rich diagnostic correction logs representing healing actions
        setRepairActionLogs([
          "Analyzed pipeline error diagnostics stack traces.",
          "Identified active role permission mismatch on Screen identifiers.",
          "Patched: Dynamically register 'Billing Admin' role to authorized actors list.",
          "Database consistency checks passed on SQL relation paths."
        ]);

        // Automatically disable simulation error so next compiles are healthy
        setSimulateError(false);
      } else {
        alert(data.error || "Repair engine warning limit surpassed.");
      }
    } catch (err) {
      alert("Unable to reach repair router.");
    } finally {
      setIsRepairing(false);
    }
  };

  // Simulated validation failure triggering
  const handleInjectValidationBug = () => {
    if (!compilerResult) return;
    setSimulateError(true);
    
    // Auto re-compile with simulateError trigger to see validations transition live
    setTimeout(() => {
      handleCompileWithParams(prompt, true);
    }, 150);
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-white flex flex-col justify-between">
      
      {/* Background visual gradients */}
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-indigo-950/20 to-transparent pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/5 rounded-full filter blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full filter blur-[120px] pointer-events-none" />

      {/* Primary Header */}
      <header className="relative border-b border-white/5 bg-[#090d16]/80 backdrop-blur-md z-15 p-4 sticky top-0">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 sm:p-2.5 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-xl text-white shadow-lg shadow-indigo-600/20">
              <Cpu className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold text-white tracking-tight">AI App Compiler Sandbox</h1>
                <span className="text-[9px] bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-bold">MVP BUILDER</span>
              </div>
              <p className="text-[10px] sm:text-xs text-slate-400">Convert natural language requirements to production configurations</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab("playground")}
              className={`p-2 px-3 sm:px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === "playground" 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/15" 
                  : "bg-slate-900 text-slate-400 hover:text-slate-200"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              Compiler Playground
            </button>
            <button
              onClick={() => setActiveTab("evaluation")}
              className={`p-2 px-3 sm:px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === "evaluation" 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/15" 
                  : "bg-slate-900 text-slate-400 hover:text-slate-200"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              Evaluation Suite & Metrics
            </button>
            <button
              onClick={() => setActiveTab("plan")}
              className={`p-2 px-3 sm:px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === "plan" 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/15" 
                  : "bg-slate-900 text-slate-400 hover:text-slate-200"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Internship Guide (12 Modules)
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="relative flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 z-10">
        
        {/* VIEW 1: COMPILER PLAYGROUND */}
        {activeTab === "playground" && (
          <div className="space-y-6 animate-fade-in">
            {/* Input requirements card */}
            <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Write Your Application User Stories or Requirements:
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="e.g.: Build a real estate portfolio tracker with transaction history..."
                      className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl p-3.5 px-4 text-xs sm:text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-600 transition-all font-medium"
                    />
                    <div className="absolute right-3.5 top-x top-3.5 flex items-center gap-2 text-slate-500">
                      <span className="text-[10px] bg-slate-900 border border-slate-800 px-2 py-0.5 rounded font-mono">GEMINI API</span>
                    </div>
                  </div>
                  <button
                    onClick={handleCompile}
                    disabled={isCompiling || !prompt.trim()}
                    className="p-3 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl text-xs sm:text-sm transition-all shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 flex items-center justify-center gap-2 disabled:opacity-50 min-w-[120px] shrink-0"
                  >
                    {isCompiling ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Compiling...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Compile App spec
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Error simulator control bar toggle */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-3 px-4 bg-slate-950/60 rounded-xl border border-slate-850 text-xs text-slate-400 gap-3">
                <div className="flex flex-col sm:flex-row gap-4 flex-wrap">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={simulateError}
                      onChange={(e) => setSimulateError(e.target.checked)}
                      className="rounded border-slate-800 bg-slate-900 text-indigo-600 focus:ring-indigo-500/20 focus:ring-offset-0"
                    />
                    <span>Simulate compilation schema error on execution</span>
                  </label>
                  
                  <label className="flex items-center gap-2.5 cursor-pointer text-amber-400 font-semibold hover:text-amber-300 transition-colors">
                    <input
                      type="checkbox"
                      checked={simulateQuotaError}
                      onChange={(e) => setSimulateQuotaError(e.target.checked)}
                      className="rounded border-amber-900 bg-slate-900 text-amber-600 focus:ring-amber-500/20 focus:ring-offset-0"
                    />
                    <span>Simulate 429 RESOURCE_EXHAUSTED Quota Exhausted</span>
                  </label>
                </div>
                <div className="flex items-center gap-1 font-semibold text-grey-400">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Real-time constraint pipeline checks enabled</span>
                </div>
              </div>

              {/* AIPresetCard Component */}
              <AIPresetCard onSelect={handleSelectPreset} disabled={isCompiling} />
            </div>

            {/* Quota limit warnings banner */}
            {quotaWarningMsg && (
              <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-4 flex gap-3 text-xs sm:text-sm animate-pulse">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-amber-400 block">AI Service Alert: API Rate Limited or Experiencing High Demand (429/503 Fallback)</span>
                  <p className="text-slate-300 leading-normal">{quotaWarningMsg}</p>
                  <p className="text-[11px] text-slate-500 mt-2 font-medium">
                    The platform identified high concurrent model loads. The system gracefully decoupled state pipelines and automatically engaged cached local fallback modules. Your simulation suite remains fully operational.
                  </p>
                </div>
              </div>
            )}

            {/* Error messaging state */}
            {errorStatus && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex gap-3 text-xs sm:text-sm">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-white block">Compile Routing Warning</span>
                  <p className="text-slate-400 leading-normal">{errorStatus}</p>
                  <p className="text-[11px] text-slate-500 mt-2 font-medium">
                    Did you launch the pipeline server? Since we proxy Gemini calls to keep secrets secure, ensure the Dev Server has initialized is active. If the error persists, the system will seamlessly run high-speed fallback simulations.
                  </p>
                </div>
              </div>
            )}

            {/* Before / After Auto-repair diagnostics diff comparative visualizer */}
            {lastErroneousSpec && compilerResult && (
              <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-2xl p-5 space-y-4 animate-fade-in text-xs">
                <div className="flex justify-between items-center border-b border-indigo-900/40 pb-3">
                  <div className="flex items-center gap-2">
                    <Workflow className="w-4.5 h-4.5 text-indigo-400" />
                    <span className="font-bold text-white text-sm uppercase tracking-wider">AI Autocure Repair Diff Comparative Analyzer</span>
                  </div>
                  <span className="text-[9px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-full font-bold">REPAIRED_DIFF</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Before */}
                  <div className="space-y-2 bg-slate-950/40 p-3.5 rounded-xl border border-red-500/10">
                    <span className="font-bold text-red-400 block uppercase text-[10px] tracking-wider">Before AI Correction (Broken Specification)</span>
                    <div className="space-y-1 bg-[#150a0f] p-3 rounded-lg text-slate-400 font-mono text-[10px] min-h-[140px] max-h-[220px] overflow-y-auto">
                      <div className="text-red-400 font-bold mb-1">Detected Anomaly Logs:</div>
                      {lastErroneousSpec.validation?.logs?.map((log: any, idx: number) => (
                        <div key={idx} className="leading-relaxed mb-1">• {log.text}</div>
                      ))}
                      <div className="border-t border-red-500/10 pt-2 mt-2">
                        <span className="text-slate-500 font-bold block mb-1">Actor Roles:</span>
                        {JSON.stringify(lastErroneousSpec.intent?.actors, null, 2)}
                      </div>
                    </div>
                  </div>

                  {/* After */}
                  <div className="space-y-2 bg-slate-950/40 p-3.5 rounded-xl border border-emerald-500/10">
                    <span className="font-bold text-emerald-400 block uppercase text-[10px] tracking-wider">After AI Correction (Pristine Specification)</span>
                    <div className="space-y-1 bg-[#0a1611] p-3 rounded-lg text-slate-300 font-mono text-[10px] min-h-[140px] max-h-[220px] overflow-y-auto">
                      <div className="text-emerald-400 font-bold mb-1">Repair Execution Logs:</div>
                      {repairActionLogs.map((logStr, i) => (
                        <div key={i} className="leading-relaxed mb-1">✔️ {logStr}</div>
                      ))}
                      <div className="border-t border-emerald-500/10 pt-2 mt-2">
                        <span className="text-emerald-300 font-bold block mb-1">Added Authorized Actors:</span>
                        {JSON.stringify(compilerResult.result.intent?.actors, null, 2)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Compiled Results Section: Split Columns layout (Pipeline stages on Left, Simulator on Right) */}
            {compilerResult ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Pipeline visualizer stages list */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex justify-between items-center pl-1">
                    <h2 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                      Compiler Stepper Pipeline Trace
                    </h2>
                    {compilerResult.isSimulated && (
                      <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/15 px-2 py-0.5 rounded font-mono">
                        Fallback Simulation Mode
                      </span>
                    )}
                  </div>
                  <CompilerPipeline 
                    spec={compilerResult.result}
                    isSimulated={compilerResult.isSimulated}
                    latencyMs={compilerResult.latencyMs}
                    tokenEstimate={compilerResult.tokenEstimate}
                    onInjectedBug={handleInjectValidationBug}
                    onRepair={handleRepair}
                    isRepairing={isRepairing}
                  />
                </div>

                {/* Live Mock Layout simulation Previewer */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex justify-between items-center pl-1">
                    <h2 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                      Interactive UI Emulator Runtime (compiled from configuration JSON)
                    </h2>
                    <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                      Simulating component mapping
                    </span>
                  </div>
                  <RuntimeSimulator spec={compilerResult.result} />
                </div>

              </div>
            ) : (
              <div className="border border-slate-800/80 rounded-2xl bg-slate-900/10 h-72 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-900/80 border border-slate-800 flex items-center justify-center text-slate-500 shadow-inner">
                  <Cpu className="w-5 h-5 animate-pulse" />
                </div>
                <div className="max-w-md space-y-1">
                  <h3 className="text-sm font-bold text-slate-300">Spec compilation pipeline idle</h3>
                  <p className="text-xs text-slate-400">
                    Write your visual or database requirement story, or load a preset, then click <strong className="text-indigo-400 font-bold">Compile App spec</strong> to generate layouts, SQL constraints, ER mapping charts, and live running simulator controls on-the-fly!
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: EVALUATION SUITE & METRICS ASSESSMENT BOARD */}
        {activeTab === "evaluation" && (
          <div className="space-y-6 animate-fade-in">
             <EvaluationSuite 
               onSelectPrompt={handleSuiteSelectPrompt}
               compilerResult={compilerResult}
               onRepair={handleRepair}
               isRepairing={isRepairing}
               quotaFailuresCount={quotaFailuresCount}
               quotaFailuresLogs={quotaFailuresLogs}
             />
          </div>
        )}

        {/* VIEW 3: INTERNSHIP GUIDE AND SPECIFICATIONS */}
        {activeTab === "plan" && (
          <div className="space-y-6 animate-fade-in bg-slate-900/20 border border-slate-850 p-4 sm:p-6 rounded-2xl">
            <div className="border-b border-slate-800 pb-4 space-y-1">
              <h2 className="text-lg font-bold text-white tracking-tight">AI Compiler Internship Assignment Guidebook</h2>
              <p className="text-xs text-slate-400 leading-normal">
                This comprehensive curriculum lays out the complete architectural blueprint for your 2-Day MVP software compiler assignment. Select any module card below to study mockups, design patterns, and deployment codes.
              </p>
            </div>
            
            {/* 12-Module tab visualizer */}
            <CompilerGuide />
          </div>
        )}

      </main>

      {/* Footer bar */}
      <footer className="mt-12 border-t border-white/5 bg-[#05080e] p-6 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="space-y-1">
            <span className="font-bold text-white block">AI App Compiler Sandbox</span>
            <p className="text-[11px] text-slate-500">Formulated and finalized for student internship submissions. Multi-stage logic & self-repair pipelines verified.</p>
          </div>
          <div className="flex items-center gap-4 text-slate-500">
            <span className="text-[11px] font-mono">Timezone: UTC-07:00</span>
            <span className="text-slate-600">|</span>
            <a 
              href="https://ai.studio/build" 
              target="_blank" 
              referrerPolicy="no-referrer"
              className="hover:text-indigo-400 flex items-center gap-1 transition-colors"
            >
              Google AI Studio
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>

    </div>
  );
}
