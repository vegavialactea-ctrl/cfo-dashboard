import { useState } from "react";
import { BarChart3, Upload, Settings, Bell, ChevronLeft, ChevronRight, Home, Target, Zap, Receipt } from "lucide-react";
import StrategicPlanning from "./StrategicPlanning.jsx";
import DebtorsStandalone from "./DebtorsStandalone.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import PlanningPage from "./pages/PlanningPage.jsx";
import UploadPage from "./pages/UploadPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import { T, iconBtn } from "./shared/cfoShared";

const navItems = [
  { key: "dashboard", label: "Дашборд", icon: Home },
  { key: "planning", label: "Планирование", icon: Target },
  { key: "strategy", label: "Стратегические цели", icon: Zap },
  { key: "debtors", label: "Дебиторка", icon: Receipt },
  { key: "upload", label: "Загрузка", icon: Upload },
  { key: "settings", label: "Настройки", icon: Settings },
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const renderPage = () => (
    <>
      <div style={{ display: page === "dashboard" ? "block" : "none" }}><Dashboard uploadedFiles={uploadedFiles} /></div>
      <div style={{ display: page === "planning" ? "block" : "none" }}><PlanningPage uploadedFiles={uploadedFiles} /></div>
      <div style={{ display: page === "strategy" ? "block" : "none" }}><StrategicPlanning /></div>
      <div style={{ display: page === "debtors" ? "block" : "none" }}><DebtorsStandalone /></div>
      <div style={{ display: page === "upload" ? "block" : "none" }}><UploadPage uploadedFiles={uploadedFiles} setUploadedFiles={setUploadedFiles} /></div>
      <div style={{ display: page === "settings" ? "block" : "none" }}><SettingsPage /></div>
    </>
  );

  return (
    <div style={{ minHeight: "100vh", width: "100vw", background: T.bg, color: T.text, fontFamily: "'DM Sans','Segoe UI',sans-serif", display: "flex", overflow: "hidden" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=DM+Mono:wght@300;400;500&display=swap');
        @keyframes spin{to{transform:rotate(360deg)}}@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        *{box-sizing:border-box;margin:0}html,body{margin:0;padding:0;overflow-x:hidden}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#E2E8F0;border-radius:3px}
        select option{background:#FFFFFF;color:#0F172A}
        .recharts-tooltip-item{color:#0F172A !important}.recharts-tooltip-label{color:#0F172A !important}
      `}</style>
      <aside style={{ width: sidebarOpen ? 210 : 52, minHeight: "100vh", background: T.sidebar, borderRight: "none", transition: "width 0.3s", overflow: "hidden", display: "flex", flexDirection: "column", flexShrink: 0, position: "sticky", top: 0, height: "100vh" }}>
        <div style={{ padding: sidebarOpen ? "18px 14px" : "18px 8px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 10, justifyContent: sidebarOpen ? "flex-start" : "center" }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: `linear-gradient(135deg,${T.accent},#0F766E)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><BarChart3 size={14} color="#fff" /></div>
          {sidebarOpen && <div><div style={{ fontSize: 13, fontWeight: 700, color: "#F1F5F9" }}>FinAnalytics</div><div style={{ fontSize: 9, color: "#64748B", letterSpacing: "0.06em", textTransform: "uppercase" }}>CEO Platform</div></div>}
        </div>
        <nav style={{ flex: 1, padding: "10px 5px" }}>
          {navItems.map(item => {
            const isA = page === item.key;
            return (
              <button key={item.key} onClick={() => setPage(item.key)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: sidebarOpen ? "8px 12px" : "8px", justifyContent: sidebarOpen ? "flex-start" : "center",
                background: isA ? "rgba(14,165,164,0.15)" : "transparent", border: isA ? "1px solid rgba(14,165,164,0.25)" : "1px solid transparent", borderRadius: 8, cursor: "pointer", marginBottom: 2, transition: "all 0.2s", color: isA ? T.accentLight : "#94A3B8" }}>
                <item.icon size={15} />{sidebarOpen && <span style={{ fontSize: 12, fontWeight: isA ? 600 : 400 }}>{item.label}</span>}
              </button>
            );
          })}
          {sidebarOpen && uploadedFiles.length > 0 && (
            <div style={{ margin: "10px 5px 0", padding: "9px 11px", background: "rgba(14,165,164,0.08)", border: "1px solid rgba(14,165,164,0.15)", borderRadius: 8 }}>
              <div style={{ fontSize: 10, color: "#64748B" }}>Файлов</div><div style={{ fontSize: 17, fontWeight: 700, color: T.accentLight }}>{uploadedFiles.length}</div>
            </div>
          )}
        </nav>
        <div style={{ padding: "10px 8px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ width: "100%", background: "none", border: "none", cursor: "pointer", padding: 5, display: "flex", alignItems: "center", justifyContent: "center", color: "#64748B" }}>
            {sidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
          </button>
        </div>
      </aside>
      <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, maxWidth: "100%" }}>
        <header style={{ height: 48, padding: "0 16px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", background: T.header, position: "sticky", top: 0, zIndex: 10, backdropFilter: "blur(12px)", flexShrink: 0 }}>
          <span style={{ fontSize: 12, color: T.textMuted }}>{navItems.find(n => n.key === page)?.label}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button style={{ ...iconBtn, position: "relative" }}><Bell size={13} /></button>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <div style={{ width: 26, height: 26, borderRadius: 6, background: `linear-gradient(135deg,${T.accent},#0F766E)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: "#fff" }}>БИ</div>
              <div><div style={{ fontSize: 11, color: T.text, fontWeight: 600 }}>Бубнов И.В.</div><div style={{ fontSize: 9, color: T.textDim }}>CEO</div></div>
            </div>
          </div>
        </header>
        <div style={{ padding: "14px 10px", flex: 1, animation: "fadeIn 0.3s ease", overflowY: "auto" }}>{renderPage()}</div>
      </main>
    </div>
  );
}
