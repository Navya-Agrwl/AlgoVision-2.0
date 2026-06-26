import { useState, useEffect, useRef } from "react";
import { mergeSort, quickSort } from "../dsa/Sorting";
export default function SortingLab({ onNextStep }) {
    const [size, setSize] = useState(20);
    const [speed, setSpeed] = useState(60); // ms delay
    const [array, setArray] = useState([]);
    const [initialArray, setInitialArray] = useState([]);
    const [steps, setSteps] = useState([]);
    const [currentStepIdx, setCurrentStepIdx] = useState(-1);
    const [algorithm, setAlgorithm] = useState(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const intervalRef = useRef(null);
    // Generate a random cargo weight array (e.g. package weight in kg)
    const generateArray = (newSize = size) => {
        const arr = Array.from({ length: newSize }, () => Math.floor(Math.random() * 150) + 15);
        setArray(arr);
        setInitialArray([...arr]);
        setSteps([]);
        setCurrentStepIdx(-1);
        setAlgorithm(null);
        setIsPlaying(false);
    };
    useEffect(() => {
        generateArray();
        return () => stopAnimation();
    }, [size]);
    const stopAnimation = () => {
        if (intervalRef.current) {
            window.clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    };
    const handlePlayPause = () => {
        if (isPlaying) {
            stopAnimation();
            setIsPlaying(false);
        }
        else {
            if (steps.length === 0)
                return;
            setIsPlaying(true);
            playSteps(currentStepIdx + 1);
        }
    };
    const playSteps = (startIndex) => {
        stopAnimation();
        let idx = startIndex;
        if (idx >= steps.length) {
            idx = 0;
        }
        intervalRef.current = window.setInterval(() => {
            if (idx < steps.length) {
                setCurrentStepIdx(idx);
                setArray(steps[idx].array);
                idx++;
            }
            else {
                stopAnimation();
                setIsPlaying(false);
            }
        }, 110 - speed);
    };
    const runSorting = (algo) => {
        stopAnimation();
        setAlgorithm(algo);
        const result = algo === "merge" ? mergeSort([...initialArray]) : quickSort([...initialArray]);
        setSteps(result.steps);
        setCurrentStepIdx(0);
        setArray(result.steps[0].array);
        // Auto-start playing
        setIsPlaying(true);
        let idx = 0;
        intervalRef.current = window.setInterval(() => {
            if (idx < result.steps.length) {
                setCurrentStepIdx(idx);
                setArray(result.steps[idx].array);
                idx++;
            }
            else {
                stopAnimation();
                setIsPlaying(false);
            }
        }, 110 - speed);
    };
    // Get current sorting step stats
    const currentStep = steps[currentStepIdx] || null;
    const comparing = currentStep?.comparing || [];
    const swapping = currentStep?.swapping || [];
    const sortedSet = new Set(currentStep?.sorted || []);
    const getBarColor = (index) => {
        if (swapping.includes(index))
            return "bg-rose-400 border-rose-500 shadow-[0_0_8px_rgba(251,113,133,0.5)]";
        if (comparing.includes(index))
            return "bg-yellow-400 border-yellow-500 shadow-[0_0_8px_rgba(250,204,21,0.5)]";
        if (sortedSet.has(index))
            return "bg-emerald-400 border-emerald-500 shadow-[0_0_8px_rgba(52,211,153,0.5)]";
        return "bg-indigo-500/80 border-indigo-600/40 hover:bg-indigo-400";
    };
    return (<div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20 uppercase tracking-wider">
            Step 2 of 5
          </span>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-2">Dispatch Queue Prioritizer</h1>
          <p className="text-sm text-white/50">Sort packages by cargo weight using visual sorting algorithms to establish dispatch order.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Visualizer Area */}
        <div className="lg:col-span-3 bg-[#111127] border border-white/5 rounded-2xl p-6 flex flex-col justify-between h-[450px] relative shadow-lg">
          <div className="absolute top-4 left-6 flex gap-3 text-xs text-white/40 font-mono">
            {algorithm && (<span className="text-indigo-400 font-bold uppercase tracking-wider">
                Method: {algorithm === "merge" ? "Merge Sort" : "Quick Sort"}
              </span>)}
            {steps.length > 0 && (<span>Progress Step: {currentStepIdx + 1} / {steps.length}</span>)}
          </div>

          {/* Bar Chart Container */}
          <div className="flex-1 flex items-end justify-center gap-[4px] px-2 pt-8 pb-4 h-full border-b border-white/5">
            {array.map((weight, idx) => (<div key={idx} style={{ height: `${(weight / 170) * 100}%` }} className={`w-full rounded-t transition-all duration-150 border-t ${getBarColor(idx)}`} title={`Cargo Package ${idx}: ${weight} kg`}/>))}
          </div>

          {/* Value Display */}
          {size <= 25 && (<div className="flex justify-center gap-[4px] px-2 pt-2 text-[10px] text-white/30 font-mono text-center">
              {array.map((weight, idx) => (<div key={idx} className="w-full truncate">
                  {weight}kg
                </div>))}
            </div>)}
        </div>

        {/* Control Box */}
        <div className="bg-[#111127] border border-white/5 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="space-y-5">
            <div>
              <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider mb-3">Manifest Config</h3>
              <div className="space-y-4">
                <div>
                  <label className="flex justify-between text-xs text-white/40 mb-1">
                    <span>Package Count</span>
                    <span className="font-mono text-indigo-400">{size}</span>
                  </label>
                  <input type="range" min="5" max="30" value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full accent-indigo-500 bg-white/10 rounded-lg cursor-pointer h-1"/>
                </div>

                <div>
                  <label className="flex justify-between text-xs text-white/40 mb-1">
                    <span>Sim Speed</span>
                    <span className="font-mono text-cyan-400">{speed}%</span>
                  </label>
                  <input type="range" min="10" max="100" value={speed} onChange={(e) => {
            const newSpeed = Number(e.target.value);
            setSpeed(newSpeed);
            if (isPlaying && steps.length > 0) {
                stopAnimation();
                playSteps(currentStepIdx);
            }
        }} className="w-full accent-cyan-400 bg-white/10 rounded-lg cursor-pointer h-1"/>
                </div>
              </div>
            </div>

            <div className="h-px bg-white/5"/>

            <div>
              <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider mb-2">Execute Sorting</h3>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => runSorting("merge")} className="py-2 rounded-lg text-xs font-bold bg-[#0c0c1f] hover:bg-white/5 border border-white/5 text-white transition-all cursor-pointer">
                  Merge Sort
                </button>
                <button onClick={() => runSorting("quick")} className="py-2 rounded-lg text-xs font-bold bg-[#0c0c1f] hover:bg-white/5 border border-white/5 text-white transition-all cursor-pointer">
                  Quick Sort
                </button>
              </div>
            </div>

            <div className="h-px bg-white/5"/>

            <div>
              <h3 className="text-xs font-bold text-white/60 uppercase tracking-wider mb-2">Playback</h3>
              <div className="flex gap-2">
                <button onClick={handlePlayPause} disabled={steps.length === 0} className="flex-1 py-2 rounded-lg text-xs font-bold bg-indigo-650 hover:bg-indigo-600 text-white transition-all cursor-pointer">
                  {isPlaying ? "Pause" : "Play Sim"}
                </button>
                <button onClick={() => generateArray()} className="px-3 py-2 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 text-white/80 border border-white/5 transition-all cursor-pointer">
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Next Step */}
          <div className="pt-4 border-t border-white/5 mt-4">
            <button onClick={onNextStep} className="w-full py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all cursor-pointer text-center shadow">
              Step 3: Storage Allocation →
            </button>
          </div>
        </div>
      </div>
    </div>);
}
