import React from "react";
import { 
  Briefcase, 
  CreditCard, 
  Trello, 
  Terminal, 
  Sparkles 
} from "lucide-react";

interface Preset {
  title: string;
  icon: React.ReactNode;
  prompt: string;
}

interface AIPresetCardProps {
  onSelect: (prompt: string) => void;
  disabled: boolean;
}

export default function AIPresetCard({ onSelect, disabled }: AIPresetCardProps) {
  const presets: Preset[] = [
    {
      title: "Full CRM Pipeline",
      icon: <Briefcase className="w-4 h-4 text-indigo-400" />,
      prompt: "Build an elegant, security-focused CRM with contact listings, drag-and-drop opportunity boards, invoicing registries, and executive performance analytics tabs."
    },
    {
      title: "SaaS Multi-Tier Billing",
      icon: <CreditCard className="w-4 h-4 text-emerald-400" />,
      prompt: "Build a credit card subscription and invoice manager with customer directories, tiered pricing billing cards, stripe log entries, and ARR metric timeline charts."
    },
    {
      title: "Multiplayer Kanban Planner",
      icon: <Trello className="w-4 h-4 text-sky-400" />,
      prompt: "Design a collaborative developer sprint planner with customizable boards, project statistics cards, task priority tags, and lead owner assignments."
    },
    {
      title: "DevOps Orchestration Console",
      icon: <Terminal className="w-4 h-4 text-orange-400" />,
      prompt: "Create a docker cluster coordinator showing container statuses, memory/cpu usage metrics, service route definitions, and real-time alert registries."
    }
  ];

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1.5 flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
        Choose a software prompt preset:
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {presets.map((preset, idx) => (
          <button
            key={idx}
            disabled={disabled}
            onClick={() => onSelect(preset.prompt)}
            className="w-full text-left p-3.5 rounded-xl bg-slate-900/40 border border-slate-800 hover:border-slate-700/80 hover:bg-slate-900/60 transition-all font-medium flex items-start gap-3 disabled:opacity-55 cursor-pointer outline-none focus:ring-1 focus:ring-indigo-500Group"
          >
            <div className="p-2 bg-slate-950 rounded-lg border border-slate-800 group-hover:bg-slate-900 transition-colors">
              {preset.icon}
            </div>
            <div className="space-y-0.5 min-w-0">
              <span className="text-xs font-bold text-white block group-hover:text-indigo-300 transition-colors">{preset.title}</span>
              <p className="text-[10px] text-slate-400 line-clamp-2 leading-normal">{preset.prompt}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
