import { useState, useRef, useCallback } from "react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Upload, FileSpreadsheet, TrendingUp, Users, BarChart3, Download, Settings, Bell, FolderOpen, FileText, AlertTriangle, CheckCircle, XCircle, Eye, ChevronLeft, ChevronRight, Home, UserCheck, X, Database, FileBarChart, Receipt, Landmark, BookOpen, Package, Hash, Layers, GitBranch, CircleDot, Shield, Zap, FileDown, Brain, RefreshCw, ChevronDown, ChevronUp, Calendar, Loader } from "lucide-react";
import * as XLSX from "xlsx";

/* ══════════════════ PASTEL DENIM THEME ══════════════════ */
const T = {
  bg:"#10141e", bgCard:"rgba(140,170,210,0.04)", bgCardHover:"rgba(140,170,210,0.08)",
  border:"rgba(130,160,200,0.10)", borderLight:"rgba(130,160,200,0.06)",
  accent:"#6889b4", accentLight:"#92aed0", accentDim:"rgba(104,137,180,0.15)", accentGlow:"rgba(104,137,180,0.08)",
  text:"#c4a882", textMuted:"#8a7560", textDim:"#5e5040",
  success:"#82b47e", successBg:"rgba(130,180,126,0.12)",
  warning:"#c9a45c", warningBg:"rgba(201,164,92,0.12)",
  error:"#c47070", errorBg:"rgba(196,112,112,0.12)",
  sidebar:"rgba(130,160,200,0.025)", header:"rgba(16,20,30,0.90)", tooltip:"#141824",
  risk:"#c47070", riskBg:"rgba(196,112,112,0.08)",
  norm:"#82b47e", normBg:"rgba(130,180,126,0.08)",
  caution:"#c9a45c", cautionBg:"rgba(201,164,92,0.08)",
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
const PIE_COLORS = ["#6889b4","#82b47e","#c9a45c","#b47e7e","#8e7eb4","#5ea0c9","#b4a07e","#6eb4a0"];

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
  // Find Итого row
  const itogoIdx = rows.findIndex(r => /^\s*итого/i.test(String(r[0]).trim()));
  const itogoRow = itogoIdx >= 0 ? rows[itogoIdx] : null;
  // Data rows = rows with numbers, excluding Итого and headers
  const dataRows = rows.filter((r, i) => i !== itogoIdx && r.some(c => typeof c === "number" && Math.abs(c) > 0));
  // Find large monetary values in Итого
  const itogoMoney = [];
  if (itogoRow) itogoRow.forEach((c, i) => { if (typeof c === "number" && c > 10000) itogoMoney.push({ val: c, idx: i }); });
  // Detect month columns from header area
  const monthCols = [];
  for (const row of rows.slice(0, 10)) {
    row.forEach((c, i) => {
      const s = String(c).trim();
      MONTHS_FULL.forEach((m, mi) => {
        if (s.includes(m) && !monthCols.some(mc => mc.mi === mi)) monthCols.push({ idx: i, mi, label: MONTHS_SHORT[mi] });
      });
    });
  }
  monthCols.sort((a, b) => a.mi - b.mi);

  // Build KPIs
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

  // Type-specific KPIs
  if (type === "Продажи по контрагентам" && itogoMoney.length >= 2) {
    const last = itogoMoney[itogoMoney.length - 1];
    const first = itogoMoney[0];
    const growth = first.val > 0 ? Math.round((last.val / first.val - 1) * 100) : 0;
    k1 = ["Итого (послед.)", fmt(last.val)];
    k2 = ["Контрагентов", String(dataRows.length)];
    k3 = ["Рост за период", (growth >= 0 ? "+" : "") + growth + "%"];
  }

  // Build chart
  let chart = [], chartType = null;
  // Try monthly chart from Итого
  if (itogoRow && monthCols.length >= 2) {
    const findVal = (row, startIdx) => {
      for (let d = 0; d <= 6; d++) {
        const v = row[startIdx + d];
        if (typeof v === "number" && v > 10000) return v;
      }
      return 0;
    };
    chart = monthCols.map(mc => ({ n: mc.label, a: Math.round(findVal(itogoRow, mc.idx) / 1000) })).filter(d => d.a > 0);
    chartType = chart.length >= 2 ? "area" : null;
  }
  // Fallback: top rows as bar chart
  if (!chart.length && dataRows.length > 0) {
    const firstNumIdx = dataRows[0].findIndex(c => typeof c === "number" && c > 100);
    if (firstNumIdx > 0) {
      const sorted = [...dataRows].sort((a, b) => (typeof b[firstNumIdx]==="number"?b[firstNumIdx]:0) - (typeof a[firstNumIdx]==="number"?a[firstNumIdx]:0));
      chart = sorted.slice(0, 6).map(r => ({
        n: String(r[0]).trim().slice(0, 18) || "—",
        a: typeof r[firstNumIdx] === "number" ? Math.round(r[firstNumIdx] / 1000) : 0,
      })).filter(d => d.a > 0);
      chartType = chart.length > 0 ? "bar" : null;
    }
  }
  return { kpis: { k1, k2, k3 }, chart, chartType, warnings };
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
const btnPrimary={background:`linear-gradient(135deg,${T.accent},#4a6a90)`,border:"none",borderRadius:10,padding:"10px 20px",color:"#fff",fontSize:13,fontWeight:600,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:6,fontFamily:"'DM Sans',sans-serif",transition:"all 0.2s"};
const btnSecondary={background:"rgba(130,160,200,0.06)",border:`1px solid ${T.border}`,borderRadius:10,padding:"8px 16px",color:T.accentLight,fontSize:13,fontWeight:500,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:6,fontFamily:"'DM Sans',sans-serif"};
const iconBtn={background:"rgba(130,160,200,0.06)",border:`1px solid ${T.border}`,borderRadius:6,padding:6,cursor:"pointer",color:T.textMuted,display:"inline-flex",alignItems:"center"};
const thStyle={padding:"14px 12px",textAlign:"right",color:T.textMuted,fontWeight:600,fontSize:12,textTransform:"uppercase",letterSpacing:"0.04em",whiteSpace:"nowrap"};
const tdNum={padding:"12px 12px",textAlign:"right",fontVariantNumeric:"tabular-nums",fontFamily:"'DM Mono','JetBrains Mono',monospace",fontSize:13};
const chartTT={backgroundColor:T.tooltip,border:`1px solid ${T.border}`,borderRadius:10,padding:"10px 14px",fontSize:12,color:"#ffffff"};
const cardBase={background:T.bgCard,border:`1px solid ${T.border}`,borderRadius:16,padding:24,transition:"all 0.3s ease"};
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
  const { result: ai, loading: aiLoading, ts: aiTs, analyze: runAI } = useAIAnalysis(file);

  const handleExpand = () => { setExpanded(!expanded); if (!expanded && !ai) runAI(); };

  const CTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (<div style={{ ...chartTT }}><div style={{ fontWeight: 600, marginBottom: 4, color: "#ffffff" }}>{label || payload[0]?.name}</div>
      {payload.map((pp, i) => (<div key={i} style={{ color: "#ffffff", fontSize: 11 }}>{pp.name}: {pp.value?.toLocaleString()}</div>))}</div>);
  };

  const renderChart = () => {
    if (!hasChart || file.status === "error") return null;
    const d = p.chart;
    if (p.chartType === "area") {
      return (<ResponsiveContainer width="100%" height={120}><AreaChart data={d}><CartesianGrid strokeDasharray="3 3" stroke={T.borderLight} />
        <XAxis dataKey="n" tick={{ fill: T.textDim, fontSize: 9 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: T.textDim, fontSize: 9 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CTooltip />} />
        <Area type="monotone" dataKey="a" name="Значение" stroke={T.success} fill={`${T.success}22`} strokeWidth={2} />
      </AreaChart></ResponsiveContainer>);
    }
    if (p.chartType === "bar") {
      return (<ResponsiveContainer width="100%" height={120}><BarChart data={d}><CartesianGrid strokeDasharray="3 3" stroke={T.borderLight} />
        <XAxis dataKey="n" tick={{ fill: T.textDim, fontSize: 8 }} axisLine={false} tickLine={false} interval={0} angle={-20} />
        <YAxis tick={{ fill: T.textDim, fontSize: 9 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CTooltip />} />
        <Bar dataKey="a" name="Значение" fill={color} radius={[3,3,0,0]} opacity={0.8} />
      </BarChart></ResponsiveContainer>);
    }
    if (p.chartType === "pie") {
      return (<ResponsiveContainer width="100%" height={120}><PieChart><Pie data={d} cx="50%" cy="50%" innerRadius={30} outerRadius={50} paddingAngle={3} dataKey="v">
        {d.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}</Pie>
        <Tooltip content={<CTooltip />} /></PieChart></ResponsiveContainer>);
    }
    return null;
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
        {renderChart()}
        {p?.type && <div style={{ marginTop: 6, fontSize: 9, color: T.textDim, display:"flex", alignItems:"center", gap:4 }}>
          <Zap size={8}/> Автоопределено: <span style={{ color: color, fontWeight: 600 }}>{p.type}</span> · {p.rowCount} строк
        </div>}
      </div>

      {/* Analytics toggle */}
      {file.status !== "error" && (
        <button onClick={handleExpand} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 20px",
          background: expanded ? stBg : "rgba(104,137,180,0.04)", border: "none", borderTop: `1px solid ${T.borderLight}`, cursor: "pointer", transition: "all 0.2s" }}>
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

/* ══════════════════ DASHBOARD ══════════════════ */
const Dashboard = ({ uploadedFiles }) => {
  const hasFiles = uploadedFiles.length > 0;
  const ok = uploadedFiles.filter(f => f.status !== "error").length;
  const exportPDF = () => { const html = buildReportHTML(uploadedFiles); const w = window.open("","_blank","width=1100,height=800"); if (!w) return; w.document.write(html); w.document.close(); setTimeout(() => { w.focus(); w.print(); }, 500); };
  const saveReport = async () => { const html = buildReportHTML(uploadedFiles); const blob = new Blob([html],{type:"text/html;charset=utf-8"});
    if (window.showSaveFilePicker) { try { const h = await window.showSaveFilePicker({suggestedName:`Отчёт_${new Date().toISOString().slice(0,10)}.html`,types:[{description:"HTML",accept:{"text/html":[".html"]}}]}); const w = await h.createWritable(); await w.write(blob); await w.close(); return; } catch(e) { if(e.name==="AbortError") return; }}
    const u = URL.createObjectURL(blob); const a = document.createElement("a"); a.href=u; a.download=`Отчёт_${new Date().toISOString().slice(0,10)}.html`; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(u); };

  if (!hasFiles) return (<div><SectionHeader title="Дашборд" subtitle="Финансовая аналитика"/>
    <div style={{...cardBase,display:"flex",flexDirection:"column",alignItems:"center",padding:"70px 40px",textAlign:"center"}}>
      <div style={{width:72,height:72,borderRadius:18,background:T.accentDim,border:`1px solid ${T.accent}30`,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:20}}>
        <Database size={32} color={T.accent} style={{opacity:0.5}}/></div>
      <div style={{fontSize:18,fontWeight:700,color:T.text,marginBottom:8}}>Данные не загружены</div>
      <div style={{fontSize:13,color:T.textMuted,maxWidth:440,lineHeight:1.6,marginBottom:28}}>Загрузите выгрузки из 1С — тип документа, период и показатели определятся автоматически из содержимого файла.</div>
      <div style={{fontSize:12,color:T.textDim}}>XLSX · XLS · CSV · XML · JSON · PDF · ZIP</div></div></div>);

  return (<div><SectionHeader title="Дашборд" subtitle={`${ok} из ${uploadedFiles.length} файлов · типы и данные определены автоматически`}
    actions={<><button onClick={exportPDF} style={{...btnPrimary,gap:7,background:"linear-gradient(135deg,#c47070,#a05050)"}}><FileDown size={14}/> Экспорт PDF</button>
      <button onClick={saveReport} style={{...btnPrimary,gap:7}}><Download size={14}/> Сохранить отчёт</button></>}/>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(min(100%,420px),1fr))",gap:14}}>
      {uploadedFiles.map((f,i) => <FileWidget key={f.id||i} file={f}/>)}
    </div></div>);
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
        <button key={t.k} onClick={()=>setTab(t.k)} style={{...btnSecondary,background:tab===t.k?T.accentDim:"rgba(130,160,200,0.06)",borderColor:tab===t.k?T.accent:T.border,color:tab===t.k?T.accent:T.textMuted}}><t.i size={13}/> {t.l}</button>))}</div>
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

/* ══════════════════ APP ══════════════════ */
const navItems = [{key:"dashboard",label:"Дашборд",icon:Home},{key:"upload",label:"Загрузка",icon:Upload},{key:"settings",label:"Настройки",icon:Settings}];
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const renderPage = () => { switch(page) { case "dashboard": return <Dashboard uploadedFiles={uploadedFiles}/>; case "upload": return <UploadPage uploadedFiles={uploadedFiles} setUploadedFiles={setUploadedFiles}/>; case "settings": return <SettingsPage/>; default: return <Dashboard uploadedFiles={uploadedFiles}/>; }};
  return (
    <div style={{minHeight:"100vh",width:"100vw",background:T.bg,color:T.text,fontFamily:"'DM Sans','Segoe UI',sans-serif",display:"flex",overflow:"hidden"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=DM+Mono:wght@300;400;500&display=swap');
        @keyframes spin{to{transform:rotate(360deg)}}@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        *{box-sizing:border-box;margin:0}html,body{margin:0;padding:0;overflow-x:hidden}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(104,137,180,0.15);border-radius:3px}
        select option{background:${T.tooltip};color:${T.text}}
        .recharts-tooltip-item{color:#ffffff !important}.recharts-tooltip-label{color:#ffffff !important}
      `}</style>
      <aside style={{width:sidebarOpen?210:52,minHeight:"100vh",background:T.sidebar,borderRight:`1px solid ${T.border}`,transition:"width 0.3s",overflow:"hidden",display:"flex",flexDirection:"column",flexShrink:0,position:"sticky",top:0,height:"100vh"}}>
        <div style={{padding:sidebarOpen?"18px 14px":"18px 8px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:10,justifyContent:sidebarOpen?"flex-start":"center"}}>
          <div style={{width:30,height:30,borderRadius:8,background:`linear-gradient(135deg,${T.accent},#4a6a90)`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><BarChart3 size={14} color="#fff"/></div>
          {sidebarOpen&&<div><div style={{fontSize:13,fontWeight:700,color:T.text}}>FinAnalytics</div><div style={{fontSize:9,color:T.textDim,letterSpacing:"0.06em",textTransform:"uppercase"}}>CEO Platform</div></div>}</div>
        <nav style={{flex:1,padding:"10px 5px"}}>
          {navItems.map(item=>{const isA=page===item.key;return(
            <button key={item.key} onClick={()=>setPage(item.key)} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:sidebarOpen?"8px 12px":"8px",justifyContent:sidebarOpen?"flex-start":"center",
              background:isA?T.accentDim:"transparent",border:isA?`1px solid ${T.accent}30`:"1px solid transparent",borderRadius:8,cursor:"pointer",marginBottom:2,transition:"all 0.2s",color:isA?T.accent:T.textMuted}}>
              <item.icon size={15}/>{sidebarOpen&&<span style={{fontSize:12,fontWeight:isA?600:400}}>{item.label}</span>}</button>);})}
          {sidebarOpen&&uploadedFiles.length>0&&(<div style={{margin:"10px 5px 0",padding:"9px 11px",background:T.accentGlow,border:`1px solid ${T.accent}18`,borderRadius:8}}>
            <div style={{fontSize:10,color:T.textDim}}>Файлов</div><div style={{fontSize:17,fontWeight:700,color:T.accent}}>{uploadedFiles.length}</div></div>)}</nav>
        <div style={{padding:"10px 8px",borderTop:`1px solid ${T.border}`}}><button onClick={()=>setSidebarOpen(!sidebarOpen)} style={{width:"100%",background:"none",border:"none",cursor:"pointer",padding:5,display:"flex",alignItems:"center",justifyContent:"center",color:T.textMuted}}>
          {sidebarOpen?<ChevronLeft size={14}/>:<ChevronRight size={14}/>}</button></div></aside>
      <main style={{flex:1,display:"flex",flexDirection:"column",minWidth:0,maxWidth:"100%"}}>
        <header style={{height:48,padding:"0 16px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",background:T.header,position:"sticky",top:0,zIndex:10,backdropFilter:"blur(12px)",flexShrink:0}}>
          <span style={{fontSize:12,color:T.textMuted}}>{navItems.find(n=>n.key===page)?.label}</span>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <button style={{...iconBtn,position:"relative"}}><Bell size={13}/></button>
            <div style={{display:"flex",alignItems:"center",gap:7}}>
              <div style={{width:26,height:26,borderRadius:6,background:`linear-gradient(135deg,${T.accent},#4a6a90)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:"#fff"}}>БИ</div>
              <div><div style={{fontSize:11,color:T.text,fontWeight:600}}>Бубнов И.В.</div><div style={{fontSize:9,color:T.textDim}}>CEO</div></div></div></div></header>
        <div style={{padding:"14px 10px",flex:1,animation:"fadeIn 0.3s ease",overflowY:"auto"}}>{renderPage()}</div>
      </main>
    </div>);
}
