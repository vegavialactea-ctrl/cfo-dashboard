import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, ComposedChart } from "recharts";
import { Upload, FileSpreadsheet, TrendingUp, TrendingDown, DollarSign, Users, BarChart3, PieChart as PieChartIcon, ArrowUpRight, ArrowDownRight, ChevronDown, ChevronRight, Filter, Download, Search, Settings, LogOut, Bell, Calendar, Building2, FolderOpen, FileText, AlertTriangle, CheckCircle, XCircle, Clock, Eye, Trash2, RotateCcw, ChevronLeft, Home, CreditCard, Wallet, UserCheck, Shield, Menu, X } from "lucide-react";

// ============== MOCK DATA ==============
const MONTHS = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];
const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];

const revenueData = [
  { month: "Янв", revenue: 12500000, cost: 7800000, gross: 4700000, opex: 2100000, profit: 2600000 },
  { month: "Фев", revenue: 13200000, cost: 8100000, gross: 5100000, opex: 2200000, profit: 2900000 },
  { month: "Мар", revenue: 15800000, cost: 9200000, gross: 6600000, opex: 2400000, profit: 4200000 },
  { month: "Апр", revenue: 14100000, cost: 8600000, gross: 5500000, opex: 2300000, profit: 3200000 },
  { month: "Май", revenue: 16500000, cost: 9800000, gross: 6700000, opex: 2500000, profit: 4200000 },
  { month: "Июн", revenue: 18200000, cost: 10500000, gross: 7700000, opex: 2700000, profit: 5000000 },
  { month: "Июл", revenue: 17100000, cost: 10100000, gross: 7000000, opex: 2600000, profit: 4400000 },
  { month: "Авг", revenue: 15900000, cost: 9500000, gross: 6400000, opex: 2400000, profit: 4000000 },
  { month: "Сен", revenue: 19300000, cost: 11200000, gross: 8100000, opex: 2800000, profit: 5300000 },
  { month: "Окт", revenue: 20100000, cost: 11800000, gross: 8300000, opex: 2900000, profit: 5400000 },
  { month: "Ноя", revenue: 21500000, cost: 12500000, gross: 9000000, opex: 3100000, profit: 5900000 },
  { month: "Дек", revenue: 24800000, cost: 14200000, gross: 10600000, opex: 3500000, profit: 7100000 },
];

const cashFlowData = [
  { month: "Янв", inflow: 11800000, outflow: 9500000, net: 2300000, balance: 15300000 },
  { month: "Фев", inflow: 12900000, outflow: 10200000, net: 2700000, balance: 18000000 },
  { month: "Мар", inflow: 15200000, outflow: 11800000, net: 3400000, balance: 21400000 },
  { month: "Апр", inflow: 13500000, outflow: 12100000, net: 1400000, balance: 22800000 },
  { month: "Май", inflow: 16100000, outflow: 11500000, net: 4600000, balance: 27400000 },
  { month: "Июн", inflow: 17800000, outflow: 13200000, net: 4600000, balance: 32000000 },
  { month: "Июл", inflow: 16500000, outflow: 14800000, net: 1700000, balance: 33700000 },
  { month: "Авг", inflow: 15200000, outflow: 12900000, net: 2300000, balance: 36000000 },
  { month: "Сен", inflow: 18900000, outflow: 14100000, net: 4800000, balance: 40800000 },
  { month: "Окт", inflow: 19500000, outflow: 15200000, net: 4300000, balance: 45100000 },
  { month: "Ноя", inflow: 21200000, outflow: 16800000, net: 4400000, balance: 49500000 },
  { month: "Дек", inflow: 24100000, outflow: 18500000, net: 5600000, balance: 55100000 },
];

const expenseCategories = [
  { name: "Зарплата и начисления", value: 42500000, color: "#3b82f6", pct: 38.2 },
  { name: "Аренда и коммунальные", value: 15200000, color: "#8b5cf6", pct: 13.7 },
  { name: "Материалы и сырье", value: 28900000, color: "#06b6d4", pct: 26.0 },
  { name: "Маркетинг и реклама", value: 8700000, color: "#f59e0b", pct: 7.8 },
  { name: "IT и связь", value: 5400000, color: "#10b981", pct: 4.9 },
  { name: "Транспорт и логистика", value: 6800000, color: "#ef4444", pct: 6.1 },
  { name: "Прочие расходы", value: 3700000, color: "#6b7280", pct: 3.3 },
];

const debtorsData = [
  { name: 'ООО "Альфа-Строй"', total: 8500000, current: 3200000, d30: 2800000, d60: 1500000, d90: 1000000, contract: "Д-2024/156", days: 45 },
  { name: 'АО "ТехноПром"', total: 6200000, current: 4100000, d30: 1200000, d60: 600000, d90: 300000, contract: "Д-2024/089", days: 22 },
  { name: 'ИП Петров С.А.', total: 4800000, current: 1500000, d30: 1800000, d60: 900000, d90: 600000, contract: "Д-2023/412", days: 67 },
  { name: 'ООО "МегаТорг"', total: 3900000, current: 2800000, d30: 700000, d60: 300000, d90: 100000, contract: "Д-2024/201", days: 15 },
  { name: 'ЗАО "ИнвестГрупп"', total: 3200000, current: 800000, d30: 900000, d60: 800000, d90: 700000, contract: "Д-2023/378", days: 92 },
  { name: 'ООО "Сибирь-Ресурс"', total: 2700000, current: 1900000, d30: 500000, d60: 200000, d90: 100000, contract: "Д-2024/267", days: 18 },
  { name: 'АО "ЮгСтрой"', total: 2100000, current: 400000, d30: 600000, d60: 500000, d90: 600000, contract: "Д-2023/445", days: 105 },
];

const creditorsData = [
  { name: 'ООО "СтройМатериал"', total: 5600000, current: 3200000, d30: 1400000, d60: 700000, d90: 300000, contract: "П-2024/034", days: 28 },
  { name: 'АО "ЭнергоСнаб"', total: 4100000, current: 2800000, d30: 800000, d60: 300000, d90: 200000, contract: "П-2024/112", days: 19 },
  { name: 'ООО "ТрансЛогистик"', total: 3300000, current: 1500000, d30: 1100000, d60: 500000, d90: 200000, contract: "П-2023/289", days: 42 },
  { name: 'ИП Козлов М.Н.', total: 2800000, current: 2100000, d30: 400000, d60: 200000, d90: 100000, contract: "П-2024/178", days: 12 },
  { name: 'ООО "ОфисСнаб"', total: 1900000, current: 1200000, d30: 400000, d60: 200000, d90: 100000, contract: "П-2024/223", days: 25 },
];

const plData = [
  { item: "Выручка от реализации", jan: 12500, feb: 13200, mar: 15800, apr: 14100, may: 16500, jun: 18200, total: 90300, budget: 88000, level: 0, type: "income" },
  { item: "Выручка от услуг", jan: 3200, feb: 3500, mar: 4100, apr: 3800, may: 4200, jun: 4800, total: 23600, budget: 22000, level: 1, type: "income" },
  { item: "Выручка от товаров", jan: 9300, feb: 9700, mar: 11700, apr: 10300, may: 12300, jun: 13400, total: 66700, budget: 66000, level: 1, type: "income" },
  { item: "Себестоимость", jan: -7800, feb: -8100, mar: -9200, apr: -8600, may: -9800, jun: -10500, total: -54000, budget: -55000, level: 0, type: "cost" },
  { item: "Материалы", jan: -4200, feb: -4400, mar: -5100, apr: -4700, may: -5400, jun: -5800, total: -29600, budget: -30000, level: 1, type: "cost" },
  { item: "Производственный персонал", jan: -2800, feb: -2900, mar: -3100, apr: -3000, may: -3300, jun: -3500, total: -18600, budget: -19000, level: 1, type: "cost" },
  { item: "Прочая себестоимость", jan: -800, feb: -800, mar: -1000, apr: -900, may: -1100, jun: -1200, total: -5800, budget: -6000, level: 1, type: "cost" },
  { item: "ВАЛОВАЯ ПРИБЫЛЬ", jan: 4700, feb: 5100, mar: 6600, apr: 5500, may: 6700, jun: 7700, total: 36300, budget: 33000, level: 0, type: "subtotal" },
  { item: "Операционные расходы", jan: -2100, feb: -2200, mar: -2400, apr: -2300, may: -2500, jun: -2700, total: -14200, budget: -15000, level: 0, type: "opex" },
  { item: "Аренда", jan: -600, feb: -600, mar: -600, apr: -600, may: -650, jun: -650, total: -3700, budget: -3600, level: 1, type: "opex" },
  { item: "Маркетинг", jan: -400, feb: -450, mar: -500, apr: -480, may: -520, jun: -600, total: -2950, budget: -3200, level: 1, type: "opex" },
  { item: "IT и связь", jan: -250, feb: -250, mar: -280, apr: -260, may: -300, jun: -320, total: -1660, budget: -1800, level: 1, type: "opex" },
  { item: "Административные", jan: -850, feb: -900, mar: -1020, apr: -960, may: -1030, jun: -1130, total: -5890, budget: -6400, level: 1, type: "opex" },
  { item: "ОПЕРАЦИОННАЯ ПРИБЫЛЬ", jan: 2600, feb: 2900, mar: 4200, apr: 3200, may: 4200, jun: 5000, total: 22100, budget: 18000, level: 0, type: "subtotal" },
  { item: "Прочие доходы/расходы", jan: -200, feb: -150, mar: -300, apr: -180, may: -250, jun: -320, total: -1400, budget: -1500, level: 0, type: "other" },
  { item: "ЧИСТАЯ ПРИБЫЛЬ", jan: 2400, feb: 2750, mar: 3900, apr: 3020, may: 3950, jun: 4680, total: 20700, budget: 16500, level: 0, type: "net" },
];

const cfoUnits = ["Все ЦФО", "Производство", "Продажи", "Логистика", "Администрация", "IT"];
const projects = ["Все проекты", "Проект А", "Проект Б", "Проект В", "Проект Г"];

const uploadHistory = [
  { id: 1, filename: "2024-10__OSV__OOO_Alfa.xlsx", type: "ОСВ", period: "Октябрь 2024", user: "Иванова А.С.", date: "2024-11-05 14:32", status: "success", rows: 1247, errors: 0, warnings: 3 },
  { id: 2, filename: "2024-10__Bank__OOO_Alfa.csv", type: "Банк", period: "Октябрь 2024", user: "Иванова А.С.", date: "2024-11-05 14:35", status: "success", rows: 856, errors: 0, warnings: 1 },
  { id: 3, filename: "2024-10__Sales__OOO_Alfa.xlsx", type: "Реализации", period: "Октябрь 2024", user: "Петров М.К.", date: "2024-11-05 15:01", status: "success", rows: 432, errors: 0, warnings: 0 },
  { id: 4, filename: "2024-10__Purchases__OOO_Alfa.xlsx", type: "Покупки", period: "Октябрь 2024", user: "Петров М.К.", date: "2024-11-05 15:05", status: "warning", rows: 389, errors: 0, warnings: 12 },
  { id: 5, filename: "2024-10__Salary__OOO_Alfa.xlsx", type: "Зарплата", period: "Октябрь 2024", user: "Иванова А.С.", date: "2024-11-05 15:20", status: "error", rows: 0, errors: 5, warnings: 0 },
  { id: 6, filename: "2024-09__OSV__OOO_Alfa.xlsx", type: "ОСВ", period: "Сентябрь 2024", user: "Иванова А.С.", date: "2024-10-04 11:15", status: "success", rows: 1189, errors: 0, warnings: 2 },
  { id: 7, filename: "2024-09__Bank__OOO_Alfa.csv", type: "Банк", period: "Сентябрь 2024", user: "Иванова А.С.", date: "2024-10-04 11:18", status: "success", rows: 792, errors: 0, warnings: 0 },
];

const budgetFactData = [
  { item: "Выручка", budget: 88000, fact: 90300, delta: 2300, pct: 2.6, responsible: "Продажи" },
  { item: "Себестоимость", budget: 55000, fact: 54000, delta: 1000, pct: 1.8, responsible: "Производство" },
  { item: "ФОТ", budget: 22000, fact: 21500, delta: 500, pct: 2.3, responsible: "HR" },
  { item: "Аренда", budget: 3600, fact: 3700, delta: -100, pct: -2.8, responsible: "Администрация" },
  { item: "Маркетинг", budget: 3200, fact: 2950, delta: 250, pct: 7.8, responsible: "Маркетинг" },
  { item: "IT и связь", budget: 1800, fact: 1660, delta: 140, pct: 7.8, responsible: "IT" },
  { item: "Транспорт", budget: 2500, fact: 2800, delta: -300, pct: -12.0, responsible: "Логистика" },
  { item: "Представительские", budget: 800, fact: 1100, delta: -300, pct: -37.5, responsible: "Администрация" },
  { item: "Прочие расходы", budget: 2100, fact: 1990, delta: 110, pct: 5.2, responsible: "Администрация" },
];

// ============== FORMAT HELPERS ==============
const fmt = (n, suffix = "") => {
  if (n === null || n === undefined) return "—";
  const abs = Math.abs(n);
  if (abs >= 1000000) return (n / 1000000).toFixed(1) + " млн" + suffix;
  if (abs >= 1000) return (n / 1000).toFixed(0) + " тыс" + suffix;
  return n.toLocaleString("ru-RU") + suffix;
};

const fmtK = (n) => {
  if (n === null || n === undefined) return "—";
  return n.toLocaleString("ru-RU");
};

const fmtFull = (n) => {
  if (n === null || n === undefined) return "—";
  return n.toLocaleString("ru-RU") + " ₽";
};

const pctChange = (curr, prev) => {
  if (!prev) return 0;
  return ((curr - prev) / Math.abs(prev) * 100).toFixed(1);
};

// ============== COMPONENTS ==============

const KPICard = ({ title, value, change, changeLabel, icon: Icon, color, subtitle }) => {
  const isPositive = parseFloat(change) >= 0;
  return (
    <div style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: 16,
      padding: "24px 28px",
      position: "relative",
      overflow: "hidden",
      transition: "all 0.3s ease",
    }}
    onMouseEnter={e => {
      e.currentTarget.style.border = `1px solid ${color}33`;
      e.currentTarget.style.background = "rgba(255,255,255,0.05)";
    }}
    onMouseLeave={e => {
      e.currentTarget.style.border = "1px solid rgba(255,255,255,0.06)";
      e.currentTarget.style.background = "rgba(255,255,255,0.03)";
    }}>
      <div style={{ position: "absolute", top: -20, right: -20, width: 100, height: 100, background: `${color}08`, borderRadius: "50%" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
        <span style={{ fontSize: 13, color: "#8892a4", fontWeight: 500, letterSpacing: "0.02em" }}>{title}</span>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={18} color={color} />
        </div>
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: "#e8ecf4", letterSpacing: "-0.02em", marginBottom: 8, fontFamily: "'DM Sans', sans-serif" }}>{value}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{
          display: "inline-flex", alignItems: "center", gap: 3, fontSize: 12, fontWeight: 600, padding: "3px 8px", borderRadius: 6,
          background: isPositive ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.12)",
          color: isPositive ? "#34d399" : "#f87171"
        }}>
          {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {Math.abs(change)}%
        </span>
        <span style={{ fontSize: 12, color: "#5f6b7a" }}>{changeLabel || "vs пред. период"}</span>
      </div>
      {subtitle && <div style={{ fontSize: 12, color: "#5f6b7a", marginTop: 6 }}>{subtitle}</div>}
    </div>
  );
};

const SectionHeader = ({ title, subtitle, actions }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
    <div>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: "#e8ecf4", margin: 0, fontFamily: "'DM Sans', sans-serif" }}>{title}</h2>
      {subtitle && <p style={{ fontSize: 13, color: "#5f6b7a", margin: "4px 0 0" }}>{subtitle}</p>}
    </div>
    {actions && <div style={{ display: "flex", gap: 8 }}>{actions}</div>}
  </div>
);

const FilterBar = ({ filters, onChange, period, onPeriodChange }) => (
  <div style={{
    display: "flex", gap: 12, flexWrap: "wrap", padding: "16px 20px",
    background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 12, marginBottom: 24, alignItems: "center"
  }}>
    <Filter size={16} color="#5f6b7a" />
    <select value={period} onChange={e => onPeriodChange(e.target.value)} style={selectStyle}>
      <option>2024</option><option>H1 2024</option><option>H2 2024</option><option>Q1 2024</option><option>Q2 2024</option><option>Октябрь 2024</option>
    </select>
    {filters.map((f, i) => (
      <select key={i} value={f.value} onChange={e => onChange(f.key, e.target.value)} style={selectStyle}>
        {f.options.map(o => <option key={o}>{o}</option>)}
      </select>
    ))}
    <button style={btnSecondary}><Download size={14} /> Экспорт</button>
  </div>
);

const selectStyle = {
  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 8, padding: "8px 12px", color: "#c8d0dc", fontSize: 13, outline: "none",
  cursor: "pointer", fontFamily: "'DM Sans', sans-serif"
};

const btnPrimary = {
  background: "linear-gradient(135deg, #3b82f6, #2563eb)", border: "none",
  borderRadius: 10, padding: "10px 20px", color: "#fff", fontSize: 13, fontWeight: 600,
  cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6,
  fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s"
};

const btnSecondary = {
  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 10, padding: "8px 16px", color: "#c8d0dc", fontSize: 13, fontWeight: 500,
  cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6,
  fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s"
};

const chartTooltipStyle = {
  backgroundColor: "#1a1f2e", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 10, padding: "12px 16px", fontSize: 12, color: "#c8d0dc",
  boxShadow: "0 8px 32px rgba(0,0,0,0.4)"
};

// ============== PAGES ==============

// ---- DASHBOARD ----
const Dashboard = () => {
  const totalRevenue = revenueData.reduce((s, d) => s + d.revenue, 0);
  const totalProfit = revenueData.reduce((s, d) => s + d.profit, 0);
  const totalCF = cashFlowData[cashFlowData.length - 1].balance;
  const totalDebt = debtorsData.reduce((s, d) => s + d.total, 0);
  const margin = ((totalProfit / totalRevenue) * 100).toFixed(1);

  return (
    <div>
      <SectionHeader title="Дашборд CFO" subtitle="Сводные финансовые показатели за 2024 год" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginBottom: 32 }}>
        <KPICard title="Выручка" value={fmt(totalRevenue)} change="12.4" icon={TrendingUp} color="#3b82f6" subtitle="План: 220 млн ₽" />
        <KPICard title="Чистая прибыль" value={fmt(totalProfit)} change="18.2" icon={DollarSign} color="#10b981" subtitle={`Маржа: ${margin}%`} />
        <KPICard title="Денежные средства" value={fmt(totalCF)} change="24.1" icon={Wallet} color="#8b5cf6" subtitle="Остаток на счетах" />
        <KPICard title="Дебиторская задолж." value={fmt(totalDebt)} change="-5.3" icon={Users} color="#f59e0b" subtitle="Просрочка: 8.2 млн" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24, marginBottom: 32 }}>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#c8d0dc", margin: "0 0 20px", fontFamily: "'DM Sans', sans-serif" }}>Выручка и прибыль по месяцам</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: "#5f6b7a", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#5f6b7a", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => fmt(v)} />
              <Tooltip contentStyle={chartTooltipStyle} formatter={(v) => fmtFull(v)} />
              <Bar dataKey="revenue" name="Выручка" fill="#3b82f6" radius={[4, 4, 0, 0]} opacity={0.8} />
              <Bar dataKey="cost" name="Себестоимость" fill="#6366f1" radius={[4, 4, 0, 0]} opacity={0.4} />
              <Line dataKey="profit" name="Чистая прибыль" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: "#10b981" }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#c8d0dc", margin: "0 0 20px", fontFamily: "'DM Sans', sans-serif" }}>Структура расходов</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={expenseCategories} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {expenseCategories.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={chartTooltipStyle} formatter={(v) => fmtFull(v)} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
            {expenseCategories.slice(0, 5).map((e, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: e.color, flexShrink: 0 }} />
                <span style={{ color: "#8892a4", flex: 1 }}>{e.name}</span>
                <span style={{ color: "#c8d0dc", fontWeight: 600 }}>{e.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#c8d0dc", margin: "0 0 20px", fontFamily: "'DM Sans', sans-serif" }}>Денежный поток</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={cashFlowData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: "#5f6b7a", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#5f6b7a", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => fmt(v)} />
              <Tooltip contentStyle={chartTooltipStyle} formatter={(v) => fmtFull(v)} />
              <Area type="monotone" dataKey="balance" name="Остаток" stroke="#8b5cf6" fill="url(#balGrad)" strokeWidth={2} />
              <defs>
                <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#c8d0dc", margin: "0 0 20px", fontFamily: "'DM Sans', sans-serif" }}>Топ-5 дебиторов</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {debtorsData.slice(0, 5).map((d, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 12, color: "#5f6b7a", width: 20 }}>#{i + 1}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: "#c8d0dc", fontWeight: 500 }}>{d.name}</div>
                  <div style={{ fontSize: 11, color: "#5f6b7a" }}>{d.contract}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 14, color: "#e8ecf4", fontWeight: 600 }}>{fmt(d.total)}</div>
                  <div style={{ fontSize: 11, color: d.days > 60 ? "#f87171" : d.days > 30 ? "#fbbf24" : "#5f6b7a" }}>
                    {d.days > 0 ? `${d.days} дн.` : "в срок"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ---- P&L ----
const PLReport = () => {
  const [expanded, setExpanded] = useState({});
  const [cfo, setCfo] = useState("Все ЦФО");
  const [period, setPeriod] = useState("H1 2024");

  const toggle = (item) => setExpanded(p => ({ ...p, [item]: !p[item] }));

  return (
    <div>
      <SectionHeader title="P&L — Отчёт о прибылях и убытках" subtitle="Управленческий отчёт по периодам" />
      <FilterBar
        period={period} onPeriodChange={setPeriod}
        filters={[
          { key: "cfo", value: cfo, options: cfoUnits },
          { key: "project", value: "Все проекты", options: projects },
        ]}
        onChange={(k, v) => k === "cfo" && setCfo(v)}
      />
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                <th style={{ ...thStyle, width: "28%", textAlign: "left" }}>Статья</th>
                <th style={thStyle}>Янв</th><th style={thStyle}>Фев</th><th style={thStyle}>Мар</th>
                <th style={thStyle}>Апр</th><th style={thStyle}>Май</th><th style={thStyle}>Июн</th>
                <th style={{ ...thStyle, background: "rgba(59,130,246,0.08)" }}>Итого</th>
                <th style={{ ...thStyle, background: "rgba(139,92,246,0.08)" }}>Бюджет</th>
                <th style={{ ...thStyle, background: "rgba(16,185,129,0.08)" }}>Δ%</th>
              </tr>
            </thead>
            <tbody>
              {plData.map((row, i) => {
                const isTotal = row.level === 0;
                const isSub = row.type === "subtotal" || row.type === "net";
                const delta = row.budget ? (((row.total - row.budget) / Math.abs(row.budget)) * 100).toFixed(1) : null;
                const deltaPositive = row.type === "cost" || row.type === "opex" ? parseFloat(delta) <= 0 : parseFloat(delta) >= 0;

                if (row.level === 1 && i > 0) {
                  const parent = plData.slice(0, i).reverse().find(r => r.level === 0);
                  if (parent && !expanded[parent.item]) return null;
                }

                return (
                  <tr key={i} style={{
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    background: isSub ? "rgba(255,255,255,0.03)" : "transparent",
                    cursor: isTotal && !isSub ? "pointer" : "default"
                  }}
                  onClick={() => isTotal && !isSub && toggle(row.item)}>
                    <td style={{
                      padding: "12px 16px", paddingLeft: row.level === 1 ? 40 : 16,
                      fontWeight: isTotal ? 700 : 400,
                      color: isSub ? "#e8ecf4" : isTotal ? "#c8d0dc" : "#8892a4",
                      fontSize: isSub ? 14 : 13,
                      display: "flex", alignItems: "center", gap: 6
                    }}>
                      {isTotal && !isSub && (
                        expanded[row.item] ? <ChevronDown size={14} color="#5f6b7a" /> : <ChevronRight size={14} color="#5f6b7a" />
                      )}
                      {row.item}
                    </td>
                    {["jan", "feb", "mar", "apr", "may", "jun"].map(m => (
                      <td key={m} style={{ ...tdNum, fontWeight: isTotal ? 600 : 400, color: row[m] < 0 ? "#f87171" : "#c8d0dc" }}>
                        {fmtK(row[m])}
                      </td>
                    ))}
                    <td style={{ ...tdNum, fontWeight: 700, color: row.total < 0 ? "#f87171" : "#e8ecf4", background: "rgba(59,130,246,0.04)" }}>
                      {fmtK(row.total)}
                    </td>
                    <td style={{ ...tdNum, color: "#8892a4", background: "rgba(139,92,246,0.04)" }}>
                      {row.budget ? fmtK(row.budget) : "—"}
                    </td>
                    <td style={{
                      ...tdNum,
                      background: "rgba(16,185,129,0.04)",
                      color: delta ? (deltaPositive ? "#34d399" : "#f87171") : "#5f6b7a",
                      fontWeight: 600
                    }}>
                      {delta ? `${delta > 0 ? "+" : ""}${delta}%` : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const thStyle = {
  padding: "14px 12px", textAlign: "right", color: "#5f6b7a", fontWeight: 600, fontSize: 12,
  textTransform: "uppercase", letterSpacing: "0.04em", whiteSpace: "nowrap"
};

const tdNum = {
  padding: "12px 12px", textAlign: "right", fontVariantNumeric: "tabular-nums",
  fontFamily: "'DM Mono', 'JetBrains Mono', monospace", fontSize: 13
};

// ---- CASH FLOW ----
const CashFlowReport = () => {
  const [period, setPeriod] = useState("2024");

  const ddsItems = [
    { item: "ОПЕРАЦИОННАЯ ДЕЯТЕЛЬНОСТЬ", level: 0, type: "header" },
    { item: "Поступления от покупателей", values: [11200, 12300, 14500, 12800, 15400, 17000], level: 1, type: "inflow" },
    { item: "Прочие поступления", values: [600, 600, 700, 700, 700, 800], level: 1, type: "inflow" },
    { item: "Оплата поставщикам", values: [-5200, -5600, -6500, -6800, -6200, -7100], level: 1, type: "outflow" },
    { item: "Зарплата", values: [-2800, -2900, -3100, -3000, -3100, -3500], level: 1, type: "outflow" },
    { item: "Налоги", values: [-800, -900, -1100, -1000, -1200, -1300], level: 1, type: "outflow" },
    { item: "Прочие операционные", values: [-700, -800, -1100, -1300, -1000, -1300], level: 1, type: "outflow" },
    { item: "Итого операционный CF", values: [2300, 2700, 3400, 1400, 4600, 4600], level: 0, type: "subtotal" },
    { item: "ИНВЕСТИЦИОННАЯ ДЕЯТЕЛЬНОСТЬ", level: 0, type: "header" },
    { item: "Приобретение ОС", values: [0, 0, -500, 0, -800, 0], level: 1, type: "outflow" },
    { item: "Продажа ОС", values: [0, 0, 0, 200, 0, 0], level: 1, type: "inflow" },
    { item: "Итого инвестиционный CF", values: [0, 0, -500, 200, -800, 0], level: 0, type: "subtotal" },
    { item: "ФИНАНСОВАЯ ДЕЯТЕЛЬНОСТЬ", level: 0, type: "header" },
    { item: "Получение кредитов", values: [0, 0, 5000, 0, 0, 0], level: 1, type: "inflow" },
    { item: "Погашение кредитов", values: [-500, -500, -500, -500, -500, -500], level: 1, type: "outflow" },
    { item: "Проценты", values: [-200, -200, -250, -250, -250, -250], level: 1, type: "outflow" },
    { item: "Итого финансовый CF", values: [-700, -700, 4250, -750, -750, -750], level: 0, type: "subtotal" },
    { item: "ЧИСТЫЙ ДЕНЕЖНЫЙ ПОТОК", values: [1600, 2000, 7150, 850, 3050, 3850], level: 0, type: "net" },
  ];

  return (
    <div>
      <SectionHeader title="Cash Flow — Отчёт о движении денежных средств" subtitle="Прямой метод, по статьям ДДС" />
      <FilterBar period={period} onPeriodChange={setPeriod} filters={[]} onChange={() => { }} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#c8d0dc", margin: "0 0 20px" }}>Поступления vs Списания</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={cashFlowData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: "#5f6b7a", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#5f6b7a", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => fmt(v)} />
              <Tooltip contentStyle={chartTooltipStyle} formatter={v => fmtFull(v)} />
              <Bar dataKey="inflow" name="Поступления" fill="#10b981" radius={[4, 4, 0, 0]} opacity={0.8} />
              <Bar dataKey="outflow" name="Списания" fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.6} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#c8d0dc", margin: "0 0 20px" }}>Чистый CF и остаток</h3>
          <ResponsiveContainer width="100%" height={250}>
            <ComposedChart data={cashFlowData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: "#5f6b7a", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={{ fill: "#5f6b7a", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => fmt(v)} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: "#5f6b7a", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => fmt(v)} />
              <Tooltip contentStyle={chartTooltipStyle} formatter={v => fmtFull(v)} />
              <Bar yAxisId="left" dataKey="net" name="Чистый CF" fill="#3b82f6" radius={[4, 4, 0, 0]} opacity={0.7} />
              <Line yAxisId="right" dataKey="balance" name="Остаток" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4, fill: "#f59e0b" }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                <th style={{ ...thStyle, textAlign: "left", width: "30%" }}>Статья ДДС</th>
                <th style={thStyle}>Янв</th><th style={thStyle}>Фев</th><th style={thStyle}>Мар</th>
                <th style={thStyle}>Апр</th><th style={thStyle}>Май</th><th style={thStyle}>Июн</th>
                <th style={{ ...thStyle, background: "rgba(59,130,246,0.08)" }}>Итого</th>
              </tr>
            </thead>
            <tbody>
              {ddsItems.map((row, i) => {
                const isHeader = row.type === "header";
                const isSubtotal = row.type === "subtotal" || row.type === "net";
                const total = row.values ? row.values.reduce((s, v) => s + v, 0) : null;
                return (
                  <tr key={i} style={{
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    background: isHeader ? "rgba(255,255,255,0.02)" : isSubtotal ? "rgba(255,255,255,0.04)" : "transparent"
                  }}>
                    <td style={{
                      padding: "12px 16px", paddingLeft: row.level === 1 ? 32 : 16,
                      fontWeight: isHeader || isSubtotal ? 700 : 400,
                      color: isHeader ? "#8b5cf6" : isSubtotal ? "#e8ecf4" : "#8892a4",
                      fontSize: isHeader ? 12 : 13,
                      letterSpacing: isHeader ? "0.05em" : "0",
                      textTransform: isHeader ? "uppercase" : "none"
                    }}>
                      {row.item}
                    </td>
                    {(row.values || [null, null, null, null, null, null]).map((v, j) => (
                      <td key={j} style={{ ...tdNum, fontWeight: isSubtotal ? 600 : 400, color: v === null ? "transparent" : v < 0 ? "#f87171" : "#c8d0dc" }}>
                        {v !== null ? fmtK(v) : ""}
                      </td>
                    ))}
                    <td style={{ ...tdNum, fontWeight: 700, color: total === null ? "transparent" : total < 0 ? "#f87171" : "#e8ecf4", background: "rgba(59,130,246,0.04)" }}>
                      {total !== null ? fmtK(total) : ""}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ---- AR/AP AGING ----
const DebtReport = () => {
  const [tab, setTab] = useState("debtors");
  const data = tab === "debtors" ? debtorsData : creditorsData;
  const totalCurrent = data.reduce((s, d) => s + d.current, 0);
  const total30 = data.reduce((s, d) => s + d.d30, 0);
  const total60 = data.reduce((s, d) => s + d.d60, 0);
  const total90 = data.reduce((s, d) => s + d.d90, 0);
  const totalAll = data.reduce((s, d) => s + d.total, 0);

  const agingChart = [
    { name: "0-30 дней", value: totalCurrent, fill: "#10b981" },
    { name: "31-60 дней", value: total30, fill: "#f59e0b" },
    { name: "61-90 дней", value: total60, fill: "#f97316" },
    { name: "90+ дней", value: total90, fill: "#ef4444" },
  ];

  return (
    <div>
      <SectionHeader title="Дебиторская и кредиторская задолженность" subtitle="Aging-анализ и реестр контрагентов" />

      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {[{ key: "debtors", label: "Дебиторка (нам должны)" }, { key: "creditors", label: "Кредиторка (мы должны)" }].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            ...btnSecondary,
            background: tab === t.key ? "rgba(59,130,246,0.15)" : "rgba(255,255,255,0.05)",
            borderColor: tab === t.key ? "#3b82f6" : "rgba(255,255,255,0.1)",
            color: tab === t.key ? "#60a5fa" : "#8892a4"
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
        {agingChart.map((a, i) => (
          <div key={i} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12, padding: "16px 20px" }}>
            <div style={{ fontSize: 12, color: "#5f6b7a", marginBottom: 8 }}>{a.name}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: a.fill, fontFamily: "'DM Sans', sans-serif" }}>{fmt(a.value)}</div>
            <div style={{ fontSize: 12, color: "#5f6b7a", marginTop: 4 }}>{((a.value / totalAll) * 100).toFixed(1)}% от общей</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#c8d0dc", margin: "0 0 20px" }}>Aging-структура</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={agingChart} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis type="number" tick={{ fill: "#5f6b7a", fontSize: 11 }} tickFormatter={v => fmt(v)} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#8892a4", fontSize: 12 }} width={90} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={chartTooltipStyle} formatter={v => fmtFull(v)} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {agingChart.map((e, i) => <Cell key={i} fill={e.fill} opacity={0.8} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#c8d0dc", margin: "0 0 20px" }}>По контрагентам</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.slice(0, 5)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis type="number" tick={{ fill: "#5f6b7a", fontSize: 11 }} tickFormatter={v => fmt(v)} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#8892a4", fontSize: 11 }} width={120} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={chartTooltipStyle} formatter={v => fmtFull(v)} />
              <Bar dataKey="current" name="0-30 дн" stackId="a" fill="#10b981" />
              <Bar dataKey="d30" name="31-60 дн" stackId="a" fill="#f59e0b" />
              <Bar dataKey="d60" name="61-90 дн" stackId="a" fill="#f97316" />
              <Bar dataKey="d90" name="90+ дн" stackId="a" fill="#ef4444" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
              <th style={{ ...thStyle, textAlign: "left" }}>Контрагент</th>
              <th style={{ ...thStyle, textAlign: "left" }}>Договор</th>
              <th style={thStyle}>Всего</th>
              <th style={{ ...thStyle, color: "#10b981" }}>0-30</th>
              <th style={{ ...thStyle, color: "#f59e0b" }}>31-60</th>
              <th style={{ ...thStyle, color: "#f97316" }}>61-90</th>
              <th style={{ ...thStyle, color: "#ef4444" }}>90+</th>
              <th style={thStyle}>Просрочка</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", cursor: "pointer" }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <td style={{ padding: "12px 16px", color: "#c8d0dc", fontWeight: 500 }}>{d.name}</td>
                <td style={{ padding: "12px 16px", color: "#5f6b7a", fontFamily: "'DM Mono', monospace", fontSize: 12 }}>{d.contract}</td>
                <td style={{ ...tdNum, fontWeight: 600, color: "#e8ecf4" }}>{fmt(d.total)}</td>
                <td style={{ ...tdNum, color: "#10b981" }}>{fmt(d.current)}</td>
                <td style={{ ...tdNum, color: "#f59e0b" }}>{fmt(d.d30)}</td>
                <td style={{ ...tdNum, color: "#f97316" }}>{fmt(d.d60)}</td>
                <td style={{ ...tdNum, color: "#ef4444" }}>{fmt(d.d90)}</td>
                <td style={{ padding: "12px 16px", textAlign: "right" }}>
                  <span style={{
                    fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 6,
                    background: d.days > 60 ? "rgba(239,68,68,0.12)" : d.days > 30 ? "rgba(251,191,36,0.12)" : "rgba(16,185,129,0.12)",
                    color: d.days > 60 ? "#f87171" : d.days > 30 ? "#fbbf24" : "#34d399"
                  }}>
                    {d.days} дн.
                  </span>
                </td>
              </tr>
            ))}
            <tr style={{ background: "rgba(255,255,255,0.04)", borderTop: "2px solid rgba(255,255,255,0.1)" }}>
              <td style={{ padding: "14px 16px", fontWeight: 700, color: "#e8ecf4" }} colSpan={2}>ИТОГО</td>
              <td style={{ ...tdNum, fontWeight: 700, color: "#e8ecf4" }}>{fmt(totalAll)}</td>
              <td style={{ ...tdNum, fontWeight: 600, color: "#10b981" }}>{fmt(totalCurrent)}</td>
              <td style={{ ...tdNum, fontWeight: 600, color: "#f59e0b" }}>{fmt(total30)}</td>
              <td style={{ ...tdNum, fontWeight: 600, color: "#f97316" }}>{fmt(total60)}</td>
              <td style={{ ...tdNum, fontWeight: 600, color: "#ef4444" }}>{fmt(total90)}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ---- BUDGET vs FACT ----
const BudgetFact = () => {
  const [period, setPeriod] = useState("H1 2024");
  return (
    <div>
      <SectionHeader title="Бюджет / Факт" subtitle="Анализ отклонений от бюджета" />
      <FilterBar period={period} onPeriodChange={setPeriod} filters={[{ key: "cfo", value: "Все ЦФО", options: cfoUnits }]} onChange={() => { }} />

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24, marginBottom: 32 }}>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#c8d0dc", margin: "0 0 20px" }}>Бюджет vs Факт по статьям (тыс. ₽)</h3>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={budgetFactData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis type="number" tick={{ fill: "#5f6b7a", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="item" tick={{ fill: "#8892a4", fontSize: 12 }} width={140} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Legend />
              <Bar dataKey="budget" name="Бюджет" fill="#6366f1" opacity={0.4} radius={[0, 4, 4, 0]} />
              <Bar dataKey="fact" name="Факт" fill="#3b82f6" opacity={0.8} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: "#c8d0dc", margin: "0 0 20px" }}>Ключевые отклонения</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {budgetFactData.filter(d => Math.abs(d.pct) > 5).sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct)).map((d, i) => (
              <div key={i} style={{ padding: "12px 16px", borderRadius: 10, background: d.pct < 0 ? "rgba(239,68,68,0.06)" : "rgba(16,185,129,0.06)", border: `1px solid ${d.pct < 0 ? "rgba(239,68,68,0.15)" : "rgba(16,185,129,0.15)"}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 13, color: "#c8d0dc", fontWeight: 500 }}>{d.item}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: d.pct < 0 ? "#f87171" : "#34d399" }}>{d.pct > 0 ? "+" : ""}{d.pct}%</span>
                </div>
                <div style={{ fontSize: 12, color: "#5f6b7a" }}>ЦФО: {d.responsible} · Δ {d.delta > 0 ? "+" : ""}{fmtK(d.delta)} тыс.</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
              <th style={{ ...thStyle, textAlign: "left" }}>Статья</th>
              <th style={thStyle}>Бюджет</th>
              <th style={thStyle}>Факт</th>
              <th style={thStyle}>Отклонение</th>
              <th style={thStyle}>Δ%</th>
              <th style={{ ...thStyle, textAlign: "left" }}>Ответственный</th>
            </tr>
          </thead>
          <tbody>
            {budgetFactData.map((d, i) => (
              <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <td style={{ padding: "12px 16px", color: "#c8d0dc", fontWeight: 500 }}>{d.item}</td>
                <td style={{ ...tdNum, color: "#8892a4" }}>{fmtK(d.budget)}</td>
                <td style={{ ...tdNum, color: "#c8d0dc", fontWeight: 600 }}>{fmtK(d.fact)}</td>
                <td style={{ ...tdNum, color: d.delta < 0 ? "#f87171" : "#34d399", fontWeight: 600 }}>
                  {d.delta > 0 ? "+" : ""}{fmtK(d.delta)}
                </td>
                <td style={{ ...tdNum }}>
                  <span style={{
                    fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 6,
                    background: d.pct < 0 ? "rgba(239,68,68,0.12)" : "rgba(16,185,129,0.12)",
                    color: d.pct < 0 ? "#f87171" : "#34d399"
                  }}>
                    {d.pct > 0 ? "+" : ""}{d.pct}%
                  </span>
                </td>
                <td style={{ padding: "12px 16px", color: "#5f6b7a", fontSize: 12 }}>{d.responsible}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ---- UPLOAD PAGE ----
const UploadPage = () => {
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState([]);
  const [importing, setImporting] = useState(false);
  const [importDone, setImportDone] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState("Ноябрь 2024");
  const [selectedType, setSelectedType] = useState("auto");
  const fileInputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer?.files || []);
    if (dropped.length) setFiles(prev => [...prev, ...dropped.map(f => ({ name: f.name, size: f.size, type: guessType(f.name) }))]);
  };

  const guessType = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes("osv") || lower.includes("осв")) return "ОСВ";
    if (lower.includes("bank") || lower.includes("банк")) return "Банк";
    if (lower.includes("sale") || lower.includes("реализ")) return "Реализации";
    if (lower.includes("purchase") || lower.includes("покупк")) return "Покупки";
    if (lower.includes("salary") || lower.includes("зарплат")) return "Зарплата";
    return "Не определено";
  };

  const simulateImport = () => {
    setImporting(true);
    setTimeout(() => {
      setImporting(false);
      setImportDone(true);
    }, 2500);
  };

  const removeFile = (i) => setFiles(prev => prev.filter((_, idx) => idx !== i));

  return (
    <div>
      <SectionHeader title="Загрузка данных" subtitle="Импорт выгрузок из 1С" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <div>
          <label style={{ fontSize: 13, color: "#5f6b7a", marginBottom: 6, display: "block" }}>Период</label>
          <select value={selectedPeriod} onChange={e => setSelectedPeriod(e.target.value)} style={{ ...selectStyle, width: "100%" }}>
            <option>Ноябрь 2024</option><option>Октябрь 2024</option><option>Сентябрь 2024</option>
            <option>Q3 2024</option><option>Q4 2024</option><option>2024</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize: 13, color: "#5f6b7a", marginBottom: 6, display: "block" }}>Тип выгрузки</label>
          <select value={selectedType} onChange={e => setSelectedType(e.target.value)} style={{ ...selectStyle, width: "100%" }}>
            <option value="auto">Авто-определение</option><option>ОСВ</option><option>Банк</option>
            <option>Реализации</option><option>Покупки</option><option>Зарплата</option><option>Справочники</option>
          </select>
        </div>
      </div>

      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !files.length && fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${dragging ? "#3b82f6" : "rgba(255,255,255,0.1)"}`,
          borderRadius: 16, padding: files.length ? 24 : 60,
          textAlign: "center", marginBottom: 24,
          background: dragging ? "rgba(59,130,246,0.05)" : "rgba(255,255,255,0.02)",
          transition: "all 0.3s", cursor: files.length ? "default" : "pointer"
        }}
      >
        <input ref={fileInputRef} type="file" multiple accept=".xlsx,.csv,.xml,.json,.pdf,.jpg,.png,.zip"
          style={{ display: "none" }}
          onChange={e => {
            const picked = Array.from(e.target.files || []);
            setFiles(prev => [...prev, ...picked.map(f => ({ name: f.name, size: f.size, type: guessType(f.name) }))]);
          }} />
        {!files.length ? (
          <>
            <Upload size={40} color="#3b82f6" style={{ marginBottom: 16, opacity: 0.6 }} />
            <div style={{ fontSize: 16, color: "#c8d0dc", fontWeight: 600, marginBottom: 8 }}>Перетащите файлы сюда</div>
            <div style={{ fontSize: 13, color: "#5f6b7a" }}>или нажмите для выбора · XLSX, CSV, XML, JSON, PDF, ZIP</div>
          </>
        ) : (
          <div style={{ textAlign: "left" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <span style={{ fontSize: 14, color: "#c8d0dc", fontWeight: 600 }}>Файлы для загрузки ({files.length})</span>
              <button onClick={() => fileInputRef.current?.click()} style={btnSecondary}>+ Добавить</button>
            </div>
            {files.map((f, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "10px 14px",
                background: "rgba(255,255,255,0.03)", borderRadius: 10, marginBottom: 8,
                border: "1px solid rgba(255,255,255,0.06)"
              }}>
                <FileSpreadsheet size={18} color="#3b82f6" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: "#c8d0dc" }}>{f.name}</div>
                  <div style={{ fontSize: 11, color: "#5f6b7a" }}>{(f.size / 1024).toFixed(0)} KB</div>
                </div>
                <span style={{
                  fontSize: 11, padding: "3px 10px", borderRadius: 6,
                  background: f.type === "Не определено" ? "rgba(251,191,36,0.12)" : "rgba(59,130,246,0.12)",
                  color: f.type === "Не определено" ? "#fbbf24" : "#60a5fa"
                }}>{f.type}</span>
                <button onClick={() => removeFile(i)} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}>
                  <X size={14} color="#5f6b7a" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {files.length > 0 && !importDone && (
        <div style={{ display: "flex", gap: 12, marginBottom: 32 }}>
          <button onClick={simulateImport} disabled={importing} style={{ ...btnPrimary, opacity: importing ? 0.6 : 1 }}>
            {importing ? (
              <><span style={{ display: "inline-block", width: 14, height: 14, border: "2px solid #fff4", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> Импорт...</>
            ) : (
              <><Upload size={14} /> Запустить импорт</>
            )}
          </button>
          <button onClick={() => { setFiles([]); setImportDone(false); }} style={btnSecondary}>Очистить</button>
        </div>
      )}

      {importDone && (
        <div style={{
          background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.2)",
          borderRadius: 16, padding: 24, marginBottom: 32
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <CheckCircle size={20} color="#34d399" />
            <span style={{ fontSize: 16, fontWeight: 700, color: "#34d399" }}>Импорт завершён успешно</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            <div><div style={{ fontSize: 12, color: "#5f6b7a" }}>Файлов</div><div style={{ fontSize: 20, fontWeight: 700, color: "#e8ecf4" }}>{files.length}</div></div>
            <div><div style={{ fontSize: 12, color: "#5f6b7a" }}>Строк обработано</div><div style={{ fontSize: 20, fontWeight: 700, color: "#e8ecf4" }}>2 847</div></div>
            <div><div style={{ fontSize: 12, color: "#5f6b7a" }}>Ошибки</div><div style={{ fontSize: 20, fontWeight: 700, color: "#34d399" }}>0</div></div>
            <div><div style={{ fontSize: 12, color: "#5f6b7a" }}>Предупреждения</div><div style={{ fontSize: 20, fontWeight: 700, color: "#fbbf24" }}>4</div></div>
          </div>
          <div style={{ marginTop: 16 }}>
            <button onClick={() => { setFiles([]); setImportDone(false); }} style={btnSecondary}>Загрузить ещё</button>
          </div>
        </div>
      )}

      <SectionHeader title="История загрузок" subtitle="Все импорты за последние периоды" />
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
              <th style={{ ...thStyle, textAlign: "left" }}>Файл</th>
              <th style={{ ...thStyle, textAlign: "left" }}>Тип</th>
              <th style={{ ...thStyle, textAlign: "left" }}>Период</th>
              <th style={{ ...thStyle, textAlign: "left" }}>Пользователь</th>
              <th style={{ ...thStyle, textAlign: "left" }}>Дата</th>
              <th style={thStyle}>Строк</th>
              <th style={thStyle}>Статус</th>
              <th style={thStyle}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {uploadHistory.map(u => (
              <tr key={u.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <td style={{ padding: "12px 16px", color: "#c8d0dc", fontWeight: 500 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <FileSpreadsheet size={14} color="#3b82f6" />
                    <span style={{ fontSize: 12, fontFamily: "'DM Mono', monospace" }}>{u.filename}</span>
                  </div>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 5, background: "rgba(59,130,246,0.1)", color: "#60a5fa" }}>{u.type}</span>
                </td>
                <td style={{ padding: "12px 16px", color: "#8892a4", fontSize: 12 }}>{u.period}</td>
                <td style={{ padding: "12px 16px", color: "#8892a4", fontSize: 12 }}>{u.user}</td>
                <td style={{ padding: "12px 16px", color: "#5f6b7a", fontSize: 12, fontFamily: "'DM Mono', monospace" }}>{u.date}</td>
                <td style={{ ...tdNum, color: "#8892a4" }}>{u.rows.toLocaleString()}</td>
                <td style={{ padding: "12px 12px", textAlign: "right" }}>
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 6, display: "inline-flex", alignItems: "center", gap: 4,
                    background: u.status === "success" ? "rgba(16,185,129,0.12)" : u.status === "warning" ? "rgba(251,191,36,0.12)" : "rgba(239,68,68,0.12)",
                    color: u.status === "success" ? "#34d399" : u.status === "warning" ? "#fbbf24" : "#f87171"
                  }}>
                    {u.status === "success" ? <CheckCircle size={11} /> : u.status === "warning" ? <AlertTriangle size={11} /> : <XCircle size={11} />}
                    {u.status === "success" ? "OK" : u.status === "warning" ? `${u.warnings} пред.` : `${u.errors} ош.`}
                  </span>
                </td>
                <td style={{ padding: "12px 12px", textAlign: "right" }}>
                  <div style={{ display: "flex", gap: 4, justifyContent: "flex-end" }}>
                    <button style={{ ...iconBtn }} title="Просмотр"><Eye size={14} /></button>
                    <button style={{ ...iconBtn }} title="Откат"><RotateCcw size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const iconBtn = {
  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 6, padding: 6, cursor: "pointer", color: "#5f6b7a",
  display: "inline-flex", alignItems: "center"
};

// ---- SETTINGS ----
const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState("users");
  const users = [
    { name: "Смирнова Е.В.", email: "smirnova@company.ru", role: "CFO", active: true, lastLogin: "2024-11-05" },
    { name: "Иванова А.С.", email: "ivanova@company.ru", role: "Бухгалтер", active: true, lastLogin: "2024-11-05" },
    { name: "Петров М.К.", email: "petrov@company.ru", role: "Аналитик", active: true, lastLogin: "2024-11-04" },
    { name: "Козлов Д.А.", email: "kozlov@company.ru", role: "Администратор", active: true, lastLogin: "2024-11-05" },
    { name: "Федорова Н.Н.", email: "fedorova@company.ru", role: "Бухгалтер", active: false, lastLogin: "2024-09-15" },
  ];

  const templates = [
    { name: "ОСВ (Оборотно-сальдовая ведомость)", format: "XLSX", fields: 18, lastUsed: "2024-11-05", status: "active" },
    { name: "Банковская выписка", format: "CSV", fields: 14, lastUsed: "2024-11-05", status: "active" },
    { name: "Реализации", format: "XLSX", fields: 22, lastUsed: "2024-11-05", status: "active" },
    { name: "Покупки / Поступления", format: "XLSX", fields: 20, lastUsed: "2024-11-05", status: "active" },
    { name: "Зарплатная ведомость", format: "XLSX", fields: 12, lastUsed: "2024-10-04", status: "active" },
    { name: "Справочник контрагентов", format: "XML", fields: 15, lastUsed: "2024-09-01", status: "draft" },
    { name: "План счетов", format: "XML", fields: 8, lastUsed: "2024-08-15", status: "active" },
  ];

  return (
    <div>
      <SectionHeader title="Настройки системы" subtitle="Управление пользователями, шаблонами и правилами" />
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {[
          { key: "users", label: "Пользователи", icon: Users },
          { key: "templates", label: "Шаблоны импорта", icon: FileText },
          { key: "mapping", label: "Правила маппинга", icon: Settings },
        ].map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
            ...btnSecondary,
            background: activeTab === t.key ? "rgba(59,130,246,0.15)" : "rgba(255,255,255,0.05)",
            borderColor: activeTab === t.key ? "#3b82f6" : "rgba(255,255,255,0.1)",
            color: activeTab === t.key ? "#60a5fa" : "#8892a4"
          }}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {activeTab === "users" && (
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#c8d0dc" }}>Пользователи ({users.length})</span>
            <button style={btnPrimary}><UserCheck size={14} /> Добавить</button>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                <th style={{ ...thStyle, textAlign: "left" }}>Имя</th>
                <th style={{ ...thStyle, textAlign: "left" }}>Email</th>
                <th style={{ ...thStyle, textAlign: "left" }}>Роль</th>
                <th style={thStyle}>Последний вход</th>
                <th style={thStyle}>Статус</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <td style={{ padding: "12px 16px", color: "#c8d0dc", fontWeight: 500 }}>{u.name}</td>
                  <td style={{ padding: "12px 16px", color: "#5f6b7a", fontSize: 12 }}>{u.email}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{
                      fontSize: 11, padding: "3px 10px", borderRadius: 6,
                      background: u.role === "CFO" ? "rgba(139,92,246,0.12)" : u.role === "Администратор" ? "rgba(239,68,68,0.12)" : "rgba(59,130,246,0.12)",
                      color: u.role === "CFO" ? "#a78bfa" : u.role === "Администратор" ? "#f87171" : "#60a5fa"
                    }}>{u.role}</span>
                  </td>
                  <td style={{ ...tdNum, color: "#5f6b7a", fontSize: 12 }}>{u.lastLogin}</td>
                  <td style={{ padding: "12px 12px", textAlign: "right" }}>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 6,
                      background: u.active ? "rgba(16,185,129,0.12)" : "rgba(107,114,128,0.12)",
                      color: u.active ? "#34d399" : "#6b7280"
                    }}>{u.active ? "Активен" : "Отключен"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "templates" && (
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#c8d0dc" }}>Шаблоны импорта ({templates.length})</span>
            <button style={btnPrimary}><FileText size={14} /> Создать шаблон</button>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                <th style={{ ...thStyle, textAlign: "left" }}>Шаблон</th>
                <th style={thStyle}>Формат</th>
                <th style={thStyle}>Полей</th>
                <th style={thStyle}>Посл. использование</th>
                <th style={thStyle}>Статус</th>
              </tr>
            </thead>
            <tbody>
              {templates.map((t, i) => (
                <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", cursor: "pointer" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "12px 16px", color: "#c8d0dc", fontWeight: 500 }}>{t.name}</td>
                  <td style={{ padding: "12px 12px", textAlign: "right" }}>
                    <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 5, background: "rgba(59,130,246,0.1)", color: "#60a5fa", fontFamily: "monospace" }}>{t.format}</span>
                  </td>
                  <td style={{ ...tdNum, color: "#8892a4" }}>{t.fields}</td>
                  <td style={{ ...tdNum, color: "#5f6b7a", fontSize: 12 }}>{t.lastUsed}</td>
                  <td style={{ padding: "12px 12px", textAlign: "right" }}>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 6,
                      background: t.status === "active" ? "rgba(16,185,129,0.12)" : "rgba(251,191,36,0.12)",
                      color: t.status === "active" ? "#34d399" : "#fbbf24"
                    }}>{t.status === "active" ? "Активен" : "Черновик"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "mapping" && (
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 32 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, padding: 40 }}>
            <Settings size={48} color="#3b82f6" style={{ opacity: 0.3 }} />
            <div style={{ fontSize: 16, color: "#c8d0dc", fontWeight: 600 }}>Конструктор правил маппинга</div>
            <div style={{ fontSize: 13, color: "#5f6b7a", textAlign: "center", maxWidth: 400 }}>
              Визуальный редактор сопоставления колонок входных файлов с полями модели данных. Настройка типов, правил очистки и уникальных ключей.
            </div>
            <button style={btnPrimary}>Открыть конструктор</button>
          </div>
        </div>
      )}
    </div>
  );
};

// ============== MAIN APP ==============
const navItems = [
  { key: "dashboard", label: "Дашборд", icon: Home },
  { key: "pl", label: "P&L", icon: TrendingUp },
  { key: "cashflow", label: "Cash Flow", icon: Wallet },
  { key: "debt", label: "ДЗ / КЗ", icon: Users },
  { key: "budget", label: "Бюджет / Факт", icon: BarChart3 },
  { key: "upload", label: "Загрузка", icon: Upload },
  { key: "settings", label: "Настройки", icon: Settings },
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userRole] = useState("CFO");

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <Dashboard />;
      case "pl": return <PLReport />;
      case "cashflow": return <CashFlowReport />;
      case "debt": return <DebtReport />;
      case "budget": return <BudgetFact />;
      case "upload": return <UploadPage />;
      case "settings": return <SettingsPage />;
      default: return <Dashboard />;
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0c0f16",
      color: "#c8d0dc",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      display: "flex"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=DM+Mono:wght@300;400;500&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.15); }
        select option { background: #1a1f2e; color: #c8d0dc; }
      `}</style>

      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 240 : 64, minHeight: "100vh",
        background: "rgba(255,255,255,0.02)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        transition: "width 0.3s ease", overflow: "hidden",
        display: "flex", flexDirection: "column", flexShrink: 0,
        position: "sticky", top: 0, height: "100vh"
      }}>
        <div style={{
          padding: sidebarOpen ? "24px 20px" : "24px 12px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          display: "flex", alignItems: "center", gap: 12, justifyContent: sidebarOpen ? "flex-start" : "center"
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0
          }}>
            <BarChart3 size={18} color="#fff" />
          </div>
          {sidebarOpen && (
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#e8ecf4", letterSpacing: "-0.02em" }}>FinAnalytics</div>
              <div style={{ fontSize: 10, color: "#5f6b7a", letterSpacing: "0.08em", textTransform: "uppercase" }}>CFO Platform</div>
            </div>
          )}
        </div>

        <nav style={{ flex: 1, padding: "16px 8px" }}>
          {navItems.map(item => {
            const isActive = page === item.key;
            return (
              <button key={item.key} onClick={() => setPage(item.key)} style={{
                width: "100%", display: "flex", alignItems: "center", gap: 12,
                padding: sidebarOpen ? "10px 14px" : "10px",
                justifyContent: sidebarOpen ? "flex-start" : "center",
                background: isActive ? "rgba(59,130,246,0.1)" : "transparent",
                border: isActive ? "1px solid rgba(59,130,246,0.2)" : "1px solid transparent",
                borderRadius: 10, cursor: "pointer", marginBottom: 4,
                transition: "all 0.2s",
                color: isActive ? "#60a5fa" : "#5f6b7a"
              }}>
                <item.icon size={18} />
                {sidebarOpen && <span style={{ fontSize: 13, fontWeight: isActive ? 600 : 400 }}>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div style={{ padding: "16px 12px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
            width: "100%", background: "none", border: "none", cursor: "pointer", padding: 8,
            display: "flex", alignItems: "center", justifyContent: "center", color: "#5f6b7a"
          }}>
            {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Top bar */}
        <header style={{
          height: 60, padding: "0 32px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "rgba(255,255,255,0.01)",
          position: "sticky", top: 0, zIndex: 10, backdropFilter: "blur(12px)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 13, color: "#5f6b7a" }}>
              {navItems.find(n => n.key === page)?.label}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button style={{ ...iconBtn, position: "relative" }}>
              <Bell size={16} />
              <span style={{ position: "absolute", top: 2, right: 2, width: 7, height: 7, borderRadius: "50%", background: "#ef4444" }} />
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700, color: "#fff"
              }}>СЕ</div>
              <div>
                <div style={{ fontSize: 13, color: "#c8d0dc", fontWeight: 600 }}>Смирнова Е.В.</div>
                <div style={{ fontSize: 11, color: "#5f6b7a" }}>{userRole}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div style={{ padding: 32, flex: 1, animation: "fadeIn 0.3s ease" }}>
          {renderPage()}
        </div>
      </main>
    </div>
  );
}
