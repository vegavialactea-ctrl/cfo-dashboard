import { BookOpen, Layers, Landmark, Package, Hash, GitBranch, CircleDot, TrendingUp, Users, FileBarChart, Receipt, FileText, Database, BarChart3 } from "lucide-react";

export const T = {
  bg: "#F5F7FA", bgCard: "#FFFFFF", bgCardHover: "#F0F4F8",
  border: "#E2E8F0", borderLight: "#EDF2F7",
  accent: "#0EA5A4", accentLight: "#5EEAD4", accentDim: "rgba(14,165,164,0.10)", accentGlow: "rgba(14,165,164,0.05)",
  text: "#0F172A", textMuted: "#475569", textDim: "#94A3B8",
  success: "#22C55E", successBg: "rgba(34,197,94,0.10)",
  warning: "#F59E0B", warningBg: "rgba(245,158,11,0.10)",
  error: "#EF4444", errorBg: "rgba(239,68,68,0.08)",
  sidebar: "#0F172A", sidebarText: "#CBD5E1", header: "rgba(255,255,255,0.92)", tooltip: "#FFFFFF",
  risk: "#EF4444", riskBg: "rgba(239,68,68,0.07)",
  norm: "#22C55E", normBg: "rgba(34,197,94,0.07)",
  caution: "#F59E0B", cautionBg: "rgba(245,158,11,0.07)",
  colFact: "#0F172A",
  colShare: "#475569",
  colPlan: "#0EA5A4",
  colDelta: "#D97706",
  colGrowth: "#22C55E",
  colPeople: "#8B5CF6",
  colWeek: "#0891B2",
  colDay: "#C026D3",
  colFixed: "#F59E0B",
  colExcluded: "#EF4444",
  planBg: "linear-gradient(165deg, #F0F4F8 0%, #F5F7FA 40%, #EDF2F7 100%)",
  planCard: "#FFFFFF", planBorder: "#E2E8F0",
  sumBg: "linear-gradient(145deg, #F0FDFA 0%, #CCFBF1 40%, #D1FAE5 100%)",
  sumText: "#0F172A", sumMuted: "#475569", sumAccent: "#0F766E",
  btnCalc: "linear-gradient(135deg,#0EA5A4,#0F766E)",
  btnPeople: "linear-gradient(135deg,#22C55E,#16A34A)",
  btnPeopleEmpty: "linear-gradient(135deg,#64748B,#475569)",
  btnExport: "linear-gradient(135deg,#EF4444,#DC2626)",
  btnSummary: "linear-gradient(135deg,#64748B,#475569)",
  btnSave: "linear-gradient(135deg,#0EA5A4,#0F766E)",
};

export const TYPE_META = {
  "ОСВ": { icon: BookOpen, color: "#6889b4" }, "ОСВ по сч.20": { icon: Layers, color: "#7e80b4" },
  "Обороты сч.51": { icon: Landmark, color: "#6e8cc9" }, "Обороты сч.55": { icon: Landmark, color: "#5e9cc9" },
  "Обороты сч.60": { icon: Package, color: "#b49a6e" }, "Обороты сч.62": { icon: Receipt, color: "#82b47e" },
  "Обороты сч.68": { icon: Hash, color: "#b47e8e" }, "Обороты сч.69": { icon: Hash, color: "#9e7eb4" },
  "Обороты сч.76": { icon: GitBranch, color: "#8e7eb4" }, "Анализ сч.01": { icon: CircleDot, color: "#6eb4a0" },
  "Анализ ДДС": { icon: TrendingUp, color: "#5ea0c9" },
  "Субконто Контрагенты": { icon: Users, color: "#b4907e" }, "Субконто Статьи затрат": { icon: FileBarChart, color: "#b47e7e" },
  "Банк": { icon: Landmark, color: "#7e8eb4" }, "Реализации": { icon: TrendingUp, color: "#7eb48e" },
  "Покупки": { icon: Package, color: "#b4a07e" }, "Зарплата": { icon: Users, color: "#b47ea0" },
  "Справочники": { icon: Database, color: "#6eaab4" }, "Бюджет": { icon: FileBarChart, color: "#b4b07e" },
  "ДЗ/КЗ": { icon: Receipt, color: "#b47e7e" },
  "Продажи по контрагентам": { icon: BarChart3, color: "#5ea0c9" },
  "Прочее": { icon: FileText, color: "#7a6e5e" },
};

export const PIE_COLORS = ["#0EA5A4", "#22C55E", "#F59E0B", "#EF4444", "#8B5CF6", "#0891B2", "#C026D3", "#65A30D"];

export const SALES_METHODOLOGY = `МЕТОДОЛОГИЯ «Анализ продаж по контрагентам» — 8 обязательных шагов.
Пройди КАЖДЫЙ шаг и включи результат в ответ.

ШАГ 1. УПРАВЛЕНЧЕСКИЕ ВОПРОСЫ — сформулируй 2–3 ключевых вопроса к данным.
ШАГ 2. УРОВЕНЬ «ИТОГО» → ДЕТАЛИЗАЦИЯ — анализируй «сверху вниз»: тренд всей выручки, потом по клиентам. Сравни 2–3 последних месяца.
ШАГ 3. ПРАВИЛО 20/80 — выдели клиентов, дающих 80% выручки. Топ-20% анализируй первыми.
ШАГ 4. ДИНАМИКА → ПРИЧИНЫ — резкие скачки ±20–30% м/м. 3–5 крупнейших падений и ростов.
ШАГ 5. ГРУППИРОВКА — растущие / стабильные / падающие / спящие-ушедшие.
ШАГ 6. КОНЦЕНТРАЦИЯ И РИСКИ — доля топ-5, топ-10. Если 40–60%+ на нескольких — зона риска.
ШАГ 7. СОПОСТАВЛЕНИЕ С ЦЕЛЯМИ — каждый % переведи в действия: усилить, ужесточить, допродажи.
ШАГ 8. РЕГУЛЯРНЫЙ ОБЗОР — предложи шаблон «5 ежемесячных вопросов» для топ-10 контрагентов.`;

export const MONTHS_FULL = ["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"];
export const MONTHS_SHORT = ["Янв","Фев","Мар","Апр","Май","Июн","Июл","Авг","Сен","Окт","Ноя","Дек"];

export const fmt = (v) => {
  if (!v && v !== 0) return "—";
  if (Math.abs(v) >= 1e9) return (v / 1e9).toFixed(1) + " млрд ₽";
  if (Math.abs(v) >= 1e6) return (v / 1e6).toFixed(1) + " млн ₽";
  if (Math.abs(v) >= 1e3) return Math.round(v / 1e3).toLocaleString("ru-RU") + " тыс ₽";
  return v.toLocaleString("ru-RU") + " ₽";
};

export const btnPrimary = { background: `linear-gradient(135deg,${T.accent},#0F766E)`, border: "none", borderRadius: 10, padding: "10px 20px", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "'DM Sans',sans-serif", transition: "all 0.2s" };
export const btnSecondary = { background: "rgba(15,23,42,0.03)", border: `1px solid ${T.border}`, borderRadius: 10, padding: "8px 16px", color: T.accent, fontSize: 13, fontWeight: 500, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "'DM Sans',sans-serif" };
export const iconBtn = { background: "#FFFFFF", border: `1px solid ${T.border}`, borderRadius: 6, padding: 6, cursor: "pointer", color: T.textMuted, display: "inline-flex", alignItems: "center" };
export const thStyle = { padding: "14px 12px", textAlign: "right", color: T.textMuted, fontWeight: 600, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.04em", whiteSpace: "nowrap" };
export const tdNum = { padding: "12px 12px", textAlign: "right", fontVariantNumeric: "tabular-nums", fontFamily: "'DM Mono','JetBrains Mono',monospace", fontSize: 13 };
export const chartTT = { backgroundColor: T.tooltip, border: `1px solid ${T.border}`, borderRadius: 10, padding: "10px 14px", fontSize: 12, color: T.text };
export const cardBase = { background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 16, padding: 24, transition: "all 0.3s ease", boxShadow: "0 1px 3px rgba(15,23,42,0.04)" };

export const SectionHeader = ({ title, subtitle, actions }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
    <div>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: T.text, margin: 0, fontFamily: "'DM Sans',sans-serif" }}>{title}</h2>
      {subtitle && <p style={{ fontSize: 13, color: T.textMuted, margin: "4px 0 0" }}>{subtitle}</p>}
    </div>
    {actions && <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{actions}</div>}
  </div>
);
