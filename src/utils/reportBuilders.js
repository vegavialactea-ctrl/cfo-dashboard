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



export { buildReportHTML };
