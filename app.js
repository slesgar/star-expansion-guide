const app=document.querySelector('#app'), dialog=document.querySelector('#join')
const $=selector=>document.querySelector(selector)
const icons={
 left:'<path d="M21 12H3m8-8-8 8 8 8"/>',
 right:'<path d="M3 12h18m-8-8 8 8-8 8"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 016-6h4a6 6 0 016 6v2"/>',
 team:'<path d="M2 20v-2a5 5 0 015-5h4a5 5 0 015 5v2M16 5a4 4 0 010 7m2 2a5 5 0 014 5v1"/><circle cx="9" cy="7" r="4"/>',
 exit:'<path d="M11 3H4v18h7M9 12h12m-5-5 5 5-5 5"/>'
}
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>'}
const memory=new Map()
let transient=false
function save(k,v){memory.set(k,v);try{localStorage.setItem('avg-guide:'+k,JSON.stringify(v))}catch{transient=true}}
function read(k){if(memory.has(k))return memory.get(k);try{return JSON.parse(localStorage.getItem('avg-guide:'+k))}catch{return null}}
let lang=(read('lang')||'ru')==='en'?1:0,nick='',draft='',profile
const t=(ru,en)=>lang?en:ru
function persist(){save('p:'+nick,profile)}
function header(){
 return '<header><div class="brand"><svg viewBox="0 0 52 44" fill="currentColor" aria-hidden="true"><path d="M1 40 22 3l4 7L9 40zm13 0L35 3l4 7-17 30zm14 0 5-9 5 9zm5-21 4-7 15 28h-8z"/></svg><span>'+alliance.name+'</span></div><div class="controls">'+
 (nick?'<button class="who" id="logout" title="'+t('Сменить ник','Switch player')+'" aria-label="'+t('Сменить ник','Switch player')+'"><b></b>'+icon('exit')+'</button>':'')+
 '<div class="langs"><button lang="ru" data-lang="0" aria-pressed="'+!lang+'">RU</button><button lang="en" data-lang="1" aria-pressed="'+!!lang+'">EN</button></div></div></header>'
}
function invite(){return '<button class="invite" data-join>'+icon('team')+t('Вступить в ','Join ')+alliance.tag+'</button>'}
function footer(){
 return '<footer><span>'+t('Автор гайда','Guide by')+' &nbsp;<b>'+alliance.author+'</b> &nbsp; ['+alliance.tag+']</span>'+invite()+'</footer>'
}
function showInvite(){
 dialog.innerHTML='<button class="close" aria-label="'+t('Закрыть','Close')+'">×</button><div class="label">['+alliance.tag+'] '+alliance.name+'</div><h2>'+t('Вступай в наш альянс','Join our alliance')+'</h2><p>'+
 t('Хочешь вместе проходить события и сражаться за территории? Найди [AVG] AVENGERS в списке альянсов Star Expansion и подай заявку. Если нужна помощь, напиши в игре любому из офицеров.','Want to run events and fight for territory together? Find [AVG] AVENGERS in the Star Expansion alliance list and apply. For help, message any of our officers in the game.')+'</p><b>'+t('Офицеры AVG','AVG officers')+'</b><div class="names">'+alliance.officers.map(n=>'<b>'+n+'</b>').join('')+'</div><p class="hint">'+t('Состав на 29 декабря 2026 года.','Roster as of December 29, 2026.')+'</p>'
 $('.close').onclick=()=>dialog.close()
 dialog.showModal()
}
function gate(){
 return '<main><div class="label">'+t('Гайд для новичков','Beginner’s guide')+'</div><h1>Star <span>Expansion</span></h1><p class="subtitle">'+
 t('Как развить базу, открыть пять отрядов и усилить героев после 15-го уровня.','Build your base, unlock five squads and strengthen your heroes beyond level 15.')+
 '</p><form><label for="nick">'+t('Твой игровой ник','Your in-game nickname')+'</label><div class="row"><div class="field">'+icon('user')+'<input type="text" id="nick" required maxlength="40" autocomplete="off" spellcheck="false" placeholder="'+t('Введи ник','Enter nickname')+'"></div><button class="primary">'+t('Открыть гайд','Open guide')+'</button></div><p class="hint">'+t('Ник и прогресс сохраняются только в этом браузере.','Your nickname and progress stay in this browser only.')+'</p></form></main>'
}
function routePanel(){
 return '<section class="panel"><div class="row"><label for="level">'+t('Уровень Командного центра','Command Center level')+'</label><select id="level">'+limits.map((_,i)=>'<option>'+(i+1)+'</option>').join('')+'</select></div><div class="steps">'+milestones.map(n=>'<button data-level="'+n+'" aria-label="'+t('Уровень ','Level ')+n+'">'+n+'</button>').join('')+'</div><p id="stats"></p><output id="goal"></output></section>'
}
function updateLevel(value){
 const level=Number(value),{slots,cap,next}=route(level)
 profile.level=level;persist()
 $('#level').value=level
 document.querySelectorAll('[data-level]').forEach(b=>b.classList.toggle('lit',Number(b.dataset.level)<=level))
 $('#stats').textContent=t('Отряды '+slots+' из 5. Базовое командование '+cap+'.',slots+' of 5 squads. Base command budget '+cap+'.')
 $('#goal').textContent=next?t('Подними КЦ до уровня '+next+', чтобы открыть отряд №'+(slots+1)+'.','Reach CC '+next+' to unlock squad '+(slots+1)+'.'):t('Все пять мест открыты. Переходи к главе 3 про здания.','All five slots are open. Go to chapter 3 for building priorities.')
}
function chipPanel(){
 return '<section class="panel"><b>'+t('Расчет до следующей звезды','Next star calculator')+'</b><div class="inputs"><label>'+t('Цель','Target')+'<select id="star">'+costs.map((_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' ★</option>').join('')+'</select></label><label>'+t('Готово шагов','Steps done')+'<select id="steps"><option>0</option><option>1</option><option>2</option><option>3</option><option>4</option></select></label><label>'+t('Именных чипов','Hero chips')+'<input id="stock" type="number" inputmode="numeric" min="0" step="1" value="0" required></label></div><output aria-live="polite" id="gap"></output></section>'
}
function updateChips(){
 const [s,d,q]=['#star','#steps','#stock'].map(x=>Number($(x).value))
 if(!$('#stock').validity.valid||!Number.isSafeInteger(q)){$('#gap').textContent=t('Укажи целое число от нуля.','Enter a whole number of zero or more.');return}
 profile.chips=[s,d,q];persist()
 const left=gap(s,d,q)
 $('#gap').textContent=t('За шаг нужно '+costs[s-1]+'. '+(left?'Осталось собрать '+left+'.':'Чипов хватает.'),costs[s-1]+' per step. '+(left?left+' more needed.':'You have enough chips.'))
}
function sources(){
 const links=[['https://play.google.com/store/apps/details?id=com.meyee.star','Star Expansion'],[t('https://www.bluestacks.com/ru/blog/game-guides/entropy-2099/pjet-beginners-guide-ru.html','https://www.bluestacks.com/blog/game-guides/entropy-2099/pe-beginner-guide-en.html'),'BlueStacks'],['https://www.talkandroid.com/34273-project-entropy-gameplay-guide/','Talk Android'],['https://t.me/s/RTGguide?before=28','RTG guide (Telegram)']]
 return '<details class="sources"><summary>'+t('Источники и версия','Sources and version')+'</summary><p>'+
 t('Неофициальный гайд AVG. Уровни зданий, навыки и награды взяты из игровых таблиц и справки Star Expansion за декабрь 2026 года. Приоритеты и сборки отражают опыт игроков. После обновлений проверяй условия в игре. Подходы к прокачке и ролям также обсуждаются в гайдах Project Entropy. В английской версии названия переведены по смыслу.','Unofficial AVG guide. Building levels, skills and rewards come from December 2026 Star Expansion tables and in-game help. Priorities and lineups reflect player experience. Check requirements after updates. Project Entropy guides also informed the approach to leveling and roles. Translated terms may differ from the English interface.')+' v'+version+'</p>'+links.map(([u,n])=>'<a target="_blank" rel="noopener noreferrer" href="'+u+'">'+n+'</a>').join('')+'</details>'
}
function arrows(i,compact){
 const last=i===chapters.length-1
 const left=t('Предыдущая глава','Previous chapter')
 const right=last?t('К началу','Back to start'):t('Следующая глава','Next chapter')
 return '<div class="row pager '+(compact?'compact':'bottom')+'">'+
 '<button aria-label="'+left+'" title="'+left+'" '+(i?'data-page="'+(i-1)+'"':'disabled')+'>'+icon('left')+(compact?'':t('Назад','Back'))+'</button>'+
 '<button aria-label="'+right+'" title="'+right+'" class="primary" data-page="'+(last?0:i+1)+'">'+(compact?'':last?right:t('Дальше','Next'))+icon('right')+'</button></div>'
}
function reader(){
 const i=profile.page,c=chapters[i].map(pair=>pair[lang]),total=chapters.length,done=profile.done
 const num=n=>String(n+1).padStart(2,'0')
 const nav=chapters.map((chapter,n)=>'<button class="chapter" data-page="'+n+'" '+(i===n?'aria-current="page"':'')+'><span class="'+(done.includes(n)?'done':'')+'">'+(done.includes(n)?'✓':num(n))+'</span>'+chapter[0][lang]+'</button>').join('')
 const [more,example]=c.at(-2).split('|')
 return '<main><aside><div class="progress"><span>'+t('Мой прогресс','My progress')+' &nbsp;'+done.length+' / '+total+'</span><button id="menu" aria-expanded="false" aria-controls="toc">'+t('Все главы','Chapters')+'</button></div><progress max="'+total+'" value="'+done.length+'"></progress><nav id="toc">'+nav+'</nav>'+invite()+'</aside><article>'+
 (transient?'<p>'+t('Браузер запретил сохранение. Прогресс доступен до перезагрузки.','Storage is disabled. Progress lasts until you reload.')+'</p>':'')+
 '<div class="row chapter-head"><div class="label">'+t('Глава ','Chapter ')+num(i)+' / '+total+'</div>'+arrows(i,true)+'</div><h1 tabindex="-1">'+c[1]+'</h1><p class="lead">'+c[2]+'</p>'+
 (i===0?routePanel():'')+c.slice(3,-2).map(s=>{const [h,p]=s.split('|');return '<h2>'+h+'</h2><p>'+p+'</p>'}).join('')+(i===4?chipPanel():'')+
 '<details class="more"><summary>'+more+'</summary><p>'+example+'</p></details><label class="task"><input type="checkbox" id="done" '+(done.includes(i)?'checked':'')+'>'+c.at(-1)+'</label>'+
 arrows(i,false)+sources()+'</article></main>'
}
function render(){
 document.documentElement.lang=t('ru','en')
 document.title='Star Expansion | '+(nick?chapters[profile.page][0][lang]:t('Гайд для новичков','Beginner’s guide'))+' | AVG'
 app.className=nick?'reader':'gate'
 app.innerHTML=header()+(nick?reader():gate())+footer()
 if(!nick){
  $('#nick').value=draft
  $('#nick').oninput=e=>{draft=e.target.value;e.target.setCustomValidity('')}
  $('form').onsubmit=e=>{
   e.preventDefault()
   nick=$('#nick').value.trim().normalize('NFC')
   if(!nick){$('#nick').setCustomValidity(t('Введи ник','Enter your nickname'));$('#nick').reportValidity();return}
   profile=read('p:'+nick)||{page:0,done:[],level:1,chips:[1,0,0]}
   persist();draft='';render();window.scrollTo(0,0)
  }
  return
 }
 $('.who b').textContent=nick
 $('#logout').onclick=()=>{nick='';profile=null;render();window.scrollTo(0,0)}
 $('#menu').onclick=e=>e.target.setAttribute('aria-expanded',$('#toc').classList.toggle('show'))
 if($('#level')){
  updateLevel(profile.level)
  $('#level').onchange=e=>updateLevel(e.target.value)
 }
 if($('#star')){
  ;['#star','#steps','#stock'].forEach((s,i)=>{$(s).value=profile.chips[i];$(s).oninput=updateChips})
  updateChips()
 }
 $('#done').onchange=e=>{
  const i=profile.page
  profile.done=profile.done.filter(x=>x!==i)
  if(e.target.checked)profile.done.push(i)
  persist()
  const n=profile.done.length
  $('progress').value=n
  $('.progress span').textContent=t('Мой прогресс','My progress')+'  '+n+' / '+chapters.length
  const label=$('[aria-current=page] span')
  label.classList.toggle('done',e.target.checked)
  label.textContent=e.target.checked?'✓':String(i+1).padStart(2,'0')
 }
}
app.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.hasAttribute('data-join'))return showInvite()
 if(b.dataset.level)return updateLevel(b.dataset.level)
 if(b.dataset.lang){
  const expanded=Array.from(document.querySelectorAll('details')).map(el=>el.open)
  lang=Number(b.dataset.lang);save('lang',t('ru','en'));render()
  document.querySelectorAll('details').forEach((el,i)=>el.open=expanded[i])
 }
 if(b.dataset.page){
  openPage(Number(b.dataset.page))
 }
}
function openPage(i){
 if(i<0||i>=chapters.length)return
 profile.page=i;persist();render()
 window.scrollTo(0,0);$('h1').focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(!nick||dialog.open||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||e.target.closest('input,select,textarea,[contenteditable]'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  openPage(profile.page+(e.key==='ArrowLeft'?-1:1))
 }
})
render()
