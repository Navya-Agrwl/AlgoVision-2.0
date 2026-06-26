import { useState } from "react";
const modules = [
    {
        key: "dashboard",
        label: "Overview Dashboard",
        icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
        <rect x="3" y="3" width="7" height="7" rx="1.5"/>
        <rect x="14" y="3" width="7" height="7" rx="1.5"/>
        <rect x="3" y="14" width="7" height="7" rx="1.5"/>
        <rect x="14" y="14" width="7" height="7" rx="1.5"/>
      </svg>),
    },
    {
        key: "ingestion",
        label: "Step 1: Cargo Ingestion",
        icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
        <path d="M4 4h16v4H4zM4 10h16v4H4zM4 16h16v4H4z" rx="1"/>
        <circle cx="7" cy="6" r="1" fill="currentColor"/>
        <circle cx="7" cy="12" r="1" fill="currentColor"/>
        <circle cx="7" cy="18" r="1" fill="currentColor"/>
      </svg>),
    },
    {
        key: "sorting",
        label: "Step 2: Dispatch Sort",
        icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
        <rect x="3" y="14" width="4" height="7" rx="1"/>
        <rect x="10" y="8" width="4" height="13" rx="1"/>
        <rect x="17" y="3" width="4" height="18" rx="1"/>
      </svg>),
    },
    {
        key: "bst",
        label: "Step 3: Storage Bins",
        icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
        <circle cx="12" cy="4" r="2.5"/>
        <circle cx="6" cy="14" r="2.5"/>
        <circle cx="18" cy="14" r="2.5"/>
        <path d="M10.5 6L7.5 12M13.5 6L16.5 12"/>
        <circle cx="3" cy="21" r="1.5"/>
        <circle cx="9" cy="21" r="1.5"/>
        <path d="M5 15.5L3.5 19.5M7 16L8.5 19.5"/>
      </svg>),
    },
    {
        key: "knapsack",
        label: "Step 4: Load Packing",
        icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
        <path d="M8 2h8v4H8z"/>
        <rect x="4" y="6" width="16" height="14" rx="2"/>
        <path d="M9 6V4M15 6V4M8 11h8M8 15h5"/>
      </svg>),
    },
    {
        key: "graph",
        label: "Step 5: Route Delivery",
        icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
        <circle cx="5" cy="6" r="2.5"/>
        <circle cx="19" cy="6" r="2.5"/>
        <circle cx="12" cy="19" r="2.5"/>
        <path d="M7.2 7.5L10.5 17M16.8 7.5L13.5 17M7.5 6H16.5"/>
      </svg>),
    },
];
// collapse toggle arrow
const ChevronIcon = ({ open }) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={`w-4 h-4 transition-transform duration-300 ${open ? "" : "rotate-180"}`}>
    <path d="M15 19l-7-7 7-7"/>
  </svg>);
export default function Sidebar({ activeModule, onModuleChange }) {
    const [expanded, setExpanded] = useState(true);
    return (<aside className={`${expanded ? "w-64" : "w-16"} flex flex-col bg-[#0d0d24] border-r border-white/5 min-h-screen transition-all duration-300 ease-in-out select-none`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-3 pt-5 pb-6">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-white font-bold text-sm shrink-0">
          AV
        </div>
        {expanded && (<span className="text-white font-semibold text-sm tracking-wide whitespace-nowrap overflow-hidden">
            AlgoVision <span className="text-cyan-400">2.0</span>
          </span>)}
      </div>

      {/* Nav items */}
      <nav className="flex-1 flex flex-col gap-1 px-2">
        {modules.map((m) => {
            const active = activeModule === m.key;
            return (<button key={m.key} onClick={() => onModuleChange(m.key)} title={m.label} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200 cursor-pointer group relative ${active
                    ? "bg-gradient-to-r from-indigo-600/20 to-transparent text-white"
                    : "text-white/40 hover:text-white/70 hover:bg-white/5"}`}>
              {/* left accent bar */}
              {active && (<span className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-5 rounded-r bg-indigo-500"/>)}
              <span className="shrink-0">{m.icon}</span>
              {expanded && (<span className="text-[13px] font-medium whitespace-nowrap overflow-hidden">
                  {m.label}
                </span>)}
            </button>);
        })}
      </nav>

      {/* Collapse toggle */}
      <button onClick={() => setExpanded((e) => !e)} className="mx-auto mb-2 p-1.5 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/5 transition cursor-pointer" title={expanded ? "Collapse" : "Expand"}>
        <ChevronIcon open={expanded}/>
      </button>

      {/* Footer */}
      {expanded && (<div className="px-4 pb-4 text-[10px] text-white/20 tracking-wide">
          LaunchED Capstone 2026
        </div>)}
    </aside>);
}
