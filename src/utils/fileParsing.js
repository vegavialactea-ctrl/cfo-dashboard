import * as XLSX from "xlsx";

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



export { detectDocType, extractPeriod, extractTitle, extractCompany, extractData, buildRawText, parseFileAsync };
