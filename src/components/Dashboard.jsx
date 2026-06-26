const cards = [
    {
        key: "ingestion",
        emoji: "📥",
        title: "Step 1: Cargo Ingestion",
        desc: "Ingest Indian product manifests, enqueue them in the fulfillment queue, and generate secure tracking ledger lookups.",
    },
    {
        key: "sorting",
        emoji: "📊",
        title: "Step 2: Dispatch Sort",
        desc: "Prioritize dispatch queues by package weight using live animations of Merge Sort and Quick Sort.",
    },
    {
        key: "bst",
        emoji: "🌳",
        title: "Step 3: Storage Bins",
        desc: "Route package indexes into binary search storage bins inside the warehouse, allowing fast search and range filters.",
    },
    {
        key: "knapsack",
        emoji: "📦",
        title: "Step 4: Load Packing",
        desc: "Optimize container shipping space using 0/1 Dynamic Programming and Greedy fractional cargo allocation models.",
    },
    {
        key: "graph",
        emoji: "🕸️",
        title: "Step 5: Route Delivery",
        desc: "Calculate shortest delivery paths across Indian highway networks (Mumbai, Ahmedabad, Delhi) using Dijkstra's search.",
    },
];
export default function Dashboard({ onModuleChange }) {
    return (<div className="space-y-10 animate-fade-in">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-950 to-[#151535] p-10 border border-white/5 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"/>
        <div className="relative z-10 max-w-2xl">
          <span className="px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            LaunchED Capstone 2026
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mt-5 tracking-tight leading-tight">
            AlgoVision <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">2.0</span>
          </h1>
          <p className="text-base text-white/60 mt-3 font-medium">
            Smart India Logistics & Supply Chain Pipeline. An interactive, step-by-step console visualizing DSA application in business workflows.
          </p>
        </div>
      </div>

      {/* Modules Grid */}
      <div>
        <h2 className="text-xl font-semibold text-white/90 mb-6">Workflow Pipeline Steps</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => (<div key={card.key} className="group bg-[#111127] border border-white/5 rounded-2xl p-6 flex flex-col justify-between hover:border-indigo-500/30 hover:scale-[1.02] transition-all duration-300 shadow-lg relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"/>
              <div>
                <span className="text-3xl block mb-4" role="img" aria-label={card.title}>
                  {card.emoji}
                </span>
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors">
                  {card.title}
                </h3>
                <p className="text-sm text-white/50 leading-relaxed font-medium">
                  {card.desc}
                </p>
              </div>
              <button onClick={() => onModuleChange(card.key)} className="mt-6 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-indigo-600 text-white transition-all cursor-pointer border border-white/5 hover:border-indigo-500 shadow-sm">
                Launch Step <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </div>))}
        </div>
      </div>
    </div>);
}
