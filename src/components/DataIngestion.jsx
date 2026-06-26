import React, { useState, useEffect, useRef } from "react";
import { Queue } from "../dsa/Queue";
import { PriorityQueue } from "../dsa/PriorityQueue";
import { HashMap } from "../dsa/HashMap";
// Initial Indian product catalogue manifest
const initialCatalogue = [
    { id: "ORD-IND-101", product: "Surat Textiles", weight: 45, value: "₹25,000", destination: "Mumbai" },
    { id: "ORD-IND-102", product: "Ahmedabad Cotton", weight: 30, value: "₹18,000", destination: "Delhi" },
    { id: "ORD-IND-103", product: "Kashmiri Saffron", weight: 12, value: "₹65,000", destination: "Ahmedabad" },
    { id: "ORD-IND-104", product: "Darjeeling Tea", weight: 25, value: "₹15,000", destination: "Pune" },
    { id: "ORD-IND-105", product: "Nashik Grapes Pack", weight: 55, value: "₹9,000", destination: "Indore" },
];
export default function DataIngestion({ onNextStep }) {
    // Catalogue Manifest state
    const [catalogue, setCatalogue] = useState(initialCatalogue);
    // Queue State
    const [queueInstance] = useState(() => new Queue());
    const [queueList, setQueueList] = useState([]);
    const [manualOrderId, setManualOrderId] = useState("");
    const [manualDest, setManualDest] = useState("Mumbai");
    // Priority Queue State
    const [pqInstance] = useState(() => new PriorityQueue((a, b) => a.weight - b.weight)); // Min weight prioritized
    const [pqList, setPqList] = useState([]);
    const [pqWeightInput, setPqWeightInput] = useState(50);
    // HashMap State
    const [hashInstance] = useState(() => new HashMap(16));
    const [buckets, setBuckets] = useState([]);
    const [lookupKey, setLookupKey] = useState("");
    const [lookupResult, setLookupResult] = useState(null);
    const [highlightedBucket, setHighlightedBucket] = useState(null);
    const [resizeCount, setResizeCount] = useState(0);
    const fileInputRef = useRef(null);
    // Sync initial hashmap buckets
    useEffect(() => {
        setBuckets([...hashInstance.buckets]);
    }, [hashInstance]);
    // Queue Operations
    const handleEnqueue = (orderId, dest) => {
        queueInstance.enqueue(`${orderId} (${dest})`);
        setQueueList(queueInstance.toArray());
    };
    const handleDequeue = () => {
        queueInstance.dequeue();
        setQueueList(queueInstance.toArray());
    };
    // Priority Queue Operations
    const handlePQEnqueue = (orderId, weight, dest) => {
        pqInstance.insert({ id: orderId, weight, destination: dest });
        setPqList(pqInstance.toArray());
    };
    const handlePQDequeue = () => {
        pqInstance.extractMin();
        setPqList(pqInstance.toArray());
    };
    // Helper to hash key (replicated DJB2 to show the hash result and index in UI)
    const getDJB2Index = (key, capacity) => {
        let hash = 5381;
        for (let i = 0; i < key.length; i++) {
            hash = (hash * 33 + key.charCodeAt(i)) | 0;
        }
        return Math.abs(hash) % capacity;
    };
    // Set lookup values in HashMap ledger
    const writeToHashMap = (key, value) => {
        const prevCapacity = hashInstance.buckets.length;
        hashInstance.set(key, value);
        const index = getDJB2Index(key, hashInstance.buckets.length);
        setHighlightedBucket(index);
        setBuckets([...hashInstance.buckets]);
        if (hashInstance.buckets.length > prevCapacity) {
            setResizeCount((c) => c + 1);
        }
        setTimeout(() => setHighlightedBucket(null), 1200);
    };
    const handleManualSet = (e) => {
        e.preventDefault();
        if (!manualOrderId)
            return;
        const valueStr = `Pkg: Weight ${pqWeightInput}kg, Dest: ${manualDest}`;
        // Ingest into ledger
        writeToHashMap(manualOrderId, valueStr);
        // Ingest into standard queue
        handleEnqueue(manualOrderId, manualDest);
        // Ingest into Priority Queue
        handlePQEnqueue(manualOrderId, pqWeightInput, manualDest);
        setManualOrderId("");
    };
    // Ingest entire catalogue manifest
    const handleIngestManifest = (manifestList = catalogue) => {
        manifestList.forEach((item) => {
            const valueStr = `Pkg: ${item.product}, Value: ${item.value}, Dest: ${item.destination}`;
            // 1. Write to Hashed ledger (HashMap)
            writeToHashMap(item.id, valueStr);
            // 2. Add to dispatch Queue
            handleEnqueue(item.id, item.destination);
            // 3. Add to Priority Dispatch (PQ)
            handlePQEnqueue(item.id, item.weight, item.destination);
        });
    };
    // Handle CSV/JSON File Upload
    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target?.result;
            if (!text)
                return;
            try {
                let uploadedItems = [];
                if (file.name.endsWith(".json")) {
                    // Parse JSON
                    const json = JSON.parse(text);
                    if (Array.isArray(json)) {
                        uploadedItems = json.map((item, idx) => ({
                            id: item.id || `ORD-UP-${idx + 101}`,
                            product: item.product || "Unknown cargo",
                            weight: parseInt(item.weight) || 20,
                            value: item.value || "₹10,000",
                            destination: item.destination || "Mumbai",
                        }));
                    }
                }
                else if (file.name.endsWith(".csv")) {
                    // Parse CSV (simple row parser)
                    const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 0);
                    if (lines.length > 1) {
                        const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
                        // Find column indices
                        const idIdx = headers.indexOf("id");
                        const prodIdx = headers.indexOf("product");
                        const weightIdx = headers.indexOf("weight");
                        const valIdx = headers.indexOf("value");
                        const destIdx = headers.indexOf("destination");
                        for (let i = 1; i < lines.length; i++) {
                            const columns = lines[i].split(",").map(c => c.trim());
                            if (columns.length >= headers.length) {
                                uploadedItems.push({
                                    id: idIdx !== -1 ? columns[idIdx] : `ORD-CSV-${i + 100}`,
                                    product: prodIdx !== -1 ? columns[prodIdx] : "CSV Package",
                                    weight: weightIdx !== -1 ? parseInt(columns[weightIdx]) || 15 : 15,
                                    value: valIdx !== -1 ? columns[valIdx] : "₹5,000",
                                    destination: destIdx !== -1 ? columns[destIdx] : "Delhi",
                                });
                            }
                        }
                    }
                }
                if (uploadedItems.length > 0) {
                    setCatalogue(uploadedItems);
                    // Auto ingest uploaded manifest
                    handleIngestManifest(uploadedItems);
                    alert(`Successfully uploaded and ingested ${uploadedItems.length} shipments into the ledger!`);
                }
                else {
                    alert("Could not extract any valid product items from the uploaded file.");
                }
            }
            catch (err) {
                alert("Error parsing file. Please make sure the format is correct.");
            }
        };
        reader.readAsText(file);
    };
    const handleMapGet = () => {
        if (!lookupKey)
            return;
        const value = hashInstance.get(lookupKey);
        setLookupResult(value !== undefined ? value : "Not Found");
        const index = getDJB2Index(lookupKey, hashInstance.buckets.length);
        setHighlightedBucket(index);
        setTimeout(() => setHighlightedBucket(null), 1200);
    };
    const handleMapDelete = () => {
        if (!lookupKey)
            return;
        const deleted = hashInstance.delete(lookupKey);
        setLookupResult(deleted ? "Deleted Successfully" : "Not Found");
        setBuckets([...hashInstance.buckets]);
        const index = getDJB2Index(lookupKey, hashInstance.buckets.length);
        setHighlightedBucket(index);
        setTimeout(() => setHighlightedBucket(null), 1200);
    };
    // Stats
    const activeEntriesCount = hashInstance.size();
    const capacity = buckets.length;
    const loadFactor = activeEntriesCount / (capacity || 1);
    const collisions = buckets.reduce((acc, b) => acc + (b && b.length > 1 ? b.length - 1 : 0), 0);
    return (<div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20 uppercase tracking-wider">
            Step 1 of 5
          </span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-2">Indian Cargo Ingestion & Ledger</h1>
          <p className="text-sm text-white/50">Upload your product catalogue manifest to register secure tracking IDs in the ledger.</p>
        </div>
      </div>

      {/* Catalogue upload / ingestion simulator */}
      <div className="bg-[#111127] border border-white/5 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h3 className="text-base font-bold text-white">Indian Product Catalogue Manifest</h3>
            <p className="text-xs text-white/40">Upload a `.csv` or `.json` file containing products or ingest the pre-loaded sample.</p>
          </div>
          <div className="flex gap-2">
            {/* Real File Input */}
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv,.json" className="hidden"/>
            <button onClick={() => fileInputRef.current?.click()} className="py-2.5 px-4 rounded-xl text-xs font-bold bg-[#0c0c1f] hover:bg-white/5 border border-white/5 text-white transition-all cursor-pointer shadow-md">
              📤 Upload CSV / JSON
            </button>
            <button onClick={() => handleIngestManifest(catalogue)} className="py-2.5 px-5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all cursor-pointer shadow-md">
              📥 Ingest Manifest
            </button>
          </div>
        </div>

        {/* Upload format guidelines */}
        <div className="bg-[#0c0c1f] rounded-xl p-3 border border-white/5 flex flex-col md:flex-row md:items-center justify-between text-[11px] text-white/40 font-mono gap-2">
          <span>
            <strong>CSV Headers:</strong> {"id,product,weight,value,destination"}
          </span>
          <span>
            <strong>Example JSON:</strong> {"[{\"id\":\"IND-101\",\"product\":\"Spices\",\"weight\":20,\"value\":\"₹5000\",\"destination\":\"Delhi\"}]"}
          </span>
        </div>

        {/* Dynamic Manifest Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 max-h-[220px] overflow-y-auto pr-1">
          {catalogue.map((item) => (<div key={item.id} className="bg-[#0c0c1f] border border-white/5 rounded-xl p-3 text-xs font-mono">
              <div className="text-indigo-400 font-bold mb-1 truncate">{item.id}</div>
              <div className="text-white/80 font-bold truncate">{item.product}</div>
              <div className="text-white/40 mt-1">Weight: {item.weight} kg</div>
              <div className="text-white/40 truncate">Dest: {item.destination}</div>
            </div>))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: queues (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Manual Entry Form */}
          <div className="bg-[#111127] border border-white/5 rounded-2xl p-6 shadow-lg space-y-4">
            <h3 className="text-base font-bold text-white">Manual Package Ingestion</h3>
            <form onSubmit={handleManualSet} className="space-y-3">
              <input type="text" required placeholder="Order ID (e.g. IND-301)" value={manualOrderId} onChange={(e) => setManualOrderId(e.target.value)} className="w-full bg-[#0c0c1f] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-white/20 focus:outline-none focus:border-indigo-500"/>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-white/30 block mb-1">Destination</label>
                  <select value={manualDest} onChange={(e) => setManualDest(e.target.value)} className="w-full bg-[#0c0c1f] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-indigo-500">
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Ahmedabad">Ahmedabad</option>
                    <option value="Pune">Pune</option>
                    <option value="Indore">Indore</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-white/30 block mb-1">Weight ({pqWeightInput}kg)</label>
                  <input type="range" min="5" max="100" value={pqWeightInput} onChange={(e) => setPqWeightInput(Number(e.target.value))} className="w-full accent-indigo-500 bg-white/10 rounded-lg cursor-pointer h-1"/>
                </div>
              </div>
              <button type="submit" className="w-full py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-white border border-white/5 transition-all cursor-pointer">
                Register & Ingest Item
              </button>
            </form>
          </div>

          {/* Ingested FIFO Queue */}
          <div className="bg-[#111127] border border-white/5 rounded-2xl p-6 shadow-lg space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-white">Fulfillment Dispatch Queue</h3>
              <button onClick={handleDequeue} disabled={queueList.length === 0} className="text-[10px] font-bold text-rose-400 hover:text-rose-300 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer">
                Dispatch First
              </button>
            </div>
            
            <div className="bg-[#0c0c1f] rounded-xl p-4 min-h-[85px] border border-white/5 flex items-center gap-2.5 overflow-x-auto">
              {queueList.length === 0 ? (<span className="text-xs text-white/20 font-mono w-full text-center">Empty queue. Awaiting Ingestion.</span>) : (queueList.map((item, idx) => (<div key={`${item}-${idx}`} className={`flex-shrink-0 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold flex flex-col items-center gap-0.5 ${idx === 0
                ? "bg-indigo-500/20 border-indigo-500 text-indigo-300 shadow-[0_0_8px_rgba(99,102,241,0.2)]"
                : "bg-white/5 border-white/10 text-white/70"}`}>
                    <span>{item.split(" ")[0]}</span>
                    <span className="text-[8px] opacity-40 font-normal">
                      {idx === 0 ? "FRONT" : `#${idx}`}
                    </span>
                  </div>)))}
            </div>
          </div>
        </div>

        {/* Right column: hashmap ledger (7 cols) */}
        <div className="lg:col-span-7 bg-[#111127] border border-white/5 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white">Secure Tracking Ledger (HashMap)</h3>

            <div className="grid grid-cols-4 gap-3">
              <div className="bg-[#0c0c1f] border border-white/5 p-3 rounded-xl">
                <span className="text-[10px] text-white/40 block mb-1">Index Size</span>
                <span className="text-sm font-bold text-white font-mono">{capacity}</span>
              </div>
              <div className="bg-[#0c0c1f] border border-white/5 p-3 rounded-xl">
                <span className="text-[10px] text-white/40 block mb-1">Collisions</span>
                <span className="text-sm font-bold text-rose-400 font-mono">{collisions}</span>
              </div>
              <div className="bg-[#0c0c1f] border border-white/5 p-3 rounded-xl">
                <span className="text-[10px] text-white/40 block mb-1">Load Factor</span>
                <span className="text-sm font-bold text-white font-mono">{loadFactor.toFixed(2)}</span>
              </div>
              <div className="bg-[#0c0c1f] border border-white/5 p-3 rounded-xl">
                <span className="text-[10px] text-white/40 block mb-1">Resizes</span>
                <span className="text-sm font-bold text-indigo-400 font-mono">{resizeCount}</span>
              </div>
            </div>

            {/* Query */}
            <div className="p-4 bg-[#0c0c1f] border border-white/5 rounded-xl flex items-center justify-between gap-3">
              <div className="flex-1">
                <span className="text-[10px] text-white/40 font-bold block mb-1">Search Tracking Ledger</span>
                <input type="text" placeholder="Enter Order ID" value={lookupKey} onChange={(e) => setLookupKey(e.target.value)} className="w-full bg-[#111127] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-indigo-500"/>
              </div>
              <div className="flex gap-1.5 mt-4">
                <button onClick={handleMapGet} className="py-1 px-3.5 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 transition cursor-pointer">
                  Verify
                </button>
                <button onClick={handleMapDelete} className="py-1 px-3.5 rounded-lg text-xs font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 transition cursor-pointer">
                  Wipe
                </button>
              </div>
            </div>

            {lookupResult && (<div className="bg-indigo-500/10 border border-indigo-500/20 px-4 py-2 rounded-xl flex justify-between items-center text-xs font-mono">
                <span className="text-white/40">Ledger Record:</span>
                <span className="text-indigo-300 font-bold">{lookupResult}</span>
              </div>)}

            {/* Buckets */}
            <div>
              <span className="text-[10px] text-white/40 block font-bold mb-2">Hashing Ledger Chains (Buckets)</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {buckets.map((bucket, bucketIdx) => {
            const isHighlighted = highlightedBucket === bucketIdx;
            return (<div key={bucketIdx} className={`rounded-lg p-2 border font-mono transition-all duration-350 ${isHighlighted
                    ? "bg-indigo-500/20 border-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.25)] scale-[1.03]"
                    : "bg-[#0c0c1f] border-white/5"}`}>
                      <span className="text-[9px] text-white/30 block border-b border-white/5 pb-0.5 mb-1">
                        Bucket {bucketIdx}
                      </span>
                      {bucket && bucket.length > 0 ? (<div className="space-y-1">
                          {bucket.map((entry, entryIdx) => (<div key={`${entry.key}-${entryIdx}`} className="text-[9px] bg-white/5 px-1 rounded text-indigo-300 truncate" title={`${entry.key} => ${entry.value}`}>
                              <span className="text-white/60">{entry.key}:</span> {entry.value.split(",")[0]}
                            </div>))}
                        </div>) : (<span className="text-[8px] text-white/10 block italic">empty</span>)}
                    </div>);
        })}
              </div>
            </div>
          </div>

          {/* Proceed to Next Step */}
          <div className="border-t border-white/5 pt-4 mt-4 flex justify-end">
            <button onClick={onNextStep} className="py-2.5 px-6 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all cursor-pointer flex items-center gap-2 shadow">
              Step 2: Prioritize Dispatch →
            </button>
          </div>
        </div>
      </div>
    </div>);
}
