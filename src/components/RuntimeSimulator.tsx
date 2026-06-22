import React, { useState, useEffect } from "react";
import { CompiledSpec } from "../types";
import { 
  Users, 
  DollarSign, 
  CheckCircle, 
  BarChart3, 
  FileSpreadsheet, 
  Plus, 
  Search, 
  SlidersHorizontal,
  ChevronRight,
  User,
  Shield,
  Activity,
  CreditCard
} from "lucide-react";

interface SimulatorProps {
  spec: CompiledSpec;
}

export default function RuntimeSimulator({ spec }: SimulatorProps) {
  const screens = spec.architecture?.screens || [];
  const simulationData = spec.simulation || { contacts: [], pipelineStats: { leadCount: 0, demoScheduled: 0, proposalSent: 0, contractSigned: 0, totalPipelineRevenue: 0 }, invoices: [] };

  const [activeScreenId, setActiveScreenId] = useState<string>("");
  const [activeRole, setActiveRole] = useState<string>("");

  // Simulated Database states
  const [contacts, setContacts] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  
  // Contacts form state
  const [newContactName, setNewContactName] = useState("");
  const [newContactCompany, setNewContactCompany] = useState("");
  const [newContactEmail, setNewContactEmail] = useState("");
  const [newContactRevenue, setNewContactRevenue] = useState("12000");

  const [searchQuery, setSearchQuery] = useState("");

  // Sync state whenever spec simulation data changes
  useEffect(() => {
    if (simulationData.contacts) {
      setContacts(simulationData.contacts);
    }
    if (simulationData.invoices) {
      setInvoices(simulationData.invoices);
    }
  }, [spec]);

  // Find all possible actors role access list to let user test role simulation
  const allRoles = Array.from(
    new Set(spec.intent?.actors?.map(a => a.role) || ["Executive Manager", "Sales Rep", "Billing Admin"])
  );

  useEffect(() => {
    if (screens.length > 0) {
      setActiveScreenId(screens[0].id);
    }
    if (allRoles.length > 0) {
      setActiveRole(allRoles[0]);
    }
  }, [spec]);

  const activeScreen = screens.find(scr => scr.id === activeScreenId);

  // Check if current active simulated user role can view active screen path
  const isAuthorized = activeScreen?.roleAccess?.includes(activeRole) ?? true;

  // Contact helpers
  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim()) return;

    const newContact = {
      id: String(contacts.length + 1),
      name: newContactName,
      company: newContactCompany || "Independent",
      email: newContactEmail || `${newContactName.toLowerCase().replace(" ", "")}@domain.com`,
      stage: "Lead",
      revenue_potential: Number(newContactRevenue) || 5000,
      age: "Just now"
    };

    setContacts([newContact, ...contacts]);
    setNewContactName("");
    setNewContactCompany("");
    setNewContactEmail("");
    setNewContactRevenue("12000");
  };

  // Pipeline stage transition
  const handleTransitionStage = (contactId: string, nextStage: string) => {
    setContacts(contacts.map(c => c.id === contactId ? { ...c, stage: nextStage } : c));
  };

  const filteredContacts = contacts.filter(c => 
    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.stage?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-slate-900/40 rounded-xl border border-slate-800 backdrop-blur-md overflow-hidden flex flex-col h-[560px]">
      {/* Simulation Device Bar */}
      <div className="bg-slate-950 p-3 px-4 border-b border-slate-800 flex justify-between items-center text-xs">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 block" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 block" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 block" />
          </div>
          <span className="text-[11px] font-mono text-indigo-400 bg-indigo-950/40 border border-indigo-900/30 px-2 py-0.5 rounded ml-2">
            SIMULATOR ENVIRONMENT: PORT 3000
          </span>
        </div>

        {/* Persona Switchers */}
        <div className="flex items-center gap-2 bg-slate-900/50 p-1.5 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-400 flex items-center gap-1">
            <Shield className="w-3 h-3 text-indigo-400" /> Simulate Acting Persona:
          </span>
          <select
            value={activeRole}
            onChange={(e) => setActiveRole(e.target.value)}
            className="bg-transparent text-[11px] text-white font-bold focus:outline-none cursor-pointer"
          >
            {allRoles.map((role) => (
              <option key={role} value={role} className="bg-slate-950 text-slate-200">
                {role}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Internal App Navigation */}
      <div className="bg-slate-900/20 border-b border-slate-850 p-2 flex gap-1.5 overflow-x-auto">
        {screens.map((scr) => (
          <button
            key={scr.id}
            onClick={() => setActiveScreenId(scr.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all outline-none ${
              activeScreenId === scr.id 
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/10"
                : "bg-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
            }`}
          >
            <span>{scr.name}</span>
          </button>
        ))}
      </div>

      {/* Compiler Viewport container / authorization checker */}
      <div className="flex-1 p-5 overflow-y-auto bg-slate-950/20 text-slate-200 min-h-0">
        {!isAuthorized ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="p-4 bg-red-500/10 text-red-500 rounded-full border border-red-500/20">
              <Shield className="w-8 h-8" />
            </div>
            <div className="max-w-md space-y-1">
              <h3 className="text-sm font-bold text-white">403: Role Authorization Denied</h3>
              <p className="text-xs text-slate-400">
                Your currently active persona &quot;<span className="text-red-400 font-semibold">{activeRole}</span>&quot; is restricted from accessing the screen route <code className="text-pink-400 font-mono text-[10px]">{activeScreen?.route}</code>.
              </p>
              <p className="text-[10px] text-slate-500 mt-2">
                This is a real-time logical constraint asserted by the frontend permissions router configured in your architecture design.
              </p>
            </div>
          </div>
        ) : activeScreen ? (
          <div className="space-y-5">
            {/* Iteratively render Components registered in screens spec */}
            {activeScreen.components?.map((comp, idx) => {
              // 1. KPICARDS WIDGET
              if (comp.type === "KPICards") {
                return (
                  <div key={idx} className="space-y-2">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{comp.title}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 font-medium block">Lead Count</span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-lg font-bold text-white">{filteredContacts.length}</span>
                          <span className="text-[9px] text-emerald-400">Total</span>
                        </div>
                      </div>
                      <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 font-medium block">Demo Scheduled</span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-lg font-bold text-sky-400">
                            {filteredContacts.filter(c => c.stage === "Demo Scheduled" || c.stage === "Demo").length}
                          </span>
                        </div>
                      </div>
                      <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 font-medium block">Total Pipeline Value</span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-lg font-bold text-purple-400">
                            ${filteredContacts.reduce((acc, c) => acc + (c.revenue_potential || 0), 0).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 font-medium block">Paid Invoices ARR</span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-lg font-bold text-emerald-400">
                            ${invoices.filter(i => i.status === "paid").reduce((acc, i) => acc + (i.amount || 0), 0).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              // 2. CONTACTTABLE WIDGET
              if (comp.type === "ContactTable" || comp.type === "Table") {
                return (
                  <div key={idx} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{comp.title}</h3>
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                        <input
                          type="text"
                          placeholder="Search database records..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-3 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 w-44"
                        />
                      </div>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/30">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="bg-slate-900/90 border-b border-slate-800 text-slate-300">
                            <th className="p-3">Client Candidate</th>
                            <th className="p-3">Company</th>
                            <th className="p-3">Live Stage</th>
                            <th className="p-3 text-right">Revenue potential</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-850">
                          {filteredContacts.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="p-4 text-center text-slate-500">No matching search records.</td>
                            </tr>
                          ) : (
                            filteredContacts.map((c) => (
                              <tr key={c.id} className="hover:bg-slate-900/25 transition-colors">
                                <td className="p-3 font-semibold text-white">
                                  <div className="flex flex-col">
                                    <span>{c.name}</span>
                                    <span className="text-[10px] text-slate-400 font-normal">{c.email}</span>
                                  </div>
                                </td>
                                <td className="p-3 text-slate-300">{c.company}</td>
                                <td className="p-3">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    c.stage === "Lead" ? "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20" :
                                    c.stage === "Proposal Sent" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" :
                                    c.stage === "Demo Scheduled" ? "bg-sky-500/10 text-sky-400 border border-sky-500/20" :
                                    "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                  }`}>
                                    {c.stage}
                                  </span>
                                </td>
                                <td className="p-3 text-right font-mono text-emerald-400 font-semibold">
                                  ${(c.revenue_potential || 0).toLocaleString()}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              }

              // 3. ADDCONTACTMODAL WIDGET
              if (comp.type === "AddContactModal" || comp.type === "Form") {
                return (
                  <div key={idx} className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 space-y-3">
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Plus className="w-3.5 h-3.5 text-indigo-400" /> Insert Simulated Db Record ({comp.title})
                    </h3>
                    <form onSubmit={handleAddContact} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                      <input
                        type="text"
                        placeholder="Candidate Name"
                        required
                        value={newContactName}
                        onChange={(e) => setNewContactName(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Company"
                        value={newContactCompany}
                        onChange={(e) => setNewContactCompany(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                      />
                      <input
                        type="email"
                        placeholder="Email Address"
                        value={newContactEmail}
                        onChange={(e) => setNewContactEmail(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                      />
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          placeholder="ARR Potential"
                          value={newContactRevenue}
                          onChange={(e) => setNewContactRevenue(e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none flex-1"
                        />
                        <button
                          type="submit"
                          className="p-2 px-3 bg-indigo-600 font-bold hover:bg-indigo-500 text-white rounded-lg text-xs transition-colors"
                        >
                          Insert
                        </button>
                      </div>
                    </form>
                  </div>
                );
              }

              // 4. KANBANBOARD / PIPELINEBOARD WIDGETS
              if (comp.type === "KanbanBoard" || comp.type === "TaskBoard") {
                const stages = comp.props?.stages || ["Lead", "Demo Scheduled", "Proposal Sent", "Contract"];
                return (
                  <div key={idx} className="space-y-2">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{comp.title}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
                      {stages.map((stg: string) => {
                        const stgContacts = contacts.filter(c => c.stage === stg);
                        return (
                          <div key={stg} className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 space-y-1.5 flex flex-col h-44">
                            <div className="flex justify-between items-center bg-slate-900/60 p-1 rounded-md border border-slate-800">
                              <span className="text-[10px] font-bold text-slate-300 uppercase truncate max-w-[80px]">{stg}</span>
                              <span className="text-[9px] bg-slate-950 border border-slate-800 px-1.5 rounded-full text-slate-400 font-mono">
                                {stgContacts.length}
                              </span>
                            </div>
                            <div className="flex-1 overflow-y-auto space-y-1 pr-1">
                              {stgContacts.map((c) => (
                                <div key={c.id} className="p-1.5 bg-slate-900 rounded border border-slate-800 text-[10px] space-y-1">
                                  <div className="font-semibold text-white tracking-tight leading-none truncate">{c.name}</div>
                                  <div className="text-[9px] text-slate-400 leading-none truncate">{c.company}</div>
                                  <div className="flex justify-end gap-1 pt-1 border-t border-slate-850/60 mt-1">
                                    <button
                                      onClick={() => handleTransitionStage(c.id, stages[(stages.indexOf(stg) + 1) % stages.length])}
                                      className="text-[9px] text-indigo-400 hover:text-white transition-colors"
                                    >
                                      Move ➜
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              // 5. INVOICELIST WIDGETS
              if (comp.type === "InvoiceList") {
                return (
                  <div key={idx} className="space-y-2">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{comp.title}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {invoices.map((inv) => (
                        <div key={inv.id} className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 flex justify-between items-center">
                          <div className="space-y-0.5">
                            <span className="text-[9px] text-zinc-500 font-mono tracking-wider block">{inv.id}</span>
                            <span className="text-xs font-semibold text-slate-200 block truncate max-w-[100px]">{inv.client}</span>
                            <span className="text-[10px] text-slate-400 block">{inv.date}</span>
                          </div>
                          <div className="text-right space-y-1">
                            <span className="font-mono text-xs font-semibold block text-emerald-400">${inv.amount.toLocaleString()}</span>
                            <span className={`px-1.5 py-0.1 rounded text-[9px] font-mono tracking-wider ${
                              inv.status === "paid" ? "bg-emerald-500/10 text-emerald-400" :
                              inv.status === "pending" ? "bg-amber-500/10 text-amber-400" :
                              "bg-red-500/10 text-red-400"
                            }`}>
                              {inv.status.toUpperCase()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              // 6. GENERAL DEFAULT CHART PLACEHOLDERS / MOUNTED GRAPH
              if (comp.type === "RevenueChart" || comp.type === "ConversionFunnel") {
                return (
                  <div key={idx} className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 space-y-1 text-center">
                    <div className="flex items-center gap-1.5 justify-center">
                      <BarChart3 className="w-4 h-4 text-emerald-500" />
                      <h3 className="text-xs font-bold text-white uppercase tracking-widest">{comp.title}</h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Historical Sales Conversion Funnel & MRR Velocity timelines mapped for Year 2026.
                    </p>
                    <div className="h-20 bg-slate-950 rounded border border-slate-850/60 flex items-center justify-around text-[10px] text-slate-400 mt-2 p-1 font-mono">
                      <div className="flex flex-col items-center">
                        <div className="w-6 h-12 bg-indigo-500/20 border border-indigo-500/40 rounded-t" />
                        <span>Lead</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-6 h-9 bg-indigo-500/30 border border-indigo-500/50 rounded-t" />
                        <span>Contact</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-6 h-6 bg-indigo-500/40 border border-indigo-500/60 rounded-t" />
                        <span>Demo</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-6 h-4 bg-indigo-500/60 border border-indigo-500/80 rounded-t" />
                        <span>Contract</span>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div key={idx} className="p-4 bg-slate-900/60 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400 block mb-1">Interactive component mounting fallback:</span>
                  <span className="text-sm font-semibold text-white">{comp.title} ({comp.type})</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
            No screen components specified for this route.
          </div>
        )}
      </div>
    </div>
  );
}
