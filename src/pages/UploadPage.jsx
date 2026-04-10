import { useState, useRef } from "react";
import { Upload, FileSpreadsheet, X, CheckCircle, AlertTriangle, Trash2, FileText, Eye } from "lucide-react";
import { parseFileAsync } from "../utils/fileParsing";
import { SectionHeader, cardBase, btnPrimary, btnSecondary, T, TYPE_META, iconBtn, thStyle, tdNum } from "../shared/cfoShared";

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


export default UploadPage;
