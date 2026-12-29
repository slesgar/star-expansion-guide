const app=document.querySelector('#app'), dialog=document.querySelector('#join')
const $=selector=>document.querySelector(selector)
const icons={
 home:'<path d="m3 10 9-7 9 7v10H15v-6H9v6H3z"/>',
 grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
 left:'<path d="M21 12H3m8-8-8 8 8 8"/>',
 right:'<path d="M3 12h18m-8-8 8 8-8 8"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 016-6h4a6 6 0 016 6v2"/>',
 team:'<path d="M2 20v-2a5 5 0 015-5h4a5 5 0 015 5v2M16 5a4 4 0 010 7m2 2a5 5 0 014 5v1"/><circle cx="9" cy="7" r="4"/>',
 exit:'<path d="M11 3H4v18h7M9 12h12m-5-5 5 5-5 5"/>'
}
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>'}
const asset=name=>name+'.webp'
const memory=new Map()
let transient=false
function save(k,v){memory.set(k,v);try{localStorage.setItem('avg-guide:'+k,JSON.stringify(v))}catch{transient=true}}
function read(k){if(memory.has(k))return memory.get(k);try{return JSON.parse(localStorage.getItem('avg-guide:'+k))}catch{return null}}
let lang=(read('lang')||'ru')==='en'?1:0,nick='',draft='',profile
const t=(ru,en)=>lang?en:ru
function persist(){save('p:'+nick,profile)}
// The browser sends only a random reference. Player names stay in local storage.
const playerCookie='avg_guide_reader'
function cookieValue(){
 try{return document.cookie.split(';').map(x=>x.trim()).find(x=>x.startsWith(playerCookie+'='))?.slice(playerCookie.length+1)}catch{return null}
}
function writeCookie(id){
 if(location.protocol==='file:')return
 // Without an explicit Path, cookies are scoped to the current directory.
 const secure=location.protocol==='https:'?'; Secure':''
 document.cookie=playerCookie+'='+id+'; Max-Age='+(id?31536000:0)+'; SameSite=Lax'+secure
}
function rememberPlayer(){
 let key=null
 try{
  const id=crypto.randomUUID()
  writeCookie(id)
  if(cookieValue()===id)key=id
 }catch{} // Offline files and cookie-blocked browsers can still use local storage.
 save('active',{key,name:nick})
}
function forgetPlayer(){
 save('active',null)
 try{writeCookie('')}catch{}
 nick='';profile=null;draft='';mapOpen=false
}
function selectPlayer(name){
 nick=name
 const saved=read('p:'+nick)
 profile=saved||{page:0,done:[],level:1,chips:[1,0,0],started:false}
 profile.started??=true
 mapOpen=!profile.started||profile.home===true
 persist()
}
function resumePlayer(){
 const active=read('active')
 if(!active||typeof active.name!=='string'||!active.name.trim()||active.name.length>40)return
 if(active.key!==null&&(!active.key||cookieValue()!==active.key))return
 const saved=read('p:'+active.name)
 if(!saved||!Number.isInteger(saved.page)||!chapters[saved.page]||!Array.isArray(saved.done)||!Array.isArray(saved.chips))return
 selectPlayer(active.name)
}
function header(){
 const linked=nick&&!mapOpen
 const brand=linked?'<button class="brand" data-map aria-label="'+t('AVG — на главную','AVG home')+'">':'<div class="brand">'
 return '<header>'+brand+'<svg viewBox="0 0 52 44" fill="currentColor" aria-hidden="true"><path d="M1 40 22 3l4 7L9 40zm13 0L35 3l4 7-17 30zm14 0 5-9 5 9zm5-21 4-7 15 28h-8z"/></svg><span>'+alliance.name+'</span>'+(linked?'</button>':'</div>')+'<div class="controls">'+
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
 '</p><form><label for="nick">'+t('Твой игровой ник','Your in-game nickname')+'</label><div class="row"><div class="field">'+icon('user')+'<input type="text" id="nick" required maxlength="40" autocomplete="off" spellcheck="false" placeholder="'+t('Введи ник','Enter nickname')+'"></div><button class="primary">'+t('Открыть гайд','Open guide')+'</button></div><p class="hint">'+t('Этот браузер запомнит ник и прогресс. Чтобы сменить игрока, нажми на ник вверху.','This browser remembers your nickname and progress. Tap your nickname at the top to switch players.')+'</p></form></main>'
}
function routePanel(){
 return '<section class="panel"><div class="row"><label for="level">'+t('Уровень Командного центра','Command Center level')+'</label><select id="level">'+limits.map((_,i)=>'<option>'+(i+1)+'</option>').join('')+'</select></div><div class="steps">'+milestones.map(n=>'<div><button data-level="'+n+'" aria-label="'+t('Уровень ','Level ')+n+'">'+n+'</button><span>'+t('Отряд №','Squad ')+route(n).slots+'</span></div>').join('')+'</div><p id="stats"></p><output id="goal"></output></section>'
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
 t('Неофициальный гайд AVG. Уровни зданий, навыки и награды взяты из игровых таблиц и справки Star Expansion за декабрь 2026 года. Приоритеты и сборки отражают опыт игроков. Иллюстрации созданы для гайда и могут отличаться от игры. После обновлений проверяй условия в игре. Подходы к прокачке и ролям также обсуждаются в гайдах Project Entropy. В английской версии названия переведены по смыслу.','Unofficial AVG guide. Building levels, skills and rewards come from December 2026 Star Expansion tables and in-game help. Priorities and lineups reflect player experience. The artwork is illustrative. Check requirements after updates. Project Entropy guides also informed the approach to leveling and roles. Translated terms may differ from the English interface.')+' v'+version+'</p>'+links.map(([u,n])=>'<a target="_blank" rel="noopener noreferrer" href="'+u+'">'+n+'</a>').join('')+'</details>'
}
function arrows(i,compact){
 const last=i===chapters.length-1
 const left=t('Предыдущая глава','Previous chapter')
 const right=last?t('К началу','Back to start'):t('Следующая глава','Next chapter')
 return '<div class="row pager '+(compact?'compact':'bottom')+'">'+
 '<button aria-label="'+left+'" title="'+left+'" '+(i?'data-page="'+(i-1)+'"':'disabled')+'>'+icon('left')+(compact?'':t('Назад','Back'))+'</button>'+
 '<button aria-label="'+right+'" title="'+right+'" class="primary" data-page="'+(last?0:i+1)+'">'+(compact?'':last?right:t('Дальше','Next'))+icon('right')+'</button></div>'
}
let mapOpen=false
const num=i=>String(i+1).padStart(2,'0')
function chapterList(s,full){
 return s.pages.map(i=>{
  const done=profile.done.includes(i)
  return '<button class="chapter" data-page="'+i+'" '+(!mapOpen&&i===profile.page?'aria-current="page"':'')+'><span class="'+(done?'done':'')+'">'+(done?'✓':num(i))+'</span><b>'+(full?briefs[i][lang]:chapters[i][0][lang])+'</b>'+(full?icon('right'):'')+'</button>'
 }).join('')
}
function contents(){
 const n=profile.page
 return '<main class="overview"><div class="map-intro"><div><div class="label">Star Expansion</div><h1 tabindex="-1">'+t('План развития','Progression guide')+'</h1><p>'+t('Начни с базы или выбери задачу, которая сейчас мешает расти.','Start with your base or pick the question that’s holding you back.')+'</p></div>'+
 '<button class="primary resume" data-page="'+n+'">'+(profile.started?t('Продолжить','Resume'):t('Начать с первой главы','Start chapter one'))+ (profile.started?' · '+num(n):'')+icon('right')+'</button></div>'+
 '<div class="stage-grid">'+stages.map((s,k)=>'<section class="stage">'+
 '<div class="scene"><img src="'+asset(art[s.image])+'" alt=""><div><small>'+t('Этап ','Stage ')+num(k)+'</small><h2>'+s.title[lang]+'</h2><p>'+s.hint[lang]+'</p></div></div>'+
 '<div class="stage-links">'+chapterList(s,true)+'</div></section>').join('')+'</div></main>'
}
function table(title,headers,rows){
 return '<div class="reference"><h2>'+title+'</h2><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([name,...rest])=>'<tr><th scope="row">'+name+'</th>'+rest.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
let schemeStock=8,schemeCap=10
function schemePanel(){
 return '<section class="panel"><b>'+t('Хватит ли места для пяти схем?','Room for all five schematics?')+'</b><p>'+t('До 6 схем в день бесплатно, до 8 с обоими фондами. Выбери свой лимит и укажи запас перед пополнением.','Up to 6 per day for free or 8 with both funds. Set your limit and the stock you expect before the refill.')+'</p>'+
 '<div class="inputs refill"><label>'+t('Лимит схем','Storage limit')+'<select id="scheme-cap"><option value="10">'+t('10 · базовый','10 · base')+'</option><option value="15">'+t('15 · Бета','15 · Beta')+'</option></select></label>'+
 '<label>'+t('Схем в запасе','Current stock')+'<input id="scheme-stock" type="number" inputmode="numeric" min="0" step="1" required></label></div><output id="room" aria-live="polite"></output></section>'
}
function updateSchemes(){
 const input=$('#scheme-stock')
 schemeCap=Number($('#scheme-cap').value)
 input.max=schemeCap
 const output=$('#room')
 if(!input.validity.valid){
  output.textContent=t('Введи целое число от 0 до '+schemeCap+'.','Enter a whole number from 0 to '+schemeCap+'.')
  return
 }
 schemeStock=Number(input.value)
 const use=schemePlan(schemeStock,schemeCap)
 output.textContent=use?t('Чтобы получить все 5 схем в 00:00 UTC, потрать минимум '+use+' до пополнения.','Use at least '+use+' before 00:00 UTC to receive all 5 schematics.'):t('Для всех пяти схем места хватит. После пополнения будет '+(schemeStock+5)+' из '+schemeCap+'.','All five will fit. After the refill you’ll have '+(schemeStock+5)+' of '+schemeCap+'.')
}
function unitDiagram(faction){
 const title=faction?t('Три юнита одной стихии','Three units of one element'):t('Один отряд — три юнита','One squad, three units')
 const note=faction?t('Для примера подбери героя, транспортное средство (ТС) и оружие транспортного средства (ОТС) термальной стихии. Проверь в характеристиках отряда, появился ли бонус термальных фишек.','Try a thermal hero, vehicle and vehicle weapon. Look for the thermal chip bonus in the squad stats.'):t('ТС — транспортное средство. ОТС — оружие транспортного средства. Каждый из трёх юнитов занимает своё место в отряде.','Each unit occupies its own slot. The vehicle weapon is a separate unit from the vehicle that carries it.')
 return '<section class="reference trio"><h2>'+title+'</h2><div class="trio-grid">'+[art[4],art[5],'weapon'].map((assetName,j)=>'<div><img src="'+asset(assetName)+'" alt=""><b>'+units[j][lang]+'</b></div>').join('')+'</div><p>'+note+'</p></section>'
}
function picture(i){
 switch(i){
  case 0:return routePanel()+unitDiagram(false)
  case 1:return table(t('Сколько схем можно получить за день','Daily boss schematics'),t(['Источник','Схемы'],['Source','Schematics']),t([
   ['Пополнение в 00:00 UTC','5'],['Миссии дня · 125 очков','+1'],['Фонды «Альфа» и «Бета»','+1 за каждый']
  ],[['Refill at 00:00 UTC','5'],['Daily Missions · 125 points','+1'],['Alpha and Beta funds','+1 each']]))+schemePanel()
  case 2:return table(t('Выбери следующую стройку','Choose your next building'),t(['Что мешает','Что улучшить'],['Bottleneck','Building']),t([
   ['Мало войск в отряде','Стратегический институт'],['Не хватает резервистов','Центр мобилизации'],['Герой достиг предела уровня','Центр героев'],['Дорогой герой не помещается в полк','Центр управления полками'],['В запасе мало обученных героев','Центр управления расстановкой']
  ],[['Low troop capacity','Strategic Institute'],['Too few reserves','Mobilization Center'],['Hero at level cap','Hero Center'],['Not enough command points','Regiment Management'],['Too few trained backups','Formation Management']]))
  case 3:return table(t('Пример полка на 25 очков','Sample 25-point regiment'),t(['Герой','Роль','Очки'],['Hero','Role','Cost']),t([
   ['Лоррейн','Защита',5],['Татьяна','Усиление полка',7],['Билли','Ожог',4],['Юкико','Урон по площади',4],['Нингаль','Щиты',5]
  ],[['Lorraine','Defense',5],['Tatiana','Team buffs',7],['Billy','Burn',4],['Yukiko','Area damage',4],['Ningal','Shields',5]]))
  case 4:return '<section class="reference stars"><h2>'+t('Цена каждой новой звезды','Cost per new star')+'</h2><div class="star-grid">'+costs.map((cost,j)=>'<div><span>'+(j+1)+' ★</span><strong>'+(cost*5)+'</strong><small>'+t('чипов','chips')+'</small></div>').join('')+'</div></section>'+chipPanel()
  case 5:return table(t('Что усиливать у героя','Match the stat to the skill'),t(['Способность','Характеристика'],['Skill','Stat']),t([
   ['Урон Юкико','Огневая атака'],['Прочность щита Нингаль','Атака энергии'],['Частота щитов Нингаль','Скорость атаки'],['Лечение Вульф','Основная защита']
  ],[['Yukiko’s damage','Firepower'],['Ningal’s shield strength','Energy attack'],['Ningal’s shield frequency','Attack speed'],['Wulf’s healing','Base defense']]))
  case 6:return unitDiagram(true)
  case 7:return '<section class="reference field-plan"><h2>'+t('Пример расстановки в автобою','Sample auto-battle formation')+'</h2><div class="formation"><div class="opponent">'+t('Противник','Enemy')+'</div><div class="front">'+t('Танк','Tank')+'</div><div class="middle"><span>'+t('Щиты','Shields')+'</span><span>'+t('Усиление','Buffs')+'</span></div><div class="rear"><span>'+t('Стрелок','Shooter')+'</span><span>'+t('Стрелок','Shooter')+'</span></div></div><p>'+t('Первый удар принимает танк. Проверь, дотягиваются ли щиты до него и достают ли стрелки до цели.','The tank takes the first hit. Check that shields reach it and your shooters are in range.')+'</p></section>'
  case 8:return table(t('Порядок действий на день','Daily routine'),t(['Когда','Что сделать'],['When','What to do']),t([
   ['При входе','Проверить схемы и выбрать исполина по значку груза'],['За 125 очков','Забрать схему из ящика миссий дня'],['Перед расходом запасов','Проверить тему Шоудауна'],['Перед боем','Сверить время и точку сбора с альянсом'],['До 00:00 UTC','Освободить место для пяти схем']
  ],[['On login','Check schematics and pick a boss by its cargo icon'],['At 125 points','Claim the Daily Missions schematic'],['Before spending','Check the Showdown theme'],['Before battle','Confirm the alliance rally time and location'],['Before 00:00 UTC','Make room for five schematics']]))
  case 9:return table(t('Что переносится в новый сезон','What carries over'),t(['Остается','Сбрасывается'],['Keep','Reset']),t([
   ['Герои и специализации','Уровни героев'],['Транспорт и чертежи','Уровни транспорта'],['Чипы и фишки','Основные ресурсы'],['Аксессуары','Уровни зданий и резервисты']
  ],[['Heroes and specializations','Hero levels'],['Vehicles and blueprints','Vehicle levels'],['Hero and faction chips','Basic resources'],['Accessories','Building levels and reserves']]))
 }
}
function galleryButton(i){
 if(!vehicles[i])return ''
 return '<button class="enlarge" data-view aria-haspopup="dialog"><span aria-hidden="true">⤢</span>'+(i===1?t('Рассмотреть бой','View battle'):t('Рассмотреть ТС','View vehicles'))+'</button>'
}
function viewVehicles(i){
 const viewer=$('#viewer')
 viewer.querySelector('img').src=asset(art[i])
 viewer.querySelector('h2').textContent=vehicles[i][lang]
 viewer.querySelector('button').ariaLabel=t('Закрыть','Close')
 viewer.querySelector('button').onclick=()=>viewer.close()
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
 viewer.showModal()
}
function homeButton(top){
 return '<button '+(top?'id="map"':'class="return-home"')+' data-map>'+icon('home')+t('На главную','Home')+'</button>'
}
function reader(){
 const i=profile.page,c=chapters[i].map(pair=>pair[lang]),total=chapters.length,done=profile.done
 const nav=stages.map((s,k)=>'<div class="group-title">'+num(k)+' &nbsp; '+s.title[lang]+'</div>'+chapterList(s,false)).join('')
 const [more,example]=c.at(-2).split('|')
 return '<main><aside>'+homeButton(true)+'<div class="progress"><span>'+t('Мой прогресс','My progress')+' &nbsp;'+done.length+' / '+total+'</span></div><progress max="'+total+'" value="'+done.length+'"></progress><nav id="toc">'+nav+'</nav>'+invite()+'</aside><article>'+
 (transient?'<p>'+t('Браузер запретил сохранение. Прогресс доступен до перезагрузки.','Storage is disabled. Progress lasts until you reload.')+'</p>':'')+
 '<div class="row chapter-head"><div class="label">'+t('Глава ','Chapter ')+num(i)+' / '+total+'</div>'+arrows(i,true)+'</div>'+
 '<div class="chapter-art"><img alt="" src="'+asset(art[i])+'"><div><small>'+stageOf(i).title[lang]+'</small><h1 tabindex="-1">'+c[1]+'</h1></div>'+galleryButton(i)+'</div><p class="lead">'+c[2]+'</p>'+
 picture(i)+
 '<div class="walkthrough">'+c.slice(3,-2).map((s,j)=>{const [h,p]=s.split('|');return '<section><h2><span>'+num(j)+'</span>'+h+'</h2><p>'+p+'</p></section>'}).join('')+'</div>'+
 '<details class="more"><summary>'+more+'</summary><p>'+example+'</p></details><label class="task"><input type="checkbox" id="done" '+(done.includes(i)?'checked':'')+'>'+c.at(-1)+'</label>'+
 arrows(i,false)+homeButton(false)+sources()+'</article></main>'
}
function render(){
 document.documentElement.lang=t('ru','en')
 document.title='Star Expansion | '+(nick&&!mapOpen?chapters[profile.page][0][lang]:t('Гайд для новичков','Beginner’s guide'))+' | AVG'
 app.className=nick?'reader':'gate'
 app.innerHTML=header()+(nick?(mapOpen?contents():reader()):gate())+footer()
 if(!nick){
  $('#nick').value=draft
  $('#nick').oninput=e=>{draft=e.target.value;e.target.setCustomValidity('')}
  $('form').onsubmit=e=>{
   e.preventDefault()
   const name=$('#nick').value.trim().normalize('NFC')
   if(!name){$('#nick').setCustomValidity(t('Введи ник','Enter your nickname'));$('#nick').reportValidity();return}
   selectPlayer(name)
   rememberPlayer()
   draft='';render();window.scrollTo(0,0)
  }
  return
 }
 $('.who b').textContent=nick
 $('#logout').onclick=()=>{forgetPlayer();render();window.scrollTo(0,0)}
 if(mapOpen)return
 if($('#scheme-cap')){
  $('#scheme-cap').value=schemeCap
  $('#scheme-stock').value=schemeStock
  $('#scheme-cap').onchange=$('#scheme-stock').oninput=updateSchemes
  updateSchemes()
 }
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
 if(b.hasAttribute('data-view'))return viewVehicles(profile.page)
 if(b.hasAttribute('data-map'))return openHome()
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
function openHome(){
 mapOpen=true;profile.home=true;persist();render()
 window.scrollTo(0,0);$('h1').focus({preventScroll:true})
}
function openPage(i){
 if(i<0||i>=chapters.length)return
 mapOpen=false;profile.home=false;profile.started=true;profile.page=i;persist();render()
 window.scrollTo(0,0);$('h1').focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(!nick||mapOpen||dialog.open||$('#viewer').open||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||e.target.closest('input,select,textarea,[contenteditable]'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  openPage(profile.page+(e.key==='ArrowLeft'?-1:1))
 }
})
resumePlayer()
render()
