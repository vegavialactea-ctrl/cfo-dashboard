import { useState, useCallback } from "react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, LineChart, Line } from "recharts";
import { Zap, Brain, RefreshCw, ChevronDown, ChevronUp, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import { T, TYPE_META, PIE_COLORS, cardBase, chartTT, iconBtn, fmt, SALES_METHODOLOGY } from "../shared/cfoShared";

/* ══════════════════ AI ANALYSIS (Claude API — real data) ══════════════════ */
const useAIAnalysis = (file) => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [ts, setTs] = useState(null);

  const analyze = useCallback(async () => {
    const p = file.parsed;
    if (!p || !p.rawText) {
      setResult({ status:"caution", title:"Нет данных для анализа", summary:"Файл не содержит парсируемых данных.", recommendations:"Загрузите файл в формате XLSX, XLS или CSV.", threshold:"—" });
      setTs(new Date().toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit",second:"2-digit"}));
      return;
    }
    setLoading(true);
    const isSales = p.type === "Продажи по контрагентам";
    const truncated = p.rawText.length > 8000 ? p.rawText.slice(0, 8000) + "\n...[обрезано]" : p.rawText;

    const prompt = isSales
? `Ты — старший финансовый аналитик (CFO Advisory). Язык ответа: русский.
${p.company ? "Компания: " + p.company + "." : ""} Отчёт: «${p.title}». Период: ${p.period}.

РЕАЛЬНЫЕ ДАННЫЕ ФАЙЛА:
${truncated}

${SALES_METHODOLOGY}

ФОРМАТ ОТВЕТА — строго JSON (без markdown, без \`\`\`):
{"status":"risk"|"caution"|"norm","title":"заголовок до 10 слов","summary":"шаги 2-3-6: общая динамика, топ-клиенты, концентрация. 3-5 предложений с реальными цифрами из данных.","steps":{"questions":"шаг 1: 2-3 управленческих вопроса","dynamics":"шаг 4: 3-5 крупнейших ростов и падений с цифрами м/м","groups":"шаг 5: конкретные контрагенты — растущие / стабильные / падающие / ушедшие","concentration":"шаг 6: доля топ-3, топ-5, топ-10 в %","actions":"шаги 7-8: рекомендации + 5 ежемесячных вопросов"},"recommendations":"2-3 главных действия","threshold":"ключевой порог риска"}`
: `Ты — финансовый аналитик. Проанализируй реальные данные отчёта из 1С.
Автоопределённый тип: ${p.type}. Название: ${p.title}. Период: ${p.period}.
${p.company ? "Компания: " + p.company : ""}

РЕАЛЬНЫЕ ДАННЫЕ ФАЙЛА:
${truncated}

Дай анализ в JSON формате (без markdown, без \`\`\`):
{"status":"risk"|"caution"|"norm","title":"заголовок до 8 слов","summary":"анализ 2-3 предложения с конкретными цифрами из данных","recommendations":"1-2 конкретных рекомендации","threshold":"какой порог превышен или норма"}`;

    try {
      const resp = await fetch("/api/claude/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: isSales ? 2000 : 1000, messages: [{ role: "user", content: prompt }] }),
      });
      const data = await resp.json();
      const text = data.content?.map(c => c.text || "").join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      setResult(JSON.parse(clean));
      setTs(new Date().toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit",second:"2-digit"}));
    } catch (e) {
      console.error("AI error:", e);
      setResult({ status:"caution", title:"Анализ по правилам", summary:"ИИ-анализ временно недоступен. Данные файла распарсены успешно — основные показатели на карточке.", recommendations:"Повторите запрос позже.", threshold:"—" });
      setTs(new Date().toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit",second:"2-digit"}));
    }
    setLoading(false);
  }, [file]);

  return { result, loading, ts, analyze };
};

/* ══════════════════ FILE WIDGET + INLINE ANALYTICS ══════════════════ */
const FileWidget = ({ file }) => {
  const p = file.parsed;
  const meta = TYPE_META[file.type] || TYPE_META["Прочее"];
  const Icon = meta.icon;
  const color = meta.color;
  const hasChart = p?.chart?.length > 0 && p?.chartType;
  const [expanded, setExpanded] = useState(false);
  const [chartView, setChartView] = useState("default");
  const { result: ai, loading: aiLoading, ts: aiTs, analyze: runAI } = useAIAnalysis(file);

  const handleExpand = () => { setExpanded(!expanded); if (!expanded && !ai) runAI(); };

  const CTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (<div style={{ ...chartTT }}><div style={{ fontWeight: 600, marginBottom: 4, color: T.text }}>{label || payload[0]?.name}</div>
      {payload.map((pp, i) => (<div key={i} style={{ color: T.text, fontSize: 11 }}>{pp.name}: {typeof pp.value === "number" ? pp.value.toLocaleString("ru-RU") : pp.value}</div>))}</div>);
  };

  /* Smart chart rendering based on file type and data */
  const renderSmartCharts = () => {
    if (!hasChart || file.status === "error") return null;
    const isSales = file.type === "Продажи по контрагентам";
    const bar5 = p.barTop5 || [];
    const pie = p.pieData || [];
    const monthly = p.monthlyData || [];
    const d = p.chart;

    /* Chart type tabs */
    const tabs = isSales
      ? [{ k: "default", l: "Топ-5 КА" }, { k: "pie", l: "Доли" }, ...(monthly.length >= 2 ? [{ k: "dynamics", l: "Динамика" }] : []), { k: "bar", l: "Все" }]
      : [{ k: "default", l: "График" }, { k: "line", l: "Линия" }, { k: "pie", l: "Доли" }];
    const cv = chartView;

    return (<div>
      <div style={{ display: "flex", gap: 3, marginBottom: 10 }}>
        {tabs.map(t => (
          <button key={t.k} onClick={() => setChartView(t.k)}
            style={{ flex: 1, padding: "5px 0", fontSize: 10, fontWeight: cv === t.k ? 700 : 500, border: `1px solid ${cv === t.k ? T.accent : T.border}`,
              borderRadius: 6, cursor: "pointer", background: cv === t.k ? T.accentDim : "transparent",
              color: cv === t.k ? T.accent : T.textMuted, fontFamily: "'DM Sans',sans-serif", transition: "all 0.15s" }}>{t.l}</button>
        ))}
      </div>

      {/* === DEFAULT: Top-5 bar for sales, area/bar for others === */}
      {cv === "default" && isSales && bar5.length > 0 && (
        <ResponsiveContainer width="100%" height={170}>
          <BarChart data={bar5} layout="vertical" margin={{ left: 10, right: 10, top: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={T.borderLight} horizontal={false} />
            <XAxis type="number" tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? (v/1000).toFixed(0)+"M" : v+"K"} />
            <YAxis type="category" dataKey="n" tick={{ fill: T.text, fontSize: 10, fontWeight: 500 }} axisLine={false} tickLine={false} width={105} />
            <Tooltip content={<CTooltip />} />
            <Bar dataKey="a" name="Объём, тыс ₽" radius={[0,4,4,0]}>
              {bar5.map((_, i) => <Cell key={i} fill={i < 5 ? PIE_COLORS[i % PIE_COLORS.length] : T.textDim} opacity={i < 5 ? 0.85 : 0.5} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
      {cv === "default" && !isSales && d.length > 0 && (
        <ResponsiveContainer width="100%" height={150}><AreaChart data={d.map(x => ({ ...x, a: x.a || x.v || 0 }))}>
          <CartesianGrid strokeDasharray="3 3" stroke={T.borderLight} />
          <XAxis dataKey="n" tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CTooltip />} />
          <Area type="monotone" dataKey="a" name="Значение" stroke={color} fill={`${color}20`} strokeWidth={2} />
        </AreaChart></ResponsiveContainer>
      )}

      {/* === PIE: Donut with legend === */}
      {cv === "pie" && (pie.length > 0 || d.length > 0) && (() => {
        const pd = pie.length > 0 ? pie : d.map(x => ({ n: x.n, v: x.v || x.a || 0 }));
        const total = pd.reduce((s, x) => s + (x.abs || x.v || 0), 0);
        return (<div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: "45%", minHeight: 140 }}>
            <ResponsiveContainer width="100%" height={140}><PieChart>
              <Pie data={pd} cx="50%" cy="50%" innerRadius={35} outerRadius={60} paddingAngle={2} dataKey="v">
                {pd.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie><Tooltip content={<CTooltip />} />
            </PieChart></ResponsiveContainer>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
            {pd.map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                <span style={{ color: T.text, fontWeight: 500, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.n}</span>
                <span style={{ color: T.accent, fontWeight: 700, flexShrink: 0 }}>{typeof item.v === "number" ? item.v.toFixed(1) + "%" : item.v}</span>
              </div>
            ))}
          </div>
        </div>);
      })()}

      {/* === DYNAMICS: Monthly line chart === */}
      {cv === "dynamics" && monthly.length >= 2 && (
        <ResponsiveContainer width="100%" height={150}><LineChart data={monthly}>
          <CartesianGrid strokeDasharray="3 3" stroke={T.borderLight} />
          <XAxis dataKey="n" tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? (v/1000).toFixed(0)+"M" : v+"K"} />
          <Tooltip content={<CTooltip />} />
          <Line type="monotone" dataKey="a" name="Выручка, тыс ₽" stroke={T.accent} strokeWidth={2.5} dot={{ r: 4, fill: T.accent, stroke: "#fff", strokeWidth: 2 }} activeDot={{ r: 6 }} />
        </LineChart></ResponsiveContainer>
      )}

      {/* === BAR: Classic vertical bars === */}
      {cv === "bar" && d.length > 0 && (
        <ResponsiveContainer width="100%" height={150}><BarChart data={d.map(x => ({ ...x, a: x.a || x.v || 0 }))}>
          <CartesianGrid strokeDasharray="3 3" stroke={T.borderLight} />
          <XAxis dataKey="n" tick={{ fill: T.textMuted, fontSize: 9 }} axisLine={false} tickLine={false} interval={0} angle={-15} />
          <YAxis tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CTooltip />} />
          <Bar dataKey="a" name="Объём, тыс ₽" radius={[4,4,0,0]}>
            {d.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} opacity={0.85} />)}
          </Bar>
        </BarChart></ResponsiveContainer>
      )}

      {/* === LINE: for non-sales === */}
      {cv === "line" && !isSales && d.length > 0 && (
        <ResponsiveContainer width="100%" height={150}><LineChart data={d.map(x => ({ ...x, a: x.a || x.v || 0 }))}>
          <CartesianGrid strokeDasharray="3 3" stroke={T.borderLight} />
          <XAxis dataKey="n" tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CTooltip />} />
          <Line type="monotone" dataKey="a" name="Значение" stroke={color} strokeWidth={2.5} dot={{ r: 3, fill: color }} />
        </LineChart></ResponsiveContainer>
      )}

      {/* KPI badges below chart for sales */}
      {isSales && p.totalSum > 0 && (
        <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 80, background: `${T.accent}0c`, borderRadius: 8, padding: "8px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 9, color: T.textMuted, marginBottom: 2 }}>Итого</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: T.accent }}>{fmt(p.totalSum)}</div>
          </div>
          <div style={{ flex: 1, minWidth: 80, background: `${T.success}0c`, borderRadius: 8, padding: "8px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 9, color: T.textMuted, marginBottom: 2 }}>Топ-5</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: T.success }}>{p.totalSum > 0 ? Math.round(p.top5sum / p.totalSum * 100) : 0}%</div>
          </div>
          <div style={{ flex: 1, minWidth: 80, background: `${T.colPeople}0c`, borderRadius: 8, padding: "8px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 9, color: T.textMuted, marginBottom: 2 }}>Контрагентов</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: T.colPeople }}>{p.contractorCount || "—"}</div>
          </div>
        </div>
      )}
    </div>);
  };

  const stColor = ai ? (ai.status==="risk"?T.risk:ai.status==="caution"?T.caution:T.norm) : T.textDim;
  const stBg = ai ? (ai.status==="risk"?T.riskBg:ai.status==="caution"?T.cautionBg:T.normBg) : T.accentGlow;
  const stLabel = ai ? (ai.status==="risk"?"РИСК":ai.status==="caution"?"ВНИМАНИЕ":"НОРМА") : "—";

  const kpis = p?.kpis || { k1:["Формат",file.format], k2:["Размер",(file.size||0)+""], k3:["Тип",file.type] };

  return (
    <div style={{ ...cardBase, borderLeft: `3px solid ${color}`, padding: 0, overflow: "hidden" }}
      onMouseEnter={e => { e.currentTarget.style.background = T.bgCardHover; }}
      onMouseLeave={e => { e.currentTarget.style.background = T.bgCard; }}>
      <div style={{ padding: "18px 20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon size={15} color={color} /></div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p?.title || file.type}</div>
            <div style={{ fontSize: 10, color: T.textDim, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{file.filename} · {file.period}{p?.company ? ` · ${p.company}` : ""}</div>
          </div>
          <span style={{ fontSize: 9, fontWeight: 600, padding: "2px 6px", borderRadius: 4, flexShrink: 0,
            background: file.status==="success"?T.successBg:file.status==="warning"?T.warningBg:T.errorBg,
            color: file.status==="success"?T.success:file.status==="warning"?T.warning:T.error,
            display: "inline-flex", alignItems: "center", gap: 2 }}>
            {file.status==="success"?<CheckCircle size={8}/>:file.status==="warning"?<AlertTriangle size={8}/>:<XCircle size={8}/>}
            {file.status==="success"?"OK":file.status==="warning"?"Пред.":"Ош."}
          </span>
        </div>
        {file.status !== "error" && (<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: hasChart ? 10 : 0 }}>
          {[kpis.k1, kpis.k2, kpis.k3].map(([l, v], i) => (<div key={i} style={{ background: `${color}08`, borderRadius: 7, padding: "7px 9px" }}>
            <div style={{ fontSize: 9, color: T.textMuted, marginBottom: 2 }}>{l}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: T.text }}>{v}</div>
          </div>))}
        </div>)}
        {file.status === "error" && (<div style={{ background: T.errorBg, borderRadius: 8, padding: 12, textAlign: "center" }}>
          <XCircle size={18} color={T.error} style={{ marginBottom: 4, opacity: 0.6 }} /><div style={{ fontSize: 11, color: T.error, fontWeight: 600 }}>Ошибка парсинга</div>
        </div>)}
        {renderSmartCharts()}
        {p?.type && <div style={{ marginTop: 6, fontSize: 9, color: T.textDim, display:"flex", alignItems:"center", gap:4 }}>
          <Zap size={8}/> Автоопределено: <span style={{ color: color, fontWeight: 600 }}>{p.type}</span> · {p.rowCount} строк
        </div>}
      </div>

      {/* Analytics toggle */}
      {file.status !== "error" && (
        <button onClick={handleExpand} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 20px",
          background: expanded ? stBg : "rgba(15,23,42,0.02)", border: "none", borderTop: `1px solid ${T.borderLight}`, cursor: "pointer", transition: "all 0.2s" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Brain size={12} color={expanded ? stColor : T.textMuted} />
            <span style={{ fontSize: 11, fontWeight: 600, color: expanded ? stColor : T.textMuted }}>
              {aiLoading ? "Анализ..." : ai ? `Аналитик: ${stLabel}` : "Финансовый аналитик"}
            </span>
            {ai && <span style={{ fontSize: 9, padding: "1px 5px", borderRadius: 3, background: stBg, color: stColor, fontWeight: 700 }}>{stLabel}</span>}
          </div>
          {expanded ? <ChevronUp size={12} color={T.textMuted} /> : <ChevronDown size={12} color={T.textMuted} />}
        </button>
      )}

      {/* Expanded panel */}
      {expanded && file.status !== "error" && (
        <div style={{ padding: "14px 20px", borderTop: `1px solid ${T.borderLight}`, background: stBg, maxHeight: 500, overflowY: "auto" }}>
          {aiLoading ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center", padding: 16 }}>
              <span style={{ display: "inline-block", width: 14, height: 14, border: `2px solid ${T.accent}40`, borderTopColor: T.accent, borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              <span style={{ fontSize: 12, color: T.textMuted }}>ИИ анализирует реальные данные файла...</span>
            </div>
          ) : ai ? (<div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: stColor }}>{ai.title}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {aiTs && <span style={{ fontSize: 9, color: T.textDim }}>Обновлено: {aiTs}</span>}
                <button onClick={(e) => { e.stopPropagation(); runAI(); }} style={{ ...iconBtn, padding: 3, border: "none", background: "transparent" }} title="Обновить анализ">
                  <RefreshCw size={11} color={T.accent} /></button>
              </div>
            </div>
            <div style={{ fontSize: 12, color: T.text, lineHeight: 1.6, marginBottom: 8 }}>{ai.summary}</div>
            {/* 8-step blocks for sales reports */}
            {ai.steps && (<div style={{ display: "grid", gap: 6, marginBottom: 8 }}>
              {[
                { key:"questions", icon:"❓", label:"Управленческие вопросы", color:T.accent },
                { key:"dynamics", icon:"📊", label:"Динамика: ростовые и падающие", color:T.warning },
                { key:"groups", icon:"👥", label:"Группировка контрагентов", color:T.accentLight },
                { key:"concentration", icon:"⚖️", label:"Концентрация и риски", color:T.risk },
                { key:"actions", icon:"🎯", label:"Рекомендации и 5 вопросов", color:T.success },
              ].map(s => ai.steps[s.key] ? (
                <div key={s.key} style={{ padding:"8px 12px", background:`${s.color}08`, borderRadius:8, borderLeft:`3px solid ${s.color}40` }}>
                  <div style={{ fontSize:10, fontWeight:700, color:s.color, marginBottom:3 }}>{s.icon} {s.label}</div>
                  <div style={{ fontSize:11, color:T.text, lineHeight:1.55, whiteSpace:"pre-wrap" }}>{ai.steps[s.key]}</div>
                </div>
              ) : null)}
            </div>)}
            {ai.recommendations && <div style={{ fontSize: 11, color: T.accentLight, lineHeight: 1.5, padding: "8px 12px", background: `${T.accent}08`, borderRadius: 8, marginBottom: 6 }}>
              <span style={{ fontWeight: 600 }}>💡 </span>{ai.recommendations}</div>}
            {ai.threshold && ai.threshold !== "—" && <div style={{ fontSize: 10, color: T.textDim }}>Порог: {ai.threshold}</div>}
          </div>) : null}
        </div>
      )}
    </div>
  );
};


export default FileWidget;
