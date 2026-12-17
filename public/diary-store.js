const dbReady = new Promise((resolve,reject)=>{
  const req=indexedDB.open('kadry24-diary',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('history',{keyPath:['id','rev']})
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
})
async function records(){
  const db=await dbReady
  return new Promise((resolve,reject)=>{
    const req=db.transaction('history').objectStore('history').getAll()
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
}
async function commit(rows,restore=false){
  const db=await dbReady
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('history','readwrite'), store=tx.objectStore('history')
    let conflict=false
    tx.oncomplete=()=>resolve(true)
    tx.onabort=()=>conflict?resolve(false):reject(tx.error)
    for(const row of rows){
      const read=store.get([row.id,row.rev])
      read.onsuccess=()=>{
        if(!read.result)store.add(row)
        else if(!restore||JSON.stringify(row)!==JSON.stringify(read.result)){
          conflict=true;tx.abort()
        }
      }
    }
  })
}
async function saveTask({comment:previous,...t},comment){
  return commit([{...t,...(comment?{comment}:{}),id:t.id||crypto.randomUUID(),rev:t.rev+1,stamp:new Date().toISOString()}])
}
async function getTasks(){
  const latest=new Map()
  versions=(await records()).map(normalize)
  for(const t of versions)latest.set(t.id,t)
  return [...latest.values()].sort((a,b)=>b.stamp.localeCompare(a.stamp))
}
async function backup(){
  try{
    const blob=new Blob([JSON.stringify({kadry24:1,events:await records()})],{type:'application/json'})
    const link=document.createElement('a')
    link.href=URL.createObjectURL(blob)
    link.download='Кадры24-'+today()+'.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }catch{alert('Не удалось создать копию. Проверьте доступ к хранилищу браузера.')}
}
async function restore(input){
  try{
    const file=input.files[0]
    if(!file)return
    const {kadry24,events}=JSON.parse(await file.text())
    const keys=Object.keys(fresh()).concat(['id','stamp'])
    if(kadry24!==1||!Array.isArray(events)||!events.every(t=>
      Object.keys(t).every(k=>keys.includes(k)||(k==='deleted'&&t.deleted===true)||(k==='comment'&&typeof t.comment==='string'&&t.comment.length<=4000))&&keys.every(k=>k==='rev'?Number.isSafeInteger(t.rev)&&t.rev>0:typeof t[k]==='string')&&
      /^[a-f0-9-]{36}$/.test(t.id)&&[...dirs,...oldAreas].includes(t.area)&&(!t.date||/^\d{4}-\d{2}-\d{2}$/.test(t.date)&&Number.isFinite(+day(t.date)))&&Number.isFinite(Date.parse(t.stamp))
    ))throw Error()
    if(!confirm('Добавить записи из копии? Версий в файле: '+events.length+'. Текущие записи сохранятся.'))return
    if(!await commit(events,true))return alert('В копии есть несовместимые версии. Данные не изменены.')
    await refresh()
    if(data.length)reveal(data[0])
  }catch{alert('Не удалось восстановить копию. Выберите файл JSON из ежедневника.')}
  finally{input.value=''}
}
