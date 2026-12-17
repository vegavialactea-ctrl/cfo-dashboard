const catalog=["4 Лапы","Агрохолдинг \"Степь\"","Блекберриз Самара","Брутэк","Волжский пекарь г.Тверь","Коломенский Хлебокомбинат","Коломенское поле - Подольск","МВидео Котельники","Микоян","Озон Минск","Озон Орша","РЦ Яндекс Лавка Боброво","СДЭК Москва Север","Торговый дом ХБК12 г.Клин","Фамилия К-24","Фамилия СПБ","Хлебный Дом","Lamoda","Lamoda Софьино","Lamoda Софьино К-24","LAMODA К-24","Lime Томилино","ДЗМ и Соц.объекты","Мин.обор","Яндекс Маркет","Ламода грузчики","Яндекс Лавка","Лемана Про"]
const oldAreas=['Без направления','Заявки клиентов','Операции на объектах','IT','Транспорт','Проживание','Качество работы']
function normalize(t){
  if(dirs.includes(t.area))return t
  return {...t,area:['Заявки клиентов','Операции на объектах'].includes(t.area)?'Проекты':'Прочее'}
}
let names=[],focusName=null,versions=[],removed=[],board=false
const projectOf=t=>t.project.trim()||'Без проекта'
const projectTasks=()=>data.filter(t=>t.area==='Проекты')
function changeArea(a){
  area=a
  localStorage.setItem('k24.section',a)
  board=a==='Проекты'
  view=0
  $('filter').value=$('search').value=''
  $('search').classList.add('hide')
  render()
}
function drawProjects(){
  names=[...new Set([...catalog,...projectTasks().map(projectOf)])]
  $('projectChoices').innerHTML=names.map(n=>'<option value="'+esc(n)+'"></option>').join('')
  $('projects').hidden=!board
  $('returnBoard').hidden=board||area!=='Проекты'
  for(const el of [$('quick'),$('list'),document.querySelector('.tools')])el.classList.toggle('hide',board)
  if(board){
    $('calendar').classList.add('hide')
    $('heading').textContent='Проекты'
    $('search').classList.add('hide')
    const q=$('projectQuery').value.toLowerCase().trim()
    const rows=names.filter(n=>n.toLowerCase().includes(q))
    $('totalProjects').textContent='Проекты · '+rows.length
    drawWeek('overview',rows,false)
    if($('focusProject').open)drawFocus()
  }
  $('trashBtn').textContent='Корзина · '+removed.length
}
function drawWeek(id,rows,detail){
  const first=shift(date,-((day(date).getUTCDay()+6)%7))
  const days=Array.from({length:7},(_,i)=>shift(first,i))
  const tasks=projectTasks()
  const labels=['Пн','Вт','Ср','Чт','Пт','Сб','Вс']
  const range=pretty(first)+' — '+pretty(days[6])+' '+days[6].slice(0,4)
  const controls='<div class="pcontrols"><b>'+range+'</b><button aria-label="Неделей раньше" onclick="moveWeek(-7)">❮</button><button onclick="moveWeek(0)">Сегодня</button><button aria-label="Неделей позже" onclick="moveWeek(7)">❯</button><input type="date" aria-label="Перейти к дате" value="'+date+'" onchange="if(this.value){date=this.value;render()}"></div>'
  const header=days.map((d,i)=>'<th class="'+(d===today()?'currentDay':'')+'">'+labels[i]+' · '+d.slice(8)+'.'+d.slice(5,7)+'</th>').join('')
  const html=rows.map(n=>{
    const index=names.indexOf(n),items=tasks.filter(t=>projectOf(t)===n)
    const label=detail?'':'<th><button onclick="showProject('+index+')">'+esc(n)+' <em>'+ (items.length||'')+'</em></button></th>'
    return '<tr>'+label+days.map(d=>{
      const cards=items.filter(t=>t.date===d).map(t=>'<button class="taskCard '+(special(t)?'special ':'')+(done(t)?'finished':late(t)?'delayed':'')+'" onclick="openTask('+data.indexOf(t)+')">'+badge(t)+esc(t.title)+'<small>'+(done(t)?'✓ ':late(t)?'Просрочено · ':'')+esc(t.status)+'</small></button>').join('')
      return '<td class="'+(d===today()?'currentDay':'')+'">'+cards+'<button class="emptyCell" aria-label="Добавить · '+esc(n)+' · '+d+'" onclick="newInProject('+index+',\''+d+'\')">＋</button></td>'
    }).join('')+'</tr>'
  }).join('')
  const el=$(id),old=el.querySelector('.sheet')
  el.innerHTML=controls+(rows.length?'<div class="sheet"><table><thead><tr>'+(detail?'':'<th>Проект</th>')+header+'</tr></thead><tbody>'+html+'</tbody></table></div>':'<p>Проект не найден</p>')
  const sc=el.querySelector('.sheet')
  if(sc&&old){sc.scrollTop=old.scrollTop;sc.scrollLeft=old.scrollLeft}
}
function moveWeek(n){date=n?shift(date,n):today();render()}
function showProject(i){
  focusName=names[i]
  $('focusProject').showModal()
  drawFocus()
  $('focusProject').scrollTop=0
}
function drawFocus(){
  if(!names.includes(focusName)){$('focusProject').close();return}
  $('projectName').textContent=focusName
  drawWeek('detailWeek',[focusName],true)
  const tasks=projectTasks().filter(t=>projectOf(t)===focusName)
  const events=[]
  for(const t of tasks){
    const moves=versions.filter(v=>v.id===t.id&&!v.deleted&&v.area==='Проекты'&&projectOf(v)===focusName)
    for(let i=0;i<moves.length-1;i++){
      const a=moves[i],b=moves[i+1]
      if(a.date!==b.date)events.push({t:a,link:t,move:'Перенос → '+(b.date?pretty(b.date):'без срока')})
    }
    events.push({t,link:t})
  }
  events.sort((a,b)=>(a.t.date||'z').localeCompare(b.t.date||'z')||a.t.stamp.localeCompare(b.t.stamp))
  $('timeline').innerHTML=events.map(({t,link,move})=>'<button class="event '+(special(t)?'special':'')+'" onclick="openTask('+data.indexOf(link)+')"><span>'+(t.date?fmt(t.date,{day:'numeric',month:'short',year:'numeric'}):'Без срока')+'<small>'+(move||esc(t.status))+'</small></span><span><b>'+badge(t)+esc(t.title)+'</b><small>'+[t.owner,t.note,t.result].filter(Boolean).map(esc).join('<br>')+'</small></span></button>').join('')||'<p class="muted">Нажмите «＋» в нужном дне, чтобы добавить первую запись.</p>'
}
function newInProject(i,d){
  openTask()
  $('edit').elements.project.value=names[i]==='Без проекта'?'':names[i]
  $('edit').elements.date.value=d
  $('edit').elements.title.focus()
}
function renderTrash(){
  $('trashList').innerHTML=removed.map((t,i)=>'<div class="row"><div class="body">'+esc(t.title)+'<div class="muted">'+esc(t.area)+' · '+esc(t.project)+' '+esc(t.date)+'</div></div><button onclick="recover('+i+',this)">Вернуть</button></div>').join('')||'<p>Корзина пуста</p>'
}
function recover(i,btn){
  let {deleted,...task}=removed[i]
  persist(task,btn,()=>{$('trash').close();reveal(task)})
}
$('remove').onclick=()=>{
  if(current.rev&&confirm('Переместить запись в корзину? Её можно будет восстановить.')){
    persist({...current,deleted:true},$('remove'),()=>$('modal').close())
  }
}
$('projectQuery').oninput=drawProjects
$('returnBoard').onclick=()=>changeArea('Проекты')
$('trashBtn').onclick=()=>{renderTrash();$('trash').showModal()}
$('areas').onchange=e=>changeArea(e.target.value)
