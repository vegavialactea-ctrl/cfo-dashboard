import { useState } from "react";
import { Users, Zap, Settings, UserCheck, ChevronRight } from "lucide-react";
import { SectionHeader, btnPrimary, btnSecondary, cardBase, thStyle, tdNum, T, TYPE_META } from "../shared/cfoShared";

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

export default SettingsPage;
