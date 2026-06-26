import React, { useState, useEffect, useRef } from "react";
import { Graph } from "../dsa/Graph";
export default function GraphVisualizer({ onNextStep }) {
    const [graph] = useState(() => new Graph());
    const [nodes, setNodes] = useState([]);
    const [edges, setEdges] = useState([]);
    // Interaction States
    const [selectedStartNode, setSelectedStartNode] = useState("MUM");
    const [selectedEndNode, setSelectedEndNode] = useState("DEL");
    const [activeAlgorithm, setActiveAlgorithm] = useState(null);
    // Playback states
    const [animationSteps, setAnimationSteps] = useState([]);
    const [currentStepIdx, setCurrentStepIdx] = useState(-1);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(50);
    const [simLog, setSimLog] = useState([]);
    const [shortestPath, setShortestPath] = useState([]);
    const [totalDistance, setTotalDistance] = useState(null);
    // Manual Creation
    const [edgeStartNode, setEdgeStartNode] = useState(null);
    const [creationMode, setCreationMode] = useState("drag");
    const canvasRef = useRef(null);
    const animationRef = useRef(null);
    const draggedNodeId = useRef(null);
    const syncGraph = () => {
        setNodes(graph.getNodes());
        setEdges(graph.getEdges());
    };
    // Load Indian Logistics Highway Network
    const loadSampleNetwork = () => {
        stopAnimation();
        resetVisuals();
        // Clear
        const allNodes = graph.getNodes();
        allNodes.forEach((n) => graph.removeNode(n.id));
        // Add nodes (representing major hubs in Western/Central/Northern India)
        graph.addNode({ id: "MUM", label: "Mumbai Hub", x: 100, y: 220 });
        graph.addNode({ id: "PUN", label: "Pune Warehouse", x: 250, y: 300 });
        graph.addNode({ id: "AMD", label: "Ahmedabad depot", x: 250, y: 100 });
        graph.addNode({ id: "IND", label: "Indore Distribution", x: 440, y: 140 });
        graph.addNode({ id: "BLR", label: "Bangalore Cargo", x: 440, y: 300 });
        graph.addNode({ id: "DEL", label: "Delhi Terminal", x: 620, y: 180 });
        // Add edges with realistic highway distances (units in hundreds of km)
        graph.addEdge("MUM", "PUN", 2); // ~150km
        graph.addEdge("MUM", "AMD", 5); // ~500km
        graph.addEdge("AMD", "IND", 4); // ~400km
        graph.addEdge("PUN", "BLR", 8); // ~800km
        graph.addEdge("IND", "DEL", 8); // ~800km
        graph.addEdge("BLR", "DEL", 18); // ~1800km
        graph.addEdge("AMD", "DEL", 9); // ~900km
        graph.addEdge("IND", "BLR", 10); // ~1000km
        syncGraph();
        setSelectedStartNode("MUM");
        setSelectedEndNode("DEL");
    };
    useEffect(() => {
        loadSampleNetwork();
        return () => stopAnimation();
    }, [graph]);
    useEffect(() => {
        renderCanvas();
    }, [nodes, edges, currentStepIdx, animationSteps, shortestPath, edgeStartNode]);
    const stopAnimation = () => {
        if (animationRef.current) {
            window.clearInterval(animationRef.current);
            animationRef.current = null;
        }
        setIsPlaying(false);
    };
    const resetVisuals = () => {
        stopAnimation();
        setAnimationSteps([]);
        setCurrentStepIdx(-1);
        setActiveAlgorithm(null);
        setShortestPath([]);
        setTotalDistance(null);
        setSimLog([]);
    };
    const playAnimation = (stepsList, type, targetPath = []) => {
        stopAnimation();
        setAnimationSteps(stepsList);
        setActiveAlgorithm(type);
        setIsPlaying(true);
        let idx = 0;
        const intervalDelay = 1200 - speed * 10;
        animationRef.current = window.setInterval(() => {
            if (idx < stepsList.length) {
                setCurrentStepIdx(idx);
                const step = stepsList[idx];
                const logMsg = `Hub [${step.current}] explored successfully.`;
                setSimLog((prev) => [...prev, logMsg]);
                idx++;
            }
            else {
                stopAnimation();
                setIsPlaying(false);
                if (type === "dijkstra") {
                    setShortestPath(targetPath);
                }
            }
        }, intervalDelay);
    };
    const runAlgorithm = (type) => {
        resetVisuals();
        if (!graph.hasNode(selectedStartNode))
            return;
        if (type === "bfs") {
            const res = graph.bfs(selectedStartNode);
            playAnimation(res.steps, "bfs");
        }
        else if (type === "dfs") {
            const res = graph.dfs(selectedStartNode);
            playAnimation(res.steps, "dfs");
        }
        else {
            if (!graph.hasNode(selectedEndNode))
                return;
            const res = graph.dijkstra(selectedStartNode, selectedEndNode);
            setTotalDistance(res.distance === Infinity ? null : res.distance);
            playAnimation(res.steps, "dijkstra", res.path);
        }
    };
    const renderCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas)
            return;
        const ctx = canvas.getContext("2d");
        if (!ctx)
            return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const currentStep = animationSteps[currentStepIdx] || null;
        const visitedNodes = new Set(currentStep?.visited || []);
        const currentNode = currentStep?.current || null;
        const pathNodes = new Set(shortestPath);
        // Draw Edges
        edges.forEach((edge) => {
            const fromNode = graph.getNode(edge.from);
            const toNode = graph.getNode(edge.to);
            if (!fromNode || !toNode)
                return;
            let isPathEdge = false;
            if (shortestPath.length > 1) {
                const fromIdx = shortestPath.indexOf(edge.from);
                const toIdx = shortestPath.indexOf(edge.to);
                if (fromIdx !== -1 && toIdx !== -1 && Math.abs(fromIdx - toIdx) === 1) {
                    isPathEdge = true;
                }
            }
            ctx.beginPath();
            ctx.moveTo(fromNode.x, fromNode.y);
            ctx.lineTo(toNode.x, toNode.y);
            ctx.strokeStyle = isPathEdge ? "#34d399" : "rgba(255, 255, 255, 0.08)";
            ctx.lineWidth = isPathEdge ? 3.5 : 1.5;
            ctx.stroke();
            // Weight label
            const midX = (fromNode.x + toNode.x) / 2;
            const midY = (fromNode.y + toNode.y) / 2;
            ctx.fillStyle = "rgba(12, 12, 31, 0.95)";
            ctx.beginPath();
            ctx.arc(midX, midY, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = "bold 9px monospace";
            ctx.fillStyle = isPathEdge ? "#34d399" : "rgba(255,255,255,0.4)";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(`${edge.weight * 100}km`, midX, midY);
        });
        // Draw Nodes
        nodes.forEach((node) => {
            ctx.beginPath();
            ctx.arc(node.x, node.y, 22, 0, Math.PI * 2);
            let fillColor = "#111127";
            let strokeColor = "rgba(255, 255, 255, 0.15)";
            let textColor = "rgba(255, 255, 255, 0.8)";
            if (node.id === currentNode) {
                fillColor = "#facc15";
                strokeColor = "#eab308";
                textColor = "#0c0c1f";
            }
            else if (pathNodes.has(node.id)) {
                fillColor = "#34d399";
                strokeColor = "#10b981";
                textColor = "#0c0c1f";
            }
            else if (visitedNodes.has(node.id)) {
                fillColor = "#22d3ee";
                strokeColor = "#06b6d4";
                textColor = "#0c0c1f";
            }
            else if (node.id === edgeStartNode) {
                fillColor = "#6366f1";
                strokeColor = "#4f46e5";
                textColor = "#ffffff";
            }
            ctx.fillStyle = fillColor;
            ctx.fill();
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 2.5;
            ctx.stroke();
            ctx.font = "bold 10px monospace";
            ctx.fillStyle = textColor;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(node.id, node.x, node.y);
            ctx.font = "9px sans-serif";
            ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
            ctx.textAlign = "center";
            ctx.fillText(node.label, node.x, node.y + 34);
        });
    };
    const handleCanvasMouseDown = (e) => {
        const canvas = canvasRef.current;
        if (!canvas)
            return;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const clickedNode = nodes.find((node) => Math.hypot(node.x - x, node.y - y) <= 22);
        if (creationMode === "node") {
            if (!clickedNode) {
                const nextId = String.fromCharCode(65 + nodes.length);
                graph.addNode({ id: nextId, label: `Hub ${nextId}`, x, y });
                syncGraph();
                setCreationMode("drag");
            }
        }
        else if (creationMode === "edge") {
            if (clickedNode) {
                if (!edgeStartNode) {
                    setEdgeStartNode(clickedNode.id);
                }
                else {
                    if (edgeStartNode !== clickedNode.id) {
                        const weightInput = prompt(`Enter distance (x100 km) from ${edgeStartNode} to ${clickedNode.id}:`, "3");
                        const w = parseInt(weightInput || "");
                        if (!isNaN(w) && w > 0) {
                            graph.addEdge(edgeStartNode, clickedNode.id, w);
                            syncGraph();
                        }
                    }
                    setEdgeStartNode(null);
                    setCreationMode("drag");
                }
            }
            else {
                setEdgeStartNode(null);
            }
        }
        else {
            if (clickedNode) {
                draggedNodeId.current = clickedNode.id;
            }
        }
    };
    const handleCanvasMouseMove = (e) => {
        if (creationMode !== "drag" || !draggedNodeId.current)
            return;
        const canvas = canvasRef.current;
        if (!canvas)
            return;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const node = graph.getNode(draggedNodeId.current);
        if (node) {
            node.x = Math.max(25, Math.min(canvas.width - 25, x));
            node.y = Math.max(25, Math.min(canvas.height - 25, y));
            syncGraph();
        }
    };
    const handleCanvasMouseUp = () => {
        draggedNodeId.current = null;
    };
    return (<div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20 uppercase tracking-wider">
            Step 5 of 5
          </span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-2">Transit Delivery router</h1>
          <p className="text-sm text-white/50">Determine the shortest shipping route across India's logistics network using pathfinding algorithms.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Canvas Area */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-[#111127] border border-white/5 rounded-2xl p-4 shadow-lg relative overflow-hidden flex flex-col justify-between h-[450px]">
            <div className="flex justify-between items-center px-2 pb-2 border-b border-white/5 text-[10px] text-white/40">
              <div className="flex gap-4">
                <span>Hubs: {nodes.length}</span>
                <span>Highways: {edges.length}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setCreationMode("node")} className={`px-2 py-0.5 rounded border text-[9px] font-bold cursor-pointer transition-all ${creationMode === "node" ? "bg-indigo-650 text-white border-indigo-500" : "bg-white/5 text-white/60 border-white/5"}`}>
                  + Add Hub
                </button>
                <button onClick={() => setCreationMode("edge")} className={`px-2 py-0.5 rounded border text-[9px] font-bold cursor-pointer transition-all ${creationMode === "edge" ? "bg-indigo-650 text-white border-indigo-500" : "bg-white/5 text-white/60 border-white/5"}`}>
                  + Connect highway
                </button>
              </div>
            </div>

            <canvas ref={canvasRef} width={750} height={360} onMouseDown={handleCanvasMouseDown} onMouseMove={handleCanvasMouseMove} onMouseUp={handleCanvasMouseUp} onMouseLeave={handleCanvasMouseUp} className="w-full flex-1 cursor-grab active:cursor-grabbing"/>
          </div>

          <div className="bg-[#111127] border border-white/5 rounded-2xl p-5 shadow-lg space-y-3">
            <span className="text-[10px] text-white/40 block font-bold uppercase tracking-wider">Router Logs</span>
            <div className="bg-[#0c0c1f] rounded-xl p-3 h-28 overflow-y-auto border border-white/5 font-mono text-[10px] text-white/40 space-y-1">
              {simLog.length === 0 ? (<span className="italic block text-center py-4">Awaiting router calculation...</span>) : (simLog.map((log, idx) => <div key={idx} className="text-cyan-400">{log}</div>))}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="lg:col-span-4 bg-[#111127] border border-white/5 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="space-y-5">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider">Delivery Routing</h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-white/30 block mb-1">Start Hub</label>
                  <select value={selectedStartNode} onChange={(e) => setSelectedStartNode(e.target.value)} className="w-full bg-[#0c0c1f] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none">
                    {nodes.map((n) => (<option key={n.id} value={n.id}>{n.id} ({n.label.split(" ")[0]})</option>))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-white/30 block mb-1">End Hub</label>
                  <select value={selectedEndNode} onChange={(e) => setSelectedEndNode(e.target.value)} className="w-full bg-[#0c0c1f] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none">
                    {nodes.map((n) => (<option key={n.id} value={n.id}>{n.id} ({n.label.split(" ")[0]})</option>))}
                  </select>
                </div>
              </div>

              <div>
                <label className="flex justify-between text-[10px] text-white/30 mb-1">
                  <span>Playback Speed</span>
                  <span className="font-mono text-indigo-400 font-bold">{speed}%</span>
                </label>
                <input type="range" min="10" max="100" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-indigo-500 bg-white/10 rounded-lg cursor-pointer h-1"/>
              </div>
            </div>

            <div className="h-px bg-white/5"/>

            <div className="space-y-2">
              <button onClick={() => runAlgorithm("dijkstra")} className="w-full py-2 rounded-xl text-xs font-bold bg-indigo-650 hover:bg-indigo-600 text-white transition-all cursor-pointer shadow">
                Compute Shortest Route (Dijkstra)
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => runAlgorithm("bfs")} className="py-2 rounded-lg text-xs font-bold bg-[#0c0c1f] hover:bg-white/5 border border-white/5 text-white cursor-pointer">Run BFS</button>
                <button onClick={() => runAlgorithm("dfs")} className="py-2 rounded-lg text-xs font-bold bg-[#0c0c1f] hover:bg-white/5 border border-white/5 text-white cursor-pointer">Run DFS</button>
              </div>
            </div>

            {shortestPath.length > 0 && totalDistance !== null && (<div className="bg-emerald-400/10 border border-emerald-400/20 p-3 rounded-xl space-y-1.5 text-xs">
                <span className="text-emerald-400 font-bold block">Shortest Route established</span>
                <div className="font-mono text-[10px] text-white/70">
                  Path: <strong className="text-white">{shortestPath.join(" → ")}</strong>
                </div>
                <div className="font-mono text-[10px] text-white/70">
                  Transit Distance: <strong className="text-white">{totalDistance * 100} km</strong>
                </div>
              </div>)}
          </div>

          {/* Reset / Pipeline loop */}
          <div className="pt-4 border-t border-white/5 mt-4 flex gap-2">
            <button onClick={loadSampleNetwork} className="py-2 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 text-white/60 border border-white/5 cursor-pointer flex-1">
              Reset Map
            </button>
            <button onClick={onNextStep} className="py-2 px-4 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black cursor-pointer flex-1 text-center shadow font-bold">
              Complete Pipeline!
            </button>
          </div>
        </div>
      </div>
    </div>);
}
