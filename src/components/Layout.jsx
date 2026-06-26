import Sidebar from "./Sidebar";
export default function Layout({ children, activeModule, onModuleChange }) {
    return (<div className="flex min-h-screen bg-[#0a0a1a]">
      <Sidebar activeModule={activeModule} onModuleChange={onModuleChange}/>
      <main className="flex-1 overflow-y-auto min-h-screen p-8">{children}</main>
    </div>);
}
