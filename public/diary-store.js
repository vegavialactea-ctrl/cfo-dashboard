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
    const blob=new Blob([JSON.stringify({kadry24:1,events:await records(),orders:readOrders()})],{type:'application/json'})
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
    const {kadry24,events,orders={}}=JSON.parse(await file.text())
    const keys=Object.keys(fresh()).concat(['id','stamp'])
    if(kadry24!==1||!Array.isArray(events)||!events.every(t=>
      Object.keys(t).every(k=>keys.includes(k)||(k==='apple'&&validApple(t.apple))||(k==='appleTime'&&typeof t.appleTime==='string'&&validClock(t.appleTime))||(k==='deleted'&&t.deleted===true)||(k==='comment'&&typeof t.comment==='string'&&t.comment.length<=4000))&&keys.every(k=>k==='rev'?Number.isSafeInteger(t.rev)&&t.rev>0:typeof t[k]==='string')&&
      /^[a-f0-9-]{36}$/.test(t.id)&&[...dirs,...oldAreas].includes(t.area)&&(!t.date||/^\d{4}-\d{2}-\d{2}$/.test(t.date)&&Number.isFinite(+day(t.date)))&&Number.isFinite(Date.parse(t.stamp))
    ))throw Error()
    if(!confirm('Добавить записи из копии? Версий в файле: '+events.length+'. Текущие записи сохранятся.'))return
    if(!await commit(events,true))return alert('В копии есть несовместимые версии. Данные не изменены.')
    if(validOrders(orders))writeOrders({...orders,...readOrders()})
    await refresh()
    if(data.length)reveal(data[0])
  }catch{alert('Не удалось восстановить копию. Выберите файл JSON из ежедневника.')}
  finally{input.value=''}
}

const orderKey='k24.dayOrders.v1'
let moving=null,anchor=null,afterAnchor=false
const dayList=document.getElementById('list')
function validOrders(obj){
  return obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.entries(obj).every(([k,ids])=>
    /^(overdue|\d{4}-\d{2}-\d{2})$/.test(k)&&Array.isArray(ids)&&ids.every(id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id)))
}
function readOrders(){
  try{const o=JSON.parse(localStorage.getItem(orderKey));if(validOrders(o))return o}catch{}
  return {}
}
function writeOrders(o){localStorage.setItem(orderKey,JSON.stringify(o))}
const dayAreas=['Проекты','Прочее','Бухгалтерия','Подбор персонала']
function arrangeDay(tasks,group){
  const areaRank=t=>dayAreas.indexOf(t.area)
  const saved=readOrders()[group]||[]
  const byId=new Map(tasks.map(t=>[t.id,t]))
  const ordered=[]
  for(const id of saved){
    if(byId.has(id))ordered.push(byId.get(id))
    byId.delete(id)
  }
  // Keep the relative order of manually positioned rows, including across sections.
  for(const area of dayAreas){
    const additions=[...byId.values()].filter(t=>t.area===area).sort((a,b)=>
      Number(done(a))-Number(done(b))||rank(b)-rank(a)||a.date.localeCompare(b.date))
    if(!additions.length)continue
    let at=ordered.map(t=>t.area).lastIndexOf(area)+1
    if(!at)at=ordered.findIndex(t=>areaRank(t)>dayAreas.indexOf(area))
    ordered.splice(at<0?ordered.length:at,0,...additions)
  }
  return ordered
}
document.getElementById('resetDayOrder').onclick=()=>{
  if(!confirm('Сгруппировать задачи выбранного дня по направлениям? Ручной порядок за этот день будет сброшен.'))return
  const orders=readOrders()
  delete orders[date]
  try{writeOrders(orders);render()}catch{$('notice').textContent='Не удалось сбросить порядок задач.'}
}
function rowStart(t,group){
  const cls=special(t)?'special':view===0&&!board&&t.area==='Прочее'?'miscDay':''
  if(view!==0||board)return '<div class="row '+cls+'">'
  return '<div class="row sortable '+cls+'" draggable="true" data-group="'+group+'" data-id="'+esc(t.id)+'"><button class="grip" title="Перетащите вверх или вниз · Alt + ↑ / ↓" aria-label="Переместить задачу" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown">⠿</button>'
}
function siblings(row){
  return Array.from(dayList.querySelectorAll('.sortable')).filter(el=>el.dataset.group===row.dataset.group)
}
function reorder(row,target,after){
  const group=row.dataset.group
  const visible=siblings(row).map(el=>el.dataset.id)
  const from=visible.indexOf(row.dataset.id)
  if(from<0||row===target||!visible.includes(target.dataset.id))return
  const subset=new Set(visible)
  visible.splice(from,1)
  visible.splice(visible.indexOf(target.dataset.id)+Number(after),0,row.dataset.id)
  const full=arrangeDay(data.filter(t=>group==='overdue'?late(t):t.date===group),group)
  let n=0
  const ids=full.map(t=>subset.has(t.id)?visible[n++]:t.id)
  try{
    writeOrders({...readOrders(),[group]:ids})
    render()
  }catch{$('notice').textContent='Не удалось сохранить порядок. Проверьте свободное место в браузере.'}
}
function unmark(){
  anchor?.classList.remove('insertBefore','insertAfter')
  anchor=null
}
function endMove(){
  moving?.classList.remove('dragging')
  moving=null
  unmark()
}
let blocked=false
dayList.addEventListener('mousedown',e=>{blocked=e.button!==0||!!e.target.closest('.rowActions,.check')})
dayList.addEventListener('dragstart',e=>{
  const row=e.target.closest('.sortable')
  if(!row||blocked){e.preventDefault();return}
  moving=row
  e.dataTransfer.effectAllowed='move'
  e.dataTransfer.setData('text/plain','Задача')
  requestAnimationFrame(()=>{if(moving===row)row.classList.add('dragging')})
})
dayList.addEventListener('dragover',e=>{
  if(!moving)return
  const row=e.target.closest('.sortable')
  unmark()
  if(!row||row===moving||row.dataset.group!==moving.dataset.group)return
  e.preventDefault()
  e.dataTransfer.dropEffect='move'
  const box=row.getBoundingClientRect()
  const offset=e.clientY-box.top-box.height/2
  afterAnchor=Math.abs(offset)<box.height*.16?!!(moving.compareDocumentPosition(row)&Node.DOCUMENT_POSITION_FOLLOWING):offset>0
  anchor=row
  row.classList.add(afterAnchor?'insertAfter':'insertBefore')
})
dayList.addEventListener('drop',e=>{
  if(!moving)return
  e.preventDefault()
  const source=moving,target=anchor
  endMove()
  if(target&&target===e.target.closest('.sortable'))reorder(source,target,afterAnchor)
})
dayList.addEventListener('dragend',endMove)
dayList.addEventListener('dragleave',e=>{if(!dayList.contains(e.relatedTarget))unmark()})
dayList.addEventListener('keydown',e=>{
  if(!e.altKey||!e.target.closest('.grip')||!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  const row=e.target.closest('.sortable'),all=siblings(row),down=e.key==='ArrowDown'
  const target=all[all.indexOf(row)+(down?1:-1)]
  if(!target)return
  reorder(row,target,down)
  dayList.querySelector('[data-id="'+row.dataset.id+'"] .grip')?.focus()
})

const validClock=s=>s===''||/^([01]\d|2[0-3]):[0-5]\d$/.test(s)
function validApple(source){
  return source&&['title','note','date','priority','appleTime'].every(k=>typeof source[k]==='string')&&
    validClock(source.appleTime)&&(!source.date||/^\d{4}-\d{2}-\d{2}$/.test(source.date)&&Number.isFinite(+day(source.date)))
}
function fromReminder(item,old){
  const source={title:item.title.trim()||'Без названия',note:item.note,date:item.date,appleTime:item.time,
    priority:item.priority>0&&item.priority<5?'Высокий':'Обычный'}
  if(!validApple(source))throw Error('format')
  if(old){
    if(old.deleted||done(old)||!old.apple)return
    const {comment,...task}=old
    if(Object.keys(source).every(k=>old.apple[k]===source[k]))return
    for(const k of Object.keys(source)){
      if(old[k]===old.apple[k]&&(k!=='appleTime'||old.date===old.apple.date))task[k]=source[k]
    }
    return {...task,apple:source}
  }
  return {...fresh(),...source,area:'Прочее',project:'',apple:source}
}
let importingApple=false
const appleStatus=document.getElementById('appleStatus')
async function syncApple(manual=false){
  if(importingApple||!loaded||moving||document.hidden||document.querySelector('dialog[open]'))return
  const control=$('appleSync')
  importingApple=true;control.disabled=true
  control.textContent='↻ Загрузка…'
  try{
    const rows=await parent.readAppleReminders()
    const previous=new Map((await records()).map(t=>[t.id,t]))
    const updates=[],seen=new Set()
    let added=0
    for(const item of rows){
      if(!/^[a-f0-9]{32}$/.test(item.key)||seen.has(item.key))continue
      seen.add(item.key)
      const id=item.key.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5')
      const old=previous.get(id),task=fromReminder(item,old)
      if(!task)continue
      if(!old)added++
      updates.push({...task,id,rev:task.rev+1,stamp:new Date().toISOString()})
    }
    if(updates.length){
      if(!await commit(updates))throw Error('conflict')
      await refresh()
    }
    const now=new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'})
    control.title='Последняя проверка в '+now+' мск. Нажмите для обновления.'
    control.textContent='↻ Напоминания · '+now
    if(manual||updates.length){
      appleStatus.textContent='Напоминания · добавлено в «Прочее» — '+added+', обновлено — '+(updates.length-added)+'. Активных в Apple — '+rows.length+'. '
      const link=document.createElement('button')
      link.textContent='Открыть «Прочее»'
      link.onclick=()=>{changeArea('Прочее');go(1)}
      appleStatus.append(link);appleStatus.hidden=false
    }else if(appleStatus.dataset.failure)appleStatus.hidden=true
    delete appleStatus.dataset.failure
  }catch(e){
    control.textContent='↻ Напоминания'
    appleStatus.dataset.failure='yes'
    appleStatus.hidden=false
    appleStatus.textContent=({'reminders-401':'На Mac разрешите «Кадры 24» доступ к «Напоминаниям» в настройках конфиденциальности.',
      'reminders-409':'На Mac нет подключённых списков. Проверьте «Напоминания» в iCloud.',
      conflict:'Записи изменились. Повторите синхронизацию.'})[e.message]||
      'Не удалось получить напоминания. Проверьте, что на Mac запущено «К24», и разрешите браузеру доступ к локальной сети. Нажмите «Напоминания» для повтора.'
  }finally{importingApple=false;control.disabled=false}
}
function startReminders(){
  $('appleSync').onclick=()=>syncApple(true)
  if(!/Macintosh/.test(navigator.userAgent)||navigator.maxTouchPoints>1||!parent.readAppleReminders){$('appleSync').hidden=true;return}
  syncApple()
  setInterval(()=>syncApple(),120000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncApple()})
}
