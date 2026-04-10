import { useState, useRef, useCallback } from "react";
import * as XLSX_LIB from "xlsx";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";
import { Upload, FileSpreadsheet, TrendingUp, Users, BarChart3, Download, Settings, Bell, FolderOpen, FileText, AlertTriangle, CheckCircle, XCircle, Eye, ChevronLeft, ChevronRight, Home, UserCheck, X, Database, FileBarChart, Receipt, Landmark, BookOpen, Package, Hash, Layers, GitBranch, CircleDot, Shield, Zap, FileDown, Brain, RefreshCw, ChevronDown, ChevronUp, Calendar, Loader, Target, Save } from "lucide-react";
import * as XLSX from "xlsx";

/* ══════════════════ TEAL SLATE THEME ══════════════════ */
const T = {
  bg:"#F5F7FA", bgCard:"#FFFFFF", bgCardHover:"#F0F4F8",
  border:"#E2E8F0", borderLight:"#EDF2F7",
  accent:"#0EA5A4", accentLight:"#5EEAD4", accentDim:"rgba(14,165,164,0.10)", accentGlow:"rgba(14,165,164,0.05)",
  text:"#0F172A", textMuted:"#475569", textDim:"#94A3B8",
  success:"#22C55E", successBg:"rgba(34,197,94,0.10)",
  warning:"#F59E0B", warningBg:"rgba(245,158,11,0.10)",
  error:"#EF4444", errorBg:"rgba(239,68,68,0.08)",
  sidebar:"#0F172A", sidebarText:"#CBD5E1", header:"rgba(255,255,255,0.92)", tooltip:"#FFFFFF",
  risk:"#EF4444", riskBg:"rgba(239,68,68,0.07)",
  norm:"#22C55E", normBg:"rgba(34,197,94,0.07)",
  caution:"#F59E0B", cautionBg:"rgba(245,158,11,0.07)",
  /* Distinct column colors */
  colFact:"#0F172A",
  colShare:"#475569",
  colPlan:"#0EA5A4",
  colDelta:"#D97706",
  colGrowth:"#22C55E",
  colPeople:"#8B5CF6",
  colWeek:"#0891B2",
  colDay:"#C026D3",
  colFixed:"#F59E0B",
  colExcluded:"#EF4444",
  /* Planning page */
  planBg:"linear-gradient(165deg, #F0F4F8 0%, #F5F7FA 40%, #EDF2F7 100%)",
  planCard:"#FFFFFF", planBorder:"#E2E8F0",
  /* Summary dialog */
  sumBg:"linear-gradient(145deg, #F0FDFA 0%, #CCFBF1 40%, #D1FAE5 100%)",
  sumText:"#0F172A", sumMuted:"#475569", sumAccent:"#0F766E",
  /* Buttons */
  btnCalc:"linear-gradient(135deg,#0EA5A4,#0F766E)",
  btnPeople:"linear-gradient(135deg,#22C55E,#16A34A)",
  btnPeopleEmpty:"linear-gradient(135deg,#64748B,#475569)",
  btnExport:"linear-gradient(135deg,#EF4444,#DC2626)",
  btnSummary:"linear-gradient(135deg,#64748B,#475569)",
  btnSave:"linear-gradient(135deg,#0EA5A4,#0F766E)",
};

/* ══════════════════ TYPE ICONS & COLORS (display only) ══════════════════ */
const TYPE_META = {
  "ОСВ":{icon:BookOpen,color:"#6889b4"},"ОСВ по сч.20":{icon:Layers,color:"#7e80b4"},
  "Обороты сч.51":{icon:Landmark,color:"#6e8cc9"},"Обороты сч.55":{icon:Landmark,color:"#5e9cc9"},
  "Обороты сч.60":{icon:Package,color:"#b49a6e"},"Обороты сч.62":{icon:Receipt,color:"#82b47e"},
  "Обороты сч.68":{icon:Hash,color:"#b47e8e"},"Обороты сч.69":{icon:Hash,color:"#9e7eb4"},
  "Обороты сч.76":{icon:GitBranch,color:"#8e7eb4"},"Анализ сч.01":{icon:CircleDot,color:"#6eb4a0"},
  "Анализ ДДС":{icon:TrendingUp,color:"#5ea0c9"},
  "Субконто Контрагенты":{icon:Users,color:"#b4907e"},"Субконто Статьи затрат":{icon:FileBarChart,color:"#b47e7e"},
  "Банк":{icon:Landmark,color:"#7e8eb4"},"Реализации":{icon:TrendingUp,color:"#7eb48e"},
  "Покупки":{icon:Package,color:"#b4a07e"},"Зарплата":{icon:Users,color:"#b47ea0"},
  "Справочники":{icon:Database,color:"#6eaab4"},"Бюджет":{icon:FileBarChart,color:"#b4b07e"},
  "ДЗ/КЗ":{icon:Receipt,color:"#b47e7e"},
  "Продажи по контрагентам":{icon:BarChart3,color:"#5ea0c9"},
  "Прочее":{icon:FileText,color:"#7a6e5e"},
};
const PIE_COLORS = ["#0EA5A4","#22C55E","#F59E0B","#EF4444","#8B5CF6","#0891B2","#C026D3","#65A30D"];

/* ══════════════════ 8-STEP SALES ANALYSIS METHODOLOGY ══════════════════ */
const SALES_METHODOLOGY = `МЕТОДОЛОГИЯ «Анализ продаж по контрагентам» — 8 обязательных шагов.
Пройди КАЖДЫЙ шаг и включи результат в ответ.

ШАГ 1. УПРАВЛЕНЧЕСКИЕ ВОПРОСЫ — сформулируй 2–3 ключевых вопроса к данным.
ШАГ 2. УРОВЕНЬ «ИТОГО» → ДЕТАЛИЗАЦИЯ — анализируй «сверху вниз»: тренд всей выручки, потом по клиентам. Сравни 2–3 последних месяца.
ШАГ 3. ПРАВИЛО 20/80 — выдели клиентов, дающих 80% выручки. Топ-20% анализируй первыми.
ШАГ 4. ДИНАМИКА → ПРИЧИНЫ — резкие скачки ±20–30% м/м. 3–5 крупнейших падений и ростов.
ШАГ 5. ГРУППИРОВКА — растущие / стабильные / падающие / спящие-ушедшие.
ШАГ 6. КОНЦЕНТРАЦИЯ И РИСКИ — доля топ-5, топ-10. Если 40–60%+ на нескольких — зона риска.
ШАГ 7. СОПОСТАВЛЕНИЕ С ЦЕЛЯМИ — каждый % переведи в действия: усилить, ужесточить, допродажи.
ШАГ 8. РЕГУЛЯРНЫЙ ОБЗОР — предложи шаблон «5 ежемесячных вопросов» для топ-10 контрагентов.`;

/* ══════════════════ FILE PARSING ENGINE ══════════════════ */
const MONTHS_FULL = ["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"];
const MONTHS_SHORT = ["Янв","Фев","Мар","Апр","Май","Июн","Июл","Авг","Сен","Окт","Ноя","Дек"];
const fmt = (v) => { if (!v && v !== 0) return "—"; if (Math.abs(v) >= 1e9) return (v/1e9).toFixed(1)+" млрд ₽"; if (Math.abs(v) >= 1e6) return (v/1e6).toFixed(1)+" млн ₽"; if (Math.abs(v) >= 1e3) return Math.round(v/1e3).toLocaleString("ru-RU")+" тыс ₽"; return v.toLocaleString("ru-RU")+" ₽"; };

const detectDocType = (rows, fileName) => {
  const text = rows.slice(0, 40).flat().map(c => String(c)).join(" ").toLowerCase();
  const nameL = fileName.toLowerCase();
  const rules = [
    { p: [/сравнение продаж.*контрагент/,/продажи по контрагент/,/sales by customer/], t: "Продажи по контрагентам" },
    { p: [/оборотно.?сальдов/,/trial.?balance/], t: "ОСВ" },
    { p: [/обороты.{0,6}(счет|сч).{0,3}51/,/расчетн.{0,4}сч/], t: "Обороты сч.51" },
    { p: [/обороты.{0,6}(счет|сч).{0,3}55/], t: "Обороты сч.55" },
    { p: [/обороты.{0,6}(счет|сч).{0,3}60/,/расчет.{0,6}поставщик/], t: "Обороты сч.60" },
    { p: [/обороты.{0,6}(счет|сч).{0,3}62/,/расчет.{0,6}покупател/], t: "Обороты сч.62" },
    { p: [/обороты.{0,6}(счет|сч).{0,3}68/,/расчет.{0,6}налог/], t: "Обороты сч.68" },
    { p: [/обороты.{0,6}(счет|сч).{0,3}69/,/соц.{0,6}страх/], t: "Обороты сч.69" },
    { p: [/обороты.{0,6}(счет|сч).{0,3}76/], t: "Обороты сч.76" },
    { p: [/анализ.{0,6}(счет|сч).{0,3}01/,/основн.{0,4}средств/], t: "Анализ сч.01" },
    { p: [/анализ.{0,6}движен.{0,6}денеж/,/cash.?flow/,/ддс/], t: "Анализ ДДС" },
    { p: [/субконто.{0,6}контрагент/,/карточка.{0,6}субконто/], t: "Субконто Контрагенты" },
    { p: [/субконто.{0,6}стат.{0,4}затрат/], t: "Субконто Статьи затрат" },
    { p: [/банковск.{0,4}выписк/,/выписка.{0,4}банк/], t: "Банк" },
    { p: [/реализац.{0,4}товар/,/реализац.{0,4}услуг/], t: "Реализации" },
    { p: [/поступлен.{0,4}товар/,/закупк/], t: "Покупки" },
    { p: [/зарплатн.{0,4}ведомость/,/расчетн.{0,4}ведомость/,/фот/], t: "Зарплата" },
    { p: [/бюджет/,/план.?факт/], t: "Бюджет" },
    { p: [/дебиторск.{0,4}задолж/,/кредиторск.{0,4}задолж/,/акт.{0,4}сверк/], t: "ДЗ/КЗ" },
    { p: [/справочник/,/номенклатур/], t: "Справочники" },
    { p: [/осв по.{0,4}сч.{0,4}20/], t: "ОСВ по сч.20" },
  ];
  // Check content first
  for (const r of rules) { if (r.p.some(re => re.test(text))) return r.t; }
  // Fallback to filename
  for (const r of rules) { if (r.p.some(re => re.test(nameL))) return r.t; }
  // Extension-based last resort
  const ext = nameL.split(".").pop();
  if (ext === "xml") return "Справочники";
  return "Прочее";
};

const extractPeriod = (rows, fileName) => {
  const text = rows.slice(0, 10).flat().map(c => String(c)).join(" ");
  // Try: "за Июль 2025 г. - Декабрь 2025 г."
  const rangeMatch = text.match(new RegExp(`(${MONTHS_FULL.join("|")})\\s*(\\d{4}).*?(?:г\\.?)?\\s*[-–—]\\s*(${MONTHS_FULL.join("|")})\\s*(\\d{4})`, "i"));
  if (rangeMatch) return `${rangeMatch[1]}–${rangeMatch[3]} ${rangeMatch[4]}`;
  // Try single month
  const singleMatch = text.match(new RegExp(`(${MONTHS_FULL.join("|")})\\s*(\\d{4})`, "i"));
  if (singleMatch) return `${singleMatch[1]} ${singleMatch[2]}`;
  // From filename
  let m = fileName.match(/(\d{4})[-_.](\d{2})/);
  if (m && +m[2] >= 1 && +m[2] <= 12) return MONTHS_FULL[+m[2]-1] + " " + m[1];
  const l = fileName.toLowerCase();
  for (let i = 0; i < MONTHS_FULL.length; i++) {
    if (l.includes(MONTHS_FULL[i].toLowerCase().slice(0,3))) {
      const ym = fileName.match(/(\d{4})/);
      return MONTHS_FULL[i] + " " + (ym ? ym[1] : new Date().getFullYear());
    }
  }
  return MONTHS_FULL[new Date().getMonth()] + " " + new Date().getFullYear();
};

const extractTitle = (rows) => {
  // Title is usually in first 5 non-empty rows, longest meaningful string
  for (const row of rows.slice(0, 8)) {
    for (const cell of row) {
      const s = String(cell).trim();
      if (s.length > 15 && /[а-яА-ЯёЁa-zA-Z]/.test(s) && !/^\d+$/.test(s)) return s.slice(0, 120);
    }
  }
  return "";
};

const extractCompany = (rows) => {
  for (const row of rows.slice(0, 5)) {
    for (const cell of row) {
      const s = String(cell).trim();
      if (/ООО|ОАО|АО|ЗАО|ПАО|ИП/i.test(s) && s.length < 100) return s;
    }
  }
  return "";
};

const extractData = (rows, type) => {
  const warnings = [];
  const itogoIdx = rows.findIndex(r => /^\s*итого/i.test(String(r[0]).trim()));
  const itogoRow = itogoIdx >= 0 ? rows[itogoIdx] : null;
  const dataRows = rows.filter((r, i) => i !== itogoIdx && r.some(c => typeof c === "number" && Math.abs(c) > 0));
  const itogoMoney = [];
  if (itogoRow) itogoRow.forEach((c, i) => { if (typeof c === "number" && c > 10000) itogoMoney.push({ val: c, idx: i }); });
  const monthCols = [];
  for (const row of rows.slice(0, 10)) {
    row.forEach((c, i) => {
      const s = String(c).trim();
      MONTHS_FULL.forEach((m, mi) => { if (s.includes(m) && !monthCols.some(mc => mc.mi === mi)) monthCols.push({ idx: i, mi, label: MONTHS_SHORT[mi] }); });
    });
  }
  monthCols.sort((a, b) => a.mi - b.mi);

  let k1 = ["Строк данных", String(dataRows.length)];
  let k2 = ["Всего строк", String(rows.length)];
  let k3 = ["Тип", type];

  if (itogoMoney.length >= 2) {
    k1 = ["Итого (макс)", fmt(Math.max(...itogoMoney.map(m => m.val)))];
    k2 = ["Итого (мин)", fmt(Math.min(...itogoMoney.map(m => m.val)))];
    k3 = ["Строк данных", String(dataRows.length)];
  } else if (itogoMoney.length === 1) {
    k1 = ["Итого", fmt(itogoMoney[0].val)];
    k2 = ["Строк данных", String(dataRows.length)];
  }

  let chart = [], chartType = null;
  let pieData = [], barTop5 = [], monthlyData = [];
  let totalSum = 0, top5sum = 0, othersSum = 0, contractorCount = 0;

  /* === SALES by contractors: build Top5 + Others === */
  if (type === "Продажи по контрагентам") {
    const firstNumIdx = dataRows[0]?.findIndex(c => typeof c === "number" && c > 100) ?? -1;
    const lastNumIdx = firstNumIdx > 0 ? (() => { let li = firstNumIdx; dataRows[0]?.forEach((c, i) => { if (i > firstNumIdx && typeof c === "number" && c > 100) li = i; }); return li; })() : firstNumIdx;
    const valIdx = lastNumIdx > 0 ? lastNumIdx : firstNumIdx;
    if (valIdx > 0) {
      const all = dataRows.map(r => ({ name: String(r[0]).trim().slice(0, 22), val: typeof r[valIdx] === "number" ? r[valIdx] : 0 })).filter(x => x.val > 0).sort((a, b) => b.val - a.val);
      contractorCount = all.length;
      totalSum = all.reduce((s, x) => s + x.val, 0);
      const top5 = all.slice(0, 5);
      top5sum = top5.reduce((s, x) => s + x.val, 0);
      othersSum = totalSum - top5sum;
      barTop5 = [...top5.map(x => ({ n: x.name.replace(/\s*(ООО|ОАО|АО|ЗАО|ПАО)\s*/gi, "").trim().slice(0, 16), a: Math.round(x.val / 1000), v: x.val, pct: totalSum > 0 ? Math.round(x.val / totalSum * 1000) / 10 : 0 }))];
      if (othersSum > 0) barTop5.push({ n: "Остальные КА", a: Math.round(othersSum / 1000), v: othersSum, pct: totalSum > 0 ? Math.round(othersSum / totalSum * 1000) / 10 : 0 });
      pieData = barTop5.map(x => ({ n: x.n, v: x.pct, abs: x.v }));
    }
    /* Monthly dynamics from itogo */
    if (itogoRow && monthCols.length >= 2) {
      const findVal = (row, startIdx) => { for (let d = 0; d <= 6; d++) { const v = row[startIdx + d]; if (typeof v === "number" && v > 10000) return v; } return 0; };
      monthlyData = monthCols.map(mc => ({ n: mc.label, a: Math.round(findVal(itogoRow, mc.idx) / 1000) })).filter(d => d.a > 0);
    }
    chart = barTop5; chartType = "bar";
    k1 = ["Итого", fmt(totalSum)];
    k2 = ["Контрагентов", String(contractorCount)];
    const topPct = totalSum > 0 ? Math.round(top5sum / totalSum * 100) : 0;
    k3 = ["Топ-5 доля", topPct + "%"];
  }

  /* === Other types: original logic === */
  if (chart.length === 0) {
    if (itogoRow && monthCols.length >= 2) {
      const findVal = (row, startIdx) => { for (let d = 0; d <= 6; d++) { const v = row[startIdx + d]; if (typeof v === "number" && v > 10000) return v; } return 0; };
      chart = monthCols.map(mc => ({ n: mc.label, a: Math.round(findVal(itogoRow, mc.idx) / 1000) })).filter(d => d.a > 0);
      chartType = chart.length >= 2 ? "area" : null;
      monthlyData = chart;
    }
    if (!chart.length && dataRows.length > 0) {
      const firstNumIdx = dataRows[0].findIndex(c => typeof c === "number" && c > 100);
      if (firstNumIdx > 0) {
        const sorted = [...dataRows].sort((a, b) => (typeof b[firstNumIdx]==="number"?b[firstNumIdx]:0) - (typeof a[firstNumIdx]==="number"?a[firstNumIdx]:0));
        const all = sorted.map(r => ({ name: String(r[0]).trim().slice(0, 22), val: typeof r[firstNumIdx] === "number" ? r[firstNumIdx] : 0 })).filter(x => x.val > 0);
        totalSum = all.reduce((s, x) => s + x.val, 0);
        const top5 = all.slice(0, 5);
        top5sum = top5.reduce((s, x) => s + x.val, 0);
        othersSum = totalSum - top5sum;
        barTop5 = [...top5.map(x => ({ n: x.name.replace(/\s*(ООО|ОАО|АО|ЗАО|ПАО)\s*/gi, "").trim().slice(0, 16), a: Math.round(x.val / 1000), v: x.val, pct: totalSum > 0 ? Math.round(x.val / totalSum * 1000) / 10 : 0 }))];
        if (othersSum > 0) barTop5.push({ n: "Остальные КА", a: Math.round(othersSum / 1000), v: othersSum, pct: totalSum > 0 ? Math.round(othersSum / totalSum * 1000) / 10 : 0 });
        pieData = barTop5.map(x => ({ n: x.n, v: x.pct, abs: x.v }));
        chart = barTop5; chartType = "bar";
      }
    }
  }
  return { kpis: { k1, k2, k3 }, chart, chartType, warnings, pieData, barTop5, monthlyData, totalSum, top5sum, othersSum, contractorCount };
};

const buildRawText = (rows, maxRows = 80) => {
  return rows.slice(0, maxRows)
    .map(r => r.filter(c => c !== "" && c !== undefined && c !== null)
      .map(c => typeof c === "number" ? c.toLocaleString("ru-RU") : String(c).trim())
      .join("\t"))
    .filter(line => line.trim().length > 0)
    .join("\n");
};

const parseFileAsync = (rawFile) => new Promise((resolve, reject) => {
  const ext = rawFile.name.toLowerCase().split(".").pop();
  const canParse = ["xlsx", "xls", "csv", "tsv"].includes(ext);
  if (!canParse) {
    resolve({
      type: "Прочее", title: rawFile.name, period: "—", company: "", rowCount: 0,
      rawText: "", kpis: { k1: ["Формат", ext.toUpperCase()], k2: ["Размер", (rawFile.size / 1024).toFixed(0) + " KB"], k3: ["Парсинг", "Не поддерж."] },
      chart: [], chartType: null, warnings: ["Формат не поддерживает парсинг"],
    });
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = new Uint8Array(e.target.result);
      const wb = XLSX.read(data, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const allRows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
      const rows = allRows.filter(r => r.some(c => c !== "" && c !== undefined && c !== null));
      const type = detectDocType(rows, rawFile.name);
      const title = extractTitle(rows) || rawFile.name;
      const period = extractPeriod(rows, rawFile.name);
      const company = extractCompany(rows);
      const rawText = buildRawText(rows, 80);
      const { kpis, chart, chartType, warnings } = extractData(rows, type);
      resolve({ type, title, period, company, rowCount: rows.length, rawText, kpis, chart, chartType, warnings });
    } catch (err) {
      reject(err);
    }
  };
  reader.onerror = () => reject(new Error("Ошибка чтения файла"));
  reader.readAsArrayBuffer(rawFile);
});

/* ══════════════════ STYLES ══════════════════ */
const btnPrimary={background:`linear-gradient(135deg,${T.accent},#0F766E)`,border:"none",borderRadius:10,padding:"10px 20px",color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:6,fontFamily:"'DM Sans',sans-serif",transition:"all 0.2s"};
const btnSecondary={background:"rgba(15,23,42,0.03)",border:`1px solid ${T.border}`,borderRadius:10,padding:"8px 16px",color:T.accent,fontSize:13,fontWeight:500,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:6,fontFamily:"'DM Sans',sans-serif"};
const iconBtn={background:"#FFFFFF",border:`1px solid ${T.border}`,borderRadius:6,padding:6,cursor:"pointer",color:T.textMuted,display:"inline-flex",alignItems:"center"};
const thStyle={padding:"14px 12px",textAlign:"right",color:T.textMuted,fontWeight:600,fontSize:12,textTransform:"uppercase",letterSpacing:"0.04em",whiteSpace:"nowrap"};
const tdNum={padding:"12px 12px",textAlign:"right",fontVariantNumeric:"tabular-nums",fontFamily:"'DM Mono','JetBrains Mono',monospace",fontSize:13};
const chartTT={backgroundColor:T.tooltip,border:`1px solid ${T.border}`,borderRadius:10,padding:"10px 14px",fontSize:12,color:T.text};
const cardBase={background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:16,padding:24,transition:"all 0.3s ease",boxShadow:"0 1px 3px rgba(15,23,42,0.04)"};
const SectionHeader=({title,subtitle,actions})=>(<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,flexWrap:"wrap",gap:10}}><div><h2 style={{fontSize:20,fontWeight:700,color:T.text,margin:0,fontFamily:"'DM Sans',sans-serif"}}>{title}</h2>{subtitle&&<p style={{fontSize:13,color:T.textMuted,margin:"4px 0 0"}}>{subtitle}</p>}</div>{actions&&<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{actions}</div>}</div>);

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

/* ══════════════════ PDF EXPORT ══════════════════ */
const buildReportHTML = (files) => {
  const now = new Date(); const ds = now.toLocaleDateString("ru-RU") + " " + now.toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit"});
  const ok = files.filter(f => f.status !== "error").length;
  const rows = files.map(f => {
    const k = f.parsed?.kpis || { k1:["—","—"], k2:["—","—"], k3:["—","—"] };
    return `<tr><td style="padding:8px 12px;border-bottom:1px solid #d0d8e8">${f.filename}</td>
    <td style="padding:8px 12px;border-bottom:1px solid #d0d8e8;color:#5a6878">${f.type}</td>
    <td style="padding:8px 12px;border-bottom:1px solid #d0d8e8;color:#5a6878">${f.period}</td>
    <td style="padding:8px 12px;border-bottom:1px solid #d0d8e8;text-align:right">${k.k1[1]}</td>
    <td style="padding:8px 12px;border-bottom:1px solid #d0d8e8;text-align:right">${k.k2[1]}</td>
    <td style="padding:8px 12px;border-bottom:1px solid #d0d8e8;text-align:right">${k.k3[1]}</td>
    <td style="padding:8px 12px;border-bottom:1px solid #d0d8e8;text-align:center">
      <span style="padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;${f.status==="success"?"background:#e0eed8;color:#4a8a40":f.status==="warning"?"background:#f0e8d0;color:#a08030":"background:#f0d8d8;color:#a04040"}">${f.status==="success"?"OK":f.status==="warning"?f.warnings+" пр.":f.errors+" ош."}</span></td>
    <td style="padding:8px 12px;border-bottom:1px solid #d0d8e8;text-align:right;color:#5a6878">${f.rows>0?f.rows.toLocaleString():"—"}</td></tr>`;
  }).join("");
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"><title>Финансовый отчёт — ${ds}</title>
<style>@page{size:A4 landscape;margin:12mm}body{font-family:'Segoe UI',system-ui,sans-serif;background:#fff;color:#2a3848;margin:0;padding:24px;font-size:13px}
.hdr{display:flex;align-items:center;gap:14px;margin-bottom:24px;padding-bottom:14px;border-bottom:2px solid #6889b4}
.logo{width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg,#6889b4,#4a6a90);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:16px}
h1{font-size:20px;color:#2a3848;margin:0}.sub{font-size:11px;color:#6a7888;margin:4px 0 0}
.sum{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px}
.sc{background:#f4f6fa;border:1px solid #d0d8e8;border-radius:10px;padding:14px}.sc .lb{font-size:11px;color:#6a7888;margin-bottom:4px}.sc .vl{font-size:18px;font-weight:700;color:#2a3848}
table{width:100%;border-collapse:collapse;border:1px solid #d0d8e8;margin-bottom:20px}
th{padding:8px 10px;background:#e8edf4;color:#5a6878;font-size:10px;text-transform:uppercase;font-weight:600;border-bottom:2px solid #d0d8e8}
.foot{margin-top:20px;padding-top:10px;border-top:1px solid #d0d8e8;font-size:10px;color:#8a98a8;text-align:center}</style></head><body>
<div class="hdr"><div class="logo">FA</div><div><h1>Финансовый отчёт</h1><div class="sub">FinAnalytics · CEO · ${ds} · Бубнов И.В.</div></div></div>
<div class="sum"><div class="sc"><div class="lb">Файлов</div><div class="vl">${files.length}</div></div>
<div class="sc"><div class="lb">Успешно</div><div class="vl" style="color:#408040">${ok}</div></div>
<div class="sc"><div class="lb">Предупр.</div><div class="vl" style="color:#a08030">${files.filter(f=>f.status==="warning").length}</div></div>
<div class="sc"><div class="lb">Строк</div><div class="vl">${files.reduce((s,f)=>s+f.rows,0).toLocaleString()}</div></div></div>
<table><thead><tr><th style="text-align:left">Файл</th><th style="text-align:left">Тип</th><th style="text-align:left">Период</th>
<th style="text-align:right">Показатель 1</th><th style="text-align:right">Показатель 2</th><th style="text-align:right">Показатель 3</th>
<th style="text-align:center">Статус</th><th style="text-align:right">Строк</th></tr></thead><tbody>${rows}</tbody></table>
<div class="foot">FinAnalytics CEO Platform · Сформировано автоматически</div></body></html>`;
};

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

/* ══════════════════ UPLOAD PAGE (no manual template selection) ══════════════════ */
const UploadPage = ({ uploadedFiles, setUploadedFiles }) => {
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState([]);
  const [importing, setImporting] = useState(false);
  const [importDone, setImportDone] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const fileInputRef = useRef(null);

  const guessFormat = (n) => { const e = n.toLowerCase().split(".").pop(); return {xlsx:"XLSX",xls:"XLS",csv:"CSV",xml:"XML",json:"JSON",pdf:"PDF",jpg:"Скан",jpeg:"Скан",png:"Скан",zip:"ZIP"}[e] || e.toUpperCase(); };
  const addFiles = (rawFiles) => { const mapped = rawFiles.map(f => ({ raw: f, name: f.name, size: f.size, format: guessFormat(f.name) })); setFiles(p => [...p, ...mapped]); };
  const handleDrop = (e) => { e.preventDefault(); setDragging(false); const d = Array.from(e.dataTransfer?.files || []); if (d.length) addFiles(d); };
  const removeFile = (i) => setFiles(p => p.filter((_, j) => j !== i));
  const deleteUpload = (id) => setUploadedFiles(p => p.filter(f => f.id !== id));

  const importFiles = async () => {
    setImporting(true);
    const results = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const ds = new Date().toISOString().slice(0, 10) + " " + new Date().toTimeString().slice(0, 5);
      try {
        const parsed = await parseFileAsync(f.raw);
        results.push({
          id: Date.now() + i, filename: f.name, format: f.format,
          type: parsed.type, title: parsed.title, period: parsed.period,
          rows: parsed.rowCount, user: "Бубнов И.В.", date: ds,
          status: parsed.warnings.length > 0 ? "warning" : "success",
          warnings: parsed.warnings.length, errors: 0, parsed,
        });
      } catch (e) {
        console.error("Parse error:", f.name, e);
        results.push({
          id: Date.now() + i, filename: f.name, format: f.format,
          type: "Прочее", title: f.name, period: "—",
          rows: 0, user: "Бубнов И.В.", date: ds,
          status: "error", errors: 1, warnings: 0, parsed: null,
        });
      }
    }
    setUploadedFiles(p => [...results, ...p]);
    setImportResult({ files: results.length, rows: results.reduce((s, r) => s + r.rows, 0), errors: results.filter(r => r.status === "error").length, warnings: results.reduce((s, r) => s + r.warnings, 0) });
    setImporting(false);
    setImportDone(true);
  };

  return (<div><SectionHeader title="Загрузка данных" subtitle="Импорт выгрузок из 1С"/>
    <div style={{padding:"12px 18px",marginBottom:16,borderRadius:12,background:T.accentGlow,border:`1px solid ${T.accent}20`,display:"flex",alignItems:"center",gap:10,fontSize:13,color:T.textMuted}}>
      <Zap size={16} color={T.accent}/><div><span style={{color:T.text,fontWeight:600}}>Полная автоматика</span> — тип документа, период и показатели определяются из содержимого файла. Никаких шаблонов.</div></div>
    <div onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={handleDrop}
      onClick={()=>!files.length&&fileInputRef.current?.click()}
      style={{border:`2px dashed ${dragging?T.accent:T.border}`,borderRadius:16,padding:files.length?20:56,textAlign:"center",marginBottom:16,background:dragging?T.accentGlow:T.bgCard,transition:"all 0.3s",cursor:files.length?"default":"pointer"}}>
      <input ref={fileInputRef} type="file" multiple accept=".xlsx,.xls,.csv,.xml,.json,.pdf,.jpg,.png,.zip" style={{display:"none"}}
        onChange={e=>{const p=Array.from(e.target.files||[]);if(p.length)addFiles(p);}}/>
      {!files.length ? (<><Upload size={36} color={T.accent} style={{marginBottom:14,opacity:0.5}}/><div style={{fontSize:15,color:T.text,fontWeight:600,marginBottom:6}}>Перетащите файлы сюда</div>
        <div style={{fontSize:13,color:T.textMuted}}>XLSX, XLS, CSV, XML, JSON, PDF, ZIP</div></>) :
      (<div style={{textAlign:"left"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <span style={{fontSize:14,color:T.text,fontWeight:600}}>Файлы ({files.length})</span>
          <button onClick={e=>{e.stopPropagation();fileInputRef.current?.click();}} style={btnSecondary}>+ Добавить</button></div>
        {files.map((f, i) => (
          <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",background:T.bgCard,borderRadius:10,marginBottom:5,border:`1px solid ${T.borderLight}`}}>
            <div style={{width:28,height:28,borderRadius:7,background:`${T.accent}15`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <FileSpreadsheet size={14} color={T.accent}/></div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:12,color:T.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{f.name}</div>
              <div style={{display:"flex",alignItems:"center",gap:6,marginTop:2}}>
                <span style={{fontSize:10,color:T.textDim}}>{(f.size/1024).toFixed(0)} KB</span>
                <span style={{fontSize:10,padding:"1px 5px",borderRadius:3,background:`${T.accent}15`,color:T.accentLight}}>{f.format}</span>
                <span style={{fontSize:10,color:T.success,display:"inline-flex",alignItems:"center",gap:2}}><Zap size={8}/>Авто</span>
              </div>
            </div>
            <button onClick={()=>removeFile(i)} style={{background:"none",border:"none",cursor:"pointer",padding:3}}><X size={13} color={T.textMuted}/></button>
          </div>))}
      </div>)}</div>

    {files.length > 0 && !importDone && (<div>
      <div style={{display:"flex",gap:10,marginBottom:24}}>
        <button onClick={importFiles} disabled={importing}
          style={{...btnPrimary,opacity:importing?0.45:1,cursor:importing?"not-allowed":"pointer"}}>
          {importing?<><span style={{display:"inline-block",width:13,height:13,border:"2px solid #fff4",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/> Парсинг и анализ...</>:<><Upload size={13}/> Импорт и анализ</>}</button>
        <button onClick={()=>{setFiles([]);setImportDone(false);setImportResult(null);}} style={btnSecondary}>Очистить</button></div></div>)}

    {importDone && importResult && (<div style={{background:`${T.success}08`,border:`1px solid ${T.success}25`,borderRadius:14,padding:20,marginBottom:24}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}><CheckCircle size={18} color={T.success}/><span style={{fontSize:15,fontWeight:700,color:T.success}}>Импорт завершён — типы определены автоматически</span></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
        {[["Файлов",importResult.files],["Строк",importResult.rows.toLocaleString()],["Ошибки",importResult.errors],["Предупр.",importResult.warnings]].map(([l,v],i)=>(
          <div key={i}><div style={{fontSize:11,color:T.textMuted}}>{l}</div><div style={{fontSize:18,fontWeight:700,color:i===2&&v===0?T.success:i===2?T.error:i===3&&v>0?T.warning:T.text}}>{v}</div></div>))}</div>
      <div style={{marginTop:12}}><button onClick={()=>{setFiles([]);setImportDone(false);setImportResult(null);}} style={btnSecondary}>Загрузить ещё</button></div></div>)}

    <SectionHeader title="История загрузок"/>
    <div style={{...cardBase,padding:0,overflow:"hidden"}}>
      {uploadedFiles.length === 0 ? (<div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:10,padding:44}}>
        <FolderOpen size={36} color={T.accent} style={{opacity:0.3}}/><div style={{fontSize:14,color:T.text,fontWeight:600}}>Загрузок пока нет</div></div>) :
      (<table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
        <thead><tr style={{borderBottom:`1px solid ${T.border}`}}>
          <th style={{...thStyle,textAlign:"left"}}>Файл</th><th style={{...thStyle,textAlign:"left"}}>Тип (авто)</th><th style={{...thStyle,textAlign:"left"}}>Период</th>
          <th style={{...thStyle,textAlign:"left"}}>Дата</th><th style={thStyle}>Строк</th><th style={thStyle}>Статус</th><th style={thStyle}>⌀</th></tr></thead>
        <tbody>{uploadedFiles.map(u => { const m = TYPE_META[u.type] || TYPE_META["Прочее"]; return (
          <tr key={u.id} style={{borderBottom:`1px solid ${T.borderLight}`}}>
            <td style={{padding:"10px 14px",color:T.text,fontWeight:500}}><div style={{display:"flex",alignItems:"center",gap:6}}>
              <FileSpreadsheet size={13} color={m.color}/><span style={{fontSize:11,fontFamily:"'DM Mono',monospace"}}>{u.filename}</span></div></td>
            <td style={{padding:"10px 14px"}}><span style={{fontSize:10,padding:"2px 7px",borderRadius:4,background:`${m.color}18`,color:m.color}}>{u.type}</span></td>
            <td style={{padding:"10px 14px",color:T.textMuted,fontSize:11}}>{u.period}</td>
            <td style={{padding:"10px 14px",color:T.textDim,fontSize:11,fontFamily:"'DM Mono',monospace"}}>{u.date}</td>
            <td style={{...tdNum,color:T.textMuted,fontSize:11}}>{u.rows>0?u.rows.toLocaleString():"—"}</td>
            <td style={{padding:"10px",textAlign:"right"}}><span style={{fontSize:10,fontWeight:600,padding:"2px 8px",borderRadius:5,display:"inline-flex",alignItems:"center",gap:3,
              background:u.status==="success"?T.successBg:u.status==="warning"?T.warningBg:T.errorBg,
              color:u.status==="success"?T.success:u.status==="warning"?T.warning:T.error}}>
              {u.status==="success"?<CheckCircle size={9}/>:<AlertTriangle size={9}/>}{u.status==="success"?"OK":u.status==="warning"?`${u.warnings} пр.`:`${u.errors} ош.`}</span></td>
            <td style={{padding:"10px",textAlign:"right"}}><div style={{display:"flex",gap:3,justifyContent:"flex-end"}}>
              <button style={iconBtn}><Eye size={12}/></button>
              <button onClick={()=>deleteUpload(u.id)} style={{...iconBtn,color:T.error}}><X size={12}/></button></div></td>
          </tr>); })}</tbody></table>)}</div></div>);
};

/* ══════════════════ SETTINGS ══════════════════ */
const SettingsPage = () => {
  const [tab, setTab] = useState("users");
  const users = [{name:"Бубнов И.В.",email:"bubnov@company.ru",role:"CEO",active:true,last:"2024-11-05"}];
  const detectedTypes = Object.entries(TYPE_META).filter(([k]) => k !== "Прочее").map(([k]) => k);
  return (<div><SectionHeader title="Настройки" subtitle="Пользователи и автоопределение"/>
    <div style={{display:"flex",gap:8,marginBottom:20}}>
      {[{k:"users",l:"Пользователи",i:Users},{k:"types",l:"Типы документов",i:Zap},{k:"mapping",l:"Маппинг",i:Settings}].map(t=>(
        <button key={t.k} onClick={()=>setTab(t.k)} style={{...btnSecondary,background:tab===t.k?T.accentDim:"rgba(15,23,42,0.02)",borderColor:tab===t.k?T.accent:T.border,color:tab===t.k?T.accent:T.textMuted}}><t.i size={13}/> {t.l}</button>))}</div>
    {tab==="users"&&(<div style={{...cardBase,padding:0,overflow:"hidden"}}><div style={{display:"flex",justifyContent:"space-between",padding:"14px 18px",borderBottom:`1px solid ${T.border}`}}>
      <span style={{fontSize:13,fontWeight:600,color:T.text}}>Пользователи</span><button style={btnPrimary}><UserCheck size={13}/> Добавить</button></div>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}><thead><tr style={{borderBottom:`1px solid ${T.border}`}}>
        <th style={{...thStyle,textAlign:"left"}}>Имя</th><th style={{...thStyle,textAlign:"left"}}>Email</th><th style={{...thStyle,textAlign:"left"}}>Роль</th><th style={thStyle}>Вход</th></tr></thead>
        <tbody>{users.map((u,i)=>(<tr key={i}><td style={{padding:"10px 14px",color:T.text,fontWeight:500}}>{u.name}</td><td style={{padding:"10px 14px",color:T.textDim,fontSize:11}}>{u.email}</td>
          <td style={{padding:"10px 14px"}}><span style={{fontSize:10,padding:"2px 8px",borderRadius:5,background:T.accentDim,color:T.accent}}>{u.role}</span></td>
          <td style={{...tdNum,color:T.textDim,fontSize:11}}>{u.last}</td></tr>))}</tbody></table></div>)}
    {tab==="types"&&(<div style={cardBase}>
      <div style={{padding:"10px 0 16px",fontSize:12,color:T.textMuted,lineHeight:1.6}}>Типы документов определяются <span style={{color:T.accent,fontWeight:600}}>автоматически из содержимого файла</span>. Система распознаёт {detectedTypes.length} типов отчётов 1С по ключевым словам в заголовках и данных.</div>
      <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
        {detectedTypes.map(t => { const m = TYPE_META[t]; const Ic = m.icon; return (
          <div key={t} style={{display:"inline-flex",alignItems:"center",gap:5,padding:"5px 10px",borderRadius:8,background:`${m.color}12`,border:`1px solid ${m.color}25`,fontSize:11,color:m.color}}>
            <Ic size={11}/>{t}</div>); })}</div></div>)}
    {tab==="mapping"&&(<div style={cardBase}><div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:14,padding:50}}>
      <Settings size={44} color={T.accent} style={{opacity:0.3}}/><div style={{fontSize:15,color:T.text,fontWeight:600}}>Конструктор маппинга</div>
      <button style={btnPrimary}>Открыть</button></div></div>)}
  </div>);
};


/* ══════════════════ STRATEGIC GOALS PAGE ══════════════════ */

/* ══════════════════ STRATEGIC GOALS PAGE ══════════════════ */
const STABS = [{id:"cascade",label:"Каскад целей"},{id:"weekly",label:"Недельный контроль"},{id:"checklists",label:"Чек-листы"},{id:"departments",label:"KPI отделов"},{id:"projects",label:"Проекты"},{id:"ai",label:"AI анализ"}];
const SDEPT = {
  operations:{name:"Операционный",icon:"⚙️",color:T.accent,
    kpis:["Выходов за неделю","Выходов/день","% выполнения заявок","Ротация (%)","Адаптация (%)","Рекламации","Штрафы (₽)"],
    checklist:["Ежедневный подсчёт выходов","Анализ причин невыходов","Адаптация новых сотрудников","Контроль качества на объектах","Работа с рекламациями","Коммуникация с заказчиками","Отчёт план/факт","Анализ штат vs найм"]},
  recruiting:{name:"Подбор",icon:"🔍",color:T.success,
    kpis:["Нанято (план/факт)","Нанято/день","Откликов","Конверсия→приглашение","Конверсия→дошёл","Стоимость найма"],
    checklist:["Ежедневный план найма","Обновление вакансий","Обработка откликов <2ч","Контроль дошедших","Анализ каналов","Воронка по проектам","Передача данных в ОО"]},
  development:{name:"Развитие",icon:"🚀",color:T.warning,
    kpis:["Активных проектов","Новых в pipeline","Встреч за неделю","Рост объёмов (%)","Концентрация Топ-3","NPS"],
    checklist:["Контакт с клиентами","≥3 встреч с потенциальными","КП для лидов","Переговоры об объёмах","Анализ удовлетворённости","Мониторинг конкурентов"]},
  security:{name:"СБ",icon:"🛡",color:T.error,
    kpis:["Просроченная ДЗ","Проверок контрагентов","Инцидентов","Предотвращённые потери"],
    checklist:["Мониторинг ДЗ","Эскалация задержек >7 дн","Проверка контрагентов","Контроль документов","Анализ рисков","Отчёт по инцидентам"]},
};
var SPB = function(props) {
  var w = Math.min(props.value / props.max * 100, 100);
  return (
    <div style={{background:T.borderLight,borderRadius:6,height:8,overflow:"hidden",width:"100%"}}>
      <div style={{background:props.color||T.accent,height:"100%",width:w+"%",borderRadius:6,transition:"width 0.6s ease"}} />
    </div>);
};
var SCard = function(props) {
  return (
    <div style={{background:"#fff",borderRadius:14,padding:"18px 20px",border:"1px solid "+T.border,position:"relative",overflow:"hidden",boxShadow:"0 1px 3px rgba(15,23,42,0.04)"}}>
      <div style={{position:"absolute",top:0,left:0,width:4,height:"100%",background:props.accent||T.accent}} />
      <div style={{fontSize:11,color:T.textMuted,fontWeight:500,marginBottom:4,textTransform:"uppercase",letterSpacing:0.8}}>{props.title}</div>
      <div style={{fontSize:22,fontWeight:700,color:T.text}}>{props.value}</div>
      {props.sub ? <div style={{fontSize:12,color:T.textMuted,marginTop:4}}>{props.sub}</div> : null}
    </div>);
};


const StrategicPage = ({sharedPlan}) => {
  const [stab, setStab] = useState("cascade");
  const [growthTarget, setGrowthTarget] = useState(20);
  const [rotationRate, setRotationRate] = useState(27.5);
  const [targetMargin, setTargetMargin] = useState(8);
  const [selHz, setSelHz] = useState("all");
  const [selDept, setSelDept] = useState("operations");
  const [checks, setChecks] = useState(function() { var s = {}; Object.keys(SDEPT).forEach(function(d) { s[d] = SDEPT[d].checklist.map(function() { return "pending"; }); }); return s; });
  const [overrides, setOverrides] = useState({});
  const [loadedPlan, setLoadedPlan] = useState(null);
  const [loadedFileName, setLoadedFileName] = useState(null);
  const [reportText, setReportText] = useState("");
  const [aiResult, setAiResult] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [goalOverrides, setGoalOverrides] = useState({});
  const [weeklyOverrides, setWeeklyOverrides] = useState({});
  const [deptOverrides, setDeptOverrides] = useState({});
  const stratFileRef = useRef(null);

  var loadStratPlan = function(e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
      try {
        var state = JSON.parse(ev.target.result);
        if (state.planResult && state.planResult.rows) {
          setLoadedPlan({rows:state.planResult.rows, factTotal:state.factTotal||0, targetNum:state.targetTotal||0, peopleData:state.peopleData||null});
          setLoadedFileName(state.selectedFile || f.name);
        }
      } catch(err) { console.error("Load error:", err); }
    };
    reader.readAsText(f);
    e.target.value = "";
  };

  var toggleCheck = function(d, i) {
    setChecks(function(prev) { var n = {}; Object.keys(prev).forEach(function(k){n[k]=[].concat(prev[k]);}); var c={pending:"progress",progress:"done",done:"fail",fail:"pending"}; n[d][i]=c[n[d][i]]; return n; });
  };
  var ovr = function(qi, field, val) { setOverrides(function(prev) { var n = {}; Object.keys(prev).forEach(function(k){n[k]=prev[k];}); n[qi+"-"+field] = val; return n; }); };

  var fS = function(n) { return new Intl.NumberFormat("ru-RU").format(Math.round(n)); };
  var fM = function(n) { return n >= 1e6 ? (n/1e6).toFixed(1)+" M" : fS(n); };

  var plan = loadedPlan || sharedPlan;
  var hasPlan = plan && plan.rows && plan.rows.length > 0;

  /* All computed data - only when plan loaded */
  var B = {rev:0, exits:0, rate:0, wk:4.35, wd:22};
  var cascade = [];
  var mChart = [];
  var goals = [];
  var fGoals = [];
  var projData = [];
  var weeklyBase = [
    {week:"Нед 1",planE:0,factE:0,planR:0,factR:0,hires:0,adapt:0},
    {week:"Нед 2",planE:0,factE:0,planR:0,factR:0,hires:0,adapt:0},
    {week:"Нед 3",planE:0,factE:0,planR:0,factR:0,hires:0,adapt:0},
    {week:"Нед 4",planE:0,factE:0,planR:0,factR:0,hires:0,adapt:0},
  ];

  if (hasPlan) {
    var totalRev = plan.factTotal || plan.rows.reduce(function(s,r){return s+(r.fact||0);},0);
    var totalExits = plan.peopleData ? Object.values(plan.peopleData).reduce(function(s,v){return s+v;},0) : Math.round(totalRev / 5048);
    var avgRate = totalExits > 0 ? Math.round(totalRev / totalExits) : 5048;
    B = {rev:totalRev, exits:totalExits, rate:avgRate, wk:4.35, wd:22};

    var g = growthTarget/100, rot = rotationRate/100, m = targetMargin/100;
    cascade = [{label:"Q1",gm:1+g*0.25},{label:"Q2",gm:1+g*0.5},{label:"Q3",gm:1+g*0.75},{label:"Q4",gm:1+g}].map(function(q,qi) {
      var mr = overrides[qi+"-rev"] || B.rev * q.gm;
      var me = overrides[qi+"-exits"] || mr / B.rate;
      var we = me / B.wk, de = me / B.wd;
      var wrn = overrides[qi+"-recruit"] || we * rot * 1.15;
      return {label:q.label, mr:mr, wr:mr/B.wk, me:me, we:we, de:de, wrn:wrn, drn:wrn/7, mp:mr*m, delta:mr-B.rev};
    });

    mChart = ["Янв","Фев","Мар","Апр","Май","Июн","Июл","Авг","Сен","Окт","Ноя","Дек"].map(function(name, i) {
      var mult = 1 + g * ((i+1)/12);
      var rev = B.rev * mult;
      return {name:name, rev:+(rev/1e6).toFixed(1), profit:+((rev*m)/1e6).toFixed(1)};
    });

    goals = [
      {title:"Оборот "+fM(cascade[3].mr)+" ₽/мес", dept:"📊 CEO", hz:"Q4", pct:goalOverrides[0]||18, task:"Выручка ≥"+fM(cascade[0].wr)+"/нед"},
      {title:fS(cascade[0].we)+" выходов/нед", dept:"⚙️ Операционный", hz:"Q1", pct:goalOverrides[1]||45, task:"≥"+fS(cascade[0].de)+" вых/день"},
      {title:"Найм "+fS(cascade[0].wrn)+"/нед", dept:"🔍 Подбор", hz:"Q1", pct:goalOverrides[2]||35, task:"≥"+fS(cascade[0].drn)+"/день"},
      {title:"Ротация → 22%", dept:"⚙️ Операционный", hz:"Q2", pct:goalOverrides[3]||10, task:"Анализ причин ухода"},
      {title:"22 проекта", dept:"🚀 Развитие", hz:"Q3", pct:goalOverrides[4]||5, task:"≥3 переговоров"},
      {title:"Топ-3 ≤ 50%", dept:"🚀 Развитие", hz:"Q4", pct:goalOverrides[5]||0, task:"Рост вне Топ-3"},
      {title:"ЧП ≥ "+targetMargin+"%", dept:"📊 CEO", hz:"Q2", pct:goalOverrides[6]||20, task:"Себестоимость"},
      {title:"ДЗ ≤ 3%", dept:"🛡 СБ", hz:"Q2", pct:goalOverrides[7]||15, task:"Эскалация >7 дн"},
    ];
    fGoals = selHz === "all" ? goals : goals.filter(function(gl){return gl.hz===selHz;});

    projData = plan.rows.filter(function(r){return r.fact>0;}).map(function(r) {
      var ex = plan.peopleData && plan.peopleData[r.name.trim().toUpperCase()] ? plan.peopleData[r.name.trim().toUpperCase()] : Math.round(r.fact/B.rate);
      return {name:r.name.slice(0,22), rev:r.fact, exits:ex, rate:ex>0?Math.round(r.fact/ex):0, share:totalRev>0?+((r.fact/totalRev)*100).toFixed(1):0};
    });

    /* Generate weekly from plan data */
    var weekRev = B.rev / B.wk;
    var weekEx = B.exits / B.wk;
    var weekHires = Math.round(weekEx * rot * 1.15);
    weeklyBase = [
      {week:"Нед 1",planE:Math.round(weekEx),factE:weeklyOverrides["0-fE"]||Math.round(weekEx*0.99),planR:Math.round(weekRev),factR:weeklyOverrides["0-fR"]||Math.round(weekRev*0.98),hires:weeklyOverrides["0-h"]||weekHires,adapt:weeklyOverrides["0-a"]||Math.round(weekHires*0.72)},
      {week:"Нед 2",planE:Math.round(weekEx),factE:weeklyOverrides["1-fE"]||Math.round(weekEx*0.97),planR:Math.round(weekRev),factR:weeklyOverrides["1-fR"]||Math.round(weekRev*0.96),hires:weeklyOverrides["1-h"]||weekHires,adapt:weeklyOverrides["1-a"]||Math.round(weekHires*0.71)},
      {week:"Нед 3",planE:Math.round(weekEx),factE:weeklyOverrides["2-fE"]||Math.round(weekEx*1.02),planR:Math.round(weekRev),factR:weeklyOverrides["2-fR"]||Math.round(weekRev*1.01),hires:weeklyOverrides["2-h"]||Math.round(weekHires*1.05),adapt:weeklyOverrides["2-a"]||Math.round(weekHires*0.77)},
      {week:"Нед 4",planE:Math.round(weekEx),factE:weeklyOverrides["3-fE"]||Math.round(weekEx*1.03),planR:Math.round(weekRev),factR:weeklyOverrides["3-fR"]||Math.round(weekRev*1.03),hires:weeklyOverrides["3-h"]||Math.round(weekHires*1.1),adapt:weeklyOverrides["3-a"]||Math.round(weekHires*0.79)},
    ];
  }

  var lastW = weeklyBase[weeklyBase.length-1];
  var dKPI = hasPlan ? {
    operations:{name:"Операционный",icon:"⚙️",color:T.accent,kpis:[{l:"Выходов/нед",p:cascade[0].we,f:deptOverrides["op-e"]||lastW.factE,u:"чел"},{l:"Ротация",p:rotationRate,f:deptOverrides["op-r"]||28,u:"%",inv:true},{l:"Адаптация",p:75,f:deptOverrides["op-a"]||(lastW.hires>0?+((lastW.adapt/lastW.hires)*100).toFixed(0):0),u:"%"}]},
    recruiting:{name:"Подбор",icon:"🔍",color:T.success,kpis:[{l:"Наймов/нед",p:cascade[0].wrn,f:deptOverrides["rc-h"]||lastW.hires,u:"чел"},{l:"Конверсия",p:55,f:deptOverrides["rc-c"]||48,u:"%"},{l:"Стоимость",p:800,f:deptOverrides["rc-s"]||920,u:"₽",inv:true}]},
    development:{name:"Развитие",icon:"🚀",color:T.warning,kpis:[{l:"Проектов",p:20,f:deptOverrides["dv-p"]||projData.length,u:""},{l:"Pipeline",p:5,f:deptOverrides["dv-pl"]||3,u:"шт"},{l:"Топ-3",p:50,f:deptOverrides["dv-t"]||61.1,u:"%",inv:true}]},
    security:{name:"СБ",icon:"🛡",color:T.error,kpis:[{l:"ДЗ просроч.",p:3,f:deptOverrides["sb-d"]||5.2,u:"%",inv:true},{l:"Проверок/нед",p:15,f:deptOverrides["sb-p"]||12,u:"шт"}]},
  } : {};

  var runAI = function() {
    if (!reportText.trim()||!hasPlan) return;
    setAiLoading(true); setAiResult("");
    fetch("/api/claude/analyze", {method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({prompt:"Ты AI-аналитик. Анализируй отчёт: 1)KPI 2)Отклонения 3)Чек-лист 4)Рекомендации 5)Оценка 1-10. База: "+fM(B.rev)+"₽/мес, "+fS(B.exits)+" выходов, ротация "+rotationRate+"%. Русский.\n\n"+reportText})
    }).then(function(r){return r.json();}).then(function(d){setAiResult(d.result||"Ошибка");}).catch(function(e){setAiResult("Ошибка: "+e.message);}).finally(function(){setAiLoading(false);});
  };

  var SC = {background:"#fff",borderRadius:14,border:"1px solid "+T.border,boxShadow:"0 1px 3px rgba(15,23,42,0.04)"};
  var hzC = {Q1:{bg:"#DBEAFE",fg:"#1E40AF"},Q2:{bg:"#FEF3C7",fg:"#92400E"},Q3:{bg:"#D1FAE5",fg:"#065F46"},Q4:{bg:"#EDE9FE",fg:"#5B21B6"}};
  var ckCol = {done:T.success,progress:T.warning,fail:T.error,pending:T.textDim};
  var ckLab = {done:"Выполнено",progress:"В работе",fail:"Не выполнено",pending:"Ожидает"};

  var emptyBox = <div style={{...SC,padding:"48px 24px",textAlign:"center",background:"#FEFCE8",border:"1px solid #FDE68A"}}>
    <div style={{fontSize:36,marginBottom:12}}>📂</div>
    <div style={{fontSize:16,fontWeight:700,color:"#92400E",marginBottom:8}}>План не загружен</div>
    <div style={{fontSize:13,color:"#A16207",marginBottom:20,lineHeight:1.6}}>Сохраните план в «Планирование» → «Сохранить план»<br/>Затем загрузите JSON-файл сюда</div>
    <button onClick={function(){stratFileRef.current.click();}} style={{background:"linear-gradient(135deg,"+T.accent+",#0F766E)",color:"#fff",border:"none",padding:"12px 28px",borderRadius:10,cursor:"pointer",fontSize:14,fontWeight:700,fontFamily:"'DM Sans',sans-serif"}}>📂 Загрузить план</button>
  </div>;

  return (
    <div style={{padding:0}}>
      <input ref={stratFileRef} type="file" accept=".json" style={{display:"none"}} onChange={loadStratPlan} />
      <SectionHeader title="Стратегические цели" subtitle={hasPlan ? "Загружен: "+(loadedFileName||"план")+" · База: "+fM(B.rev)+" ₽/мес, "+fS(B.exits)+" выходов" : "Загрузите план из «Планирование»"}
        actions={<button onClick={function(){stratFileRef.current.click();}} style={{background:"linear-gradient(135deg,"+T.accent+",#0F766E)",border:"none",borderRadius:10,padding:"10px 20px",color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:6,fontFamily:"'DM Sans',sans-serif"}}><FolderOpen size={14}/> Загрузить план</button>} />

      {/* Controls - only with plan */}
      {hasPlan && <div style={{...SC,padding:"14px 20px",marginBottom:16,display:"flex",flexWrap:"wrap",gap:16,alignItems:"center"}}>
        {[{l:"Рост",v:growthTarget,s:setGrowthTarget,min:5,max:50,pre:"+",suf:"%",c:T.accent},{l:"Ротация",v:rotationRate,s:setRotationRate,min:10,max:50,suf:"%",c:T.warning,step:0.5},{l:"Маржа",v:targetMargin,s:setTargetMargin,min:3,max:20,suf:"%",c:T.success,step:0.5}].map(function(x){
          return (<div key={x.l} style={{display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontSize:11,color:T.textMuted,fontWeight:600}}>{x.l}:</span>
            <input type="range" min={x.min} max={x.max} step={x.step||1} value={x.v} onChange={function(e){x.s(+e.target.value);}} style={{width:80,accentColor:x.c}} />
            <span style={{fontSize:16,fontWeight:700,color:T.text,minWidth:48}}>{x.pre||""}{x.v}{x.suf}</span>
          </div>);
        })}
      </div>}

      {/* Tabs */}
      <div style={{display:"flex",gap:4,marginBottom:16,overflowX:"auto"}}>
        {STABS.map(function(t){
          var a = stab===t.id;
          return (<button key={t.id} onClick={function(){setStab(t.id);}} style={{
            background:t.id==="ai"?(a?"linear-gradient(135deg,"+T.error+",#DC2626)":"linear-gradient(135deg,"+T.accent+",#0F766E)"):a?T.accentDim:"transparent",
            border:a?"1px solid "+T.accent:"1px solid "+T.border,
            color:t.id==="ai"?"#fff":a?T.accent:T.textMuted,
            padding:"8px 16px",borderRadius:10,cursor:"pointer",fontSize:12,fontWeight:a?700:500,whiteSpace:"nowrap",fontFamily:"'DM Sans',sans-serif",
          }}>{t.label}</button>);
        })}
      </div>

      {/* ═══ CASCADE ═══ */}
      {stab==="cascade" && (!hasPlan ? emptyBox : <div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12,marginBottom:20}}>
          <SCard title="База (Янв)" value={fM(B.rev)} sub="Текущий оборот" accent={T.textMuted} />
          <SCard title="Цель Q4" value={fM(cascade[3].mr)} accent={T.accent} />
          <SCard title="Выходов/нед Q4" value={fS(cascade[3].we)} accent={T.success} />
          <SCard title="Найм/нед Q4" value={fS(cascade[3].wrn)} accent={T.warning} />
          <SCard title="Прибыль/мес Q4" value={fM(cascade[3].mp)} accent="#EC4899" />
        </div>

        {/* Cascade table */}
        <div style={{...SC,overflow:"hidden",marginBottom:20}}>
          <div style={{padding:"14px 20px",borderBottom:"1px solid "+T.border,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontWeight:700,fontSize:15,color:T.text}}>📐 Каскад целей (клик по ячейке для корректировки)</span>
            {Object.keys(overrides).length>0 && <button onClick={function(){setOverrides({});}} style={{fontSize:11,color:T.accent,background:T.accentDim,border:"none",padding:"4px 12px",borderRadius:6,cursor:"pointer",fontWeight:600}}>Сбросить</button>}
          </div>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
              <thead><tr style={{background:T.borderLight}}>
                {["Горизонт","Оборот/мес","Об/нед","Выходов/мес","Вых/нед","Вых/день","Найм/нед","Найм/день","Прибыль","Δ"].map(function(h){return <th key={h} style={{padding:"10px",textAlign:"right",fontWeight:600,color:T.textMuted,borderBottom:"1px solid "+T.border,fontSize:11}}>{h}</th>;})}
              </tr></thead>
              <tbody>
                <tr style={{background:"#F0FDF4"}}>
                  <td style={{padding:"10px",fontWeight:700,color:T.success,textAlign:"right"}}>📌 База</td>
                  <td style={{padding:"10px",textAlign:"right"}}>{fM(B.rev)}</td>
                  <td style={{padding:"10px",textAlign:"right"}}>{fM(B.rev/B.wk)}</td>
                  <td style={{padding:"10px",textAlign:"right"}}>{fS(B.exits)}</td>
                  <td style={{padding:"10px",textAlign:"right"}}>{fS(B.exits/B.wk)}</td>
                  <td style={{padding:"10px",textAlign:"right"}}>{fS(B.exits/B.wd)}</td>
                  <td style={{padding:"10px",textAlign:"right"}}>{fS(B.exits*rotationRate/100/B.wk*1.15)}</td>
                  <td style={{padding:"10px",textAlign:"right"}}>{fS(B.exits*rotationRate/100/B.wk*1.15/7)}</td>
                  <td style={{padding:"10px",textAlign:"right"}}>{fM(B.rev*targetMargin/100)}</td>
                  <td style={{padding:"10px",textAlign:"right"}}>—</td>
                </tr>
                {cascade.map(function(q,i){
                  var ed = overrides[i+"-rev"]||overrides[i+"-exits"]||overrides[i+"-recruit"];
                  return (<tr key={i} style={{borderBottom:"1px solid "+T.borderLight,background:ed?"#FEFCE8":"transparent"}}>
                    <td style={{padding:"10px",fontWeight:700,color:T.accent,textAlign:"right"}}>{q.label}</td>
                    <td style={{padding:"10px",textAlign:"right",fontWeight:600,cursor:"pointer",textDecoration:"underline dotted"}} onClick={function(){var v=prompt("Оборот/мес:",Math.round(q.mr));if(v)ovr(i,"rev",parseFloat(v.replace(/\s/g,"")));}}>{fM(q.mr)}</td>
                    <td style={{padding:"10px",textAlign:"right"}}>{fM(q.wr)}</td>
                    <td style={{padding:"10px",textAlign:"right",cursor:"pointer",textDecoration:"underline dotted"}} onClick={function(){var v=prompt("Выходов/мес:",Math.round(q.me));if(v)ovr(i,"exits",parseFloat(v.replace(/\s/g,"")));}}>{fS(q.me)}</td>
                    <td style={{padding:"10px",textAlign:"right",fontWeight:600,color:T.accent}}>{fS(q.we)}</td>
                    <td style={{padding:"10px",textAlign:"right",color:T.accent}}>{fS(q.de)}</td>
                    <td style={{padding:"10px",textAlign:"right",fontWeight:600,color:T.warning,cursor:"pointer",textDecoration:"underline dotted"}} onClick={function(){var v=prompt("Найм/нед:",Math.round(q.wrn));if(v)ovr(i,"recruit",parseFloat(v.replace(/\s/g,"")));}}>{fS(q.wrn)}</td>
                    <td style={{padding:"10px",textAlign:"right",color:T.warning}}>{fS(q.drn)}</td>
                    <td style={{padding:"10px",textAlign:"right",color:T.success,fontWeight:600}}>{fM(q.mp)}</td>
                    <td style={{padding:"10px",textAlign:"right",color:T.error}}>+{fM(q.delta)}</td>
                  </tr>);
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Monthly chart */}
        <div style={{...SC,padding:20,marginBottom:20}}>
          <div style={{fontWeight:700,fontSize:15,color:T.text,marginBottom:14}}>📈 Динамика роста по месяцам</div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={mChart}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.borderLight} />
              <XAxis dataKey="name" tick={{fill:T.textMuted,fontSize:11}} />
              <YAxis tick={{fill:T.textMuted,fontSize:11}} />
              <Tooltip contentStyle={{borderRadius:8,fontSize:12}} />
              <Bar dataKey="rev" name="Выручка (млн)" fill={T.accent} radius={[4,4,0,0]} barSize={16} />
              <Bar dataKey="profit" name="Прибыль (млн)" fill={T.success} radius={[4,4,0,0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* SMART Goals */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div style={{fontSize:15,fontWeight:700,color:T.text}}>🎯 SMART-цели <span style={{fontSize:11,fontWeight:400,color:T.textDim}}>(клик на % для корректировки)</span></div>
          <div style={{display:"flex",gap:4}}>
            {["all","Q1","Q2","Q3","Q4"].map(function(h){return <button key={h} onClick={function(){setSelHz(h);}} style={{background:selHz===h?T.accent:T.borderLight,color:selHz===h?"#fff":T.textMuted,border:"none",padding:"5px 12px",borderRadius:8,cursor:"pointer",fontSize:11,fontWeight:600,fontFamily:"'DM Sans',sans-serif"}}>{h==="all"?"Все":h}</button>;})}
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:10}}>
          {fGoals.map(function(gl,gi) {
            var origIdx = goals.indexOf(gl);
            var hc = hzC[gl.hz]||{bg:"#EDE9FE",fg:"#5B21B6"};
            var pc = gl.pct>=80?T.success:gl.pct>=50?T.warning:T.error;
            return (<div key={gi} style={{...SC,padding:16}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                <div><div style={{fontSize:14,fontWeight:700,color:T.text}}>{gl.title}</div><div style={{fontSize:11,color:T.textMuted}}>{gl.dept}</div></div>
                <span style={{background:hc.bg,color:hc.fg,padding:"3px 12px",borderRadius:20,fontSize:11,fontWeight:600,height:"fit-content"}}>{gl.hz}</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
                <SPB value={gl.pct} max={100} color={pc} />
                <span onClick={function(){var v=prompt("Прогресс % (0-100):",gl.pct);if(v!==null){var n={};Object.keys(goalOverrides).forEach(function(k){n[k]=goalOverrides[k];});n[origIdx]=Math.max(0,Math.min(100,parseInt(v)||0));setGoalOverrides(n);}}} style={{fontSize:13,fontWeight:600,minWidth:35,cursor:"pointer",textDecoration:"underline dotted",color:pc}}>{gl.pct}%</span>
              </div>
              <div style={{fontSize:11,color:T.textMuted}}><strong>Задача:</strong> {gl.task}</div>
            </div>);
          })}
        </div>
      </div>)}

      {/* ═══ WEEKLY ═══ */}
      {stab==="weekly" && (!hasPlan ? emptyBox : <div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12,marginBottom:20}}>
          <SCard title="Выходы (посл.)" value={fS(lastW.factE)} sub={"План: "+fS(lastW.planE)} accent={T.accent} />
          <SCard title="Выручка (посл.)" value={fM(lastW.factR)} sub={"План: "+fM(lastW.planR)} accent={T.success} />
          <SCard title="Нанято" value={fS(lastW.hires)} accent={T.warning} />
          <SCard title="Адаптация" value={lastW.hires>0?((lastW.adapt/lastW.hires)*100).toFixed(1)+"%":"—"} accent="#EC4899" />
        </div>
        <div style={{...SC,padding:20,marginBottom:20}}>
          <div style={{fontWeight:700,fontSize:15,color:T.text,marginBottom:14}}>📈 Недельная динамика</div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={weeklyBase}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.borderLight} />
              <XAxis dataKey="week" tick={{fill:T.textMuted,fontSize:11}} />
              <YAxis tick={{fill:T.textMuted,fontSize:11}} />
              <Tooltip contentStyle={{borderRadius:8,fontSize:12}} />
              <Bar dataKey="planE" name="Вых (план)" fill={T.borderLight} radius={[4,4,0,0]} barSize={22} />
              <Bar dataKey="factE" name="Вых (факт)" fill={T.accent} radius={[4,4,0,0]} barSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{...SC,overflow:"hidden"}}>
          <div style={{padding:"14px 18px",borderBottom:"1px solid "+T.border,fontWeight:700,fontSize:14}}>📋 Недельная таблица <span style={{fontSize:11,fontWeight:400,color:T.textDim}}>(клик по факту для корректировки)</span></div>
          <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
            <thead><tr style={{background:T.borderLight}}>{["Неделя","Пл.вых","Ф.вых","Δ","Пл.выр","Ф.выр","Δ","Найм","Адапт","%"].map(function(h){return <th key={h} style={{padding:"8px 10px",textAlign:"right",fontWeight:600,color:T.textMuted,borderBottom:"1px solid "+T.border,fontSize:11}}>{h}</th>;})}</tr></thead>
            <tbody>{weeklyBase.map(function(w,i){var ed=w.factE-w.planE;var rd=w.factR-w.planR;var ar=w.hires>0?((w.adapt/w.hires)*100).toFixed(1):"0";return(<tr key={i} style={{borderBottom:"1px solid "+T.borderLight}}>
              <td style={{padding:"8px 10px",textAlign:"left",fontWeight:600}}>{w.week}</td>
              <td style={{padding:"8px",textAlign:"right"}}>{fS(w.planE)}</td>
              <td style={{padding:"8px",textAlign:"right",fontWeight:600,cursor:"pointer",textDecoration:"underline dotted"}} onClick={function(){var v=prompt("Факт выходов:",w.factE);if(v){var n={};Object.keys(weeklyOverrides).forEach(function(k){n[k]=weeklyOverrides[k];});n[i+"-fE"]=parseInt(v)||0;setWeeklyOverrides(n);}}}>{fS(w.factE)}</td>
              <td style={{padding:"8px",textAlign:"right",color:ed>=0?T.success:T.error,fontWeight:600}}>{(ed>=0?"+":"")+fS(ed)}</td>
              <td style={{padding:"8px",textAlign:"right"}}>{fM(w.planR)}</td>
              <td style={{padding:"8px",textAlign:"right",fontWeight:600,cursor:"pointer",textDecoration:"underline dotted"}} onClick={function(){var v=prompt("Факт выручка:",w.factR);if(v){var n={};Object.keys(weeklyOverrides).forEach(function(k){n[k]=weeklyOverrides[k];});n[i+"-fR"]=parseInt(v.replace(/\s/g,""))||0;setWeeklyOverrides(n);}}}>{fM(w.factR)}</td>
              <td style={{padding:"8px",textAlign:"right",color:rd>=0?T.success:T.error,fontWeight:600}}>{(rd>=0?"+":"")+fM(rd)}</td>
              <td style={{padding:"8px",textAlign:"right"}}>{fS(w.hires)}</td>
              <td style={{padding:"8px",textAlign:"right"}}>{fS(w.adapt)}</td>
              <td style={{padding:"8px",textAlign:"right",fontWeight:600,color:ar>=75?T.success:ar>=60?T.warning:T.error}}>{ar}%</td>
            </tr>);})}</tbody>
          </table></div>
        </div>
      </div>)}

      {/* ═══ CHECKLISTS ═══ */}
      {stab==="checklists" && (!hasPlan ? emptyBox : <div>
        <div style={{display:"flex",gap:6,marginBottom:16,flexWrap:"wrap"}}>
          {Object.entries(SDEPT).map(function(entry){var k=entry[0];var d=entry[1];return <button key={k} onClick={function(){setSelDept(k);}} style={{background:selDept===k?d.color:"#fff",color:selDept===k?"#fff":T.text,border:"2px solid "+(selDept===k?d.color:T.border),padding:"8px 16px",borderRadius:10,cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"'DM Sans',sans-serif"}}>{d.icon} {d.name}</button>;})}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <div style={{...SC,overflow:"hidden"}}>
            <div style={{padding:"14px 18px",borderBottom:"3px solid "+SDEPT[selDept].color,display:"flex",justifyContent:"space-between"}}>
              <span style={{fontWeight:700}}>{SDEPT[selDept].icon} {SDEPT[selDept].name}</span>
              <span style={{fontWeight:600,color:SDEPT[selDept].color}}>{checks[selDept].filter(function(s){return s==="done";}).length}/{checks[selDept].length}</span>
            </div>
            <div style={{padding:"10px 14px"}}>
              <SPB value={checks[selDept].filter(function(s){return s==="done";}).length} max={checks[selDept].length} color={SDEPT[selDept].color} />
              <div style={{fontSize:10,color:T.textDim,margin:"6px 0 8px"}}>Клик для смены статуса</div>
              {SDEPT[selDept].checklist.map(function(t,i){var s=checks[selDept][i];return(
                <div key={i} onClick={function(){toggleCheck(selDept,i);}} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 12px",borderRadius:8,background:s==="done"?"#F0FDF4":s==="fail"?"#FEF2F2":"#fff",marginBottom:4,border:"1px solid "+T.borderLight,cursor:"pointer"}}>
                  <div style={{width:20,height:20,borderRadius:6,border:"2px solid "+ckCol[s],background:s==="done"?ckCol.done:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    {s==="done"&&<span style={{color:"#fff",fontSize:12,fontWeight:700}}>✓</span>}
                    {s==="progress"&&<span style={{color:ckCol.progress,fontSize:10}}>●</span>}
                    {s==="fail"&&<span style={{color:ckCol.fail,fontSize:12,fontWeight:700}}>✕</span>}
                  </div>
                  <span style={{fontSize:12,color:s==="done"?"#065F46":T.text,textDecoration:s==="done"?"line-through":"none",flex:1}}>{t}</span>
                  <span style={{fontSize:10,color:ckCol[s],fontWeight:600}}>{ckLab[s]}</span>
                </div>);})}
            </div>
          </div>
          <div style={{...SC,overflow:"hidden"}}>
            <div style={{padding:"14px 18px",borderBottom:"1px solid "+T.border,fontWeight:700,fontSize:14}}>📊 KPI для отчёта</div>
            <div style={{padding:14}}>{SDEPT[selDept].kpis.map(function(kpi,i){return(<div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0",borderBottom:i<SDEPT[selDept].kpis.length-1?"1px solid "+T.borderLight:"none"}}><span style={{width:22,height:22,borderRadius:6,background:SDEPT[selDept].color+"15",color:SDEPT[selDept].color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,flexShrink:0}}>{i+1}</span><span style={{fontSize:12}}>{kpi}</span></div>);})}</div>
          </div>
        </div>
      </div>)}

      {/* ═══ DEPARTMENTS ═══ */}
      {stab==="departments" && (!hasPlan ? emptyBox : <div>
        <div style={{fontSize:11,color:T.textDim,marginBottom:12}}>Клик по значению факта для ручной корректировки</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(320px,1fr))",gap:14}}>
        {Object.entries(dKPI).map(function(entry){var dk=entry[0];var dept=entry[1];return(
          <div key={dk} style={{...SC,overflow:"hidden"}}>
            <div style={{padding:"14px 18px",borderBottom:"3px solid "+dept.color,display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:20}}>{dept.icon}</span><span style={{fontWeight:700}}>{dept.name}</span></div>
            <div style={{padding:14}}>{dept.kpis.map(function(kpi,j){var ratio=kpi.inv?kpi.p/kpi.f:kpi.f/kpi.p;var bc=ratio>=0.95?T.success:ratio>=0.8?T.warning:T.error;var df=typeof kpi.f==="number"&&kpi.f>10000?fM(kpi.f):kpi.f;var dp=typeof kpi.p==="number"&&kpi.p>10000?fM(kpi.p):kpi.p;return(<div key={j} style={{marginBottom:12}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:12}}>{kpi.l}</span><span style={{fontSize:12,fontWeight:700,color:bc,cursor:"pointer",textDecoration:"underline dotted"}} onClick={function(){var v=prompt(kpi.l+" факт:",kpi.f);if(v!==null){var n={};Object.keys(deptOverrides).forEach(function(k){n[k]=deptOverrides[k];});n[dk.slice(0,2)+"-"+kpi.l.slice(0,1).toLowerCase()]=parseFloat(v)||0;setDeptOverrides(n);}}}>{df}{kpi.u} <span style={{fontWeight:400,color:T.textDim}}>/ {dp}{kpi.u}</span></span></div><SPB value={Math.min(ratio*100,100)} max={100} color={bc} /></div>);})}</div>
          </div>);})}
        </div>
      </div>)}

      {/* ═══ PROJECTS ═══ */}
      {stab==="projects" && (!hasPlan ? emptyBox : <div>
        {projData.length>0 ? <div>
          <div style={{...SC,padding:18,marginBottom:20}}>
            <div style={{fontWeight:600,marginBottom:10,fontSize:14}}>₽/выход по проектам</div>
            <ResponsiveContainer width="100%" height={Math.max(220,projData.length*28)}>
              <BarChart data={projData.slice(0,12)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={T.borderLight} />
                <XAxis type="number" tick={{fill:T.textMuted,fontSize:11}} />
                <YAxis dataKey="name" type="category" width={110} tick={{fill:T.text,fontSize:10}} />
                <Tooltip formatter={function(v){return fS(v)+" ₽";}} />
                <Bar dataKey="rate" fill={T.accent} radius={[0,6,6,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{...SC,overflow:"hidden"}}>
            <div style={{padding:"14px 18px",borderBottom:"1px solid "+T.border,fontWeight:700}}>🏭 Проекты ({projData.length})</div>
            <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
              <thead><tr style={{background:T.borderLight}}>{["Проект","Выручка","Выходов","₽/вых","Доля"].map(function(h){return <th key={h} style={{padding:"8px 10px",textAlign:"right",fontWeight:600,color:T.textMuted,borderBottom:"1px solid "+T.border,fontSize:11}}>{h}</th>;})}</tr></thead>
              <tbody>{projData.map(function(p,i){return(<tr key={i} style={{borderBottom:"1px solid "+T.borderLight}}><td style={{padding:"8px 10px",textAlign:"left",fontWeight:600}}>{p.name}</td><td style={{padding:"8px",textAlign:"right"}}>{fM(p.rev)}</td><td style={{padding:"8px",textAlign:"right"}}>{fS(p.exits)}</td><td style={{padding:"8px",textAlign:"right",fontWeight:600,color:p.rate>7000?T.success:p.rate>5000?T.text:T.error}}>{fS(p.rate)}</td><td style={{padding:"8px",textAlign:"right"}}><div style={{display:"flex",alignItems:"center",gap:4,justifyContent:"flex-end"}}><SPB value={p.share} max={25} color={p.share>15?T.error:T.accent} /><span style={{minWidth:30,fontWeight:600,fontSize:11}}>{p.share}%</span></div></td></tr>);})}</tbody>
            </table></div>
          </div>
        </div> : <div style={{...SC,padding:40,textAlign:"center"}}><div style={{fontSize:32,marginBottom:12}}>🏭</div><div style={{fontSize:15,fontWeight:600}}>Нет данных о проектах в плане</div></div>}
      </div>)}

      {/* ═══ AI ═══ */}
      {stab==="ai" && (!hasPlan ? emptyBox : <div>
        <div style={{background:"linear-gradient(135deg,"+T.sidebar+",#1E293B)",borderRadius:16,padding:24,color:"#fff",marginBottom:20}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}><div style={{width:44,height:44,borderRadius:12,background:"rgba(255,255,255,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🤖</div><div><div style={{fontSize:20,fontWeight:700}}>AI-анализ отчётов</div><div style={{fontSize:12,opacity:0.7}}>Загрузите отчёт руководителя</div></div></div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <div style={{...SC,padding:20}}>
            <div style={{fontWeight:700,fontSize:15,marginBottom:12,color:T.text}}>📝 Загрузка отчёта</div>
            <textarea value={reportText} onChange={function(e){setReportText(e.target.value);}} placeholder={"ОТЧЁТ: Операционный отдел\nKPI: Выходов план: "+fS(cascade[0].we)+" | факт: ???\nПроблемы: ..."} rows={14} style={{width:"100%",borderRadius:10,border:"1px solid "+T.border,padding:14,fontSize:13,resize:"vertical",boxSizing:"border-box",marginBottom:14,fontFamily:"'DM Sans',sans-serif"}} />
            <button onClick={runAI} disabled={aiLoading||!reportText.trim()} style={{background:aiLoading?T.textDim:"linear-gradient(135deg,"+T.accent+",#0F766E)",color:"#fff",border:"none",padding:"14px 32px",borderRadius:12,cursor:aiLoading?"wait":"pointer",fontSize:15,fontWeight:700,width:"100%",fontFamily:"'DM Sans',sans-serif"}}>{aiLoading?"⏳ Анализирую...":"🤖 АНАЛИЗ AI"}</button>
          </div>
          <div style={{...SC,padding:20}}>
            <div style={{fontWeight:700,fontSize:15,marginBottom:12,color:T.text}}>📋 Результат</div>
            {!aiResult&&!aiLoading&&<div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:300,color:T.textDim}}><div style={{fontSize:48,marginBottom:12}}>🤖</div><div style={{fontSize:14,textAlign:"center"}}>Вставьте отчёт и нажмите <strong style={{color:T.accent}}>АНАЛИЗ AI</strong></div></div>}
            {aiLoading&&<div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:300}}><div style={{width:28,height:28,border:"3px solid "+T.border,borderTopColor:T.accent,borderRadius:"50%",animation:"spin 0.8s linear infinite",marginBottom:12}}/><div style={{fontSize:14,color:T.accent,fontWeight:600}}>Анализирую...</div></div>}
            {aiResult&&<div style={{fontSize:13,color:T.text,whiteSpace:"pre-wrap",lineHeight:1.7,maxHeight:500,overflowY:"auto"}}>{aiResult}</div>}
          </div>
        </div>
      </div>)}
    </div>
  );
};



/* ══════════════════ DEBTOR (AR) MODULE ══════════════════ */
const AGING_BUCKETS = [
  {key:"0-15",label:"0-15 дн",color:T.success,bg:"#F0FDF4"},
  {key:"16-30",label:"16-30 дн",color:T.warning,bg:"#FEFCE8"},
  {key:"30-45",label:"30-45 дн",color:"#F97316",bg:"#FFF7ED"},
  {key:"46-60",label:"46-60 дн",color:"#EA580C",bg:"#FFF7ED"},
  {key:"61-90",label:"61-90 дн",color:T.error,bg:"#FEF2F2"},
  {key:"90+",label:"90+ дн",color:"#7C3AED",bg:"#F5F3FF"},
];
var getAgingBucket = function(dateStr, today) {
  var d = new Date(dateStr);
  var diff = Math.floor((today - d) / 86400000);
  if (diff < 0) diff = 0;
  if (diff <= 15) return {bucket:"0-15",days:diff};
  if (diff <= 30) return {bucket:"16-30",days:diff};
  if (diff <= 45) return {bucket:"30-45",days:diff};
  if (diff <= 60) return {bucket:"46-60",days:diff};
  if (diff <= 90) return {bucket:"61-90",days:diff};
  return {bucket:"90+",days:diff};
};
var getBucketColor = function(bucket) {
  var found = AGING_BUCKETS.find(function(b){return b.key===bucket;});
  return found ? found.color : T.textDim;
};

const DebtorPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [fileName, setFileName] = useState(null);
  const [dtab, setDtab] = useState("overview");
  const [sortField, setSortField] = useState("days");
  const [sortDir, setSortDir] = useState("desc");
  const [filterCtr, setFilterCtr] = useState("all");
  const [filterBucket, setFilterBucket] = useState("all");
  const [filterEntity, setFilterEntity] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResult, setAiResult] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState({});
  const [lastClickIdx, setLastClickIdx] = useState(null);
  const debtFileRef = useRef(null);
  const [loadError, setLoadError] = useState("");
  const [loadingFile, setLoadingFile] = useState(false);

  var fS = function(n) { return new Intl.NumberFormat("ru-RU").format(Math.round(n)); };
  var fM = function(n) { return n >= 1e6 ? (n/1e6).toFixed(1)+" M" : n >= 1e3 ? (n/1e3).toFixed(0)+"K" : fS(n); };
  var fR = function(n) { return new Intl.NumberFormat("ru-RU",{minimumFractionDigits:2,maximumFractionDigits:2}).format(n); };

  /* ── helpers: load SheetJS / pdf.js from CDN ── */
  var loadScript = function(url) {
    return new Promise(function(resolve, reject) {
      if (document.querySelector('script[src="'+url+'"]')) { resolve(); return; }
      var s = document.createElement("script"); s.src = url; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  };

  /* ── parse XLSX ── */
  var parseXLSX = function(buffer, fname) {
    var XLSX = XLSX_LIB;
    var wb = XLSX.read(buffer, {type:"array", cellDates:false});
    var results = [];

    /* Excel serial number to YYYY-MM-DD */
    var serialToDate = function(serial) {
      if (typeof serial !== "number" || serial < 1) return "";
      /* Excel 1900 system: day 1 = 1900-01-01, but Excel wrongly considers 1900 a leap year */
      /* So serial 1 = 1900-01-01, serial 60 = 1900-02-29(fake), serial 61 = 1900-03-01 */
      var utcDays = Math.floor(serial) - 25569; /* 25569 = days from 1900-01-01 to 1970-01-01 (Unix epoch) accounting for Excel bug */
      var ms = utcDays * 86400000;
      var d = new Date(ms);
      var yy = d.getUTCFullYear(), mm = d.getUTCMonth()+1, dd = d.getUTCDate();
      return yy+"-"+(mm<10?"0":"")+mm+"-"+(dd<10?"0":"")+dd;
    };

    wb.SheetNames.forEach(function(sname) {
      var ws = wb.Sheets[sname];
      /* Get raw rows with actual values (not formatted) */
      var rawRows = XLSX.utils.sheet_to_json(ws, {header:1, raw:true, defval:null});
      /* Also get formatted rows for dates */
      var fmtRows = XLSX.utils.sheet_to_json(ws, {header:1, raw:false, dateNF:'yyyy-mm-dd', defval:null});

      var colMap = null;

      for (var r = 0; r < rawRows.length; r++) {
        var row = rawRows[r];
        var fmtRow = fmtRows[r];
        if (!row || row.length < 3) continue;

        /* detect header row: scan ALL cells for "дата" keyword */
        var isHeader = false;
        for (var ci = 0; ci < row.length; ci++) {
          var cv = String(row[ci]||"").replace(/\xa0/g," ").toLowerCase().trim();
          if (cv === "дата") { isHeader = true; break; }
        }

        if (isHeader) {
          colMap = {};
          for (var c = 0; c < row.length; c++) {
            var h = String(row[c]||"").replace(/\xa0/g," ").toLowerCase().trim();
            if (h === "дата") colMap.date = c;
            if (h === "номер") colMap.number = c;
            if (h === "контрагент") colMap.contractor = c;
            if (h === "сумма") colMap.amount = c;
            if (h === "оплата") colMap.status = c;
            if (h === "комментарий") colMap.comment = c;
          }
          continue;
        }

        if (!colMap || colMap.date === undefined || colMap.amount === undefined) continue;

        var rawDate = row[colMap.date];
        var rawAmt = row[colMap.amount];
        if (rawDate == null || rawAmt == null) continue;

        /* skip summary rows */
        var ctrCell = String(row[colMap.contractor !== undefined ? colMap.contractor : 2]||"").replace(/\xa0/g," ").toLowerCase();
        if (ctrCell.indexOf("итого") >= 0 || ctrCell.indexOf("общий долг") >= 0) continue;

        /* parse date - handle serial number (cellDates:false), or string */
        var dateStr = "";
        if (typeof rawDate === "number" && rawDate > 1000) {
          dateStr = serialToDate(rawDate);
        } else if (rawDate instanceof Date) {
          var yy = rawDate.getUTCFullYear(), mm = rawDate.getUTCMonth()+1, dd = rawDate.getUTCDate();
          dateStr = yy+"-"+(mm<10?"0":"")+mm+"-"+(dd<10?"0":"")+dd;
        } else {
          var ds = String(fmtRow ? fmtRow[colMap.date] : rawDate).replace(/\xa0/g," ").trim();
          if (/^\d{4}-\d{2}-\d{2}/.test(ds)) { dateStr = ds.slice(0,10); }
          else if (/^\d{2}\.\d{2}\.\d{4}/.test(ds)) { var pp = ds.split("."); dateStr = pp[2]+"-"+pp[1]+"-"+pp[0]; }
          else if (/^\d{2}\/\d{2}\/\d{4}/.test(ds)) { var pp2 = ds.split("/"); dateStr = pp2[2]+"-"+pp2[0]+"-"+pp2[1]; }
          else continue;
        }
        if (!dateStr || dateStr.length < 10) continue;

        /* parse amount */
        var amt = 0;
        if (typeof rawAmt === "number") { amt = rawAmt; }
        else { amt = parseFloat(String(rawAmt).replace(/\xa0/g,"").replace(/\s/g,"").replace(",",".")); }
        if (isNaN(amt) || amt <= 0) continue;

        /* clean non-breaking spaces in all text fields */
        var cleanStr = function(v) { return String(v||"").replace(/\xa0/g," ").trim(); };

        results.push({
          date: dateStr,
          number: cleanStr(row[colMap.number !== undefined ? colMap.number : 1]),
          contractor: cleanStr(row[colMap.contractor !== undefined ? colMap.contractor : 2]),
          amount: Math.round(amt * 100) / 100,
          status: cleanStr(row[colMap.status !== undefined ? colMap.status : 4]) || "Не оплачен",
          comment: cleanStr(row[colMap.comment !== undefined ? colMap.comment : 5]),
          entity: sname.toLowerCase().indexOf("ип") >= 0 ? "ИП ПСХ" : "Кадры-24",
        });
      }
    });

    /* deduplicate by invoice number */
    var seen = {};
    var deduped = [];
    results.forEach(function(inv) {
      var key = inv.number + "|" + inv.amount;
      if (!seen[key]) { seen[key] = true; deduped.push(inv); }
    });

    return deduped;
  };

  /* ── parse PDF (text extraction) ── */
  var parsePDF = function(buffer) {
    return new Promise(function(resolve, reject) {
      var pdfjsLib = window.pdfjsLib;
      pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      var loadingTask = pdfjsLib.getDocument({data: buffer});
      loadingTask.promise.then(function(pdf) {
        var allText = [];
        var promises = [];
        for (var i = 1; i <= pdf.numPages; i++) {
          promises.push(pdf.getPage(i).then(function(page) {
            return page.getTextContent().then(function(content) {
              return content.items.map(function(item){return item.str;}).join(" ");
            });
          }));
        }
        Promise.all(promises).then(function(pages) {
          var text = pages.join("\n");
          var results = parsePDFText(text);
          resolve(results);
        });
      }).catch(reject);
    });
  };

  var parsePDFText = function(text) {
    var results = [];
    var lines = text.split("\n");
    /* Try to find table-like patterns: date, number, contractor, amount */
    var dateRe = /(\d{2}\.\d{2}\.\d{4})/g;
    var amtRe = /(\d[\d\s]*[\d][,\.]\d{2})/g;

    lines.forEach(function(line) {
      var dates = line.match(dateRe);
      if (!dates || dates.length === 0) return;
      var amounts = line.match(amtRe);
      if (!amounts || amounts.length === 0) return;

      dates.forEach(function(ds, idx) {
        var pp = ds.split(".");
        var dateStr = pp[2]+"-"+pp[1]+"-"+pp[0];
        var rawAmt = amounts[idx] || amounts[0];
        var amt = parseFloat(rawAmt.replace(/\s/g,"").replace(",","."));
        if (isNaN(amt) || amt <= 0) return;

        /* extract text between date and amount as contractor/comment */
        var afterDate = line.indexOf(ds) + ds.length;
        var beforeAmt = line.indexOf(rawAmt);
        var middle = beforeAmt > afterDate ? line.slice(afterDate, beforeAmt).trim() : "";
        /* try to split: number + contractor */
        var numMatch = middle.match(/^[\s]*([\dА-Яа-я\-\/]+)[\s]+(.+)/);
        var number = numMatch ? numMatch[1] : "";
        var contractor = numMatch ? numMatch[2].trim() : middle;

        results.push({
          date: dateStr,
          number: number,
          contractor: contractor || "Не определён",
          amount: Math.round(amt * 100) / 100,
          status: "Не оплачен",
          comment: "",
          entity: "Импорт PDF",
        });
      });
    });

    return results;
  };

  /* ── main file loader ── */
  var loadDebtFile = function(e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var ext = f.name.split(".").pop().toLowerCase();
    setLoadError("");
    setLoadingFile(true);

    if (ext === "json") {
      var reader = new FileReader();
      reader.onload = function(ev) {
        try {
          var data = JSON.parse(ev.target.result);
          if (Array.isArray(data)) { setInvoices(data); setFileName(f.name); }
          else if (data.invoices) { setInvoices(data.invoices); setFileName(f.name); }
          else { setLoadError("JSON не содержит массив счетов"); }
        } catch(err) { setLoadError("Ошибка JSON: " + err.message); }
        setLoadingFile(false);
      };
      reader.readAsText(f);
    }
    else if (ext === "xlsx" || ext === "xls") {
      var reader = new FileReader();
      reader.onload = function(ev) {
        try {
          var data = new Uint8Array(ev.target.result);
          var parsed = parseXLSX(data, f.name);
          if (parsed.length > 0) { setInvoices(parsed); setFileName(f.name); }
          else { setLoadError("Не удалось найти данные о счетах в файле. Нужны столбцы: Дата, Контрагент, Сумма"); }
        } catch(err) { setLoadError("Ошибка Excel: " + err.message); }
        setLoadingFile(false);
      };
      reader.readAsArrayBuffer(f);
    }
    else if (ext === "pdf") {
      loadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js").then(function() {
        var reader = new FileReader();
        reader.onload = function(ev) {
          var data = new Uint8Array(ev.target.result);
          parsePDF(data).then(function(parsed) {
            if (parsed.length > 0) { setInvoices(parsed); setFileName(f.name); }
            else { setLoadError("Не удалось извлечь данные из PDF. Убедитесь что PDF содержит таблицу с датами и суммами"); }
            setLoadingFile(false);
          }).catch(function(err) { setLoadError("Ошибка PDF: " + err.message); setLoadingFile(false); });
        };
        reader.readAsArrayBuffer(f);
      }).catch(function() { setLoadError("Не удалось загрузить библиотеку PDF.js"); setLoadingFile(false); });
    }
    else {
      setLoadError("Неподдерживаемый формат. Используйте .xlsx, .json или .pdf");
      setLoadingFile(false);
    }
    e.target.value = "";
  };

  var today = new Date();
  today.setHours(0,0,0,0);
  var hasDZ = invoices.length > 0;

  /* Computed data */
  var enriched = invoices.map(function(inv) {
    var ag = getAgingBucket(inv.date, today);
    return Object.assign({}, inv, {days:ag.days, bucket:ag.bucket});
  });

  var totalDebt = enriched.reduce(function(s,i){return s+i.amount;},0);
  var avgDays = enriched.length > 0 ? Math.round(enriched.reduce(function(s,i){return s+i.days;},0)/enriched.length) : 0;
  var overdueCount = enriched.filter(function(i){return i.days > 30;}).length;
  var overdueSum = enriched.filter(function(i){return i.days > 30;}).reduce(function(s,i){return s+i.amount;},0);

  /* Aging data */
  var agingData = AGING_BUCKETS.map(function(b) {
    var items = enriched.filter(function(i){return i.bucket === b.key;});
    return {name:b.label, key:b.key, amount:items.reduce(function(s,i){return s+i.amount;},0), count:items.length, color:b.color};
  });

  /* By contractor */
  var byCtr = {};
  enriched.forEach(function(inv) {
    var k = inv.contractor;
    if (!byCtr[k]) byCtr[k] = {name:k, total:0, count:0, oldest:999, newest:0, entity:inv.entity||""};
    byCtr[k].total += inv.amount;
    byCtr[k].count += 1;
    if (inv.days < byCtr[k].oldest) byCtr[k].oldest = inv.days; // not needed, but let's keep newest
    if (inv.days > byCtr[k].newest) byCtr[k].newest = inv.days;
  });
  var ctrList = Object.values(byCtr).sort(function(a,b){return b.total - a.total;});

  /* By entity */
  var entities = [];
  var byEntity = {};
  enriched.forEach(function(inv) {
    var e = inv.entity || "Неизвестно";
    if (!byEntity[e]) byEntity[e] = {name:e, total:0, count:0};
    byEntity[e].total += inv.amount;
    byEntity[e].count += 1;
  });
  entities = Object.values(byEntity);

  /* Filtered invoices */
  var filtered = enriched.filter(function(inv) {
    if (filterCtr !== "all" && inv.contractor !== filterCtr) return false;
    if (filterBucket !== "all" && inv.bucket !== filterBucket) return false;
    if (filterEntity !== "all" && (inv.entity||"") !== filterEntity) return false;
    if (searchText && inv.contractor.toLowerCase().indexOf(searchText.toLowerCase()) < 0 && (inv.comment||"").toLowerCase().indexOf(searchText.toLowerCase()) < 0 && (inv.number||"").toLowerCase().indexOf(searchText.toLowerCase()) < 0) return false;
    return true;
  });
  filtered.sort(function(a,b) {
    var va = a[sortField], vb = b[sortField];
    if (typeof va === "string") { va = va.toLowerCase(); vb = (vb||"").toLowerCase(); }
    if (va < vb) return sortDir === "asc" ? -1 : 1;
    if (va > vb) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  var doSort = function(field) {
    if (sortField === field) { setSortDir(sortDir === "asc" ? "desc" : "asc"); }
    else { setSortField(field); setSortDir("desc"); }
  };

  /* AI analysis */
  var runDebtAI = function() {
    if (!aiPrompt.trim() && !hasDZ) return;
    setAiLoading(true); setAiResult("");
    var context = "Дебиторская задолженность. Общий долг: "+fR(totalDebt)+" руб. Счетов: "+enriched.length+". Средний возраст: "+avgDays+" дн. Просрочено >30 дн: "+overdueCount+" счетов на "+fR(overdueSum)+" руб.\n";
    context += "Топ-5 должников: " + ctrList.slice(0,5).map(function(c){return c.name+": "+fR(c.total)+" ("+c.count+" сч, макс "+c.newest+" дн)";}).join("; ") + "\n";
    context += "Aging: " + agingData.map(function(a){return a.name+": "+fR(a.amount)+" ("+a.count+" сч)";}).join("; ");
    var prompt = "Ты CFO-аналитик. Проанализируй дебиторскую задолженность и дай рекомендации по взысканию. Формат: 1)Общая оценка 2)Критичные должники 3)Риски 4)План действий по приоритетам 5)Рекомендации по срокам. Русский.\n\nДанные:\n" + context;
    if (aiPrompt.trim()) prompt += "\n\nДополнительный вопрос: " + aiPrompt;

    fetch("/api/claude/analyze", {method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({prompt:prompt})
    }).then(function(r){return r.json();}).then(function(d){setAiResult(d.result||"Ошибка");}).catch(function(e){setAiResult("Ошибка: "+e.message);}).finally(function(){setAiLoading(false);});
  };

  var SC = {background:"#fff",borderRadius:14,border:"1px solid "+T.border,boxShadow:"0 1px 3px rgba(15,23,42,0.04)"};
  var DTABS = [{id:"overview",label:"Обзор"},{id:"invoices",label:"Счета"},{id:"contractors",label:"Контрагенты"},{id:"aging",label:"Aging-анализ"},{id:"ai",label:"AI анализ"}];

  var emptyBox = <div style={{...SC,padding:"48px 24px",textAlign:"center",background:"#FEFCE8",border:"1px solid #FDE68A"}}>
    <div style={{fontSize:36,marginBottom:12}}>📊</div>
    <div style={{fontSize:16,fontWeight:700,color:"#92400E",marginBottom:8}}>Данные не загружены</div>
    <div style={{fontSize:13,color:"#A16207",marginBottom:12,lineHeight:1.6}}>Загрузите файл с дебиторской задолженностью</div>
    <div style={{display:"flex",justifyContent:"center",gap:8,marginBottom:20}}>
      {["XLSX","JSON","PDF"].map(function(fmt){return <span key={fmt} style={{background:"#fff",border:"1px solid #FDE68A",borderRadius:8,padding:"4px 12px",fontSize:11,fontWeight:600,color:"#92400E"}}>{fmt}</span>;})}
    </div>
    {loadError && <div style={{background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:10,padding:"10px 16px",marginBottom:16,fontSize:12,color:T.error,textAlign:"left"}}><strong>Ошибка:</strong> {loadError}</div>}
    {loadingFile ? <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><div style={{width:20,height:20,border:"3px solid "+T.border,borderTopColor:T.accent,borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/><span style={{fontSize:13,color:T.accent,fontWeight:600}}>Загрузка...</span></div>
    : <button onClick={function(){debtFileRef.current.click();}} style={{background:"linear-gradient(135deg,"+T.accent+",#0F766E)",color:"#fff",border:"none",padding:"12px 28px",borderRadius:10,cursor:"pointer",fontSize:14,fontWeight:700,fontFamily:"'DM Sans',sans-serif"}}>📂 Загрузить данные</button>}
    <div style={{fontSize:11,color:"#A16207",marginTop:12}}>Excel: столбцы «Дата · Номер · Контрагент · Сумма · Оплата · Комментарий»</div>
  </div>;

  return (
    <div style={{padding:0}}>
      <input ref={debtFileRef} type="file" accept=".json,.xlsx,.xls,.pdf" style={{display:"none"}} onChange={loadDebtFile} />
      <SectionHeader title="Дебиторская задолженность" subtitle={hasDZ ? fileName+" · "+enriched.length+" счетов · Долг: "+fM(totalDebt)+" ₽" : "Загрузите данные (.xlsx, .json, .pdf)"}
        actions={<button onClick={function(){debtFileRef.current.click();}} style={{background:"linear-gradient(135deg,#EF4444,#DC2626)",border:"none",borderRadius:10,padding:"10px 20px",color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:6,fontFamily:"'DM Sans',sans-serif"}}>{loadingFile?<span style={{display:"inline-flex",alignItems:"center",gap:6}}><div style={{width:14,height:14,border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>Загрузка...</span>:<span style={{display:"inline-flex",alignItems:"center",gap:6}}><Receipt size={14}/> Загрузить ДЗ</span>}</button>} />

      {loadError && hasDZ && <div style={{...SC,padding:"10px 16px",marginBottom:12,background:"#FEF2F2",border:"1px solid #FECACA",display:"flex",alignItems:"center",gap:8}}>
        <span style={{color:T.error,fontSize:12}}><strong>Ошибка:</strong> {loadError}</span>
        <button onClick={function(){setLoadError("");}} style={{marginLeft:"auto",background:"none",border:"none",color:T.error,cursor:"pointer",fontSize:14}}>✕</button>
      </div>}

      {/* Tabs */}
      <div style={{display:"flex",gap:4,marginBottom:16,overflowX:"auto"}}>
        {DTABS.map(function(t){
          var a = dtab===t.id;
          return (<button key={t.id} onClick={function(){setDtab(t.id);}} style={{
            background:t.id==="ai"?(a?"linear-gradient(135deg,"+T.error+",#DC2626)":"linear-gradient(135deg,"+T.accent+",#0F766E)"):a?T.accentDim:"transparent",
            border:a?"1px solid "+T.accent:"1px solid "+T.border,
            color:t.id==="ai"?"#fff":a?T.accent:T.textMuted,
            padding:"8px 16px",borderRadius:10,cursor:"pointer",fontSize:12,fontWeight:a?700:500,whiteSpace:"nowrap",fontFamily:"'DM Sans',sans-serif",
          }}>{t.label}</button>);
        })}
      </div>

      {/* ═══ OVERVIEW ═══ */}
      {dtab==="overview" && (!hasDZ ? emptyBox : <div>
        {/* KPI cards */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12,marginBottom:20}}>
          <SCard title="Общий долг" value={fM(totalDebt)+" ₽"} accent={T.error} />
          <SCard title="Счетов" value={enriched.length} sub={ctrList.length+" контрагентов"} accent={T.accent} />
          <SCard title="Средний возраст" value={avgDays+" дн"} accent={avgDays>30?T.error:T.warning} />
          <SCard title="Просрочено >30 дн" value={fM(overdueSum)+" ₽"} sub={overdueCount+" счетов"} accent={T.error} />
          {entities.map(function(ent){return <SCard key={ent.name} title={ent.name} value={fM(ent.total)+" ₽"} sub={ent.count+" счетов"} accent={T.accent} />;})}
        </div>

        {/* Aging chart */}
        <div style={{...SC,padding:20,marginBottom:20}}>
          <div style={{fontWeight:700,fontSize:15,color:T.text,marginBottom:14}}>📊 Aging-распределение</div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={agingData}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.borderLight} />
              <XAxis dataKey="name" tick={{fill:T.textMuted,fontSize:11}} />
              <YAxis tick={{fill:T.textMuted,fontSize:11}} tickFormatter={function(v){return fM(v);}} />
              <Tooltip formatter={function(v){return fR(v)+" ₽";}} contentStyle={{borderRadius:8,fontSize:12}} />
              {agingData.map(function(d,i){return <Bar key={i} dataKey="amount" fill={d.color} radius={[6,6,0,0]} />;})}
              <Bar dataKey="amount" radius={[6,6,0,0]}>
                {agingData.map(function(d,i){return <Cell key={i} fill={d.color} />;})}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top debtors */}
        <div style={{...SC,overflow:"hidden"}}>
          <div style={{padding:"14px 18px",borderBottom:"1px solid "+T.border,fontWeight:700,fontSize:15}}>🏢 Топ контрагенты по задолженности</div>
          <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
            <thead><tr style={{background:T.borderLight}}>
              {["Контрагент","Долг","Счетов","Макс. дней","Статус"].map(function(h){return <th key={h} style={{padding:"10px",textAlign:h==="Контрагент"?"left":"right",fontWeight:600,color:T.textMuted,borderBottom:"1px solid "+T.border,fontSize:11}}>{h}</th>;})}
            </tr></thead>
            <tbody>{ctrList.slice(0,15).map(function(c,i){
              var bc = getBucketColor(getAgingBucket(new Date(today.getTime()-c.newest*86400000).toISOString(),today).bucket);
              return (<tr key={i} style={{borderBottom:"1px solid "+T.borderLight}}>
                <td style={{padding:"10px",fontWeight:600,cursor:"pointer",color:T.accent}} onClick={function(){setFilterCtr(c.name);setDtab("invoices");}}>{c.name}</td>
                <td style={{padding:"10px",textAlign:"right",fontWeight:700}}>{fM(c.total)}</td>
                <td style={{padding:"10px",textAlign:"right"}}>{c.count}</td>
                <td style={{padding:"10px",textAlign:"right",fontWeight:600,color:bc}}>{c.newest} дн</td>
                <td style={{padding:"10px",textAlign:"right"}}><span style={{background:c.newest>60?"#FEF2F2":c.newest>30?"#FEFCE8":"#F0FDF4",color:c.newest>60?T.error:c.newest>30?T.warning:T.success,padding:"3px 10px",borderRadius:20,fontSize:10,fontWeight:600}}>{c.newest>60?"Критично":c.newest>30?"Внимание":"Норма"}</span></td>
              </tr>);
            })}</tbody>
          </table></div>
        </div>
      </div>)}

      {/* ═══ INVOICES ═══ */}
      {dtab==="invoices" && (!hasDZ ? emptyBox : <div>
        {/* Filters */}
        <div style={{...SC,padding:"12px 16px",marginBottom:16,display:"flex",flexWrap:"wrap",gap:10,alignItems:"center"}}>
          <input value={searchText} onChange={function(e){setSearchText(e.target.value);}} placeholder="Поиск..." style={{border:"1px solid "+T.border,borderRadius:8,padding:"6px 12px",fontSize:12,width:160,fontFamily:"'DM Sans',sans-serif"}} />
          <select value={filterCtr} onChange={function(e){setFilterCtr(e.target.value);}} style={{border:"1px solid "+T.border,borderRadius:8,padding:"6px 10px",fontSize:11,fontFamily:"'DM Sans',sans-serif"}}>
            <option value="all">Все контрагенты</option>
            {ctrList.map(function(c){return <option key={c.name} value={c.name}>{c.name} ({fM(c.total)})</option>;})}
          </select>
          <select value={filterBucket} onChange={function(e){setFilterBucket(e.target.value);}} style={{border:"1px solid "+T.border,borderRadius:8,padding:"6px 10px",fontSize:11,fontFamily:"'DM Sans',sans-serif"}}>
            <option value="all">Все сроки</option>
            {AGING_BUCKETS.map(function(b){return <option key={b.key} value={b.key}>{b.label}</option>;})}
          </select>
          {entities.length>1 && <select value={filterEntity} onChange={function(e){setFilterEntity(e.target.value);}} style={{border:"1px solid "+T.border,borderRadius:8,padding:"6px 10px",fontSize:11,fontFamily:"'DM Sans',sans-serif"}}>
            <option value="all">Все компании</option>
            {entities.map(function(ent){return <option key={ent.name} value={ent.name}>{ent.name}</option>;})}
          </select>}
          <span style={{fontSize:11,color:T.textMuted,marginLeft:"auto"}}>{filtered.length} из {enriched.length} счетов · {fM(filtered.reduce(function(s,i){return s+i.amount;},0))} ₽</span>
          {(filterCtr!=="all"||filterBucket!=="all"||filterEntity!=="all"||searchText)&&<button onClick={function(){setFilterCtr("all");setFilterBucket("all");setFilterEntity("all");setSearchText("");}} style={{fontSize:11,color:T.error,background:"#FEF2F2",border:"none",padding:"4px 10px",borderRadius:6,cursor:"pointer",fontWeight:600}}>✕ Сбросить</button>}
        </div>

        {/* Table */}
        <div style={{...SC,overflow:"hidden",position:"relative"}}>
          <div style={{overflowX:"auto",maxHeight:600,overflowY:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:11,userSelect:"none"}}>
            <thead><tr style={{background:T.borderLight,position:"sticky",top:0,zIndex:1}}>
              {[{k:"date",l:"Дата"},{k:"number",l:"Номер"},{k:"contractor",l:"Контрагент"},{k:"amount",l:"Сумма"},{k:"days",l:"Дней"},{k:"comment",l:"Комментарий"},{k:"entity",l:"Компания"}].map(function(h){
                var active = sortField===h.k;
                return <th key={h.k} onClick={function(){doSort(h.k);}} style={{padding:"8px 10px",textAlign:h.k==="contractor"||h.k==="comment"?"left":"right",fontWeight:600,color:active?T.accent:T.textMuted,borderBottom:"2px solid "+(active?T.accent:T.border),fontSize:11,cursor:"pointer",userSelect:"none",whiteSpace:"nowrap"}}>{h.l}{active?(sortDir==="asc"?" ↑":" ↓"):""}</th>;
              })}
            </tr></thead>
            <tbody>{filtered.map(function(inv,i){
              var bc = getBucketColor(inv.bucket);
              var isSelected = !!selectedRows[i];
              return (<tr key={i} onClick={function(e){
                var newSel = {};
                if (e.shiftKey && lastClickIdx !== null) {
                  /* Shift+click: select range */
                  Object.keys(selectedRows).forEach(function(k){newSel[k]=true;});
                  var from = Math.min(lastClickIdx, i), to = Math.max(lastClickIdx, i);
                  for (var ri = from; ri <= to; ri++) newSel[ri] = true;
                } else if (e.ctrlKey || e.metaKey) {
                  /* Ctrl/Cmd+click: toggle single */
                  Object.keys(selectedRows).forEach(function(k){newSel[k]=true;});
                  if (newSel[i]) { delete newSel[i]; } else { newSel[i] = true; }
                } else {
                  /* Simple click: select only this */
                  if (isSelected && Object.keys(selectedRows).length === 1) { newSel = {}; } else { newSel[i] = true; }
                }
                setSelectedRows(newSel);
                setLastClickIdx(i);
              }} style={{borderBottom:"1px solid "+T.borderLight,background:isSelected?"#DBEAFE":inv.days>60?"#FEF2F2":inv.days>30?"#FFFBEB":"transparent",cursor:"pointer",transition:"background 0.15s"}}>
                <td style={{padding:"6px 10px",textAlign:"right",whiteSpace:"nowrap",fontSize:11}}>{inv.date}</td>
                <td style={{padding:"6px 10px",textAlign:"right",fontSize:10,color:T.textMuted}}>{inv.number}</td>
                <td style={{padding:"6px 10px",fontWeight:600,maxWidth:180,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{inv.contractor}</td>
                <td style={{padding:"6px 10px",textAlign:"right",fontWeight:700}}>{fR(inv.amount)}</td>
                <td style={{padding:"6px 10px",textAlign:"right"}}><span style={{background:bc+"18",color:bc,padding:"2px 8px",borderRadius:10,fontSize:10,fontWeight:700}}>{inv.days}</span></td>
                <td style={{padding:"6px 10px",fontSize:10,color:T.textMuted,maxWidth:200,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{inv.comment||""}</td>
                <td style={{padding:"6px 10px",fontSize:10,color:T.textDim}}>{inv.entity||""}</td>
              </tr>);
            })}</tbody>
          </table></div>
          {/* Selection summary bar */}
          {Object.keys(selectedRows).length > 0 && (function(){
            var selKeys = Object.keys(selectedRows).map(Number);
            var selSum = selKeys.reduce(function(s,k){return s + (filtered[k] ? filtered[k].amount : 0);},0);
            var selCount = selKeys.length;
            return <div style={{position:"sticky",bottom:0,background:"linear-gradient(135deg,#1E40AF,#1D4ED8)",padding:"12px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",borderTop:"2px solid #3B82F6"}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <span style={{background:"rgba(255,255,255,0.2)",padding:"4px 12px",borderRadius:8,color:"#fff",fontSize:12,fontWeight:600}}>Выделено: {selCount} {selCount===1?"счёт":selCount<5?"счёта":"счетов"}</span>
                <span style={{color:"rgba(255,255,255,0.7)",fontSize:11}}>Shift+клик — диапазон · Cmd+клик — добавить</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{color:"rgba(255,255,255,0.7)",fontSize:12}}>Сумма:</span>
                <span style={{color:"#fff",fontSize:18,fontWeight:700,fontFamily:"'DM Sans',sans-serif"}}>{fR(selSum)} ₽</span>
                <button onClick={function(e){e.stopPropagation();setSelectedRows({});}} style={{background:"rgba(255,255,255,0.15)",border:"1px solid rgba(255,255,255,0.3)",borderRadius:6,padding:"4px 10px",color:"#fff",fontSize:11,cursor:"pointer",marginLeft:8,fontFamily:"'DM Sans',sans-serif"}}>✕ Сбросить</button>
              </div>
            </div>;
          })()}
        </div>
      </div>)}

      {/* ═══ CONTRACTORS ═══ */}
      {dtab==="contractors" && (!hasDZ ? emptyBox : <div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(340px,1fr))",gap:14}}>
          {ctrList.map(function(c,ci) {
            var pct = totalDebt > 0 ? (c.total/totalDebt*100) : 0;
            var bc = getBucketColor(getAgingBucket(new Date(today.getTime()-c.newest*86400000).toISOString(),today).bucket);
            return (<div key={ci} style={{...SC,padding:18,cursor:"pointer"}} onClick={function(){setFilterCtr(c.name);setDtab("invoices");}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                <div>
                  <div style={{fontSize:14,fontWeight:700,color:T.text}}>{c.name}</div>
                  <div style={{fontSize:11,color:T.textMuted}}>{c.entity} · {c.count} счетов</div>
                </div>
                <span style={{background:c.newest>60?"#FEF2F2":c.newest>30?"#FEFCE8":"#F0FDF4",color:c.newest>60?T.error:c.newest>30?T.warning:T.success,padding:"4px 12px",borderRadius:20,fontSize:11,fontWeight:700}}>{c.newest} дн</span>
              </div>
              <div style={{fontSize:20,fontWeight:700,color:T.text,marginBottom:8}}>{fM(c.total)} ₽</div>
              <SPB value={pct} max={Math.max(pct*1.2,1)} color={bc} />
              <div style={{fontSize:10,color:T.textMuted,marginTop:4}}>{pct.toFixed(1)}% от общего долга</div>
            </div>);
          })}
        </div>
      </div>)}

      {/* ═══ AGING ═══ */}
      {dtab==="aging" && (!hasDZ ? emptyBox : <div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12,marginBottom:20}}>
          {agingData.map(function(a){
            var pct = totalDebt > 0 ? (a.amount/totalDebt*100) : 0;
            return <SCard key={a.key} title={a.name} value={fM(a.amount)+" ₽"} sub={a.count+" счетов · "+pct.toFixed(0)+"%"} accent={a.color} />;
          })}
        </div>

        {/* Pie chart */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20}}>
          <div style={{...SC,padding:20}}>
            <div style={{fontWeight:700,fontSize:15,marginBottom:14}}>📊 Распределение по срокам</div>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart><Pie data={agingData.filter(function(a){return a.amount>0;})} dataKey="amount" nameKey="name" cx="50%" cy="50%" outerRadius={100} innerRadius={50} label={function(e){return e.name+": "+fM(e.amount);}}>
                {agingData.filter(function(a){return a.amount>0;}).map(function(d,i){return <Cell key={i} fill={d.color} />;})}
              </Pie><Tooltip formatter={function(v){return fR(v)+" ₽";}} /></PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{...SC,padding:20}}>
            <div style={{fontWeight:700,fontSize:15,marginBottom:14}}>🏢 Топ-5 по сроку</div>
            {ctrList.sort(function(a,b){return b.newest-a.newest;}).slice(0,5).map(function(c,i){
              var bc = getBucketColor(getAgingBucket(new Date(today.getTime()-c.newest*86400000).toISOString(),today).bucket);
              return (<div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:i<4?"1px solid "+T.borderLight:"none"}}>
                <span style={{width:28,height:28,borderRadius:8,background:bc+"18",color:bc,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,flexShrink:0}}>{c.newest}</span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:12,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.name}</div>
                  <div style={{fontSize:10,color:T.textMuted}}>{fM(c.total)} · {c.count} сч.</div>
                </div>
              </div>);
            })}
          </div>
        </div>

        {/* Aging by contractor */}
        <div style={{...SC,overflow:"hidden"}}>
          <div style={{padding:"14px 18px",borderBottom:"1px solid "+T.border,fontWeight:700}}>📋 Aging по контрагентам</div>
          <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:11}}>
            <thead><tr style={{background:T.borderLight}}>
              <th style={{padding:"8px 10px",textAlign:"left",fontWeight:600,color:T.textMuted,fontSize:11}}>Контрагент</th>
              {AGING_BUCKETS.map(function(b){return <th key={b.key} style={{padding:"8px 10px",textAlign:"right",fontWeight:600,color:b.color,fontSize:11}}>{b.label}</th>;})}
              <th style={{padding:"8px 10px",textAlign:"right",fontWeight:600,color:T.text,fontSize:11}}>Итого</th>
            </tr></thead>
            <tbody>{ctrList.map(function(c,ci){
              var byBucket = {};
              AGING_BUCKETS.forEach(function(b){byBucket[b.key]=0;});
              enriched.filter(function(inv){return inv.contractor===c.name;}).forEach(function(inv){byBucket[inv.bucket]+=inv.amount;});
              return (<tr key={ci} style={{borderBottom:"1px solid "+T.borderLight}}>
                <td style={{padding:"6px 10px",fontWeight:600,fontSize:11}}>{c.name}</td>
                {AGING_BUCKETS.map(function(b){return <td key={b.key} style={{padding:"6px 10px",textAlign:"right",color:byBucket[b.key]>0?b.color:T.borderLight,fontWeight:byBucket[b.key]>0?600:400,fontSize:11}}>{byBucket[b.key]>0?fM(byBucket[b.key]):"—"}</td>;})}
                <td style={{padding:"6px 10px",textAlign:"right",fontWeight:700}}>{fM(c.total)}</td>
              </tr>);
            })}</tbody>
          </table></div>
        </div>
      </div>)}

      {/* ═══ AI ═══ */}
      {dtab==="ai" && (!hasDZ ? emptyBox : <div>
        <div style={{background:"linear-gradient(135deg,#7C3AED,#4C1D95)",borderRadius:16,padding:24,color:"#fff",marginBottom:20}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}><div style={{width:44,height:44,borderRadius:12,background:"rgba(255,255,255,0.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🤖</div><div><div style={{fontSize:20,fontWeight:700}}>AI-анализ дебиторской задолженности</div><div style={{fontSize:12,opacity:0.7}}>{enriched.length} счетов · {ctrList.length} контрагентов · {fM(totalDebt)} ₽</div></div></div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <div style={{...SC,padding:20}}>
            <div style={{fontWeight:700,fontSize:15,marginBottom:12}}>📝 Запрос</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:12}}>
              {["Общий анализ и приоритеты","Критичные должники — план действий","Прогноз поступления оплат","Рекомендации по взысканию","Риски невозврата"].map(function(q){
                return <button key={q} onClick={function(){setAiPrompt(q);}} style={{background:T.accentDim,border:"1px solid "+T.border,borderRadius:8,padding:"4px 10px",fontSize:10,cursor:"pointer",color:T.accent,fontWeight:500,fontFamily:"'DM Sans',sans-serif"}}>{q}</button>;
              })}
            </div>
            <textarea value={aiPrompt} onChange={function(e){setAiPrompt(e.target.value);}} placeholder="Задайте вопрос по дебиторской задолженности..." rows={6} style={{width:"100%",borderRadius:10,border:"1px solid "+T.border,padding:14,fontSize:13,resize:"vertical",boxSizing:"border-box",marginBottom:14,fontFamily:"'DM Sans',sans-serif"}} />
            <button onClick={runDebtAI} disabled={aiLoading} style={{background:aiLoading?T.textDim:"linear-gradient(135deg,#7C3AED,#4C1D95)",color:"#fff",border:"none",padding:"14px 32px",borderRadius:12,cursor:aiLoading?"wait":"pointer",fontSize:15,fontWeight:700,width:"100%",fontFamily:"'DM Sans',sans-serif"}}>{aiLoading?"⏳ Анализирую...":"🤖 AI АНАЛИЗ ДЗ"}</button>
          </div>
          <div style={{...SC,padding:20}}>
            <div style={{fontWeight:700,fontSize:15,marginBottom:12}}>📋 Результат</div>
            {!aiResult&&!aiLoading&&<div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:300,color:T.textDim}}><div style={{fontSize:48,marginBottom:12}}>🤖</div><div style={{fontSize:14,textAlign:"center"}}>Выберите шаблон или введите вопрос</div></div>}
            {aiLoading&&<div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:300}}><div style={{width:28,height:28,border:"3px solid "+T.border,borderTopColor:"#7C3AED",borderRadius:"50%",animation:"spin 0.8s linear infinite",marginBottom:12}}/><div style={{fontSize:14,color:"#7C3AED",fontWeight:600}}>Анализирую ДЗ...</div></div>}
            {aiResult&&<div style={{fontSize:13,color:T.text,whiteSpace:"pre-wrap",lineHeight:1.7,maxHeight:500,overflowY:"auto"}}>{aiResult}</div>}
          </div>
        </div>
      </div>)}
    </div>
  );
};

const navItems = [{key:"dashboard",label:"Дашборд",icon:Home},{key:"planning",label:"Планирование",icon:Target},{key:"strategy",label:"Стратегические цели",icon:Zap},{key:"debtors",label:"Дебиторка",icon:Receipt},{key:"upload",label:"Загрузка",icon:Upload},{key:"settings",label:"Настройки",icon:Settings}];
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const renderPage = () => { switch(page) { case "dashboard": return <Dashboard uploadedFiles={uploadedFiles}/>; case "planning": return <PlanningPage uploadedFiles={uploadedFiles} />; case "strategy": return <StrategicPage sharedPlan={null}/>; case "debtors": return <DebtorPage/>; case "upload": return <UploadPage uploadedFiles={uploadedFiles} setUploadedFiles={setUploadedFiles}/>; case "settings": return <SettingsPage/>; default: return <Dashboard uploadedFiles={uploadedFiles}/>; }};
  return (
    <div style={{minHeight:"100vh",width:"100vw",background:T.bg,color:T.text,fontFamily:"'DM Sans','Segoe UI',sans-serif",display:"flex",overflow:"hidden"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=DM+Mono:wght@300;400;500&display=swap');
        @keyframes spin{to{transform:rotate(360deg)}}@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        *{box-sizing:border-box;margin:0}html,body{margin:0;padding:0;overflow-x:hidden}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#E2E8F0;border-radius:3px}
        select option{background:#FFFFFF;color:#0F172A}
        .recharts-tooltip-item{color:#0F172A !important}.recharts-tooltip-label{color:#0F172A !important}
      `}</style>
      <aside style={{width:sidebarOpen?210:52,minHeight:"100vh",background:T.sidebar,borderRight:"none",transition:"width 0.3s",overflow:"hidden",display:"flex",flexDirection:"column",flexShrink:0,position:"sticky",top:0,height:"100vh"}}>
        <div style={{padding:sidebarOpen?"18px 14px":"18px 8px",borderBottom:"1px solid rgba(255,255,255,0.08)",display:"flex",alignItems:"center",gap:10,justifyContent:sidebarOpen?"flex-start":"center"}}>
          <div style={{width:30,height:30,borderRadius:8,background:`linear-gradient(135deg,${T.accent},#0F766E)`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><BarChart3 size={14} color="#fff"/></div>
          {sidebarOpen&&<div><div style={{fontSize:13,fontWeight:700,color:"#F1F5F9"}}>FinAnalytics</div><div style={{fontSize:9,color:"#64748B",letterSpacing:"0.06em",textTransform:"uppercase"}}>CEO Platform</div></div>}</div>
        <nav style={{flex:1,padding:"10px 5px"}}>
          {navItems.map(item=>{const isA=page===item.key;return(
            <button key={item.key} onClick={()=>setPage(item.key)} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:sidebarOpen?"8px 12px":"8px",justifyContent:sidebarOpen?"flex-start":"center",
              background:isA?"rgba(14,165,164,0.15)":"transparent",border:isA?"1px solid rgba(14,165,164,0.25)":"1px solid transparent",borderRadius:8,cursor:"pointer",marginBottom:2,transition:"all 0.2s",color:isA?T.accentLight:"#94A3B8"}}>
              <item.icon size={15}/>{sidebarOpen&&<span style={{fontSize:12,fontWeight:isA?600:400}}>{item.label}</span>}</button>);})}
          {sidebarOpen&&uploadedFiles.length>0&&(<div style={{margin:"10px 5px 0",padding:"9px 11px",background:"rgba(14,165,164,0.08)",border:"1px solid rgba(14,165,164,0.15)",borderRadius:8}}>
            <div style={{fontSize:10,color:"#64748B"}}>Файлов</div><div style={{fontSize:17,fontWeight:700,color:T.accentLight}}>{uploadedFiles.length}</div></div>)}</nav>
        <div style={{padding:"10px 8px",borderTop:"1px solid rgba(255,255,255,0.08)"}}><button onClick={()=>setSidebarOpen(!sidebarOpen)} style={{width:"100%",background:"none",border:"none",cursor:"pointer",padding:5,display:"flex",alignItems:"center",justifyContent:"center",color:"#64748B"}}>
          {sidebarOpen?<ChevronLeft size={14}/>:<ChevronRight size={14}/>}</button></div></aside>
      <main style={{flex:1,display:"flex",flexDirection:"column",minWidth:0,maxWidth:"100%"}}>
        <header style={{height:48,padding:"0 16px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",background:T.header,position:"sticky",top:0,zIndex:10,backdropFilter:"blur(12px)",flexShrink:0}}>
          <span style={{fontSize:12,color:T.textMuted}}>{navItems.find(n=>n.key===page)?.label}</span>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <button style={{...iconBtn,position:"relative"}}><Bell size={13}/></button>
            <div style={{display:"flex",alignItems:"center",gap:7}}>
              <div style={{width:26,height:26,borderRadius:6,background:`linear-gradient(135deg,${T.accent},#0F766E)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:"#fff"}}>БИ</div>
              <div><div style={{fontSize:11,color:T.text,fontWeight:600}}>Бубнов И.В.</div><div style={{fontSize:9,color:T.textDim}}>CEO</div></div></div></div></header>
        <div style={{padding:"14px 10px",flex:1,animation:"fadeIn 0.3s ease",overflowY:"auto"}}>{renderPage()}</div>
      </main>
    </div>);
}
