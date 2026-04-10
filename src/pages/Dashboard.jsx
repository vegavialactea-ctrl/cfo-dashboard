import { useState, useRef, useCallback } from "react";
import { Database, Bell, BarChart3, Download, FileDown, Brain, X } from "lucide-react";
import FileWidget from "../components/FileWidget";
import { buildReportHTML } from "../utils/reportBuilders";
import { SectionHeader, btnPrimary, T, cardBase } from "../shared/cfoShared";

/* ══════════════════ SUMMARY DIALOG ══════════════════ */
const SummaryDialog = ({ uploadedFiles, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatRef = useRef(null);

  /* Build context from all AI analyses */
  const buildContext = () => {
    const okFiles = uploadedFiles.filter(f => f.status !== "error" && f.parsed);
    return okFiles.map(f => {
      const p = f.parsed;
      return `Файл: ${f.filename}\nТип: ${f.type}\nПериод: ${f.period}\nКомпания: ${p.company || "—"}\nДанные (первые строки):\n${(p.rawText || "").slice(0, 2000)}`;
    }).join("\n\n---\n\n");
  };

  /* Initial summary on mount */
  const generateSummary = useCallback(async () => {
    setLoading(true);
    const ctx = buildContext();
    const prompt = `Ты — старший финансовый аналитик (CFO Advisory). Язык: русский.

У CEO загружено ${uploadedFiles.length} файлов из 1С Бухгалтерии. Вот данные из ВСЕХ файлов:

${ctx}

ЗАДАЧА: Сделай ОБОБЩЁННЫЙ финансовый вывод по всем загруженным файлам. Учти:
1. Общую картину: выручка, расходы, тренды
2. Ключевые риски и проблемы
3. Взаимосвязи между разными отчётами
4. 3-5 конкретных рекомендаций CEO

Пиши кратко, по делу, с конкретными цифрами из данных. Максимум 500 слов.`;

    try {
      const resp = await fetch("/api/claude/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1500, messages: [{ role: "user", content: prompt }] }),
      });
      const data = await resp.json();
      const text = data.content?.map(c => c.text || "").join("") || "Не удалось получить ответ.";
      setMessages([{ role: "assistant", text }]);
    } catch (e) {
      setMessages([{ role: "assistant", text: "ИИ временно недоступен. Проверьте подключение к серверу." }]);
    }
    setLoading(false);
  }, [uploadedFiles]);

  useState(() => { generateSummary(); });

  /* Send follow-up question */
  const sendQuestion = async () => {
    if (!input.trim() || loading) return;
    const question = input.trim();
    setInput("");
    const newMsgs = [...messages, { role: "user", text: question }];
    setMessages(newMsgs);
    setLoading(true);

    const ctx = buildContext();
    const history = newMsgs.map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text }));
    const sysPrompt = `Ты — старший финансовый аналитик (CFO Advisory). Язык: русский.
Контекст: CEO загрузил ${uploadedFiles.length} файлов из 1С. Данные файлов:
${ctx.slice(0, 4000)}

Отвечай на вопросы CEO по этим данным. Учитывай актуальную дату (${new Date().toLocaleDateString("ru-RU")}), время года и экономический контекст. Будь конкретен, используй цифры из данных.`;

    try {
      const apiMessages = [{ role: "user", content: sysPrompt }, ...history];
      const resp = await fetch("/api/claude/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1500, messages: apiMessages }),
      });
      const data = await resp.json();
      const text = data.content?.map(c => c.text || "").join("") || "Не удалось получить ответ.";
      setMessages(prev => [...prev, { role: "assistant", text }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: "assistant", text: "Ошибка связи с ИИ. Попробуйте ещё раз." }]);
    }
    setLoading(false);
    setTimeout(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, 100);
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
      onClick={onClose}>
      <div style={{ width: 520, height: 520, borderRadius: 20, background: "linear-gradient(145deg, #F0FDFA 0%, #CCFBF1 40%, #D1FAE5 100%)", boxShadow: "0 20px 60px rgba(0,0,0,0.4)", display: "flex", flexDirection: "column", overflow: "hidden" }}
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(0,0,0,0.08)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Brain size={18} color="#0F766E" />
            <span style={{ fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Summary — общий анализ</span>
          </div>
          <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(0,0,0,0.06)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={14} color="#0F766E" /></button>
        </div>

        {/* Messages */}
        <div ref={chatRef} style={{ flex: 1, overflowY: "auto", padding: "14px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "90%" }}>
              <div style={{
                padding: "10px 14px", borderRadius: m.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                background: m.role === "user" ? "rgba(14,165,164,0.15)" : "rgba(255,255,255,0.65)",
                color: "#0F172A", fontSize: 13, lineHeight: 1.6, whiteSpace: "pre-wrap", wordBreak: "break-word"
              }}>
                {m.text}
              </div>
              <div style={{ fontSize: 9, color: "#475569", marginTop: 3, textAlign: m.role === "user" ? "right" : "left" }}>
                {m.role === "user" ? "CEO" : "ИИ Аналитик"}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px" }}>
              <span style={{ display: "inline-block", width: 12, height: 12, border: "2px solid rgba(14,165,164,0.25)", borderTopColor: "#0EA5A4", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              <span style={{ fontSize: 12, color: "#0F766E" }}>ИИ анализирует...</span>
            </div>
          )}
        </div>

        {/* Input */}
        <div style={{ padding: "10px 14px", borderTop: "1px solid rgba(0,0,0,0.08)", display: "flex", gap: 8, flexShrink: 0, background: "rgba(255,255,255,0.3)" }}>
          <input type="text" value={input} placeholder="Задайте вопрос по данным..."
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendQuestion(); } }}
            style={{ flex: 1, padding: "10px 14px", borderRadius: 12, border: "1px solid rgba(14,165,164,0.25)", background: "rgba(255,255,255,0.9)", fontSize: 13, color: "#0F172A", outline: "none", fontFamily: "'DM Sans',sans-serif" }} />
          <button onClick={sendQuestion} disabled={loading || !input.trim()}
            style={{ padding: "10px 16px", borderRadius: 12, border: "none", background: loading || !input.trim() ? "rgba(14,165,164,0.15)" : "linear-gradient(135deg,#0EA5A4,#0F766E)", color: "#fff", fontSize: 13, fontWeight: 600, cursor: loading || !input.trim() ? "default" : "pointer", fontFamily: "'DM Sans',sans-serif", opacity: loading || !input.trim() ? 0.5 : 1 }}>
            Отправить</button>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════ DASHBOARD ══════════════════ */
const Dashboard = ({ uploadedFiles }) => {
  const hasFiles = uploadedFiles.length > 0;
  const ok = uploadedFiles.filter(f => f.status !== "error").length;
  const [showSummary, setShowSummary] = useState(false);
  const exportPDF = () => { const html = buildReportHTML(uploadedFiles); const w = window.open("","_blank","width=1100,height=800"); if (!w) return; w.document.write(html); w.document.close(); setTimeout(() => { w.focus(); w.print(); }, 500); };
  const saveReport = async () => { const html = buildReportHTML(uploadedFiles); const blob = new Blob([html],{type:"text/html;charset=utf-8"});
    if (window.showSaveFilePicker) { try { const h = await window.showSaveFilePicker({suggestedName:`Отчёт_${new Date().toISOString().slice(0,10)}.html`,types:[{description:"HTML",accept:{"text/html":[".html"]}}]}); const w = await h.createWritable(); await w.write(blob); await w.close(); return; } catch(e) { if(e.name==="AbortError") return; }}
    const u = URL.createObjectURL(blob); const a = document.createElement("a"); a.href=u; a.download=`Отчёт_${new Date().toISOString().slice(0,10)}.html`; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(u); };

  const dashBg = { background: "linear-gradient(165deg, #F0F4F8 0%, #F5F7FA 50%, #EDF2F7 100%)", borderRadius: 16, padding: 18, minHeight: "calc(100vh - 120px)" };

  if (!hasFiles) return (<div style={dashBg}><SectionHeader title="Дашборд" subtitle="Финансовая аналитика"/>
    <div style={{...cardBase,display:"flex",flexDirection:"column",alignItems:"center",padding:"70px 40px",textAlign:"center",background:"rgba(15,23,42,0.03)",border:"1px solid rgba(14,165,164,0.06)"}}>
      <div style={{width:72,height:72,borderRadius:18,background:T.accentDim,border:`1px solid ${T.accent}30`,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:20}}>
        <Database size={32} color={T.accent} style={{opacity:0.5}}/></div>
      <div style={{fontSize:18,fontWeight:700,color:T.text,marginBottom:8}}>Данные не загружены</div>
      <div style={{fontSize:13,color:T.textMuted,maxWidth:440,lineHeight:1.6,marginBottom:28}}>Загрузите выгрузки из 1С — тип документа, период и показатели определятся автоматически из содержимого файла.</div>
      <div style={{fontSize:12,color:T.textDim}}>XLSX · XLS · CSV · XML · JSON · PDF · ZIP</div></div></div>);

  return (<div style={dashBg}><SectionHeader title="Дашборд" subtitle={`${ok} из ${uploadedFiles.length} файлов · типы и данные определены автоматически`}
    actions={<>
      <button onClick={() => setShowSummary(true)} style={{...btnPrimary,gap:7,background:"linear-gradient(135deg,#64748B,#475569)",border:"1px solid rgba(160,160,96,0.3)"}}><Brain size={14}/> Summary</button>
      <button onClick={exportPDF} style={{...btnPrimary,gap:7,background:"linear-gradient(135deg,#EF4444,#DC2626)"}}><FileDown size={14}/> Экспорт PDF</button>
      <button onClick={saveReport} style={{...btnPrimary,gap:7}}><Download size={14}/> Сохранить отчёт</button></>}/>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(min(100%,480px),1fr))",gap:14}}>
      {uploadedFiles.map((f,i) => <FileWidget key={f.id||i} file={f}/>)}
    </div>
    {showSummary && <SummaryDialog uploadedFiles={uploadedFiles} onClose={() => setShowSummary(false)} />}
  </div>);
};


export default Dashboard;
