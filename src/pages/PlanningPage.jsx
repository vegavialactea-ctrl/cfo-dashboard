import { useState, useRef, useCallback } from "react";
import { BarChart, Bar, LineChart, Line, ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { Upload, FileSpreadsheet, TrendingUp, Users, BarChart3, Download, Save, Shield, RefreshCw, Brain, ChevronDown, ChevronUp, CheckCircle, XCircle, Calendar, Target, Loader } from "lucide-react";
import { T, SectionHeader, btnPrimary, btnSecondary, iconBtn, thStyle, tdNum, cardBase } from "../shared/cfoShared";

/* ══════════════════ PLANNING PAGE ══════════════════ */
const PlanningPage = ({ uploadedFiles }) => {
  const salesFiles = uploadedFiles.filter(f => f.type === "Продажи по контрагентам" && f.status !== "error");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [targetTotal, setTargetTotal] = useState("");
  const [planResult, setPlanResult] = useState(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planTs, setPlanTs] = useState(null);
  const [adjRows, setAdjRows] = useState(null);
  const [excluded, setExcluded] = useState(new Set());
  const [fixed, setFixed] = useState(new Set());
  const [ctxMenu, setCtxMenu] = useState(null);
  const [peopleData, setPeopleData] = useState(null);
  const peopleFileRef = useRef(null);

  const file = salesFiles[selectedIdx] || null;
  const p = file?.parsed;

  /* Extract contractor rows from raw data */
  const extractContractors = () => {
    if (!p || !p.rawText) return [];
    const lines = p.rawText.split("\n").filter(l => l.trim());
    const contractors = [];
    for (const line of lines) {
      const parts = line.split("\t").map(s => s.trim());
      if (!parts[0] || /^\s*итого/i.test(parts[0]) || /^\s*№/i.test(parts[0]) || /контрагент/i.test(parts[0])) continue;
      const name = parts[0];
      const nums = parts.slice(1).map(s => {
        const n = parseFloat(String(s).replace(/\s/g, "").replace(",", "."));
        return isNaN(n) ? 0 : n;
      }).filter(n => n > 0);
      const maxVal = nums.length > 0 ? Math.max(...nums) : 0;
      if (maxVal > 100 && name.length > 1 && !/^\d+$/.test(name)) {
        contractors.push({ name: name.slice(0, 60), fact: maxVal });
      }
    }
    contractors.sort((a, b) => b.fact - a.fact);
    return contractors.slice(0, 100);
  };

  const contractors = file ? extractContractors() : [];
  const factTotal = contractors.reduce((s, c) => s + c.fact, 0);
  const displayRows = adjRows || (planResult ? planResult.rows : null);
  const targetNum = parseFloat(String(targetTotal).replace(/\s/g, "").replace(",", ".")) || 0;

  /* Weeks in current month: count Mondays (ISO weeks touching this month) */
  const getWeeksInMonth = () => {
    const now = new Date();
    const y = now.getFullYear(), m = now.getMonth();
    const first = new Date(y, m, 1);
    const last = new Date(y, m + 1, 0);
    let weeks = 0, d = new Date(first);
    while (d <= last) { if (d.getDay() === 1) weeks++; d.setDate(d.getDate() + 1); }
    return weeks || 4;
  };
  const weeksInMonth = getWeeksInMonth();
  const monthNames = ["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"];
  const curMonthName = monthNames[new Date().getMonth()];

  /* ── Recalc helper: redistribute keeping total = targetNum ── */
  const redistribute = (rows, excl, fix) => {
    const out = rows.map(r => ({ ...r }));
    const exclFact = out.filter(r => excl.has(r.name)).reduce((s, r) => s + r.fact, 0);
    const fixedPlan = out.filter(r => fix.has(r.name) && !excl.has(r.name)).reduce((s, r) => s + r.plan, 0);
    /* Excluded: plan = fact */
    out.forEach(r => { if (excl.has(r.name)) { r.plan = r.fact; r.delta = 0; r.growth = 0; } });
    /* Active = not excluded and not fixed */
    const active = out.filter(r => !excl.has(r.name) && !fix.has(r.name));
    const activeFactSum = active.reduce((s, r) => s + r.fact, 0);
    const remainTarget = targetNum - exclFact - fixedPlan;
    const activeDelta = remainTarget - activeFactSum;
    if (activeFactSum > 0) {
      active.forEach(r => {
        const sh = r.fact / activeFactSum;
        r.plan = Math.round(r.fact + activeDelta * sh);
        r.delta = r.plan - r.fact;
        r.growth = r.fact > 0 ? Math.round(((r.plan / r.fact) - 1) * 1000) / 10 : 0;
      });
    }
    /* Fix rounding */
    const sum = out.reduce((s, r) => s + r.plan, 0);
    const diff = Math.round(targetNum) - sum;
    if (diff !== 0 && active.length > 0) {
      const idx = out.indexOf(active[0]);
      out[idx].plan += diff;
      out[idx].delta = out[idx].plan - out[idx].fact;
      out[idx].growth = out[idx].fact > 0 ? Math.round(((out[idx].plan / out[idx].fact) - 1) * 1000) / 10 : 0;
    }
    /* Recalculate people based on growth */
    if (peopleData) {
      out.forEach(r => {
        const key = r.name.trim().toUpperCase();
        const base = peopleData[key] || 0;
        if (excl.has(r.name)) { r.basePeople = base; r.people = base; }
        else if (fix.has(r.name)) { /* keep current people */ }
        else { r.basePeople = base; r.people = Math.round(base * (1 + (r.growth || 0) / 100)); }
      });
    }
    return out;
  };

  /* ── +/- growth adjustment ── */
  const adjustGrowth = (rowIndex, dir) => {
    const rows = (adjRows || planResult.rows).map(r => ({ ...r }));
    const row = rows[rowIndex];
    if (excluded.has(row.name) || fixed.has(row.name)) return;
    const newGrowth = (row.growth || 0) + dir;
    const newPlan = Math.round(row.fact * (1 + newGrowth / 100));
    const planDiff = newPlan - row.plan;
    row.growth = Math.round(newGrowth * 10) / 10;
    row.plan = newPlan;
    row.delta = newPlan - row.fact;
    /* Recalculate people for this row */
    if (peopleData) {
      const key = row.name.trim().toUpperCase();
      const base = peopleData[key] || 0;
      row.basePeople = base;
      row.people = Math.round(base * (1 + newGrowth / 100));
    }
    /* Redistribute planDiff to other active (not excluded, not fixed) rows */
    const others = rows.filter((r, i) => i !== rowIndex && !excluded.has(r.name) && !fixed.has(r.name));
    const othersFactSum = others.reduce((s, r) => s + r.fact, 0);
    if (othersFactSum > 0) {
      others.forEach(r => {
        const sh = r.fact / othersFactSum;
        r.plan = r.plan - Math.round(planDiff * sh);
        r.delta = r.plan - r.fact;
        r.growth = r.fact > 0 ? Math.round(((r.plan / r.fact) - 1) * 1000) / 10 : 0;
        /* Recalculate people for other rows */
        if (peopleData) {
          const k = r.name.trim().toUpperCase();
          const b = peopleData[k] || 0;
          r.basePeople = b;
          r.people = Math.round(b * (1 + (r.growth || 0) / 100));
        }
      });
    }
    /* Fix rounding to keep total exact */
    const sum = rows.reduce((s, r) => s + r.plan, 0);
    const diff = Math.round(targetNum) - sum;
    if (diff !== 0 && others.length > 0) {
      const t = rows.indexOf(others[0]);
      rows[t].plan += diff;
      rows[t].delta = rows[t].plan - rows[t].fact;
      rows[t].growth = rows[t].fact > 0 ? Math.round(((rows[t].plan / rows[t].fact) - 1) * 1000) / 10 : 0;
      if (peopleData) {
        const k = rows[t].name.trim().toUpperCase();
        rows[t].people = Math.round((peopleData[k] || 0) * (1 + (rows[t].growth || 0) / 100));
      }
    }
    setAdjRows(rows);
  };

  /* ── +/- people adjustment ── */
  const adjustPeople = (rowIndex, dir) => {
    const rows = (adjRows || planResult.rows).map(r => ({ ...r }));
    const row = rows[rowIndex];
    if (excluded.has(row.name) || fixed.has(row.name)) return;
    const curPeople = row.people || 0;
    const newPeople = Math.max(0, curPeople + dir);
    const peopleDiff = newPeople - curPeople;
    row.people = newPeople;
    /* Redistribute peopleDiff to other active rows */
    const others = rows.filter((r, i) => i !== rowIndex && !excluded.has(r.name) && !fixed.has(r.name) && (r.people || 0) > 0);
    if (others.length > 0 && peopleDiff !== 0) {
      const totalOtherPeople = others.reduce((s, r) => s + (r.people || 0), 0);
      let remaining = -peopleDiff;
      others.forEach((r, idx) => {
        if (idx === others.length - 1) { r.people = (r.people || 0) + remaining; }
        else { const adj = totalOtherPeople > 0 ? Math.round(remaining * (r.people || 0) / totalOtherPeople) : 0; r.people = Math.max(0, (r.people || 0) + adj); remaining -= adj; }
      });
    }
    setAdjRows(rows);
  };

  /* ── Toggle exclude contractor ── */
  const toggleExclude = (rowIndex) => {
    const rows = (adjRows || planResult.rows).map(r => ({ ...r }));
    const name = rows[rowIndex].name;
    const newExcl = new Set(excluded);
    const newFix = new Set(fixed);
    if (newExcl.has(name)) newExcl.delete(name); else { newExcl.add(name); newFix.delete(name); }
    setExcluded(newExcl);
    setFixed(newFix);
    setAdjRows(redistribute(rows, newExcl, newFix));
    setCtxMenu(null);
  };

  /* ── Toggle fix contractor ── */
  const toggleFixed = (rowIndex) => {
    const rows = (adjRows || planResult.rows).map(r => ({ ...r }));
    const name = rows[rowIndex].name;
    const newFix = new Set(fixed);
    if (newFix.has(name)) newFix.delete(name); else newFix.add(name);
    setFixed(newFix);
    setAdjRows(redistribute(rows, excluded, newFix));
    setCtxMenu(null);
  };

  /* ── People file upload ── */
  const handlePeopleUpload = async (e) => {
    const file_ = e.target.files?.[0];
    if (!file_) return;
    try {
      const ab = await file_.arrayBuffer();
      const wb = XLSX.read(ab, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(ws);
      const map = {};
      json.forEach(row => {
        const name = String(row.legal_entity_name || row["legal_entity_name"] || "").trim().toUpperCase();
        const val = parseInt(row.total_exits || row["total_exits   "] || row["total_exits"] || 0);
        if (name && !isNaN(val)) map[name] = val;
      });
      setPeopleData(map);
      /* Merge into existing rows if available, applying growth */
      if (adjRows || planResult?.rows) {
        const rows = (adjRows || planResult.rows).map(r => {
          const key = r.name.trim().toUpperCase();
          const base = map[key] || 0;
          return { ...r, basePeople: base, people: Math.round(base * (1 + (r.growth || 0) / 100)) };
        });
        setAdjRows(rows);
      }
    } catch (err) { console.error("People file parse error:", err); }
    e.target.value = "";
  };

  const loadFileRef = useRef(null);

  /* ── Save plan to JSON file ── */
  const savePlan = () => {
    const state = {
      version: 2,
      savedAt: new Date().toISOString(),
      targetTotal,
      selectedFile: file?.filename || null,
      planResult,
      adjRows: displayRows,
      peopleData,
      excluded: [...excluded],
      fixed: [...fixed],
      factTotal,
      weeksInMonth,
    };
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const name = `План_${file?.filename?.replace(/\.[^.]+$/, "") || "plan"}_${new Date().toISOString().slice(0, 10)}.json`;
    if (window.showSaveFilePicker) {
      window.showSaveFilePicker({ suggestedName: name, types: [{ description: "JSON", accept: { "application/json": [".json"] } }] })
        .then(h => h.createWritable().then(w => w.write(blob).then(() => w.close())))
        .catch(e => { if (e.name !== "AbortError") { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href); } });
    } else {
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(a.href);
    }
  };

  /* ── Load plan from JSON file ── */
  const loadPlan = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const state = JSON.parse(ev.target.result);
        if (state.targetTotal) setTargetTotal(state.targetTotal);
        if (state.planResult) setPlanResult(state.planResult);
        if (state.adjRows) setAdjRows(state.adjRows);
        if (state.peopleData) setPeopleData(state.peopleData);
        if (state.excluded) setExcluded(new Set(state.excluded));
        if (state.fixed) setFixed(new Set(state.fixed));
        setPlanTs(new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      } catch (err) { console.error("Load plan error:", err); }
    };
    reader.readAsText(f);
    e.target.value = "";
  };

  const runPlanning = async () => {
    if (!targetTotal || !contractors.length) return;
    const target = parseFloat(String(targetTotal).replace(/\s/g, "").replace(",", "."));
    if (isNaN(target) || target <= 0) return;

    setPlanLoading(true);
    const contractorData = contractors.map(c => `${c.name}\t${Math.round(c.fact)}`).join("\n");
    const prompt = `Ты — старший финансовый аналитик (CFO Advisory). Язык: русский.
Компания: ${p?.company || "ООО Кадры24"}. Отчёт: Продажи по контрагентам. Период: ${p?.period || "текущий"}.

ЗАДАЧА: CEO установил целевую выручку ${target.toLocaleString("ru-RU")} ₽.
Текущий факт ИТОГО: ${Math.round(factTotal).toLocaleString("ru-RU")} ₽.
Изменение: ${target > factTotal ? "рост" : "снижение"} на ${Math.abs(Math.round((target / factTotal - 1) * 100))}%.
Дельта (разница план − факт): ${Math.round(target - factTotal).toLocaleString("ru-RU")} ₽.

ФАКТИЧЕСКИЕ ДАННЫЕ (Контрагент → Сумма):
${contractorData}

ОБЯЗАТЕЛЬНЫЕ ПРАВИЛА РАСПРЕДЕЛЕНИЯ ФИНАНСОВОЙ НАГРУЗКИ:
1. Рассчитай долю каждого контрагента = его факт / общий факт × 100%.
2. Раздели контрагентов на 3 группы:
   — КРУПНЫЕ: доля >= 10%. На них распределяется 70% от всей дельты (план − факт). Внутри группы — пропорционально их долям друг к другу.
   — СРЕДНИЕ: доля от 2% до 9.9%. На них распределяется оставшиеся 30% от дельты. Внутри группы — пропорционально их долям друг к другу.
   — МЕЛКИЕ: доля < 2%. На них НЕ распределяется увеличение. Их план = их факт (без изменений).
3. План контрагента = Факт + его часть дельты (по правилам выше).
4. Сумма всех плановых значений ДОЛЖНА точно равняться ${target.toLocaleString("ru-RU")} ₽.
   Если после распределения есть остаток из-за мелких контрагентов — добавь его к крупным пропорционально.

ФОРМАТ ОТВЕТА — строго JSON (без markdown, без \`\`\`):
{"rows":[{"name":"название","fact":число,"share":доля_процент,"plan":число,"delta":число,"growth":процент_изменения,"group":"крупный"|"средний"|"мелкий"}],"summary":"общий комментарий: как распределена нагрузка по группам, 2-3 предложения","risks":"риски концентрации и зависимости","recommendations":"3 конкретных действия для достижения плана"}`;

    try {
      const resp = await fetch("/api/claude/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 2000, messages: [{ role: "user", content: prompt }] }),
      });
      const data = await resp.json();
      const text = data.content?.map(c => c.text || "").join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setPlanResult(parsed);
      setAdjRows(peopleData ? parsed.rows.map(r => { const key = r.name.trim().toUpperCase(); const base = peopleData[key] || 0; return { ...r, basePeople: base, people: Math.round(base * (1 + (r.growth || 0) / 100)) }; }) : null);
      setExcluded(new Set()); setFixed(new Set());
      setPlanTs(new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    } catch (e) {
      console.error("Planning AI error:", e);
      /* Fallback: rule-based distribution (same logic as AI prompt) */
      const target_ = parseFloat(String(targetTotal).replace(/\s/g, "").replace(",", "."));
      const totalDelta_ = target_ - factTotal;

      /* Group contractors by share */
      const withShare = contractors.map(c => ({ ...c, share: factTotal > 0 ? (c.fact / factTotal) * 100 : 0 }));
      const big = withShare.filter(c => c.share >= 10);
      const mid = withShare.filter(c => c.share >= 2 && c.share < 10);
      const small = withShare.filter(c => c.share < 2);

      const bigFactSum = big.reduce((s, c) => s + c.fact, 0);
      const midFactSum = mid.reduce((s, c) => s + c.fact, 0);
      const smallFactSum = small.reduce((s, c) => s + c.fact, 0);

      /* 70% of delta goes to big, 30% to mid, 0% to small */
      const bigDelta = totalDelta_ * 0.70;
      const midDelta = totalDelta_ * 0.30;

      /* Remainder from small (they keep fact, so their "unused" delta redistributes to big) */
      /* Since small get 0% already, the 70/30 split covers the full delta */

      const rows = withShare.map(c => {
        let plan, group;
        if (c.share >= 10) {
          const myDelta = bigFactSum > 0 ? (c.fact / bigFactSum) * bigDelta : 0;
          plan = c.fact + myDelta;
          group = "крупный";
        } else if (c.share >= 2) {
          const myDelta = midFactSum > 0 ? (c.fact / midFactSum) * midDelta : 0;
          plan = c.fact + myDelta;
          group = "средний";
        } else {
          plan = c.fact;
          group = "мелкий";
        }
        const delta = plan - c.fact;
        const growth = c.fact > 0 ? ((plan / c.fact) - 1) * 100 : 0;
        return { name: c.name, fact: c.fact, share: Math.round(c.share * 10) / 10, plan: Math.round(plan), delta: Math.round(delta), growth: Math.round(growth * 10) / 10, group };
      });

      /* Fix rounding: adjust largest contractor to hit exact target */
      const planSum = rows.reduce((s, r) => s + r.plan, 0);
      const diff = Math.round(target_) - planSum;
      if (diff !== 0 && rows.length > 0) {
        rows[0].plan += diff;
        rows[0].delta = rows[0].plan - rows[0].fact;
        rows[0].growth = rows[0].fact > 0 ? Math.round(((rows[0].plan / rows[0].fact) - 1) * 1000) / 10 : 0;
      }

      setPlanResult({ rows, summary: `ИИ временно недоступен. Расчёт по правилам: 70% нагрузки на крупных (${big.length} конт., доля ≥10%), 30% на средних (${mid.length} конт., доля 2-9.9%), мелкие (${small.length} конт., доля <2%) — без изменений.`, risks: "Проверьте подключение к серверу для получения детальных рекомендаций ИИ.", recommendations: "Повторите расчёт когда ИИ станет доступен." });
      setAdjRows(peopleData ? rows.map(r => { const key = r.name.trim().toUpperCase(); const base = peopleData[key] || 0; return { ...r, basePeople: base, people: Math.round(base * (1 + (r.growth || 0) / 100)) }; }) : null);
      setExcluded(new Set()); setFixed(new Set());
      setPlanTs(new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    }
    setPlanLoading(false);
  };

  const totalDelta = targetNum - factTotal;
  const totalGrowth = factTotal > 0 ? ((targetNum / factTotal) - 1) * 100 : 0;

  if (!salesFiles.length) return (
    <div style={{ background: "linear-gradient(165deg, #F0F4F8 0%, #F5F7FA 40%, #EDF2F7 100%)", borderRadius: 20, padding: 24, minHeight: "calc(100vh - 120px)" }}>
      <SectionHeader title="Финансовое планирование" subtitle="Распределение целевой выручки по контрагентам" />
      <div style={{ ...cardBase, display: "flex", flexDirection: "column", alignItems: "center", padding: "70px 40px", textAlign: "center", background: "#FFFFFF", border: "1px solid #E2E8F0" }}>
        <div style={{ width: 72, height: 72, borderRadius: 18, background: T.accentDim, border: `1px solid ${T.accent}30`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
          <Target size={32} color={T.accent} style={{ opacity: 0.5 }} /></div>
        <div style={{ fontSize: 21, fontWeight: 700, color: T.text, marginBottom: 8 }}>Нет данных для планирования</div>
        <div style={{ fontSize: 15, color: T.textMuted, maxWidth: 440, lineHeight: 1.6, marginBottom: 16 }}>
          Загрузите отчёт <span style={{ color: T.accent, fontWeight: 600 }}>«Сравнение продаж по контрагентам»</span> из 1С в разделе «Загрузка», чтобы начать планирование.</div>
      </div>
    </div>
  );

  return (
    <div style={{ background: "linear-gradient(165deg, #F0F4F8 0%, #F5F7FA 40%, #EDF2F7 100%)", borderRadius: 20, padding: 24, minHeight: "calc(100vh - 120px)" }}>
      <SectionHeader title="Финансовое планирование" subtitle="Распределение целевой выручки по контрагентам"
        actions={<>
          <input ref={loadFileRef} type="file" accept=".json" style={{ display: "none" }} onChange={loadPlan} />
          <button onClick={() => loadFileRef.current?.click()} style={{ ...btnPrimary, gap: 7, background: "linear-gradient(135deg,#64748B,#475569)" }}><FolderOpen size={14} /> Загрузить план</button>
          {planResult && <button onClick={savePlan} style={{ ...btnPrimary, gap: 7, background: "linear-gradient(135deg,#22C55E,#16A34A)" }}><Save size={14} /> Сохранить план</button>}
          {planResult && <button onClick={() => { const w = window.open("", "_blank"); if (!w) return; w.document.write(buildPlanHTML(displayRows ? { ...planResult, rows: displayRows } : planResult, file, targetNum, factTotal)); w.document.close(); setTimeout(() => { w.focus(); w.print(); }, 500); }} style={{ ...btnPrimary, gap: 7, background: "linear-gradient(135deg,#EF4444,#DC2626)" }}><FileDown size={14} /> Экспорт PDF</button>}
        </>} />

      {/* File selector */}
      {salesFiles.length > 1 && (
        <div style={{ marginBottom: 14 }}>
          <select value={selectedIdx} onChange={e => { setSelectedIdx(+e.target.value); setPlanResult(null); }}
            style={{ background: "#FFFFFF", border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 14, fontFamily: "'DM Sans',sans-serif" }}>
            {salesFiles.map((f, i) => <option key={i} value={i}>{f.filename} · {f.period}</option>)}
          </select>
        </div>
      )}

      {/* File info card */}
      <div style={{ ...cardBase, marginBottom: 14, padding: "14px 20px", background: "#FFFFFF", border: "1px solid #E2E8F0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: "rgba(14,165,164,0.10)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <BarChart3 size={17} color={T.accent} /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{p?.title || file.filename}</div>
            <div style={{ fontSize: 12, color: T.textDim }}>{file.filename} · {file.period}{p?.company ? ` · ${p.company}` : ""} · {contractors.length} контрагентов</div>
          </div>
          <span style={{ fontSize: 10, fontWeight: 600, padding: "3px 8px", borderRadius: 4, background: T.successBg, color: T.success, display: "inline-flex", alignItems: "center", gap: 2 }}>
            <CheckCircle size={9} />OK</span>
        </div>
      </div>

      {/* Target input */}
      <div style={{ ...cardBase, marginBottom: 14, padding: "18px 20px", background: "#FFFFFF", border: "1px solid #E2E8F0" }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: T.text, marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
          <Target size={17} color={T.accent} /> Целевая выручка (План ИТОГО)</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12, marginBottom: 14 }}>
          <div style={{ background: "rgba(14,165,164,0.06)", borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, color: T.textMuted, marginBottom: 3 }}>Факт ИТОГО</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: T.text }}>{fmt(factTotal)}</div>
          </div>
          <div style={{ background: T.accentDim, borderRadius: 10, padding: "12px 14px", border: `1px solid ${T.accent}40` }}>
            <div style={{ fontSize: 10, color: T.accent, marginBottom: 3, fontWeight: 600 }}>План ИТОГО (введите)</div>
            <input type="text" placeholder="0" value={targetTotal}
              onChange={e => { const v = e.target.value.replace(/[^\d.,\s]/g, ""); setTargetTotal(v); }}
              style={{ width: "100%", background: "transparent", border: "none", outline: "none", fontSize: 17, fontWeight: 700, color: T.accent, fontFamily: "'DM Mono','JetBrains Mono',monospace" }} />
          </div>
          <div style={{ background: totalDelta >= 0 ? T.normBg : T.riskBg, borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, color: T.textMuted, marginBottom: 3 }}>Дельта</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: totalDelta >= 0 ? T.success : T.error }}>{targetNum > 0 ? (totalDelta >= 0 ? "+" : "") + fmt(totalDelta) : "—"}</div>
          </div>
          <div style={{ background: totalGrowth >= 0 ? T.normBg : T.riskBg, borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, color: T.textMuted, marginBottom: 3 }}>Рост / Снижение</div>
            <div style={{ fontSize: 17, fontWeight: 700, color: totalGrowth >= 0 ? T.success : T.error }}>{targetNum > 0 ? (totalGrowth >= 0 ? "+" : "") + totalGrowth.toFixed(1) + "%" : "—"}</div>
          </div>
        </div>
        <button onClick={runPlanning} disabled={planLoading || !targetTotal || targetNum <= 0}
          style={{ ...btnPrimary, opacity: (planLoading || !targetTotal || targetNum <= 0) ? 0.45 : 1, cursor: (planLoading || !targetTotal || targetNum <= 0) ? "not-allowed" : "pointer" }}>
          {planLoading ? <><span style={{ display: "inline-block", width: 13, height: 13, border: "2px solid #fff4", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> ИИ рассчитывает план...</> : <><Brain size={14} /> Рассчитать план</>}
        </button>
        <input ref={peopleFileRef} type="file" accept=".xlsx,.xls,.csv" style={{ display: "none" }} onChange={handlePeopleUpload} />
        <button onClick={() => peopleFileRef.current?.click()}
          style={{ ...btnPrimary, gap: 7, background: peopleData ? "linear-gradient(135deg,#22C55E,#16A34A)" : "linear-gradient(135deg,#64748B,#475569)", marginLeft: 10 }}>
          <Users size={14} /> {peopleData ? `✓ Люди загружены (${Object.keys(peopleData).length})` : "Загрузить объём оказанных услуг"}
        </button>
      </div>

      {/* Results table */}
      {planResult && displayRows && (
        <div style={{ ...cardBase, padding: 0, overflow: "hidden", marginBottom: 14, background: "#FFFFFF", border: "1px solid #E2E8F0", position: "relative" }}
          onClick={() => ctxMenu && setCtxMenu(null)}>
          <div style={{ padding: "14px 20px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Brain size={16} color={T.accent} />
              <span style={{ fontSize: 15, fontWeight: 700, color: T.text }}>Распределение плана по контрагентам</span>
              {excluded.size > 0 && <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 4, background: T.errorBg, color: T.error, fontWeight: 600 }}>исключено: {excluded.size}</span>}
              {fixed.size > 0 && <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 4, background: T.warningBg, color: T.warning, fontWeight: 600 }}>🔒 зафиксировано: {fixed.size}</span>}
            </div>
            {planTs && <span style={{ fontSize: 10, color: T.textDim }}>Рассчитано: {planTs}</span>}
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead><tr style={{ borderBottom: `1px solid ${T.border}` }}>
                <th style={{ ...thStyle, textAlign: "left", width: 30, fontSize: 11 }}>№</th>
                <th style={{ ...thStyle, textAlign: "left", fontSize: 11 }}>Контрагент</th>
                <th style={{ ...thStyle, fontSize: 11, color: T.colFact }}>Факт, ₽</th>
                <th style={{ ...thStyle, fontSize: 11, color: T.colShare }}>Доля, %</th>
                <th style={{ ...thStyle, fontSize: 11, color: T.colPlan }}>План, ₽</th>
                <th style={{ ...thStyle, fontSize: 11, color: T.colDelta }}>Δ, ₽</th>
                <th style={{ ...thStyle, fontSize: 11, minWidth: 110, color: T.colGrowth }}>Рост, %</th>
                {peopleData && <th style={{ ...thStyle, fontSize: 11, minWidth: 100, color: T.colPeople }}>Люди</th>}
                {peopleData && <th style={{ ...thStyle, fontSize: 11, minWidth: 90, color: T.colWeek }} title={`${curMonthName}: ${weeksInMonth} нед.`}>Неделя ({weeksInMonth}н)</th>}
                {peopleData && <th style={{ ...thStyle, fontSize: 11, minWidth: 70, color: T.colDay }}>День</th>}
                <th style={{ ...thStyle, width: 60, fontSize: 11 }}>Статус</th>
              </tr></thead>
              <tbody>
                {displayRows.map((r, i) => {
                  const isExcl = excluded.has(r.name);
                  const isFix = fixed.has(r.name);
                  const isLocked = isExcl || isFix;
                  const isGrowth = !isExcl && r.growth > 0.5;
                  const isDecline = !isExcl && r.growth < -0.5;
                  const stColor = isExcl ? T.textDim : isGrowth ? T.success : isDecline ? T.error : T.textDim;
                  const stBg = isExcl ? "rgba(15,23,42,0.02)" : isGrowth ? T.successBg : isDecline ? T.errorBg : T.accentGlow;
                  const rowOpacity = isExcl ? 0.4 : 1;
                  const hasPeople = peopleData && (r.people !== undefined);
                  return (
                    <tr key={i} style={{ borderBottom: `1px solid ${T.borderLight}`, cursor: "pointer", transition: "background 0.15s", opacity: rowOpacity, borderLeft: isFix ? `3px solid ${T.warning}` : "3px solid transparent" }}
                      onMouseEnter={e => { e.currentTarget.style.background = "rgba(14,165,164,0.04)"; }}
                      onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}>
                      <td style={{ padding: "9px 12px", color: T.textDim, fontSize: 12 }}>{i + 1}</td>
                      <td style={{ padding: "9px 12px", color: isExcl ? T.textDim : T.text, fontWeight: 500, fontSize: 13, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textDecoration: isExcl ? "line-through" : "none" }}
                        onContextMenu={e => { e.preventDefault(); setCtxMenu({ x: e.clientX, y: e.clientY, idx: i, name: r.name }); }}>
                        {r.name}
                        {r.group && <span style={{ marginLeft: 6, fontSize: 9, padding: "1px 5px", borderRadius: 3, fontWeight: 600,
                          background: r.group === "крупный" ? "rgba(14,165,164,0.12)" : r.group === "средний" ? "rgba(217,119,6,0.10)" : "rgba(140,170,220,0.10)",
                          color: r.group === "крупный" ? T.accent : r.group === "средний" ? T.warning : T.textDim
                        }}>{r.group === "крупный" ? "≥10%" : r.group === "средний" ? "2-10%" : "<2%"}</span>}
                        {isExcl && <span style={{ marginLeft: 6, fontSize: 8, padding: "1px 4px", borderRadius: 3, background: T.errorBg, color: T.error, fontWeight: 700 }}>✕</span>}
                        {isFix && !isExcl && <span style={{ marginLeft: 6, fontSize: 8, padding: "1px 4px", borderRadius: 3, background: T.warningBg, color: T.warning, fontWeight: 700 }}>🔒</span>}
                      </td>
                      <td style={{ ...tdNum, fontSize: 13 }}>{Math.round(r.fact).toLocaleString("ru-RU")}</td>
                      <td style={{ ...tdNum, fontSize: 13, color: T.textMuted }}>{(r.share || 0).toFixed(1)}%</td>
                      <td style={{ ...tdNum, fontSize: 13, fontWeight: 700, color: isExcl ? T.textDim : T.colPlan }}>{Math.round(r.plan).toLocaleString("ru-RU")}</td>
                      <td style={{ ...tdNum, fontSize: 13, color: isExcl ? T.textDim : r.delta >= 0 ? T.colDelta : T.error }}>{(r.delta >= 0 ? "+" : "") + Math.round(r.delta).toLocaleString("ru-RU")}</td>
                      <td style={{ padding: "6px 8px", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 0, background: isLocked ? "transparent" : "rgba(14,165,164,0.06)", borderRadius: 6, border: isLocked ? "none" : `1px solid ${T.border}` }}>
                          <button onClick={() => adjustGrowth(i, -1)} disabled={isLocked}
                            style={{ width: 24, height: 26, background: "none", border: "none", cursor: isLocked ? "default" : "pointer", color: isLocked ? T.textDim : T.error, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", opacity: isLocked ? 0.3 : 1 }}>−</button>
                          <span style={{ fontSize: 13, fontWeight: 600, color: stColor, minWidth: 42, textAlign: "center", fontFamily: "'DM Mono',monospace" }}>{(r.growth >= 0 ? "+" : "") + (r.growth || 0).toFixed(1)}</span>
                          <button onClick={() => adjustGrowth(i, 1)} disabled={isLocked}
                            style={{ width: 24, height: 26, background: "none", border: "none", cursor: isLocked ? "default" : "pointer", color: isLocked ? T.textDim : T.success, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", opacity: isLocked ? 0.3 : 1 }}>+</button>
                        </div>
                      </td>
                      {peopleData && (
                        <td style={{ padding: "6px 8px", textAlign: "right" }}>
                          <div style={{ display: "inline-flex", alignItems: "center", gap: 0, background: isLocked ? "transparent" : "rgba(139,92,246,0.06)", borderRadius: 6, border: isLocked ? "none" : `1px solid rgba(139,92,246,0.12)` }}>
                            <button onClick={() => adjustPeople(i, -1)} disabled={isLocked}
                              style={{ width: 24, height: 26, background: "none", border: "none", cursor: isLocked ? "default" : "pointer", color: isLocked ? T.textDim : T.error, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", opacity: isLocked ? 0.3 : 1 }}>−</button>
                            <span style={{ fontSize: 13, fontWeight: 600, color: isExcl ? T.textDim : T.colPeople, minWidth: 36, textAlign: "center", fontFamily: "'DM Mono',monospace" }}>{r.people || 0}</span>
                            <button onClick={() => adjustPeople(i, 1)} disabled={isLocked}
                              style={{ width: 24, height: 26, background: "none", border: "none", cursor: isLocked ? "default" : "pointer", color: isLocked ? T.textDim : T.success, fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", opacity: isLocked ? 0.3 : 1 }}>+</button>
                          </div>
                        </td>
                      )}
                      {peopleData && (
                        <td style={{ ...tdNum, fontSize: 13, fontWeight: 600, color: isExcl ? T.textDim : T.colWeek }}>
                          {Math.round((r.people || 0) / weeksInMonth)}
                        </td>
                      )}
                      {peopleData && (
                        <td style={{ ...tdNum, fontSize: 13, fontWeight: 600, color: isExcl ? T.textDim : T.colDay }}>
                          {Math.round((r.people || 0) / weeksInMonth / 7)}
                        </td>
                      )}
                      <td style={{ padding: "9px", textAlign: "center" }}>
                        <span style={{ fontSize: 10, fontWeight: 600, padding: "3px 7px", borderRadius: 4, background: stBg, color: stColor }}>
                          {isExcl ? "✕" : isFix ? "🔒" : isGrowth ? "↑" : isDecline ? "↓" : "="}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {/* ИТОГО row */}
                <tr style={{ borderTop: `2px solid ${T.accent}40`, background: "rgba(14,165,164,0.08)" }}>
                  <td style={{ padding: "10px 12px" }} />
                  <td style={{ padding: "10px 12px", fontWeight: 700, fontSize: 14, color: T.accent }}>ИТОГО</td>
                  <td style={{ ...tdNum, fontWeight: 700, fontSize: 14, color: T.colFact }}>{Math.round(factTotal).toLocaleString("ru-RU")}</td>
                  <td style={{ ...tdNum, fontSize: 13, color: T.colShare }}>100%</td>
                  <td style={{ ...tdNum, fontWeight: 700, fontSize: 14, color: T.colPlan }}>{Math.round(targetNum).toLocaleString("ru-RU")}</td>
                  <td style={{ ...tdNum, fontWeight: 700, fontSize: 14, color: totalDelta >= 0 ? T.colDelta : T.error }}>{(totalDelta >= 0 ? "+" : "") + Math.round(totalDelta).toLocaleString("ru-RU")}</td>
                  <td style={{ ...tdNum, fontWeight: 700, fontSize: 14, color: totalGrowth >= 0 ? T.success : T.error }}>{(totalGrowth >= 0 ? "+" : "") + totalGrowth.toFixed(1)}%</td>
                  {peopleData && <td style={{ ...tdNum, fontWeight: 700, fontSize: 14, color: T.colPeople }}>{displayRows.reduce((s, r) => s + (r.people || 0), 0).toLocaleString("ru-RU")}</td>}
                  {peopleData && <td style={{ ...tdNum, fontWeight: 700, fontSize: 14, color: T.colWeek }}>{Math.round(displayRows.reduce((s, r) => s + (r.people || 0), 0) / weeksInMonth).toLocaleString("ru-RU")}</td>}
                  {peopleData && <td style={{ ...tdNum, fontWeight: 700, fontSize: 14, color: T.colDay }}>{Math.round(displayRows.reduce((s, r) => s + (r.people || 0), 0) / weeksInMonth / 7).toLocaleString("ru-RU")}</td>}
                  <td />
                </tr>
              </tbody>
            </table>
          </div>

          {/* Context menu (right-click) */}
          {ctxMenu && (
            <div style={{ position: "fixed", left: ctxMenu.x, top: ctxMenu.y, zIndex: 1000, background: T.tooltip, border: `1px solid ${T.border}`, borderRadius: 10, padding: "4px 0", boxShadow: "0 8px 30px rgba(15,23,42,0.12)", minWidth: 220 }}
              onClick={e => e.stopPropagation()}>
              <button onClick={() => toggleExclude(ctxMenu.idx)}
                style={{ width: "100%", background: "none", border: "none", padding: "10px 16px", cursor: "pointer", color: excluded.has(ctxMenu.name) ? T.success : T.error, fontSize: 13, fontWeight: 500, textAlign: "left", fontFamily: "'DM Sans',sans-serif", display: "flex", alignItems: "center", gap: 8 }}
                onMouseEnter={e => { e.currentTarget.style.background = "#FFFFFF"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "none"; }}>
                {excluded.has(ctxMenu.name) ? <><CheckCircle size={13} /> Вернуть в анализ</> : <><XCircle size={13} /> Не учитывать при анализе</>}
              </button>
              {!excluded.has(ctxMenu.name) && (
                <button onClick={() => toggleFixed(ctxMenu.idx)}
                  style={{ width: "100%", background: "none", border: "none", padding: "10px 16px", cursor: "pointer", color: fixed.has(ctxMenu.name) ? T.success : T.warning, fontSize: 13, fontWeight: 500, textAlign: "left", fontFamily: "'DM Sans',sans-serif", display: "flex", alignItems: "center", gap: 8 }}
                  onMouseEnter={e => { e.currentTarget.style.background = "#FFFFFF"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "none"; }}>
                  {fixed.has(ctxMenu.name) ? <><CheckCircle size={13} /> Снять фиксацию</> : <><Shield size={13} /> Зафиксировать</>}
                </button>
              )}
              <div style={{ padding: "4px 16px", fontSize: 10, color: T.textDim, borderTop: `1px solid ${T.border}` }}>
                {ctxMenu.name}{fixed.has(ctxMenu.name) ? " 🔒" : ""}
              </div>
            </div>
          )}
        </div>
      )}

      {/* AI recommendations panel */}
      {planResult && (planResult.summary || planResult.risks || planResult.recommendations) && (
        <div style={{ ...cardBase, padding: "18px 20px", background: "#FFFFFF", border: "1px solid #E2E8F0" }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: T.accent, marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
            <Brain size={16} /> Рекомендации ИИ</div>
          {planResult.summary && (
            <div style={{ fontSize: 14, color: T.text, lineHeight: 1.6, marginBottom: 10, padding: "10px 14px", background: "rgba(14,165,164,0.06)", borderRadius: 10 }}>
              {planResult.summary}</div>)}
          {planResult.risks && (
            <div style={{ fontSize: 14, color: T.text, lineHeight: 1.6, marginBottom: 10, padding: "10px 14px", background: T.riskBg, borderRadius: 10, borderLeft: `3px solid ${T.risk}40` }}>
              <span style={{ fontWeight: 600, color: T.risk }}>⚠ Риски: </span>{planResult.risks}</div>)}
          {planResult.recommendations && (
            <div style={{ fontSize: 14, color: T.text, lineHeight: 1.6, padding: "10px 14px", background: T.normBg, borderRadius: 10, borderLeft: `3px solid ${T.success}40` }}>
              <span style={{ fontWeight: 600, color: T.success }}>💡 Действия: </span>{planResult.recommendations}</div>)}
        </div>
      )}
    </div>
  );
};


export default PlanningPage;

/* Plan export helper */
const buildPlanHTML = (plan, file, targetNum, factTotal) => {
  const now = new Date();
  const ds = now.toLocaleDateString("ru-RU") + " " + now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  const rows = (plan.rows || []).map((r, i) => {
    const stColor = r.growth > 0 ? "#408040" : r.growth < 0 ? "#a04040" : "#6a7888";
    return `<tr><td style="padding:6px 10px;border-bottom:1px solid #d0d8e8;text-align:center;font-size:11px;color:#8a98a8">${i + 1}</td>
    <td style="padding:6px 10px;border-bottom:1px solid #d0d8e8;font-weight:500">${r.name}</td>
    <td style="padding:6px 10px;border-bottom:1px solid #d0d8e8;text-align:right;font-family:monospace">${Math.round(r.fact).toLocaleString("ru-RU")}</td>
    <td style="padding:6px 10px;border-bottom:1px solid #d0d8e8;text-align:right;color:#6a7888">${(r.share || 0).toFixed(1)}%</td>
    <td style="padding:6px 10px;border-bottom:1px solid #d0d8e8;text-align:right;font-weight:700;color:#2a5a8a;font-family:monospace">${Math.round(r.plan).toLocaleString("ru-RU")}</td>
    <td style="padding:6px 10px;border-bottom:1px solid #d0d8e8;text-align:right;color:${stColor};font-family:monospace">${(r.delta >= 0 ? "+" : "") + Math.round(r.delta).toLocaleString("ru-RU")}</td>
    <td style="padding:6px 10px;border-bottom:1px solid #d0d8e8;text-align:right;color:${stColor}">${(r.growth >= 0 ? "+" : "") + (r.growth || 0).toFixed(1)}%</td></tr>`;
  }).join("");
  const totalDelta = targetNum - factTotal;
  const totalGrowth = factTotal > 0 ? ((targetNum / factTotal) - 1) * 100 : 0;
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"><title>Финансовый план — ${ds}</title>
<style>@page{size:A4 landscape;margin:12mm}body{font-family:'Segoe UI',system-ui,sans-serif;background:#fff;color:#2a3848;margin:0;padding:24px;font-size:13px}
h1{font-size:18px;color:#2a3848;margin:0 0 4px}
.sub{font-size:11px;color:#6a7888;margin:0 0 20px}
table{width:100%;border-collapse:collapse;border:1px solid #d0d8e8;margin-bottom:16px}
th{padding:8px 10px;background:#e8edf4;color:#5a6878;font-size:10px;text-transform:uppercase;font-weight:600;border-bottom:2px solid #d0d8e8}
.total{background:#f0f4fa;font-weight:700}
.note{padding:12px 16px;border-radius:8px;margin-bottom:10px;font-size:12px;line-height:1.6}
.foot{margin-top:20px;padding-top:10px;border-top:1px solid #d0d8e8;font-size:10px;color:#8a98a8;text-align:center}</style></head><body>
<h1>Финансовый план — ${file?.parsed?.company || "ООО Кадры24"}</h1>
<div class="sub">${file?.period || ""} · ${ds} · FinAnalytics CEO Platform</div>
<table><thead><tr><th>№</th><th style="text-align:left">Контрагент</th><th style="text-align:right">Факт, ₽</th><th style="text-align:right">Доля</th><th style="text-align:right">План, ₽</th><th style="text-align:right">Δ, ₽</th><th style="text-align:right">Рост</th></tr></thead>
<tbody>${rows}
<tr class="total"><td></td><td style="padding:8px 10px;color:#2a5a8a">ИТОГО</td>
<td style="padding:8px 10px;text-align:right;font-family:monospace">${Math.round(factTotal).toLocaleString("ru-RU")}</td><td style="padding:8px 10px;text-align:right">100%</td>
<td style="padding:8px 10px;text-align:right;color:#2a5a8a;font-family:monospace">${Math.round(targetNum).toLocaleString("ru-RU")}</td>
<td style="padding:8px 10px;text-align:right;color:${totalDelta >= 0 ? "#408040" : "#a04040"};font-family:monospace">${(totalDelta >= 0 ? "+" : "") + Math.round(totalDelta).toLocaleString("ru-RU")}</td>
<td style="padding:8px 10px;text-align:right;color:${totalGrowth >= 0 ? "#408040" : "#a04040"}">${(totalGrowth >= 0 ? "+" : "") + totalGrowth.toFixed(1)}%</td></tr></tbody></table>
${plan.summary ? `<div class="note" style="background:#f0f4fa">${plan.summary}</div>` : ""}
${plan.risks ? `<div class="note" style="background:#fdf0f0;border-left:3px solid #d08080">${plan.risks}</div>` : ""}
${plan.recommendations ? `<div class="note" style="background:#f0faf0;border-left:3px solid #80c080">${plan.recommendations}</div>` : ""}
<div class="foot">FinAnalytics CEO Platform · Финансовый план сформирован с помощью ИИ</div></body></html>`;
};


