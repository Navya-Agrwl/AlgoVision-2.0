import React, { useState, useEffect } from "react";
import { knapsack01, fractionalKnapsack } from "../dsa/Knapsack";
export default function KnapsackOptimizer({ onNextStep }) {
    const [activeTab, setActiveTab] = useState("01");
    const [capacity, setCapacity] = useState(8);
    // Pre-populate sample cargo shipments of high-value Indian exports
    const [items, setItems] = useState([
        { id: "1", name: "Surat Silk Textiles", weight: 2, value: 60 },
        { id: "2", name: "Kashmiri Saffron", weight: 3, value: 90 },
        { id: "3", name: "Kerala Spice Chests", weight: 4, value: 70 },
        { id: "4", name: "Gujarat Cotton Bales", weight: 5, value: 80 },
        { id: "5", name: "Bangalore Avionics", weight: 1, value: 110 },
    ]);
    // Form Inputs
    const [itemName, setItemName] = useState("");
    const [itemWeight, setItemWeight] = useState("");
    const [itemValue, setItemValue] = useState("");
    // Results State
    const [dpResult, setDpResult] = useState(null);
    const [greedyResult, setGreedyResult] = useState(null);
    useEffect(() => {
        handleSolve();
    }, [items, capacity]);
    const handleSolve = () => {
        if (items.length === 0) {
            setDpResult(null);
            setGreedyResult(null);
            return;
        }
        const cap = Math.max(1, Math.floor(capacity));
        setDpResult(knapsack01(items, cap));
        setGreedyResult(fractionalKnapsack(items, cap));
    };
    const handleAddItem = (e) => {
        e.preventDefault();
        const w = parseInt(itemWeight);
        const v = parseInt(itemValue);
        if (!itemName || isNaN(w) || isNaN(v) || w <= 0 || v <= 0)
            return;
        const newItem = {
            id: String(Date.now()),
            name: itemName,
            weight: w,
            value: v,
        };
        setItems([...items, newItem]);
        setItemName("");
        setItemWeight("");
        setItemValue("");
    };
    const handleDeleteItem = (id) => {
        setItems(items.filter((item) => item.id !== id));
    };
    const getDPPathCells = () => {
        if (!dpResult || !items.length)
            return [];
        const path = [];
        let w = capacity;
        const n = items.length;
        for (let i = n; i > 0; i--) {
            path.push(`${i}-${w}`);
            const item = items[i - 1];
            if (dpResult.dpTable[i][w] !== dpResult.dpTable[i - 1][w]) {
                w -= item.weight;
            }
        }
        path.push(`0-${w}`);
        return path;
    };
    const dpPathCells = getDPPathCells();
    const colors = [
        "bg-indigo-500 border-indigo-650/30",
        "bg-cyan-500 border-cyan-600/30",
        "bg-emerald-500 border-emerald-600/30",
        "bg-yellow-500 border-yellow-600/30",
        "bg-purple-500 border-purple-600/30",
        "bg-pink-500 border-pink-600/30",
    ];
    return (<div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20 uppercase tracking-wider">
            Step 4 of 5
          </span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-2">Container Capacity Optimizer</h1>
          <p className="text-sm text-white/50">Maximize cargo value loaded into standard shipping containers within payload limits.</p>
        </div>

        {/* Tabs */}
        <div className="flex bg-[#0c0c1f] p-1 rounded-xl border border-white/5">
          <button onClick={() => setActiveTab("01")} className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${activeTab === "01"
            ? "bg-indigo-600 text-white shadow-sm"
            : "text-white/40 hover:text-white/70"}`}>
            0/1 Knapsack (DP)
          </button>
          <button onClick={() => setActiveTab("fractional")} className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${activeTab === "fractional"
            ? "bg-cyan-500 text-black font-bold shadow-sm"
            : "text-white/40 hover:text-white/70"}`}>
            Fractional Knapsack (Greedy)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inventory manifest (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#111127] border border-white/5 rounded-2xl p-5 shadow-lg space-y-4">
            <h3 className="text-base font-bold text-white">Cargo Manifest</h3>
            <div className="max-h-[160px] overflow-y-auto pr-1 space-y-2">
              {items.map((item) => (<div key={item.id} className="bg-[#0c0c1f] border border-white/5 rounded-xl p-3 flex justify-between items-center text-xs font-mono">
                  <div className="space-y-0.5">
                    <span className="text-white font-bold block">{item.name}</span>
                    <span className="text-white/40">
                      W: <strong className="text-indigo-400 font-semibold">{item.weight}kg</strong> · V:{" "}
                      <strong className="text-cyan-400 font-semibold">${item.value}k</strong>
                    </span>
                  </div>
                  <button onClick={() => handleDeleteDeleteItem(item.id)} className="p-1 rounded-lg text-white/20 hover:text-rose-450 hover:bg-rose-500/10 transition cursor-pointer">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                      <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                    </svg>
                  </button>
                </div>))}
            </div>

            <form onSubmit={handleAddItem} className="space-y-3 pt-2 border-t border-white/5">
              <span className="text-[10px] text-white/40 block font-bold uppercase">Add Cargo Item</span>
              <input type="text" required placeholder="Item Label (e.g. Spices)" value={itemName} onChange={(e) => setItemName(e.target.value)} className="w-full bg-[#0c0c1f] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"/>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" required min="1" placeholder="Weight (kg)" value={itemWeight} onChange={(e) => setItemWeight(e.target.value)} className="bg-[#0c0c1f] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"/>
                <input type="number" required min="1" placeholder="Value ($k)" value={itemValue} onChange={(e) => setItemValue(e.target.value)} className="bg-[#0c0c1f] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"/>
              </div>
              <button type="submit" className="w-full py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all cursor-pointer shadow">
                Add Cargo
              </button>
            </form>
          </div>

          <div className="bg-[#111127] border border-white/5 rounded-2xl p-5 shadow-lg space-y-3">
            <label className="flex justify-between text-xs font-bold text-white/60">
              <span>Container Weight Limit</span>
              <span className="font-mono text-cyan-400 font-bold">{capacity} kg</span>
            </label>
            <input type="range" min="2" max="15" value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} className="w-full accent-cyan-400 bg-white/10 rounded-lg cursor-pointer h-1"/>
          </div>
        </div>

        {/* Right optimization visual display (8 cols) */}
        <div className="lg:col-span-8 bg-[#111127] border border-white/5 rounded-2xl p-6 shadow-lg flex flex-col justify-between min-h-[400px]">
          {activeTab === "01" ? (<div className="space-y-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white mb-2">0/1 DP State Array Matrix</h3>
                <p className="text-xs text-white/40 leading-relaxed font-medium">
                  DP matrix values. The highlighted cells trace the optimal subset loaded into the container.
                </p>
              </div>

              <div className="flex-1 overflow-auto max-h-[220px] border border-white/5 rounded-xl bg-[#0c0c1f] p-4 mt-2">
                {dpResult && dpResult.dpTable ? (<table className="w-full text-center border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] text-white/40 font-mono">
                        <th className="px-3 py-1.5 text-left font-bold">Cargo Item</th>
                        {Array.from({ length: capacity + 1 }).map((_, w) => (<th key={`h-${w}`} className="px-2 py-1.5 font-bold">W:{w}</th>))}
                      </tr>
                    </thead>
                    <tbody className="text-xs font-mono">
                      <tr className="border-b border-white/5 text-white/30">
                        <td className="px-3 py-2 text-left truncate max-w-[120px] font-semibold text-[10px]">Ø (No Cargo)</td>
                        {dpResult.dpTable[0].map((val, w) => {
                    const isPath = dpPathCells.includes(`0-${w}`);
                    return (<td key={`dp-0-${w}`} className={`px-2 py-2 ${isPath ? "bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30 rounded" : ""}`}>
                              {val}
                            </td>);
                })}
                      </tr>
                      {items.map((item, idx) => (<tr key={`row-${item.id}`} className="border-b border-white/5 text-white/80">
                          <td className="px-3 py-2 text-left truncate max-w-[120px] font-bold text-[10px] text-white/50">
                            {item.name} ({item.weight}k)
                          </td>
                          {dpResult.dpTable[idx + 1].map((val, w) => {
                        const isPath = dpPathCells.includes(`${idx + 1}-${w}`);
                        return (<td key={`dp-${idx + 1}-${w}`} className={`px-2 py-2 transition-all ${isPath ? "bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30 rounded scale-105" : ""}`}>
                                {val}
                              </td>);
                    })}
                        </tr>))}
                    </tbody>
                  </table>) : (<span className="text-xs text-white/20 italic block text-center py-4">Manifest empty.</span>)}
              </div>

              {dpResult && (<div className="border-t border-white/5 pt-4 grid grid-cols-3 gap-2">
                  <div className="bg-[#0c0c1f]/40 p-3 rounded-xl text-center border border-white/5">
                    <span className="text-[10px] text-white/40 block">Max Manifest Value</span>
                    <span className="text-lg font-extrabold text-indigo-400 font-mono">${dpResult.maxValue}k</span>
                  </div>
                  <div className="bg-[#0c0c1f]/40 p-3 rounded-xl text-center border border-white/5">
                    <span className="text-[10px] text-white/40 block">Total Packed Weight</span>
                    <span className="text-lg font-extrabold text-white font-mono">{dpResult.totalWeight} kg</span>
                  </div>
                  <div className="bg-[#0c0c1f]/40 p-3 rounded-xl text-center border border-white/5 flex flex-col justify-between">
                    <span className="text-[10px] text-white/40 block">Packed Items</span>
                    <span className="text-sm font-bold text-cyan-400 truncate">{dpResult.selectedItems.map(i => i.name.split(" ")[0]).join(", ")}</span>
                  </div>
                </div>)}
            </div>) : (<div className="space-y-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white mb-2">Greedy Fractional Packing</h3>
                <p className="text-xs text-white/40 leading-relaxed font-medium">
                  Cargo sorted by value density ratio. Fractions loaded until payload capacity is reached.
                </p>
              </div>

              {greedyResult && (<div className="space-y-2 py-4">
                  <span className="text-[10px] text-white/40 block font-bold uppercase tracking-wider">Stacked utilization</span>
                  <div className="w-full h-10 bg-[#0c0c1f] rounded-2xl overflow-hidden border border-white/5 flex">
                    {greedyResult.selectedItems.map((item, idx) => {
                    const fraction = greedyResult.fractions[item.id] || 0;
                    const widthPercent = ((item.weight * fraction) / capacity) * 100;
                    if (widthPercent <= 0)
                        return null;
                    return (<div key={item.id} style={{ width: `${widthPercent}%` }} className={`${colors[idx % colors.length]} h-full border-r flex flex-col items-center justify-center text-[9px] font-mono font-bold text-black overflow-hidden truncate px-1`} title={`${item.name} (${(fraction * 100).toFixed(0)}%)`}>
                          <span className="truncate">{item.name.split(" ")[0]}</span>
                          <span>{(fraction * 100).toFixed(0)}%</span>
                        </div>);
                })}
                  </div>
                </div>)}

              <div className="border-t border-white/5 pt-4 grid grid-cols-3 gap-2">
                <div className="bg-[#0c0c1f]/40 p-3 rounded-xl text-center border border-white/5">
                  <span className="text-[10px] text-white/40 block">Max Manifest Value</span>
                  <span className="text-lg font-extrabold text-cyan-400 font-mono">
                    ${greedyResult?.maxValue.toFixed(1)}k
                  </span>
                </div>
                <div className="bg-[#0c0c1f]/40 p-3 rounded-xl text-center border border-white/5">
                  <span className="text-[10px] text-white/40 block">Total Packed Weight</span>
                  <span className="text-lg font-extrabold text-white font-mono">
                    {greedyResult?.totalWeight.toFixed(1)} kg
                  </span>
                </div>
                <div className="bg-[#0c0c1f]/40 p-3 rounded-xl text-center border border-white/5">
                  <span className="text-[10px] text-white/40 block">Packed Items</span>
                  <span className="text-sm font-bold text-indigo-400 truncate">
                    {greedyResult?.selectedItems.map(i => i.name.split(" ")[0]).join(", ")}
                  </span>
                </div>
              </div>
            </div>)}

          {/* Next Step */}
          <div className="border-t border-white/5 pt-4 mt-4 flex justify-end">
            <button onClick={onNextStep} className="py-2.5 px-6 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all cursor-pointer flex items-center gap-2 shadow">
              Step 5: Route Delivery Path →
            </button>
          </div>
        </div>
      </div>
    </div>);
}
