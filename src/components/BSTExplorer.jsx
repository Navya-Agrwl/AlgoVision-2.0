import React, { useState, useEffect } from "react";
import { BST, BSTNode } from "../dsa/BST";
export default function BSTExplorer({ onNextStep }) {
    const [bst] = useState(() => new BST((a, b) => a - b));
    const [version, setVersion] = useState(0);
    // UI inputs
    const [insertVal, setInsertVal] = useState("");
    const [deleteVal, setDeleteVal] = useState("");
    const [searchVal, setSearchVal] = useState("");
    // Highlighting states
    const [searchPath, setSearchPath] = useState([]);
    const [traversalHighlight, setTraversalHighlight] = useState([]);
    const [traversalActiveIdx, setTraversalActiveIdx] = useState(-1);
    const [rangeHighlights, setRangeHighlights] = useState([]);
    const [rangeLow, setRangeLow] = useState("");
    const [rangeHigh, setRangeHigh] = useState("");
    const triggerUpdate = () => setVersion((v) => v + 1);
    // Initialize with standard values (simulated Indian storage bin allocations)
    useEffect(() => {
        [50, 30, 70, 20, 40, 60, 80].forEach((val) => bst.insert(val));
        triggerUpdate();
    }, [bst]);
    const handleInsert = (e) => {
        e.preventDefault();
        const val = parseInt(insertVal);
        if (isNaN(val))
            return;
        bst.insert(val);
        setInsertVal("");
        clearHighlights();
        triggerUpdate();
    };
    const handleDelete = (e) => {
        e.preventDefault();
        const val = parseInt(deleteVal);
        if (isNaN(val))
            return;
        bst.delete(val);
        setDeleteVal("");
        clearHighlights();
        triggerUpdate();
    };
    const handleSearch = (e) => {
        e.preventDefault();
        const val = parseInt(searchVal);
        if (isNaN(val))
            return;
        clearHighlights();
        // Find path
        const path = [];
        let curr = bst.root;
        while (curr) {
            path.push(curr.value);
            if (val === curr.value)
                break;
            curr = val < curr.value ? curr.left : curr.right;
        }
        setSearchPath(path);
        setSearchVal("");
    };
    const handleRangeSearch = (e) => {
        e.preventDefault();
        const low = parseInt(rangeLow);
        const high = parseInt(rangeHigh);
        if (isNaN(low) || isNaN(high))
            return;
        clearHighlights();
        const results = bst.rangeSearch(low, high);
        setRangeHighlights(results);
    };
    const runTraversal = (type) => {
        clearHighlights();
        let order = [];
        if (type === "in")
            order = bst.inOrder();
        else if (type === "pre")
            order = bst.preOrder();
        else
            order = bst.postOrder();
        setTraversalHighlight(order);
        let idx = 0;
        setTraversalActiveIdx(0);
        const interval = setInterval(() => {
            idx++;
            if (idx < order.length) {
                setTraversalActiveIdx(idx);
            }
            else {
                clearInterval(interval);
                setTimeout(() => setTraversalActiveIdx(-1), 1000);
            }
        }, 600);
    };
    const clearHighlights = () => {
        setSearchPath([]);
        setTraversalHighlight([]);
        setTraversalActiveIdx(-1);
        setRangeHighlights([]);
    };
    // Node layout helper
    const nodesList = [];
    const layoutTree = (node, depth, left, right, parentX, parentY) => {
        if (!node)
            return;
        const x = (left + right) / 2;
        const y = depth * 60 + 40;
        nodesList.push({ value: node.value, x, y, px: parentX, py: parentY });
        layoutTree(node.left, depth + 1, left, x, x, y);
        layoutTree(node.right, depth + 1, x, right, x, y);
    };
    layoutTree(bst.root, 0, 40, 760, null, null);
    const isNodeActiveTraversal = (val) => {
        if (traversalActiveIdx === -1)
            return false;
        return traversalHighlight[traversalActiveIdx] === val;
    };
    const getNodeColor = (val) => {
        if (isNodeActiveTraversal(val))
            return "fill-yellow-400 stroke-yellow-500 shadow-glow-yellow";
        if (searchPath.includes(val)) {
            if (searchPath[searchPath.length - 1] === val)
                return "fill-emerald-400 stroke-emerald-500 shadow-glow-green";
            return "fill-cyan-400 stroke-cyan-500";
        }
        if (rangeHighlights.includes(val))
            return "fill-indigo-400 stroke-indigo-500";
        return "fill-[#111127] stroke-white/20";
    };
    const getTextColor = (val) => {
        if (isNodeActiveTraversal(val))
            return "fill-[#0a0a1a]";
        if (searchPath.includes(val))
            return "fill-[#0a0a1a]";
        return "fill-white/80";
    };
    return (<div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20 uppercase tracking-wider">
            Step 3 of 5
          </span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-2">Warehouse Storage Routing (BST)</h1>
          <p className="text-sm text-white/50">Store packages in specific warehouse bins sorted numerically for rapid access.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: SVG Visualizer */}
        <div className="lg:col-span-8 bg-[#111127] border border-white/5 rounded-2xl p-6 flex flex-col justify-between h-[450px] relative shadow-lg overflow-hidden">
          <div className="absolute top-4 left-6 flex gap-2">
            <span className="text-xs font-mono text-white/30">Binary Search Storage Layout</span>
          </div>

          <div className="w-full flex-1 flex items-center justify-center overflow-auto mt-4">
            {bst.root ? (<svg viewBox="0 0 800 320" className="w-full h-full max-h-[350px]">
                {nodesList.map((node) => {
                if (node.px === null || node.py === null)
                    return null;
                const isHighlightedEdge = searchPath.includes(node.value) &&
                    searchPath.includes(node.value < node.px ? node.px : node.px);
                return (<line key={`edge-${node.value}`} x1={node.px} y1={node.py} x2={node.x} y2={node.y} stroke={isHighlightedEdge ? "#22d3ee" : "rgba(255,255,255,0.06)"} strokeWidth={isHighlightedEdge ? 2 : 1.5} className="transition-all duration-300"/>);
            })}

                {nodesList.map((node) => (<g key={`node-${node.value}`} className="cursor-pointer group">
                    <circle cx={node.x} cy={node.y} r={18} className={`${getNodeColor(node.value)} transition-all duration-300 stroke-2`}/>
                    <text x={node.x} y={node.y + 4} textAnchor="middle" fontSize={11} fontWeight="bold" className={`${getTextColor(node.value)} font-mono pointer-events-none transition-all duration-300`}>
                      {node.value}
                    </text>
                  </g>))}
              </svg>) : (<div className="text-xs text-white/20 font-mono italic">No storage bins allocated.</div>)}
          </div>

          {/* Stats Bar */}
          <div className="border-t border-white/5 pt-4 grid grid-cols-4 gap-2 text-center">
            <div className="bg-[#0c0c1f]/40 p-2 rounded-xl border border-white/5">
              <span className="text-[10px] text-white/30 block">Shelf Levels</span>
              <span className="text-sm font-bold text-white font-mono">{bst.height()}</span>
            </div>
            <div className="bg-[#0c0c1f]/40 p-2 rounded-xl border border-white/5">
              <span className="text-[10px] text-white/30 block">Allocated Bins</span>
              <span className="text-sm font-bold text-white font-mono">{bst.size}</span>
            </div>
            <div className="bg-[#0c0c1f]/40 p-2 rounded-xl border border-white/5">
              <span className="text-[10px] text-white/30 block">Min Bin ID</span>
              <span className="text-sm font-bold text-cyan-400 font-mono">
                {bst.min() !== undefined ? bst.min() : "-"}
              </span>
            </div>
            <div className="bg-[#0c0c1f]/40 p-2 rounded-xl border border-white/5">
              <span className="text-[10px] text-white/30 block">Max Bin ID</span>
              <span className="text-sm font-bold text-indigo-400 font-mono">
                {bst.max() !== undefined ? bst.max() : "-"}
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Controllers */}
        <div className="lg:col-span-4 bg-[#111127] border border-white/5 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider">Node Operations</h3>
            
            {/* Insert / Delete */}
            <div className="grid grid-cols-2 gap-2">
              <form onSubmit={handleInsert} className="flex gap-1.5">
                <input type="number" placeholder="Allocate Bin" value={insertVal} onChange={(e) => setInsertVal(e.target.value)} className="w-full bg-[#0c0c1f] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"/>
                <button type="submit" className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all cursor-pointer">
                  +
                </button>
              </form>

              <form onSubmit={handleDelete} className="flex gap-1.5">
                <input type="number" placeholder="Deallocate" value={deleteVal} onChange={(e) => setDeleteVal(e.target.value)} className="w-full bg-[#0c0c1f] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"/>
                <button type="submit" className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition-all cursor-pointer">
                  -
                </button>
              </form>
            </div>

            {/* Search */}
            <form onSubmit={handleSearch} className="flex gap-1.5">
              <input type="number" placeholder="Find Package Bin" value={searchVal} onChange={(e) => setSearchVal(e.target.value)} className="w-full bg-[#0c0c1f] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"/>
              <button type="submit" className="px-4 py-1.5 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 transition-all cursor-pointer">
                Find
              </button>
            </form>

            {/* Range Search */}
            <form onSubmit={handleRangeSearch} className="space-y-2 p-3 bg-[#0c0c1f]/40 border border-white/5 rounded-xl">
              <span className="text-[10px] text-white/40 block font-bold">Range Filter search</span>
              <div className="flex gap-1.5 items-center">
                <input type="number" placeholder="Low Bin" value={rangeLow} onChange={(e) => setRangeLow(e.target.value)} className="w-full bg-[#0c0c1f] border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"/>
                <span className="text-white/20 text-xs">to</span>
                <input type="number" placeholder="High Bin" value={rangeHigh} onChange={(e) => setRangeHigh(e.target.value)} className="w-full bg-[#0c0c1f] border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"/>
                <button type="submit" className="px-3 py-1 rounded-lg text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-black transition-all cursor-pointer">
                  Go
                </button>
              </div>
            </form>

            <div className="h-px bg-white/5"/>

            {/* Traversals */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider">Traversals</h3>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => runTraversal("in")} className="py-1 rounded bg-white/5 hover:bg-white/10 text-[9px] border border-white/5 text-white cursor-pointer">In-Order</button>
                <button onClick={() => runTraversal("pre")} className="py-1 rounded bg-white/5 hover:bg-white/10 text-[9px] border border-white/5 text-white cursor-pointer">Pre-Order</button>
                <button onClick={() => runTraversal("post")} className="py-1 rounded bg-white/5 hover:bg-white/10 text-[9px] border border-white/5 text-white cursor-pointer">Post-Order</button>
              </div>
            </div>
          </div>

          {/* Proceed */}
          <div className="pt-4 border-t border-white/5 mt-4">
            <button onClick={onNextStep} className="w-full py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all cursor-pointer text-center shadow">
              Step 4: Load Container packing →
            </button>
          </div>
        </div>
      </div>
    </div>);
}
