import { useState, useMemo, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, ReferenceLine, LabelList } from "recharts";

const fmt = (n) => { const v = Number(n); return isNaN(v) ? "0" : new Intl.NumberFormat("ru-RU").format(Math.round(v)); };
const fmtM = (n) => { const v = Number(n); return isNaN(v) ? "0" : v >= 1e6 ? (v / 1e6).toFixed(1) + " M" : fmt(v); };
const safe = (a, b) => (b ? a / b : 0);
function getWeekNumber(d) { const dt = new Date(d), j = new Date(dt.getFullYear(), 0, 1); return Math.ceil((Math.floor((dt - j) / 86400000) + j.getDay() + 1) / 7); }
const MN_FULL = ["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"];
const MN = ["Янв","Фев","Мар","Апр","Май","Июн","Июл","Авг","Сен","Окт","Ноя","Дек"];
const LS = (k, d) => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : d; } catch { return d; } };
const SS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const TABS = [
  { id: "cascade", label: "Каскад целей", icon: "🎯" },
  { id: "weekly", label: "Недельный контроль", icon: "📊" },
  { id: "checklists", label: "Чек-листы", icon: "✅" },
  { id: "ai", label: "AI АНАЛИЗ", icon: "🤖" },
  { id: "departments", label: "KPI отделов", icon: "👥" },
];

const INIT_PROJECTS = [
  "РБЕ ООО","МАРКЕТ.ОПЕРАЦИИ ООО","КУПИШУЗ ООО","МАКСИМА ГРУПП ООО",
  "РУССКОЕ ПОЛЕ - XXI ВЕК ООО","ЕКАТЕРИНБУРГ ЯБЛОКО ООО","МИКОЯНОВСКИЙ МЯСОКОМБИНАТ ООО",
  "ЛЕ МОНЛИД ООО","ЛОГ-СЛ ООО","СТИЛЬ ТРЕЙД ООО","ЧАПАЕВСКОЕ ООО СП",
  "ПОЛИМЕРБЫТ АО","5 ПОСТ ООО","НЕВСКИЕ СЫРЫ ООО"
];

const ProgressBar = ({ value, max, color = "#6366f1", h = 8 }) => (<div style={{ background: "#f3f4f6", borderRadius: 6, height: h, overflow: "hidden", width: "100%" }}><div style={{ background: color, height: "100%", width: Math.min((value / (max || 1)) * 100, 100) + "%", borderRadius: 6, transition: "width 0.4s" }} /></div>);

const EditCell = ({ value, onChange, style: s }) => {
  const [ed, setEd] = useState(false);
  const [tmp, setTmp] = useState("");
  const start = () => { setTmp(String(Math.round(value || 0))); setEd(true); };
  const commit = () => { setEd(false); const n = parseFloat(tmp.replace(/\s/g, "")); if (!isNaN(n)) onChange(n); };
  if (ed) return <input autoFocus value={tmp} onChange={e => setTmp(e.target.value)} onBlur={commit} onKeyDown={e => { if (e.key === "Enter") commit(); if (e.key === "Escape") setEd(false); }} style={{ ...s, width: "100%", border: "2px solid #6366f1", borderRadius: 6, padding: "3px 6px", fontSize: 13, background: "#eef2ff", outline: "none", boxSizing: "border-box" }} />;
  return <span onClick={start} style={{ ...s, cursor: "pointer", borderBottom: "1px dashed #c7d2fe" }} title="Редактировать">{(value || 0) > 100000 ? fmtM(value) : fmt(value)}</span>;
};

const MetricCard = ({ title, value, subtitle, accent = "#6366f1" }) => (
  <div style={{ background: "#fff", borderRadius: 12, padding: "16px 18px", border: "1px solid #e5e7eb", position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", top: 0, left: 0, width: 4, height: "100%", background: accent }} />
    <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 500, textTransform: "uppercase", letterSpacing: 0.6 }}>{title}</div>
    <div style={{ fontSize: 24, fontWeight: 700, color: "#111827", marginTop: 2 }}>{typeof value === "number" ? fmtM(value) : value}</div>
    {subtitle && <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>{subtitle}</div>}
  </div>
);

const SmartGoal = ({ goal }) => (
  <div style={{ background: "#fff", borderRadius: 12, padding: 16, border: "1px solid #e5e7eb", marginBottom: 10 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
      <div><div style={{ fontSize: 14, fontWeight: 700 }}>{goal.title}</div><div style={{ fontSize: 11, color: "#6b7280" }}>{goal.dept}</div></div>
      <span style={{ background: "#ede9fe", color: "#5b21b6", padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{goal.horizon}</span>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 4, marginBottom: 8 }}>
      {["S","M","A","R","T"].map((l, i) => (<div key={l} style={{ background: "#f9fafb", borderRadius: 6, padding: "4px 6px", textAlign: "center" }}><div style={{ fontSize: 9, fontWeight: 700, color: "#6366f1" }}>{["Specific","Measurable","Achievable","Relevant","Time"][i]}</div><div style={{ fontSize: 10, color: "#374151" }}>{goal.smart[i]}</div></div>))}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}><ProgressBar value={goal.progress} max={100} color={goal.progress >= 80 ? "#10b981" : goal.progress >= 50 ? "#f59e0b" : "#ef4444"} /><span style={{ fontSize: 12, fontWeight: 600, minWidth: 35 }}>{goal.progress}%</span></div>
    <div style={{ marginTop: 6, fontSize: 11, color: "#6b7280" }}><b>Задача:</b> {goal.task}</div>
  </div>
);

const CheckItem = ({ text, status, onToggle }) => {
  const c = { done: "#10b981", progress: "#f59e0b", fail: "#ef4444", pending: "#d1d5db" };
  const l = { done: "✓ Готово", progress: "● В работе", fail: "✕ Нет", pending: "Ждёт" };
  return (<div onClick={onToggle} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", borderRadius: 6, background: status === "done" ? "#f0fdf4" : status === "fail" ? "#fef2f2" : "#fff", marginBottom: 3, border: "1px solid #f3f4f6", cursor: "pointer" }}>
    <div style={{ width: 18, height: 18, borderRadius: 5, border: "2px solid " + c[status], background: status === "done" ? c.done : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 10, color: "#fff", fontWeight: 700 }}>{status === "done" && "✓"}{status === "fail" && <span style={{ color: c.fail }}>✕</span>}</div>
    <span style={{ fontSize: 12, flex: 1, color: status === "done" ? "#065f46" : "#374151", textDecoration: status === "done" ? "line-through" : "none" }}>{text}</span>
    <span style={{ fontSize: 10, color: c[status], fontWeight: 600 }}>{l[status]}</span>
  </div>);
};

/* ═══ MONTH INPUT MODAL ═══ */
const MonthInputModal = ({ onSubmit, onClose }) => {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const [plan, setPlan] = useState("");
  const [fact, setFact] = useState("");
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 16, padding: 28, width: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
        <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 700, color: "#312e81" }}>📅 Данные за месяц</h3>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12, marginBottom: 16 }}>
          <div><label style={{ fontSize: 11, color: "#6b7280", fontWeight: 600 }}>Месяц</label><select value={month} onChange={e => setMonth(+e.target.value)} style={{ width: "100%", border: "1px solid #d1d5db", borderRadius: 8, padding: "10px", fontSize: 14, boxSizing: "border-box", marginTop: 4 }}>{MN_FULL.map((m, i) => <option key={i} value={i}>{m}</option>)}</select></div>
          <div><label style={{ fontSize: 11, color: "#6b7280", fontWeight: 600 }}>Год</label><select value={year} onChange={e => setYear(+e.target.value)} style={{ width: "100%", border: "1px solid #d1d5db", borderRadius: 8, padding: "10px", fontSize: 14, boxSizing: "border-box", marginTop: 4 }}>{[2025,2026,2027,2028].map(y => <option key={y} value={y}>{y}</option>)}</select></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
          <div><label style={{ fontSize: 12, fontWeight: 600 }}>План</label><input type="number" value={plan} onChange={e => setPlan(e.target.value)} placeholder="0" style={{ width: "100%", border: "1px solid #d1d5db", borderRadius: 10, padding: "12px", fontSize: 18, marginTop: 6, boxSizing: "border-box" }} /></div>
          <div><label style={{ fontSize: 12, fontWeight: 600 }}>Факт</label><input type="number" value={fact} onChange={e => setFact(e.target.value)} placeholder="0" style={{ width: "100%", border: "1px solid #d1d5db", borderRadius: 10, padding: "12px", fontSize: 18, marginTop: 6, boxSizing: "border-box" }} /></div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", borderRadius: 10, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "#6b7280" }}>Отмена</button>
          <button onClick={() => { if (plan || fact) { onSubmit({ month, year, plan: parseInt(plan) || 0, fact: parseInt(fact) || 0 }); onClose(); } }} style={{ flex: 1, padding: "12px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 700 }}>Сохранить</button>
        </div>
      </div>
    </div>
  );
};

/* ═══ WEEK INPUT MODAL — per-project plan/fact + interns ═══ */
const WeekInputModal = ({ projects, onSubmit, onClose, onAddProject, editData }) => {
  const now = new Date();
  const [weekNum, setWeekNum] = useState(editData?.weekNum || getWeekNumber(now));
  const [dateFrom, setDateFrom] = useState(editData?.dateFrom || now.toISOString().slice(0, 10));
  const [dateTo, setDateTo] = useState(editData?.dateTo || new Date(now.getTime() + 6 * 86400000).toISOString().slice(0, 10));
  const [rows, setRows] = useState(() => {
    if (editData?.rows) return editData.rows.map(r => ({ name: r.name, plan: String(r.plan || ""), fact: String(r.fact || "") }));
    return projects.map(p => ({ name: p, plan: "", fact: "" }));
  });
  const [interns, setInterns] = useState(editData?.interns != null ? String(editData.interns) : "");
  const [internsVahta, setInternsVahta] = useState(editData?.internsVahta != null ? String(editData.internsVahta) : "");
  const [showAdd, setShowAdd] = useState(false);
  const [showInterns, setShowInterns] = useState(false);
  const [showInternsV, setShowInternsV] = useState(false);
  const [newName, setNewName] = useState("");
  const fromDate = new Date(dateFrom);
  const month = fromDate.getMonth();
  const year = fromDate.getFullYear();
  const totalPlan = rows.reduce((s, r) => s + (parseInt(r.plan) || 0), 0);
  const totalFact = rows.reduce((s, r) => s + (parseInt(r.fact) || 0), 0);
  const updRow = (i, f, v) => setRows(p => { const n = [...p]; n[i] = { ...n[i], [f]: v }; return n; });
  const doAddProject = () => { if (newName.trim()) { const nm = newName.trim().toUpperCase(); setRows(p => [...p, { name: nm, plan: "", fact: "" }]); onAddProject(nm); setNewName(""); setShowAdd(false); } };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 16, padding: 24, width: 560, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700, color: "#312e81" }}>{editData ? "✏️ Редактировать неделю" : "📅 Данные за неделю"}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 12 }}>
          <div><label style={{ fontSize: 11, color: "#6b7280", fontWeight: 600 }}>Неделя №</label><input type="number" min={1} max={53} value={weekNum} onChange={e => setWeekNum(+e.target.value)} style={{ width: "100%", border: "2px solid #6366f1", borderRadius: 8, padding: "8px", fontSize: 16, fontWeight: 700, textAlign: "center", boxSizing: "border-box", marginTop: 4 }} /></div>
          <div><label style={{ fontSize: 11, color: "#6b7280", fontWeight: 600 }}>С</label><input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ width: "100%", border: "1px solid #d1d5db", borderRadius: 8, padding: "8px", fontSize: 13, boxSizing: "border-box", marginTop: 4 }} /></div>
          <div><label style={{ fontSize: 11, color: "#6b7280", fontWeight: 600 }}>По</label><input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ width: "100%", border: "1px solid #d1d5db", borderRadius: 8, padding: "8px", fontSize: 13, boxSizing: "border-box", marginTop: 4 }} /></div>
        </div>
        <div style={{ background: "#eef2ff", borderRadius: 8, padding: "8px 14px", marginBottom: 14, fontSize: 13 }}><strong style={{ color: "#4338ca" }}>Неделя #{weekNum}</strong> · {new Date(dateFrom).toLocaleDateString("ru-RU")} — {new Date(dateTo).toLocaleDateString("ru-RU")} · {MN_FULL[month]} {year}</div>

        <div style={{ border: "1px solid #e5e7eb", borderRadius: 10, overflow: "hidden", marginBottom: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 90px 90px", gap: 0, background: "#f9fafb", padding: "6px 12px", borderBottom: "1px solid #e5e7eb" }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: "#6b7280" }}>Проект</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: "#6b7280", textAlign: "center" }}>План</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: "#6b7280", textAlign: "center" }}>Факт</span>
          </div>
          {rows.map((r, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 90px 90px", gap: 0, padding: "5px 12px", borderBottom: "1px solid #f3f4f6", alignItems: "center" }}>
              <span style={{ fontSize: 12, fontWeight: 500 }}>{r.name}</span>
              <input type="number" value={r.plan} onChange={e => updRow(i, "plan", e.target.value)} placeholder="0" style={{ width: "100%", border: "1px solid #d1d5db", borderRadius: 6, padding: "5px 8px", fontSize: 13, textAlign: "center", boxSizing: "border-box" }} />
              <input type="number" value={r.fact} onChange={e => updRow(i, "fact", e.target.value)} placeholder="0" style={{ width: "100%", border: "1px solid #d1d5db", borderRadius: 6, padding: "5px 8px", fontSize: 13, textAlign: "center", boxSizing: "border-box" }} />
            </div>
          ))}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 90px 90px", gap: 0, padding: "8px 12px", background: "#f0fdf4", fontWeight: 700 }}>
            <span style={{ fontSize: 13 }}>ИТОГО</span>
            <span style={{ fontSize: 14, textAlign: "center", color: "#6366f1" }}>{fmt(totalPlan)}</span>
            <span style={{ fontSize: 14, textAlign: "center", color: "#10b981" }}>{fmt(totalFact)}</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
          {showAdd ? (
            <div style={{ display: "flex", gap: 8, flex: 1 }}>
              <input autoFocus value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === "Enter" && doAddProject()} placeholder="Название проекта" style={{ flex: 1, border: "1px solid #d1d5db", borderRadius: 8, padding: "8px 12px", fontSize: 13, boxSizing: "border-box" }} />
              <button onClick={doAddProject} style={{ background: "#10b981", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Добавить</button>
              <button onClick={() => setShowAdd(false)} style={{ background: "#f3f4f6", color: "#6b7280", border: "none", padding: "8px 12px", borderRadius: 8, cursor: "pointer", fontSize: 12 }}>✕</button>
            </div>
          ) : (<button onClick={() => setShowAdd(true)} style={{ background: "#fff", color: "#6366f1", border: "1px solid #6366f1", padding: "7px 16px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>+ Внести проект</button>)}
          {showInterns ? (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input autoFocus type="number" value={interns} onChange={e => setInterns(e.target.value)} placeholder="Кол-во" style={{ width: 100, border: "1px solid #f59e0b", borderRadius: 8, padding: "8px", fontSize: 14, textAlign: "center", boxSizing: "border-box" }} />
              <button onClick={() => setShowInterns(false)} style={{ background: "#f59e0b", color: "#fff", border: "none", padding: "7px 12px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>✓</button>
            </div>
          ) : (<button onClick={() => setShowInterns(true)} style={{ background: "#fff", color: "#f59e0b", border: "1px solid #f59e0b", padding: "7px 16px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>🎓 Стажеры</button>)}
          {showInternsV ? (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input autoFocus type="number" value={internsVahta} onChange={e => setInternsVahta(e.target.value)} placeholder="Кол-во" style={{ width: 100, border: "2px solid #10b981", borderRadius: 8, padding: "8px", fontSize: 14, textAlign: "center", boxSizing: "border-box" }} />
              <button onClick={() => setShowInternsV(false)} style={{ background: "#10b981", color: "#fff", border: "none", padding: "7px 12px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>✓</button>
            </div>
          ) : (<button onClick={() => setShowInternsV(true)} style={{ background: "#fff", color: "#10b981", border: "2px solid #10b981", padding: "7px 16px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>🎓 Стажеры вахта</button>)}
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", borderRadius: 10, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "#6b7280" }}>Отмена</button>
          <button onClick={() => { if (totalPlan > 0 || totalFact > 0) { onSubmit({ weekNum, month, year, dateFrom, dateTo, label: "Нед " + weekNum + " (" + MN[month] + ")", staffCount: totalFact || totalPlan, totalPlan, totalFact, interns: parseInt(interns) || 0, internsVahta: parseInt(internsVahta) || 0, rows: rows.map(r => ({ name: r.name, plan: parseInt(r.plan) || 0, fact: parseInt(r.fact) || 0 })) }); onClose(); } }} style={{ flex: 1, padding: "12px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 700 }}>Сохранить</button>
        </div>
      </div>
    </div>
  );
};

/* ═══ Custom tooltip for intern % ═══ */
const WeeklyTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  const plan = payload.find(p => p.dataKey === "План")?.value || 0;
  const fact = payload.find(p => p.dataKey === "Факт")?.value || 0;
  const intern = payload.find(p => p.dataKey === "Стажеры")?.value || 0;
  const interV = payload.find(p => p.dataKey === "Стажеры вахта")?.value || 0;
  const pct = fact > 0 ? ((intern / fact) * 100).toFixed(1) : "0";
  const pctV = fact > 0 ? ((interV / fact) * 100).toFixed(1) : "0";
  return (<div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 14px", fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
    <div style={{ fontWeight: 700, marginBottom: 6 }}>{label}</div>
    <div style={{ color: "#6366f1" }}>План: {fmt(plan)}</div>
    <div style={{ color: "#10b981" }}>Факт: {fmt(fact)}</div>
    {intern > 0 && <div style={{ color: "#f59e0b" }}>Стажеры: {fmt(intern)} ({pct}% от факта)</div>}
    {interV > 0 && <div style={{ color: "#059669" }}>Стажеры вахта: {fmt(interV)} ({pctV}% от факта)</div>}
  </div>);
};

/* ═══ CHECKLIST DATA ═══ */
const DEPT_CL = {
  operations: { name: "Операционный отдел", icon: "⚙️", color: "#6366f1", manager: "Рук. ОО",
    kpis: ["Объём услуг (факт/план)","Отклонение %","Производительность по проектам","Штрафы от заказчиков","Адаптация стажёров %","Удержание 7/14 дней","Рекламации","Задачи на неделю"],
    checklist: [
      "Объём оказанных услуг (факт/план) — сводка по неделе, отклонение в % и в абсолюте",
      "Причины невыполнения объёма — топ-3 причины, доля влияния, ответственные",
      "Проекты с производительностью < 90% — список, причина просадки, план корректировки, сроки",
      "Штрафы от заказчиков за неделю — реестр, первопричины, статус оспаривания/закрытия, профилактика",
      "Факторы низкой адаптации персонала — узкие места (обучение/наставник/график/логистика/условия)",
      "Мероприятия по нормализации адаптации стажёров — меры, KPI (1-я смена, удержание 7/14 дн), дедлайны",
      "Задачи на текущую неделю — приоритеты, ожидаемый результат, владелец, срок, критерий «готово»"
    ] },
  recruiting: { name: "Отдел подбора", icon: "🔍", color: "#10b981", manager: "Рук. ОП",
    kpis: ["Мощности vs потребность","План найма (факт/план)","Выход стажёров","Конверсия направлен→вышел","Скорость обработки лидов","Лиды запрошены vs реализация"],
    checklist: [
      "Мощности отдела vs потребность бизнеса — ресурсы (рекрутеры/смены/каналы) vs потребность, дефицит/профицит, меры выравнивания",
      "План найма (факт/план) — выполнение за неделю по городам/проектам, отклонения и причины",
      "Выход стажёров за неделю — кол-во вышедших, конверсия «направлен → вышел» по городам/каналам",
      "Скорость обработки лидов — среднее время реакции, доля обработанных (%), города с просадкой, план улучшения",
      "Запрошенные лиды vs фактическая реализация — запросили/отработали/дали выходов, потери и причины",
      "ОС от стажёров по проектам — почему не вышли/ушли/что мешало, топ-3 проблемы, корректирующие действия с ОО"
    ] },
  development: { name: "Отдел развития", icon: "🚀", color: "#f59e0b", manager: "Рук. ОР",
    kpis: ["Проектов","Pipeline","Встреч","Договоров","Рост %","Ср. чек","Конц. Топ-3","NPS"],
    checklist: ["Контакт с клиентами","3+ встреч","КП","Объёмы","Удовлетворённость","Pipeline","Конкуренты","Координация с ОО"] },
  security: { name: "Отдел СБ", icon: "🛡", color: "#ef4444", manager: "Рук. СБ",
    kpis: ["Расходы логистика","Расходы проживание","Спецодежда","ОС от СБ заказчиков","Контроль мигрантов","Закрывающие документы","Регламенты"],
    checklist: [
      "Контроль расходов на логистику — мониторинг затрат, проверка целесообразности, соблюдение правил транспорта",
      "Дисциплина транспортной логистики — нарушения (маршруты/простои/нецелевые рейсы), меры пресечения, сроки",
      "Контроль расходов на проживание — аудит затрат на общежития, целесообразность, фактическая заселённость",
      "Дисциплина использования общежитий — контроль правил, предотвращение несанкционированного заселения, нарушения",
      "Списание средств за спецодежду — выдача/учёт/возврат, корректность удержаний, отчёт по отклонениям",
      "ОС от СБ заказчиков — обратная связь за неделю, классификация инцидентов, план корректирующих мер с ОО",
      "Контроль мигрантов — миграционные требования по объектам, реестр нарушений, ответственные, статус устранения",
      "Закрывающие документы по контрагентам — наличие и корректность, список «долгов», ответственные, сроки закрытия",
      "Предложения по ужесточению регламентов/контроля"
    ] },
};

/* ═══════════════════ MAIN ═══════════════════ */
export default function StrategicPlanning() {
  const [tab, setTab] = useState("cascade");
  const now = new Date();
  const [curMonth, setCurMonth] = useState(now.getMonth());
  const [curYear, setCurYear] = useState(now.getFullYear());
  const [baseEditing, setBaseEditing] = useState(false);

  /* ── All state persisted via localStorage ── */
  const [base, setBase] = useState(() => LS("k24_base", { monthlyRevenue: 0, monthlyExits: 0, avgRate: 0, rotationPct: 0, marginPct: 0, growthPct: 0, weeksInMonth: 4.35, workDays: 22 }));
  const ub = (k, v) => setBase(p => { const n = { ...p, [k]: v }; SS("k24_base", n); return n; });

  const [cascAdj, setCascAdj] = useState(() => LS("k24_cascAdj", { q1: 0, q2: 0, q3: 0, q4: 0 }));
  const [cascOv, setCascOv] = useState(() => LS("k24_cascOv", {}));
  const cascade = useMemo(() => {
    const { monthlyRevenue: br, avgRate: ar, rotationPct: rp, growthPct: gp, weeksInMonth: wm, workDays: wd } = base;
    const rot = rp / 100, g = gp / 100;
    const quarters = [
      { label: "Q1", sub: "Янв — Мар", key: "q1", startM: 0, endM: 3 },
      { label: "Q2", sub: "Апр — Июн", key: "q2", startM: 3, endM: 6 },
      { label: "Q3", sub: "Июл — Сен", key: "q3", startM: 6, endM: 9 },
      { label: "Q4", sub: "Окт — Дек", key: "q4", startM: 9, endM: 12 },
    ];
    return quarters.map((q, qi) => {
      const ov = cascOv[q.key] || {};
      const adj = cascAdj[q.key] || 0;
      const revStart = br * (1 + g * q.startM / 12) + (qi > 0 ? cascAdj[quarters[qi - 1].key] : 0);
      const revEnd = br * (1 + g * q.endM / 12) + adj;
      const mr = ov.monthlyRev != null ? ov.monthlyRev : revEnd;
      const me = ov.monthlyExits != null ? ov.monthlyExits : safe(mr, ar);
      const we = ov.weeklyExits != null ? ov.weeklyExits : safe(me, wm);
      const de = safe(me, wd);
      const wrn = ov.weeklyRecruit != null ? ov.weeklyRecruit : we * rot * 1.15;
      const drn = safe(wrn, 7);
      return { ...q, revStart: qi === 0 ? br : revStart, revEnd, monthlyRev: mr, monthlyExits: me, weeklyExits: we, dailyExits: de, weeklyRecruit: wrn, dailyRecruit: drn, deltaRev: revEnd - br };
    });
  }, [base, cascOv, cascAdj]);
  const ucasc = (qk, f, v) => { const n = { ...cascOv, [qk]: { ...(cascOv[qk] || {}), [f]: v } }; setCascOv(n); SS("k24_cascOv", n); };
  const STEP = 1000000;
  const adjustQ = (qk, dir) => {
    const keys = ["q1", "q2", "q3", "q4"];
    const idx = keys.indexOf(qk);
    setCascAdj(p => {
      const n = { ...p }; n[qk] += dir * STEP;
      const remaining = -dir * STEP;
      const after = keys.slice(idx + 1);
      if (after.length > 0) { const each = remaining / after.length; after.forEach(k => { n[k] += each; }); }
      SS("k24_cascAdj", n); return n;
    });
  };

  const [projectList, setProjectList] = useState(() => LS("k24_projects", [...INIT_PROJECTS]));
  const addProject = useCallback((name) => { setProjectList(p => { const n = p.includes(name) ? p : [...p, name]; SS("k24_projects", n); return n; }); }, []);

  const [weeklyStaff, setWeeklyStaff] = useState(() => LS("k24_weeklyStaff", []));
  const [showWeekModal, setShowWeekModal] = useState(false);
  const [editWeekData, setEditWeekData] = useState(null);
  const [collapsed, setCollapsed] = useState({});
  const [ctxMenu, setCtxMenu] = useState(null);
  const [hoveredRow, setHoveredRow] = useState(null);
  const [highlightedRows, setHighlightedRows] = useState(new Set());
  const [rowCtx, setRowCtx] = useState(null);

  const saveWeekly = (data) => SS("k24_weeklyStaff", data);
  const addWeek = useCallback((e) => {
    setWeeklyStaff(prev => {
      const idx = prev.findIndex(w => w.weekNum === e.weekNum && w.month === e.month && w.year === e.year);
      let next;
      if (idx >= 0) { next = [...prev]; next[idx] = e; } else { next = [...prev, e].sort((a, b) => a.year - b.year || a.month - b.month || a.weekNum - b.weekNum); }
      saveWeekly(next); return next;
    });
  }, []);
  const curWeeks = useMemo(() => weeklyStaff.filter(w => w.month === curMonth && w.year === curYear), [weeklyStaff, curMonth, curYear]);
  /* Show only last 4 weeks on chart */
  const chartWeeks = useMemo(() => curWeeks.slice(-4), [curWeeks]);

  const [monthlyData, setMonthlyData] = useState(() => LS("k24_monthlyData", []));
  const [showMonthModal, setShowMonthModal] = useState(false);
  const addMonthData = useCallback((e) => {
    setMonthlyData(prev => {
      const idx = prev.findIndex(m => m.month === e.month && m.year === e.year);
      let next;
      if (idx >= 0) { next = [...prev]; next[idx] = e; } else { next = [...prev, e].sort((a, b) => a.year - b.year || a.month - b.month); }
      SS("k24_monthlyData", next); return next;
    });
  }, []);
  const monthlyChart = useMemo(() => MN.map((name, i) => {
    const md = monthlyData.find(m => m.month === i && m.year === curYear);
    return { name: name + " '" + String(curYear).slice(2), "План": md?.plan || 0, "Факт": md?.fact || 0 };
  }), [monthlyData, curYear]);

  const [selDept, setSelDept] = useState("operations");
  const [checkSt, setCheckSt] = useState(() => { const saved = LS("k24_checkSt", null); const s = {}; Object.keys(DEPT_CL).forEach(d => { const arr = saved?.[d] || []; s[d] = DEPT_CL[d].checklist.map((_, i) => arr[i] || "pending"); }); return s; });
  const toggleCh = (d, i) => { setCheckSt(p => { const n = { ...p, [d]: [...p[d]] }; const cy = { pending: "progress", progress: "done", done: "fail", fail: "pending" }; n[d][i] = cy[n[d][i]]; SS("k24_checkSt", n); return n; }); };

  const [reportText, setReportText] = useState("");
  const [aiResult, setAiResult] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [selHz, setSelHz] = useState("all");
  const runAI = useCallback(async () => {
    if (!reportText.trim()) return;
    setAiLoading(true); setAiResult("");
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, system: "AI-аналитик «Кадры 24». Оборот:" + fmtM(base.monthlyRevenue) + ", выходов:" + fmt(base.monthlyExits) + ", ротация:" + base.rotationPct + "%, рост:+" + base.growthPct + "%. Русский.", messages: [{ role: "user", content: reportText }] }) });
      const d = await r.json();
      setAiResult(d.content?.map(i => i.text || "").join("\n") || "Ошибка");
    } catch (e) { setAiResult("Ошибка: " + e.message); }
    setAiLoading(false);
  }, [reportText, base]);

  const goals = useMemo(() => [
    { title: "Оборот " + fmtM(cascade[3]?.revEnd) + "₽/мес", dept: "📊 CEO", horizon: "Q4", smart: [fmtM(cascade[3]?.revEnd), fmtM(safe(cascade[3]?.revEnd, base.weeksInMonth)) + "/нед", "+" + base.growthPct + "%", "Рост", "12м"], progress: 18, task: "Контроль выручки" },
    { title: fmt(cascade[0]?.weeklyExits) + " вых/нед", dept: "⚙️ Операционный", horizon: "Q1", smart: [fmt(cascade[0]?.weeklyExits), "Ежедневно", "+5%", "Заявки", "3м"], progress: 45, task: fmt(cascade[0]?.dailyExits) + "/день" },
    { title: "Найм " + fmt(cascade[0]?.weeklyRecruit) + "/нед", dept: "🔍 Подбор", horizon: "Q1", smart: [fmt(cascade[0]?.weeklyRecruit), "Воронка", "+15%", "Ротация", "3м"], progress: 35, task: fmt(cascade[0]?.dailyRecruit) + "/день" },
    { title: "Ротация ≤22%", dept: "⚙️ Операционный", horizon: "Q2", smart: ["≤22%", "Еженед.", "27→22%", "Подбор", "6м"], progress: 10, task: "Анализ ухода" },
    { title: "ДЗ ≤3%", dept: "🛡 СБ", horizon: "Q2", smart: ["≤3%", "Еженед.", "Поэтапно", "Поток", "6м"], progress: 15, task: "Эскалация" },
  ], [cascade, base]);
  const fGoals = selHz === "all" ? goals : goals.filter(g => g.horizon === selHz);
  const btnS = { background: "none", border: "1px solid #d1d5db", borderRadius: 6, width: 26, height: 26, cursor: "pointer", fontSize: 16, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", color: "#6366f1" };

  /* Custom intern label */
  const InternLabel = (props) => {
    const { x, y, width, value, fact } = props;
    if (!value) return null;
    const pct = fact > 0 ? ((value / fact) * 100).toFixed(1) : "0";
    return (<text x={x + width / 2} y={y - 6} textAnchor="middle" fontSize={10} fontWeight={600} fill="#f59e0b">{value}</text>);
  };

  return (
    <div style={{ fontFamily: "'DM Sans','Segoe UI',sans-serif", background: "#f8fafc", minHeight: "100vh", color: "#111827" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      {showMonthModal && <MonthInputModal onSubmit={addMonthData} onClose={() => setShowMonthModal(false)} />}
      {showWeekModal && <WeekInputModal projects={projectList} onSubmit={(d) => { addWeek(d); setEditWeekData(null); }} onClose={() => { setShowWeekModal(false); setEditWeekData(null); }} onAddProject={addProject} editData={editWeekData} />}
      {ctxMenu && <div style={{ position: "fixed", inset: 0, zIndex: 999 }} onClick={() => setCtxMenu(null)} onContextMenu={e => { e.preventDefault(); setCtxMenu(null); }}>
        <div style={{ position: "absolute", left: ctxMenu.x, top: ctxMenu.y, background: "#fff", borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.15)", padding: 4, minWidth: 200, zIndex: 1000 }}>
          <button onClick={() => { setEditWeekData(ctxMenu.week); setShowWeekModal(true); setCtxMenu(null); }} style={{ display: "block", width: "100%", padding: "10px 16px", border: "none", background: "transparent", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#312e81", textAlign: "left", borderRadius: 8 }} onMouseEnter={e => e.target.style.background = "#eef2ff"} onMouseLeave={e => e.target.style.background = "transparent"}>✏️ Откорректировать неделю</button>
        </div>
      </div>}
      {rowCtx && <div style={{ position: "fixed", inset: 0, zIndex: 999 }} onClick={() => setRowCtx(null)} onContextMenu={e => { e.preventDefault(); setRowCtx(null); }}>
        <div style={{ position: "absolute", left: rowCtx.x, top: rowCtx.y, background: "#fff", borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.15)", padding: 4, minWidth: 180, zIndex: 1000 }}>
          <button onClick={() => { setHighlightedRows(p => { const n = new Set(p); if (n.has(rowCtx.key)) n.delete(rowCtx.key); else n.add(rowCtx.key); return n; }); setRowCtx(null); }} style={{ display: "block", width: "100%", padding: "10px 16px", border: "none", background: "transparent", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#1d4ed8", textAlign: "left", borderRadius: 8 }} onMouseEnter={e => e.target.style.background = "#dbeafe"} onMouseLeave={e => e.target.style.background = "transparent"}>🔵 Выделить проект</button>
        </div>
      </div>}      <div style={{ background: "linear-gradient(135deg,#1e1b4b,#312e81,#4338ca)", padding: "20px 28px 14px", color: "#fff" }}>
        <div><div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 2, opacity: 0.7 }}>ООО «Кадры 24»</div><h1 style={{ fontSize: 22, fontWeight: 700, margin: "2px 0 0" }}>Стратегическое планирование</h1></div>
        <div style={{ display: "flex", gap: 4, marginTop: 14, overflowX: "auto" }}>
          {TABS.map(t => (<button key={t.id} onClick={() => setTab(t.id)} style={{ background: tab === t.id ? (t.id === "ai" ? "rgba(239,68,68,0.25)" : "rgba(255,255,255,0.18)") : "transparent", border: tab === t.id ? "1px solid rgba(255,255,255,0.3)" : "1px solid transparent", color: "#fff", padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: tab === t.id ? 700 : 400, whiteSpace: "nowrap" }}>{t.icon} {t.label}</button>))}
        </div>
      </div>

      <div style={{ padding: "18px 28px", width: "100%", boxSizing: "border-box" }}>
        {/* ═══ CASCADE ═══ */}
        {tab === "cascade" && <div>
          <div style={{ background: "#fff", borderRadius: 12, border: baseEditing ? "2px solid #10b981" : "2px solid #e5e7eb", overflow: "hidden", marginBottom: 16 }}>
            <div style={{ padding: "12px 18px", background: baseEditing ? "#f0fdf4" : "#f9fafb", borderBottom: "1px solid #e5e7eb", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700, fontSize: 15, color: baseEditing ? "#065f46" : "#374151" }}>📌 БАЗА {baseEditing && "— режим редактирования"}</span>
              <button onClick={() => setBaseEditing(!baseEditing)} style={{ background: baseEditing ? "#10b981" : "#6366f1", color: "#fff", border: "none", padding: "7px 18px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>{baseEditing ? "✓ Сохранить" : "✎ Редактировать базу"}</button>
            </div>
            {baseEditing && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 10, padding: 16 }}>
              {[{ label: "Оборот/мес ₽", key: "monthlyRevenue" },{ label: "Выходов/мес", key: "monthlyExits" },{ label: "Ротация %", key: "rotationPct" },{ label: "Цель роста %", key: "growthPct" },{ label: "Недель в мес", key: "weeksInMonth" },{ label: "Рабочих дней", key: "workDays" }].map(f => (
                <div key={f.key} style={{ background: "#f0fdf4", borderRadius: 8, padding: "8px 12px" }}>
                  <div style={{ fontSize: 10, color: "#065f46", fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>{f.label}</div>
                  <EditCell value={base[f.key]} onChange={v => ub(f.key, v)} style={{ fontSize: 18, fontWeight: 700, color: "#065f46" }} />
                </div>))}
            </div>}
            {!baseEditing && base.monthlyRevenue > 0 && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 8, padding: 16 }}>
              <div style={{ fontSize: 13 }}><span style={{ color: "#6b7280" }}>Оборот:</span> <b>{fmtM(base.monthlyRevenue)}</b></div>
              <div style={{ fontSize: 13 }}><span style={{ color: "#6b7280" }}>Выходов:</span> <b>{fmt(base.monthlyExits)}</b></div>
              <div style={{ fontSize: 13 }}><span style={{ color: "#6b7280" }}>Ротация:</span> <b>{base.rotationPct}%</b></div>
              <div style={{ fontSize: 13 }}><span style={{ color: "#6b7280" }}>Рост:</span> <b>+{base.growthPct}%</b></div>
            </div>}
          </div>
          {base.monthlyRevenue > 0 && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 10, marginBottom: 16 }}>
            <MetricCard title="Текущий оборот" value={base.monthlyRevenue} accent="#6b7280" />
            <MetricCard title="Целевой (Q4 Дек)" value={cascade[3]?.revEnd} subtitle={"+" + base.growthPct + "%"} accent="#6366f1" />
            <MetricCard title="Выходов/нед (Q1)" value={cascade[0]?.weeklyExits} accent="#10b981" />
            <MetricCard title="Найм/нед (Q1)" value={cascade[0]?.weeklyRecruit} accent="#f59e0b" />
          </div>}
          {base.monthlyRevenue > 0 && <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", overflow: "hidden", marginBottom: 16 }}>
            <div style={{ padding: "12px 18px", borderBottom: "1px solid #e5e7eb", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>Каскад целей</span>
              <div style={{ display: "flex", gap: 6 }}>
                {(cascAdj.q1||cascAdj.q2||cascAdj.q3||cascAdj.q4) ? <button onClick={() => { const n = { q1:0,q2:0,q3:0,q4:0 }; setCascAdj(n); SS("k24_cascAdj", n); }} style={{ background: "#fef2f2", color: "#ef4444", border: "1px solid #fecaca", padding: "4px 12px", borderRadius: 6, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>↺ Сброс</button> : null}
                {Object.keys(cascOv).length > 0 && <button onClick={() => { setCascOv({}); SS("k24_cascOv", {}); }} style={{ background: "#fef2f2", color: "#ef4444", border: "1px solid #fecaca", padding: "4px 12px", borderRadius: 6, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>↺ Сброс правок</button>}
              </div>
            </div>
            <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead><tr style={{ background: "#f9fafb" }}>{["Горизонт","Оборот/мес","Выходов/мес","Выходов/нед","Вых/день","Найм/нед","Найм/день","Δ"].map(h => <th key={h} style={{ padding: "8px 10px", textAlign: "left", fontWeight: 600, color: "#6b7280", borderBottom: "1px solid #e5e7eb", whiteSpace: "nowrap" }}>{h}</th>)}</tr></thead>
              <tbody>
                <tr style={{ background: "#f0fdf4" }}>
                  <td style={{ padding: "8px 10px", fontWeight: 700, color: "#065f46" }}>📌 База</td>
                  <td style={{ padding: "8px 10px" }}>{fmtM(base.monthlyRevenue)}</td>
                  <td style={{ padding: "8px 10px" }}>{fmt(base.monthlyExits)}</td>
                  <td style={{ padding: "8px 10px" }}>{fmt(safe(base.monthlyExits, base.weeksInMonth))}</td>
                  <td style={{ padding: "8px 10px" }}>{fmt(safe(base.monthlyExits, base.workDays))}</td>
                  <td style={{ padding: "8px 10px" }}>{fmt(safe(base.monthlyExits, base.weeksInMonth) * (base.rotationPct / 100) * 1.15)}</td>
                  <td style={{ padding: "8px 10px" }}>{fmt(safe(base.monthlyExits, base.weeksInMonth) * (base.rotationPct / 100) * 1.15 / 7)}</td>
                  <td style={{ padding: "8px 10px" }}>—</td>
                </tr>
                {cascade.map((q, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #f3f4f6", background: cascOv[q.key] ? "#fffbeb" : "" }}>
                    <td style={{ padding: "8px 10px" }}><div style={{ fontWeight: 700, color: "#312e81" }}>{q.label}</div><div style={{ fontSize: 10, color: "#9ca3af" }}>{q.sub}</div></td>
                    <td style={{ padding: "8px 10px" }}><div style={{ display: "flex", alignItems: "center", gap: 6 }}><button onClick={() => adjustQ(q.key, -1)} style={btnS}>−</button><div style={{ fontWeight: 600, minWidth: 120 }}>{fmtM(q.revStart)} — {fmtM(q.revEnd)}</div><button onClick={() => adjustQ(q.key, 1)} style={btnS}>+</button></div></td>
                    <td style={{ padding: "8px 10px" }}><EditCell value={q.monthlyExits} onChange={v => ucasc(q.key, "monthlyExits", v)} /></td>
                    <td style={{ padding: "8px 10px" }}><EditCell value={q.weeklyExits} onChange={v => ucasc(q.key, "weeklyExits", v)} style={{ color: "#6366f1", fontWeight: 600 }} /></td>
                    <td style={{ padding: "8px 10px", color: "#6366f1" }}>{fmt(q.dailyExits)}</td>
                    <td style={{ padding: "8px 10px" }}><EditCell value={q.weeklyRecruit} onChange={v => ucasc(q.key, "weeklyRecruit", v)} style={{ color: "#f59e0b", fontWeight: 600 }} /></td>
                    <td style={{ padding: "8px 10px", color: "#f59e0b" }}>{fmt(q.dailyRecruit)}</td>
                    <td style={{ padding: "8px 10px", color: "#ef4444" }}>+{fmtM(q.deltaRev)}</td>
                  </tr>))}
              </tbody>
            </table></div>
          </div>}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 18, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>📈 Динамика персонала по месяцам</div>
              <button onClick={() => setShowMonthModal(true)} style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", padding: "8px 18px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>+ Внести данные</button>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyChart}><CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} /><Legend wrapperStyle={{ fontSize: 12 }} /><Bar dataKey="План" fill="#e0e7ff" radius={[4,4,0,0]} barSize={20} /><Bar dataKey="Факт" fill="#6366f1" radius={[4,4,0,0]} barSize={20} /></BarChart>
            </ResponsiveContainer>
          </div>
          {base.monthlyRevenue > 0 && <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>🎯 SMART-цели</h2>
              <div style={{ display: "flex", gap: 4 }}>{["all","Q1","Q2","Q3","Q4"].map(h => (<button key={h} onClick={() => setSelHz(h)} style={{ background: selHz === h ? "#6366f1" : "#f3f4f6", color: selHz === h ? "#fff" : "#6b7280", border: "none", padding: "4px 10px", borderRadius: 6, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>{h === "all" ? "Все" : h}</button>))}</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))", gap: 10 }}>{fGoals.map((g, i) => <SmartGoal key={i} goal={g} />)}</div>
          </>}
          {base.monthlyRevenue === 0 && <div style={{ background: "#fff", borderRadius: 12, border: "2px dashed #d1d5db", padding: 50, textAlign: "center", marginTop: 16 }}>
            <div style={{ fontSize: 48 }}>📌</div><div style={{ fontSize: 18, fontWeight: 600, color: "#374151", marginTop: 12 }}>Нажмите «Редактировать базу» и внесите данные</div>
          </div>}
        </div>}

        {/* ═══ WEEKLY ═══ */}
        {tab === "weekly" && <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>📊 Недельный контроль</h2>
              <select value={curMonth} onChange={e => setCurMonth(+e.target.value)} style={{ border: "1px solid #d1d5db", borderRadius: 8, padding: "6px 10px", fontSize: 13 }}>{MN_FULL.map((m, i) => <option key={i} value={i}>{m}</option>)}</select>
              <select value={curYear} onChange={e => setCurYear(+e.target.value)} style={{ border: "1px solid #d1d5db", borderRadius: 8, padding: "6px 10px", fontSize: 13 }}>{[2025,2026,2027].map(y => <option key={y} value={y}>{y}</option>)}</select>
            </div>
            <button onClick={() => { setEditWeekData(null); setShowWeekModal(true); }} style={{ background: "#6366f1", color: "#fff", border: "none", padding: "8px 18px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>+ Внести данные</button>
          </div>

          {/* Chart — last 4 weeks with interns */}
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 18, marginBottom: 16 }}
            onContextMenu={e => {
              e.preventDefault();
              /* Find which bar was clicked based on X position */
              if (chartWeeks.length > 0) {
                const rect = e.currentTarget.getBoundingClientRect();
                const relX = e.clientX - rect.left - 60; /* offset for Y axis */
                const barW = (rect.width - 120) / chartWeeks.length;
                const idx = Math.floor(relX / barW);
                if (idx >= 0 && idx < chartWeeks.length) {
                  setCtxMenu({ x: e.clientX, y: e.clientY, week: chartWeeks[idx] });
                }
              }
            }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>Персонал — {MN_FULL[curMonth]} {curYear} <span style={{ fontSize: 11, color: "#9ca3af", fontWeight: 400 }}>(последние 4 недели)</span></div>
            {chartWeeks.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartWeeks.map(w => ({ ...w, "План": w.totalPlan || 0, "Факт": w.totalFact || w.staffCount || 0, "Стажеры": w.interns || 0, "Стажеры вахта": w.internsVahta || 0 }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" /><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} />
                  <Tooltip content={<WeeklyTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="План" fill="#e0e7ff" radius={[4,4,0,0]} barSize={20} />
                  <Bar dataKey="Факт" fill="#6366f1" radius={[4,4,0,0]} barSize={20} />
                  <Bar dataKey="Стажеры" fill="#fbbf24" radius={[4,4,0,0]} barSize={20}>
                    <LabelList dataKey="Стажеры" content={(props) => {
                      const { x, y, width, value, index } = props;
                      if (!value) return null;
                      const w = chartWeeks[index];
                      const fact = w?.totalFact || w?.staffCount || 0;
                      const pct = fact > 0 ? ((value / fact) * 100).toFixed(1) : "0";
                      return <text x={x + width / 2} y={y - 6} textAnchor="middle" fontSize={10} fontWeight={600} fill="#92400e">{value}</text>;
                    }} />
                  </Bar>
                  <Bar dataKey="Стажеры вахта" fill="#10b981" radius={[4,4,0,0]} barSize={20}>
                    <LabelList dataKey="Стажеры вахта" content={(props) => {
                      const { x, y, width, value, index } = props;
                      if (!value) return null;
                      const w = chartWeeks[index];
                      const fact = w?.totalFact || w?.staffCount || 0;
                      const pct = fact > 0 ? ((value / fact) * 100).toFixed(1) : "0";
                      return <text x={x + width / 2} y={y - 6} textAnchor="middle" fontSize={10} fontWeight={600} fill="#065f46">{value}</text>;
                    }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (<div style={{ textAlign: "center", padding: 40, color: "#9ca3af" }}><div style={{ fontSize: 36 }}>📭</div><div>Нет данных. Нажмите «Внести данные».</div></div>)}
          </div>

          {/* PDF Export + collapsible weekly detail tables */}
          {curWeeks.length > 0 && <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>📋 Данные по неделям ({curWeeks.length})</span>
            <button onClick={() => {
              const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Недельный контроль — ${MN_FULL[curMonth]} ${curYear}</title><style>body{font-family:Arial,sans-serif;padding:30px;color:#111}h1{font-size:20px;margin-bottom:4px}h2{font-size:14px;color:#666;margin-top:0}table{width:100%;border-collapse:collapse;margin:16px 0;font-size:13px}th{background:#f0f0f0;padding:8px 12px;text-align:left;border:1px solid #ddd}td{padding:6px 12px;border:1px solid #eee}.r{text-align:right}.g{color:#16a34a;font-weight:600}.rd{color:#dc2626;font-weight:600}.tot{background:#f0fdf4;font-weight:700}.hdr{background:#eef2ff;font-weight:700;font-size:14px}@media print{body{padding:10px}}</style></head><body><h1>📊 Недельный контроль</h1><h2>${MN_FULL[curMonth]} ${curYear} · ООО «Кадры 24»</h2>${curWeeks.map(w => {const wr=(w.rows||[]).filter(r=>r.plan>0||r.fact>0);if(!wr.length)return"";return`<table><tr class="hdr"><td colspan="4">${w.label} ${(w.dateFrom&&w.dateTo)?`<span style="float:right;font-weight:400;font-size:12px">${new Date(w.dateFrom).toLocaleDateString("ru-RU")} — ${new Date(w.dateTo).toLocaleDateString("ru-RU")}</span>`:""}</td></tr><tr><th>Проект</th><th class="r">План</th><th class="r">Факт</th><th class="r">Δ</th></tr>${wr.map(r=>{const d=r.fact-r.plan;return`<tr><td>${r.name}</td><td class="r">${r.plan.toLocaleString("ru-RU")}</td><td class="r" style="font-weight:600">${r.fact.toLocaleString("ru-RU")}</td><td class="r ${d>=0?"g":"rd"}">${d>=0?"+":""}${d.toLocaleString("ru-RU")}</td></tr>`}).join("")}<tr class="tot"><td>ИТОГО</td><td class="r">${(w.totalPlan||0).toLocaleString("ru-RU")}</td><td class="r">${(w.totalFact||0).toLocaleString("ru-RU")}</td><td class="r ${(w.totalFact-w.totalPlan)>=0?"g":"rd"}">${(w.totalFact-w.totalPlan)>=0?"+":""}${(w.totalFact-w.totalPlan).toLocaleString("ru-RU")}</td></tr></table>`}).join("")}<p style="font-size:11px;color:#999;margin-top:24px">Сформировано: ${new Date().toLocaleString("ru-RU")}</p></body></html>`;
              const win = window.open("", "_blank"); win.document.write(html); win.document.close(); setTimeout(() => { win.print(); }, 500);
            }} style={{ background: "#ef4444", color: "#fff", border: "none", padding: "8px 18px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>📄 Экспортировать в PDF</button>
          </div>}
          {curWeeks.map((w, wi) => w.rows && w.rows.length > 0 && (
            <div key={wi} style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", overflow: "hidden", marginBottom: 12 }}>
              <div style={{ padding: "10px 16px", borderBottom: collapsed[w.weekNum + "-" + w.month] ? "none" : "1px solid #e5e7eb", background: "#f9fafb", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
                onClick={() => setCollapsed(p => ({ ...p, [w.weekNum + "-" + w.month]: !p[w.weekNum + "-" + w.month] }))}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 20, height: 20, borderRadius: 4, background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#6366f1", flexShrink: 0 }}>{collapsed[w.weekNum + "-" + w.month] ? "+" : "−"}</span>
                  <span style={{ fontWeight: 700, fontSize: 13 }}>{w.label}</span>
                  {w.interns > 0 && <span style={{ background: "#fef3c7", color: "#92400e", padding: "1px 8px", borderRadius: 10, fontSize: 10, fontWeight: 600 }}>🎓 {w.interns}</span>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 12, color: "#6366f1" }}>П: {fmt(w.totalPlan)}</span>
                  <span style={{ fontSize: 12, color: "#10b981", fontWeight: 600 }}>Ф: {fmt(w.totalFact)}</span>
                  <span style={{ fontSize: 12, color: "#6b7280" }}>{w.dateFrom && w.dateTo ? new Date(w.dateFrom).toLocaleDateString("ru-RU") + " — " + new Date(w.dateTo).toLocaleDateString("ru-RU") : ""}</span>
                </div>
              </div>
              {!collapsed[w.weekNum + "-" + w.month] && <>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead><tr style={{ background: "#fafafa" }}><th style={{ padding: "6px 12px", textAlign: "left", color: "#6b7280" }}>Проект</th><th style={{ padding: "6px 12px", textAlign: "center", color: "#6366f1" }}>План</th><th style={{ padding: "6px 12px", textAlign: "center", color: "#10b981" }}>Факт</th><th style={{ padding: "6px 12px", textAlign: "center", color: "#6b7280" }}>Δ</th></tr></thead>
                  <tbody>
                    {w.rows.filter(r => r.plan > 0 || r.fact > 0).map((r, ri) => {
                      const d = r.fact - r.plan;
                      const rowKey = wi + "-" + ri;
                      return (<tr key={ri} style={{ borderBottom: "1px solid #f3f4f6", background: highlightedRows.has(wi + "-" + r.name) ? "#DBEAFE" : hoveredRow === rowKey ? "#FEFCE8" : "transparent", transition: "background 0.15s", cursor: "context-menu" }}
                        onMouseEnter={() => setHoveredRow(rowKey)} onMouseLeave={() => setHoveredRow(null)} onContextMenu={e => { e.preventDefault(); e.stopPropagation(); setRowCtx({ x: e.clientX, y: e.clientY, key: wi + "-" + r.name }); return false; }}>
                        <td style={{ padding: "5px 12px", fontWeight: 500 }}>{r.name}</td>
                        <td style={{ padding: "5px 12px", textAlign: "center" }}>{fmt(r.plan)}</td>
                        <td style={{ padding: "5px 12px", textAlign: "center", fontWeight: 600 }}>{fmt(r.fact)}</td>
                        <td style={{ padding: "5px 12px", textAlign: "center", color: d >= 0 ? "#10b981" : "#ef4444", fontWeight: 600 }}>{d >= 0 ? "+" : ""}{fmt(d)}</td>
                      </tr>);
                    })}
                    <tr style={{ background: "#f0fdf4", fontWeight: 700 }}>
                      <td style={{ padding: "6px 12px" }}>ИТОГО</td>
                      <td style={{ padding: "6px 12px", textAlign: "center", color: "#6366f1" }}>{fmt(w.totalPlan)}</td>
                      <td style={{ padding: "6px 12px", textAlign: "center", color: "#10b981" }}>{fmt(w.totalFact)}</td>
                      <td style={{ padding: "6px 12px", textAlign: "center", color: (w.totalFact - w.totalPlan) >= 0 ? "#10b981" : "#ef4444" }}>{(w.totalFact - w.totalPlan) >= 0 ? "+" : ""}{fmt(w.totalFact - w.totalPlan)}</td>
                    </tr>
                  </tbody>
                </table>
              </>}
            </div>
          ))}
        </div>}

        {/* ═══ CHECKLISTS ═══ */}
        {tab === "checklists" && <div>
          <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>{Object.entries(DEPT_CL).map(([k, d]) => <button key={k} onClick={() => setSelDept(k)} style={{ background: selDept === k ? d.color : "#fff", color: selDept === k ? "#fff" : "#374151", border: "2px solid " + (selDept === k ? d.color : "#e5e7eb"), padding: "8px 16px", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>{d.icon} {d.name}</button>)}</div>
          {(() => { const d = DEPT_CL[selDept], st = checkSt[selDept], dn = st.filter(s => s === "done").length; return (<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: "3px solid " + d.color, display: "flex", justifyContent: "space-between" }}><span style={{ fontWeight: 700 }}>{d.icon} {d.name}</span><span style={{ color: d.color, fontWeight: 600 }}>{dn}/{st.length}</span></div>
              <div style={{ padding: "10px 14px" }}><ProgressBar value={dn} max={st.length} color={d.color} /><div style={{ fontSize: 10, color: "#9ca3af", marginTop: 4, marginBottom: 8 }}>Клик для смены статуса</div>{d.checklist.map((t, i) => <CheckItem key={i} text={t} status={st[i]} onToggle={() => toggleCh(selDept, i)} />)}</div>
            </div>
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>📊 KPI</div>
              {d.kpis.map((k, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderBottom: i < d.kpis.length - 1 ? "1px solid #f3f4f6" : "" }}><span style={{ width: 20, height: 20, borderRadius: 5, background: d.color + "15", color: d.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span><span style={{ fontSize: 12 }}>{k}</span></div>)}
              <div style={{ marginTop: 14, padding: 12, background: "#f0f9ff", borderRadius: 8, fontSize: 12, color: "#6b7280" }}><b>Дедлайн:</b> Понедельник 10:00<br /><b>Ответственный:</b> {d.manager}</div>
            </div>
          </div>); })()}
        </div>}

        {/* ═══ AI ═══ */}
        {tab === "ai" && <div>
          <div style={{ background: "linear-gradient(135deg,#312e81,#4338ca)", borderRadius: 14, padding: 24, color: "#fff", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}><div style={{ fontSize: 32 }}>🤖</div><div><h2 style={{ margin: 0, fontSize: 20 }}>AI АНАЛИЗ отчётов</h2><div style={{ fontSize: 12, opacity: 0.8 }}>Загрузите отчёт руководителя</div></div></div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 18 }}>
              <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>{Object.entries(DEPT_CL).map(([k, d]) => <button key={k} onClick={() => setSelDept(k)} style={{ background: selDept === k ? d.color + "15" : "#f9fafb", color: selDept === k ? d.color : "#6b7280", border: "1px solid " + (selDept === k ? d.color : "#e5e7eb"), padding: "4px 12px", borderRadius: 6, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>{d.icon} {d.name}</button>)}</div>
              <textarea value={reportText} onChange={e => setReportText(e.target.value)} placeholder={"Отчёт: " + DEPT_CL[selDept].name + "\nНеделя: __.__.2026\n\nKPI:\n...\n\nПроблемы:\n1. ...\n\nМеры:\n1. ..."} rows={14} style={{ width: "100%", borderRadius: 8, border: "1px solid #d1d5db", padding: 12, fontSize: 13, resize: "vertical", boxSizing: "border-box", marginBottom: 12 }} />
              <button onClick={runAI} disabled={aiLoading || !reportText.trim()} style={{ background: aiLoading ? "#9ca3af" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", border: "none", padding: "12px 28px", borderRadius: 10, cursor: aiLoading ? "wait" : "pointer", fontSize: 15, fontWeight: 700, width: "100%" }}>{aiLoading ? "⏳ Анализирую..." : "🤖 АНАЛИЗ AI"}</button>
            </div>
            <div>{aiResult ? <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e5e7eb", padding: 18 }}><div style={{ fontWeight: 700, color: "#312e81", marginBottom: 8 }}>📊 Результат</div><div style={{ fontSize: 13, whiteSpace: "pre-wrap", lineHeight: 1.6, maxHeight: 500, overflowY: "auto", padding: 12, background: "#f9fafb", borderRadius: 8 }}>{aiResult}</div></div> : <div style={{ background: "#f9fafb", borderRadius: 12, border: "2px dashed #d1d5db", padding: 40, textAlign: "center" }}><div style={{ fontSize: 40 }}>🤖</div><div style={{ fontSize: 14, color: "#6b7280", marginTop: 8 }}>Результат появится здесь</div></div>}</div>
          </div>
        </div>}

        {tab === "departments" && <div><div style={{ background: "#fff", borderRadius: 12, border: "2px dashed #d1d5db", padding: 50, textAlign: "center" }}><div style={{ fontSize: 48 }}>👥</div><div style={{ fontSize: 18, fontWeight: 600, color: "#374151", marginTop: 12 }}>KPI отделов</div><div style={{ fontSize: 14, color: "#9ca3af", marginTop: 8 }}>Данные загружаются через вкладку «Загрузка данных»</div></div></div>}
      </div>
    </div>
  );
}
