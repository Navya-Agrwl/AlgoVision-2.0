import { useState } from "react";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import GraphVisualizer from "./components/GraphVisualizer";
import SortingLab from "./components/SortingLab";
import DataIngestion from "./components/DataIngestion";
import BSTExplorer from "./components/BSTExplorer";
import KnapsackOptimizer from "./components/KnapsackOptimizer";
function App() {
    const [activeModule, setActiveModule] = useState("dashboard");
    const handleNextStep = (nextModule) => {
        setActiveModule(nextModule);
    };
    const renderContent = () => {
        switch (activeModule) {
            case "dashboard":
                return <Dashboard onModuleChange={setActiveModule}/>;
            case "ingestion":
                return <DataIngestion onNextStep={() => handleNextStep("sorting")}/>;
            case "sorting":
                return <SortingLab onNextStep={() => handleNextStep("bst")}/>;
            case "bst":
                return <BSTExplorer onNextStep={() => handleNextStep("knapsack")}/>;
            case "knapsack":
                return <KnapsackOptimizer onNextStep={() => handleNextStep("graph")}/>;
            case "graph":
                return <GraphVisualizer onNextStep={() => handleNextStep("dashboard")}/>;
            default:
                return <Dashboard onModuleChange={setActiveModule}/>;
        }
    };
    return (<Layout activeModule={activeModule} onModuleChange={setActiveModule}>
      {renderContent()}
    </Layout>);
}
export default App;
