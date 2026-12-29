const app=document.querySelector('#app'), dialog=document.querySelector('#join')
const $=selector=>document.querySelector(selector)
const icons={
 aim:'<circle cx="12" cy="12" r="8"/><path d="M12 1v7m0 8v7M1 12h7m8 0h7"/>',
 shield:'<path d="M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM12 7v10"/>',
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
// The login cookie carries only a random reference.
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
 nick='';profile=null;draft='';mapOpen=false;rallyExpanded=false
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
// The Netlify build supplies a session interval. Static mirrors have no endpoint.
const visitInterval=location.protocol==='https:'?Number(document.documentElement.dataset?.visitMinutes)*60000:0
let shareDraft=false
function allowVisits(){
 if(!visitInterval||!nick)return false
 try{return localStorage.getItem('avg-guide:visits:'+nick)==='true'}catch{return false}
}
function chooseVisits(allow){
 if(!visitInterval||!nick)return
 save('visits:'+nick,allow)
 render()
 if(allow)visitActivity()
}
function visitControl(){
 if(!visitInterval)return ''
 const prompt=t('Разрешаю автору гайда видеть мой ник и число посещений.','Let the guide author see my nickname and visit count.')
 if(nick&&read('visits:'+nick)===null){
  return '<aside class="visits">'+t('Разрешить автору гайда видеть твой ник и число посещений?','May the guide author see your nickname and visit count?')+
   '<button type="button" data-visits-yes>'+t('Разрешить','Allow')+'</button><button type="button" data-visits-no>'+t('Нет','No')+'</button></aside>'
 }
 return '<label class="visits"><input id="share-visits" type="checkbox" '+((nick?allowVisits():shareDraft)?'checked':'')+'>'+prompt+'</label>'
}
let retryAfter=0
function visitActivity(now=Date.now()){
 if(!visitInterval||!nick||document.hidden||!allowVisits())return
 const key='avg-guide:tab:'+nick
 try{
  const last=Number(sessionStorage.getItem(key))
  if(last&&now-last<visitInterval){
   if(now-last>=1000)sessionStorage.setItem(key,String(now))
   return
  }
  if(now<retryAfter)return
  sessionStorage.setItem(key,String(now))
 }catch{return}
 fetch('/.netlify/functions/visit',{method:'POST',credentials:'omit',referrerPolicy:'origin',
  mode:'same-origin',redirect:'error',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({nickname:nick})})
  .then(response=>{if(!response.ok)throw Error()})
  .catch(()=>{
   // Let a later interaction retry without blocking access or flooding the site.
   retryAfter=Date.now()+60000
   try{sessionStorage.removeItem(key)}catch{}
  })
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
 t('Приходи на захваты, охоту и Дредвирма вместе с AVG. Даже если полк ещё растёт, твои отряды помогают занять цель. Найди [AVG] AVENGERS в списке альянсов Star Expansion и подай заявку. Если нужна помощь, напиши в игре любому из офицеров.','Join AVG for captures, hunts and Dreadwyrm battles. Even a growing regiment helps secure objectives. Find [AVG] AVENGERS in the Star Expansion alliance list and apply. For help, message any of our officers in the game.')+'</p><b>'+t('Офицеры AVG','AVG officers')+'</b><div class="names">'+alliance.officers.map(n=>'<b>'+n+'</b>').join('')+'</div><p class="hint">'+t('Состав на 29 декабря 2026 года.','Roster as of December 29, 2026.')+'</p>'
 $('.close').onclick=()=>dialog.close()
 dialog.showModal()
}
function gate(){
 return '<main><div class="label">'+t('Гайд для новичков','Beginner’s guide')+'</div><h1>Star <span>Expansion</span></h1><p class="subtitle">'+
 t('Как открыть пять отрядов и усилить их с помощью построек, героев и техники.','Unlock five squads and strengthen them with buildings, heroes and vehicles.')+
 '</p><form><label for="nick">'+t('Твой игровой ник','Your in-game nickname')+'</label><div class="row"><div class="field">'+icon('user')+'<input type="text" id="nick" required maxlength="40" autocomplete="off" spellcheck="false" placeholder="'+t('Введи ник','Enter nickname')+'"></div><button class="primary">'+t('Открыть гайд','Open guide')+'</button></div><p class="hint">'+t('Этот браузер запомнит ник и прогресс. Чтобы сменить игрока, нажми на ник вверху.','This browser remembers your nickname and progress. Tap your nickname at the top to switch players.')+'</p>'+visitControl()+'</form></main>'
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
let mapOpen=false,rallyExpanded=false
const num=i=>String(i+1).padStart(2,'0')
function chapterList(s,full){
 return s.pages.map(i=>{
  const done=profile.done.includes(i)
  return '<button class="chapter" data-page="'+i+'" '+(!mapOpen&&i===profile.page?'aria-current="page"':'')+'><span class="'+(done?'done':'')+'">'+(done?'✓':num(i))+'</span><b>'+(full?briefs[i][lang]:chapters[i][0][lang])+'</b>'+(full?icon('right'):'')+'</button>'
 }).join('')
}
function rallyToggleText(){
 return (rallyExpanded?t('Свернуть','Show less'):t('Как участвовать','How to join'))+icon('right')
}
function rallyMessage(now){
 if(now>=passDay.from&&now<passDay.until)return {
  label:t('Сегодня · 29 декабря','Today · Dec 29'),
  ask:t('Берём проход Интериори!','Take Interiori Pass!'),
  prize:t('За первый захват альянс получит <b>150 монет и ящик с героями</b>.','For the first capture, the alliance earns <b>150 coins and a hero chest</b>.'),
  reward:t('16:00 UTC · 19:00 МСК','16:00 UTC · 19:00 MSK'),
  extra:'',
  title:t('Сегодня берём проход Интериори!','Help take Interiori Pass today!'),
  text:t('Первый захват в 16:00 UTC (19:00 МСК). Проход откроет путь к новой территории. Пополни отряды и приходи к метке офицера заранее. Даже один отряд поможет нам занять землю быстрее.','The first capture starts at 16:00 UTC (19:00 MSK). The pass opens a route into new territory. Refill your squads and meet at the officer’s marker early. Even one squad helps us claim land faster.'),
  example:t('Что делать на месте','At the pass'),
  detail:t('Войди в зону прохода вместе с союзниками. Чем больше там наших войск, тем быстрее мы получим право на захват. Оставайся в зоне, пока бьём защитника и сам пункт.','Enter the capture zone with your allies. More troops in the zone help us secure occupation rights faster. Stay inside while we fight the defender and take the site.'),
  badge:'16:00 UTC',
  caption:t('19:00 МСК','19:00 MSK')
 }
 return {
  label:t('Сбор альянса','Alliance rally'),wideLabel:t('Ближайший сбор','Next rally'),
  ask:t('Приходи на захват!','Join the capture!'),
  when:t('Проверь время в объявлениях альянса. Поможет даже один отряд.','Check alliance notices for the time. Even one squad helps.'),
  reward:t('350 монет','350 coins'),
  extra:t(' за первый захват лаборатории ур. 12',' for your first level 12 lab capture'),
  title:t('Твой первый отряд уже нужен на захвате','Your first squad can help take a site'),
  text:t('Узнай время сбора в объявлениях альянса. Встань вместе со своими в зоне цели. Чем больше там наших войск, тем быстрее мы получим право на захват.','Check alliance notices for the rally time. Move into the objective zone with your allies. More troops inside help us secure occupation rights sooner.'),
  example:t('Лаборатория ур. 12','Level 12 lab'),
  detail:t('За первую оккупацию всем по 50 монет. За первое участие тебе ещё 300, капсула и ящик. Пока держим лабораторию, обучение войск ускоряется на 5%.','Everyone earns 50 coins on first occupation. Your first participation adds 300 coins, a capsule and a chest. Holding the lab boosts troop training speed by 5%.'),
  badge:'350',
  caption:t('монет за первый захват лаборатории с командой','coins for joining the first lab capture')
 }
}
function rallyTeaser(m){
 return '<button class="rally-teaser" data-rally aria-controls="rally-details" aria-expanded="'+rallyExpanded+'">'+
 '<img alt="" src="'+asset('alliance')+'"><span class="rally-kicker">'+icon('team')+alliance.tag+' · '+m.label+'</span>'+
 '<strong>'+m.ask+'</strong><span class="rally-when">'+(m.prize||m.when)+'</span>'+
 '<span class="rally-reward"><b>'+m.reward+'</b>'+m.extra+'</span>'+
 '<span class="rally-toggle">'+rallyToggleText()+'</span></button>'
}
function rallyPoster(now=Date.now()){
 const m=rallyMessage(now)
 const active=seasonExamples[2]
 const action=(i,num,title,body)=>'<button class="rally-step" data-page="'+i+'"><strong><small>'+num+'</small>'+title+icon('right')+'</strong><span>'+body+'</span></button>'
 const labels=t(['Без альянса','Слабый · без участия','Сильный · с участием'],['Solo','Weak · passive','Strong · active'])
 return '<section class="rally" aria-label="'+t('Сбор альянса','Alliance rally')+'">'+rallyTeaser(m)+
 '<div id="rally-details"><div class="rally-art"><img alt="" src="'+asset('alliance')+'">'+
 '<div class="rally-copy"><div class="label">'+icon('team')+alliance.tag+' · '+(m.wideLabel||m.label)+'</div>'+
 '<h2 id="rally-title">'+m.title+'</h2><p>'+m.text+'</p>'+
 (m.prize?'<p class="rally-prize">'+m.prize+'</p>':'')+
 '<div class="rally-example"><strong>'+m.example+'</strong><p>'+m.detail+'</p></div></div>'+
 '<div class="rally-bounty"><b>'+icon('aim')+m.badge+'</b>'+m.caption+'</div></div>'+
 '<div class="rally-path">'+
 action(0,'01',t('Собери пять отрядов','Field five squads'),t('Охоться на исполинов со схемами. На добытые ресурсы подними Командный центр (КЦ) до уровня 15, чтобы открыть пятый отряд.','Use schematics to hunt bosses. Spend the loot on Command Center (CC) upgrades to unlock your fifth squad at level 15.'))+
 action(2,'02',t('Усиль полк','Build up your regiment'),t('После КЦ 15 развивай атаку, защиту и численность войск. Перед сбором попроси союзников помочь с обучением резервистов.','After CC 15, build up attack, defense and troop capacity. Ask allies to help train reserves before a rally.'))+
 action(5,'03',t('Собирай снаряжение D5','Work toward D5 gear'),t('Пополняй хранилище альянса. В AVG пять обычных взносов дают 1 625 очков. Это пять ядер Энергии на легендарную вещь.','While building, contribute to alliance storage. In AVG five regular contributions earn 1 625 points, enough for five Energy Cores in the shop.'))+
 action(8,'04',t('Приходи на сборы','Join rallies'),t('Побеждай Дредвирма вместе с альянсом ради ресурсов на стройку. Перед улучшением героев сверь тему дня в Шоудауне.','Check the Dreadwyrm summon time. A win funds your next upgrade. Check the Showdown theme before spending hero materials.'))+
 '</div><div class="rally-stats"><div><h3>'+t('Монеты за 40 дней','Coins over 40 days')+'</h3>'+
 seasonExamples.map((e,i)=>'<div class="rally-bar"><span>'+labels[i]+'</span><div><i style="width:'+100*e.total/active.total+'%"></i></div><b>'+coins(e.total)+'</b></div>').join('')+
 '</div><div><p>'+t('В примере с сильным альянсом ты также получишь ','In the strong alliance example, you also get ')+'<b>'+active.ciphers+t(' легендарных шифров',' legendary ciphers')+'</b>'+t(' и ',' and ')+'<b>'+active.gear+t(' ядер для D5',' D5 cores')+'</b>'+t(' за Шоудаун и покупки на очки альянса.',' from Showdown and Alliance Shop purchases.')+'</p>'+
 '<div class="rally-links"><button data-page="8">'+t('Сравнить варианты','Compare paths')+icon('right')+'</button>'+invite()+'</div></div></div>'+
 '<button class="rally-close" data-rally>'+t('Свернуть','Show less')+icon('right')+'</button></div></section>'
}
function contents(now=Date.now()){
 const n=profile.page
 return '<main class="overview"><div class="map-intro"><div><div class="label">Star Expansion</div><h1 tabindex="-1">'+t('План развития','Progression guide')+'</h1></div>'+
 '<div class="map-actions"><button class="primary resume" data-page="'+n+'">'+(profile.started?t('Продолжить','Resume'):'<span class="resume-long">'+t('Начать с первой главы','Start chapter one')+'</span><span class="resume-short">'+t('Начать гайд','Start guide')+'</span>')+ (profile.started?' · '+num(n):'')+icon('right')+'</button>'+
 '<button class="jump" data-chapters>'+icon('grid')+t('Все главы','All chapters')+'</button></div></div>'+
 rallyPoster(now)+'<div class="stage-grid" tabindex="-1">'+stages.map((s,k)=>'<section class="stage">'+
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
let buildFrom=5
function compareBuildings(n){
 const a=buildingStats(n),b=buildingStats(n+1)
 const row=(symbol,name,stat,key,suffix='')=>'<div class="bonus">'+icon(symbol)+'<div><b>'+name+'</b><small>'+stat+'</small></div><strong>+'+a[key]+suffix+' → +'+b[key]+suffix+'</strong></div>'
 const extra=b.troops-a.troops
 return row('aim',t('Центр управления огнем','Fire Control Center'),t('Каждый вид атаки · огневая и энергетическая','Each attack stat · Firepower and Energy'),'attack')+
 row('shield',t('Завод сплавов','Alloy Plant'),t('Основная защита','Base defense'),'base')+
 '<div class="bonus sub"><small>'+t('Снижение всего входящего урона','All incoming damage reduction')+'</small><strong>'+a.reduction+'% → '+b.reduction+'%</strong></div>'+
 row('shield',t('Станция сборки ТС','Vehicle Assembly Station'),t('Каждая защита · от огневой мощи и энергии','Each defense stat · Firepower and Energy'),'defense')+
 row('team',t('Стратегический институт','Strategic Institute'),t('Лимит войск в одном отряде','Troop capacity per squad'),'troops')+
 row('aim',t('Станция стихии','Elemental station'),t('Обе атаки и основная защита по отдельности. Только для ТС своей стихии.','Each attack stat and base defense. Matching vehicles only.'),'element')+
 '<p>'+t('Институт даст ещё '+extra+' мест в каждом отряде. Чтобы занять их во всех пяти, подготовь '+(5*extra)+' резервистов.','The Institute adds '+extra+' slots per squad. Train '+(5*extra)+' reserves to fill them across five squads.')+'</p>'
}
function buildingPanel(){
 return '<section class="reference builds"><h2>'+t('Что даст следующий уровень','What the next level adds')+'</h2><p>'+t('Выбери уровень самой постройки. В каждой строке показан её суммарный бонус до и после улучшения. Значения без знака % даны в очках или местах для бойцов.','Select a building level. Each row shows the total bonus before and after the upgrade. Values without % are stat points or troop slots.')+'</p>'+
 '<label>'+t('Уровень здания','Building level')+'<select id="build-from">'+Array.from({length:15},(_,n)=>'<option value="'+n+'"'+(buildFrom===n?' selected':'')+'>'+n+' → '+(n+1)+'</option>').join('')+'</select></label>'+
 '<div aria-live="polite" id="comparison">'+compareBuildings(buildFrom)+'</div></section>'
}
function supportBuildings(){
 return table(t('Когда нужны другие постройки','When to build other facilities'),t(['Ситуация','Что сделать'],['Situation','Next step']),t([
 ['Не успеваешь восполнять потери','Проверь скорость, лимит и размер группы на обучении в Центре мобилизации и Центре боевой подготовки. На обучение оставь ресурсы.'],
 ['На ледяной планете велики потери','Если доступен Центр адаптации к климату, проверь его снижение входящего урона. На уровне 10 оно составляет 7,5%, на 20-м — 15%. Не складывай проценты с Заводом сплавов без проверки в игре.'],
 ['Герой достиг предела','Центр героев на уровнях 10, 15 и 20 поднимает предел до 28, 38 и 50 соответственно. Уровень самого героя тоже увеличивает вместимость его отряда.'],
 ['На героя не хватает очка','Центр управления полками даёт от 1 до 5 дополнительных очков командования. Они определяют, каких героев можно взять вместе. За число бойцов отвечает лимит войск.'],
 ['Нужен запасной состав','Центр управления расстановкой даёт от 3 до 15 мест для кадетов. Их уровень равен самому низкому из уровней пяти героев-инструкторов.'],
 ['Не хватает снаряжения','Фабрика снаряжения ускоряет изготовление и даёт Пустокамень. В главе 6 сравни броню D4 и D5 и проверь бонусы на ближайших уровнях.'],
 ['Нужный уровень закрыт','Открой требования стройки. Например, для КЦ 17 нужен Центр мобилизации 16, а для Центра управления полками 4 нужен КЦ 18.']
 ],[
 ['Slow replacements','Compare training speed, capacity and batch size at the Mobilization Center and Combat Training Center. Reserve resources for training.'],
 ['Heavy losses on the ice planet','If available, check the Climate Adaptation Center. It reduces incoming damage by 7.5% at level 10 and 15% at level 20. Check in game how this interacts with the Alloy Plant before adding the percentages.'],
 ['Hero at level cap','Hero Center levels 10, 15 and 20 raise the cap to 28, 38 and 50 respectively. Leveling the hero also increases squad capacity.'],
 ['One point short for a hero','The Regiment Management Center adds 1 to 5 command points. They determine which heroes you can field together. Troop capacity determines how many soldiers they bring.'],
 ['Need backup heroes','The Formation Management Center has 3 to 15 cadet slots. Cadets match the lowest level among your five instructors.'],
 ['Gear shortage','The Equipment Factory speeds up crafting and provides Voidstone. See chapter 6 for D4 vs. D5 armor and upcoming bonuses.'],
 ['Upgrade locked','Check prerequisites. CC 17 requires Mobilization 16, and Regiment Management 4 requires CC 18.']
 ]))
}
function artCard(key,label){
 return '<button data-art="'+key+'" aria-haspopup="dialog"><img src="'+asset(key)+'" alt=""><b>'+label+'</b><small>'+portraits[key][lang]+'</small></button>'
}
function unitDiagram(faction){
 const title=faction?t('Три юнита одной стихии','Three units of one element'):t('Один отряд — три юнита','One squad, three units')
 const note=faction?t('У Татьяны для слияния «Атомное сердце» нужны термальные ТС и ОТС. Пока её отряд в бою, огневая атака всех отрядов растёт на 12%, а шанс срабатывания навыков всех твоих ТС увеличивается на 15%. Отдельно проверь бонус термальных фишек в характеристиках отряда.','Tatiana’s Atomic Heart fusion needs a thermal vehicle and a thermal vehicle weapon. While her squad is fighting, all squads gain 12% Firepower and all your vehicles gain 15% skill activation chance. Check the thermal chip bonus separately in squad stats.'):t('В этом примере Татьяна ведёт отряд. «Грифон» занимает место транспортного средства (ТС). «Реликварий» занимает место оружия транспортного средства (ОТС) и может дать союзникам щиты. Снаряжение героя надевается отдельно.','In this example, Tatiana leads the squad. Gryphon fills the vehicle slot. Reliquary fills the vehicle weapon slot and can shield allies. Equip the hero’s personal gear separately.')
 return '<section class="reference trio"><h2>'+title+'</h2><div class="trio-grid">'+[art[4],art[5],'weapon'].map((key,j)=>artCard(key,units[j][lang])).join('')+'</div><p>'+note+'</p></section>'
}
let chosenGear=0
function gearLevels(i){
 const item=d5Items[i]
 return table(item.name[lang],t(['Ур.','Новый бонус'],['Lv.','New bonus']),item.bonuses.map((pair,j)=>[10*(j+1),pair[lang]]))
}
function gearOverview(){
 const decimal=n=>String(n).replace('.',t(',','.'))
 function bars(title,d4,d5,unit=''){
  return '<div class="gear-bars"><b>'+title+'</b>'+[d4,d5].map((v,i)=>'<div><span>D'+(4+i)+'</span><i aria-hidden="true" style="width:'+100*v/d5+'%"></i><strong>'+decimal(v)+unit+'</strong></div>').join('')+'</div>'
 }
 return '<section class="reference gear"><h2>'+t('Эпическая и легендарная броня на 20-м уровне','Epic vs. legendary armor at level 20')+'</h2><p>'+t('Сравним две строки в карточках плазменной брони D4 и брони Stellarcore D5.','Compare two stats on D4 Plasma Armor and D5 Stellarcore armor.')+'</p>'+
 bars(t('Основная защита в очках','Base defense in points'),3.84,19.2)+
 bars(t('Усиление получаемого щита','Shield received bonus'),1.8,9,'%')+
 '<p>'+t('У D5 обе прибавки в пять раз выше. Ещё у неё есть 9% снижения входящего урона. Эти цифры относятся к самой вещи. Из них нельзя сделать вывод, что весь полк проживёт в пять раз дольше.','D5 gives five times as much of each bonus. It also lists 9% incoming damage reduction. These are item stats. They don’t imply a fivefold increase in regiment survival.')+'</p></section>'+
 '<details class="more"><summary>'+t('А что с атакой? Сравнение пистолетов на 25-м уровне','What about attack? Two level 25 pistols')+'</summary><p>'+t('В предпросмотре улучшения «Пульса» D4 до 25-го уровня указано 8,02 очка огневой атаки. У «Сингулярности» D5 того же уровня в этой строке 40,1. Отдельно у неё есть +5% к наносимому урону. Сравнивай одинаковые строки. Очки атаки, проценты и пробитие влияют на урон по-разному.','The D4 Pulse upgrade preview shows 8.02 flat Firepower at level 25. A level 25 D5 Singularity shows 40.1 on the same line and a separate +5% damage dealt bonus. Compare matching stats. Flat attack, percentages and penetration affect damage differently.')+'</p></details>'+
 '<section class="reference gear-steps"><h2>'+t('Что открывается на уровнях 10, 20, 30 и 40','What unlocks at levels 10, 20, 30 and 40')+'</h2><p>'+t('Выбери предмет D5. В таблице показаны дополнительные бонусы, которые открываются по мере прокачки. Базовые характеристики вещи растут отдельно.','Choose a D5 item. The table shows extra bonuses unlocked at each milestone. The item’s base stats grow separately.')+'</p><label>'+t('Предмет D5','D5 item')+'<select id="gear-select">'+d5Items.map((item,i)=>'<option value="'+i+'"'+(chosenGear===i?' selected':'')+'>'+item.name[lang]+'</option>').join('')+'</select></label><div id="gear-levels" aria-live="polite">'+gearLevels(chosenGear)+'</div></section>'
}
function weaponChoice(){
 return '<section class="reference trio"><h2>'+t('Пример замены ОТС в одном отряде','Example of a vehicle weapon swap')+'</h2><div class="trio-grid pair">'+artCard('weapon',t('Щиты','Shielding'))+artCard('p71',t('Урон по площади','Area damage'))+'</div><p>'+
 t('Оставим в отряде Татьяну и «Грифона» и поменяем только ОТС. «Реликварий — Святость» даёт каждому отряду отдельный шанс получить «Могучий щит». Р71 наносит урон цели и врагам в радиусе одной клетки от неё. Урон зависит от огневой атаки ТС. Оба ОТС термальные, поэтому при замене меняется эффект оружия, а условие слияния «Атомное сердце» по-прежнему выполнено.','In this example, Tatiana and Gryphon stay in the squad. Only the vehicle weapon changes. Reliquary — Holiness gives each squad a separate chance to gain Mighty Shield. The P71 deals damage to the target and enemies within one tile of it. Damage scales with vehicle Firepower. Both weapons are thermal, so switching changes the weapon effect while keeping the requirements for Atomic Heart fusion satisfied.')+'</p></section>'
}
function modeGuide(){
 return table(t('Что важно в каждом режиме','What matters in each mode'),t(['Режим','Какие отряды пригодятся'],['Mode','Squads to consider']),t([
 ['Межзвёздный турнир','Стойкий передний отряд, поддержка в радиусе щитов и стрелки за ними. Здесь важна расстановка.'],
 ['Галактическое кольцо','Стрелки, способные пережить прямую атаку, и поддержка, которая успеет их прикрыть. Цель выбираешь вручную.'],
 ['Дуэль в поле','Несколько отрядов с близкой дальностью, которые могут одновременно бить одну цель.'],
 ['Массовая война','Урон по площади против группы, защита от ответного огня и поддержка союзников.']
 ],[
 ['Interstellar Tournament','A durable front squad, support within shield range and shooters behind them. Starting positions matter here.'],
 ['Galactic Ring','Shooters who can withstand direct attacks and support that can protect them in time. You pick targets manually.'],
 ['Field duel','Squads with similar range that can hit the same target together.'],
 ['Large-scale warfare','Area damage against tightly packed groups, protection from return fire and support for allies.']
 ]))
}
function arenaRewards(){
 return table(t('Пример наград турнира','Sample tournament rewards'),t(['Место','Жетоны в день','Итог сезона'],['Rank','Tokens per day','Season reward']),t([
 ['101–150',600,'300 монет'],['81–100',800,'400 монет и 5 чертежей «Центавра»']
 ],[['101–150',600,'300 coins'],['81–100',800,'400 coins and 5 Centaur blueprints']]))+
 '<p>'+t('Например, переход со 101-го на 100-е место даёт на 200 жетонов в день больше. За неделю на этой позиции разница составит 1 400 жетонов. Сезонная награда зависит от места на финише. Сверь свою таблицу в разделе «Турнир → Ранг → Награды».','Moving from rank 101 to 100 earns 200 more tokens a day. Hold that rank for a week and the difference is 1,400 tokens. The season reward depends on your finishing rank. Check Tournament → Rank → Rewards for your season.')+'</p>'
}
function arenaFormation(){
 return '<section class="reference field-plan"><h2>'+t('Пример расстановки на турнире','Tournament auto-battle example')+'</h2><div class="formation"><div class="opponent">'+t('Противник','Enemy')+'</div><div class="front">'+t('Танк','Tank')+'</div><div class="middle"><span>'+t('Щиты','Shields')+'</span><span>'+t('Усиление','Buffs')+'</span></div><div class="rear"><span>'+t('Стрелок','Shooter')+'</span><span>'+t('Стрелок','Shooter')+'</span></div></div><p>'+t('В этом примере танк выдвинут вперёд, чтобы принять первый удар. Проверь, дотягиваются ли щиты до него и достают ли стрелки до цели.','Here the tank starts out front to draw the first hit. Check that shields reach it and your shooters are in range.')+'</p></section>'
}
function energySources(){
 return table(t('Где взять Ядро Энергии для D5','Where to get an Energy Core for D5'),t(['Магазин','Цена за одно ядро'],['Shop','Price per core']),t([
 ['Арены','15 жетонов за место в турнире'],
 ['Альянса','300 личных очков за задания и взносы'],
 ['Трофеев','2 500 жетонов за победы над командирами на карте']
 ],[
 ['Arena','15 Arena Tokens from the tournament ranking'],
 ['Alliance','300 personal points from missions and contributions'],
 ['Trophy','2 500 Trophy Tokens from defeating commanders on the map']
 ]))+'<p>'+t('Это три разные валюты. В магазине Арены лимит этой позиции составлял 50 ядер, в магазине альянса — 20. Перед покупкой сверь свой лимит, таймер обновления и рецепт вещи.','These are three separate currencies. The observed limits were 50 cores in the Arena Shop and 20 in the Alliance Shop. Check your purchase limit, refresh timer and recipe before spending.')+'</p>'
}
function ringRewards(){
 return table(t('Кольцо · награда за одну победу','Ring rewards per win'),t(['Ранг','Билеты','Пластины'],['Rank','Tickets','Plates']),[
  [t('Бронза','Bronze'),150,'5 000'],[t('Серебро','Silver'),250,'7 500'],[t('Золото','Gold'),350,'10 000'],[t('Мастер','Master'),450,'12 500'],[t('Король','King'),600,'15 000']
 ])+'<p>'+t('Три победы в ранге «Золото» дают 1 050 галактических билетов и 30 000 пластин. В ранге «Мастер» за три победы выйдет 1 350 билетов и 37 500 пластин. Когда счётчик наград исчерпан, следующие матчи всё ещё влияют на рейтинг.','Three Gold wins earn 1 050 Galactic Tickets and 30 000 plates. Three Master wins earn 1 350 tickets and 37 500 plates. After the daily victory rewards run out, further matches still affect your rating.')+'</p>'+
 '<details class="more"><summary>'+t('Галактический магазин и итог сезона','Galactic Shop and season rewards')+'</summary><p>'+t('Один чертёж «Центавра» стоит 1 000 билетов. За 100 билетов можно взять 100 Виталити батареек для улучшения аксессуаров или капсулу со случайной фишкой первого уровня. Детектор Звёздного Сдвига стоит 500 билетов. Проверь остаток покупок у каждого товара.','One Centaur blueprint costs 1,000 tickets. For 100 tickets you can get 100 Vitality Batteries for accessory upgrades or a capsule with a random level 1 faction chip. A Star Shift Detector costs 500 tickets. Check the remaining purchases for each item.')+'</p>'+
 table(t('Награды за итоговый ранг','By final rank'),t(['Ранг','Чертежи «Центавра»','Виталити кристаллы'],['Rank','Centaur blueprints','Vitality Crystals']),[
 [t('Бронза','Bronze'),10,20],[t('Серебро','Silver'),15,30],[t('Золото','Gold'),20,40],[t('Мастер','Master'),35,70],[t('Король','King'),50,100]
 ])+'<p>'+t('Кристаллы нужны для изменения свойств эпических и более редких аксессуаров. За достижение нового ранга есть ещё разовая награда. Таблица доступна в «Галактическое кольцо → Ранг → Награды».','Crystals let you change properties on epic or higher accessories. Reaching a new rank also gives a separate one-time reward. See Galactic Ring → Rank → Rewards.')+'</p></details>'
}
function contributionExample(){
 return '<section class="reference"><h2>'+t('Один взнос в AVG · пример для альянса 8-го уровня','One contribution in AVG · level 8 alliance example')+'</h2><p>'+t('В хранилище за 14 000 единиц одного ресурса дают 325 личных очков. Критический взнос может принести до ×5. В этом примере это до 1 625 очков за один раз. Сверь базовую награду под кнопками взноса в своём альянсе.','Contributing 14 000 units of a single resource gives 325 personal points here. A critical contribution can award up to 5× the points, or 1 625 in this example. Check the base reward below the contribution buttons in your alliance.')+'</p><p>'+
 t('В магазине альянса Ядро Энергии стоит 300 очков. Даже одного обычного взноса хватит на ядро, и ещё 25 очков останется. Другие варианты — 1 000 пластин за 50 очков или универсальный легендарный шифр героя за 6 000. Прирост общего фонда рассчитывается отдельно.','An Energy Core costs 300 points in the Alliance Shop. One regular contribution covers it with 25 points left. Other options include 1,000 plates for 50 points or a universal legendary hero cipher for 6,000. Alliance fund gains are calculated separately.')+'</p></section>'
}
const coins=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')
function seasonPanel(){
 const cards=seasonExamples.map((e,i)=>'<div class="income"><h3>'+e.name[lang]+'</h3><b>'+coins(e.total)+t(' монет',' coins')+'</b><span> ≈ '+Math.round(e.total/40)+t(' в день',' a day')+'</span>'+
  '<div><i style="width:'+100*e.total/seasonExamples[2].total+'%"></i></div><p>'+e.note[lang]+'</p></div>').join('')
 const rows=[
  [t('Очки альянса','Alliance points'),'points'],
  [t('Легендарные шифры','Legendary ciphers'),'ciphers'],
  [t('Ядра Энергии для D5','D5 Energy Cores'),'gear'],
  [t('Пластины','Plates'),'plates']
 ]
 const payouts=rows.map(([title,key])=>'<div class="yield-row"><strong>'+title+'</strong>'+seasonExamples.map(e=>'<span>'+coins(e[key])+'</span>').join('')+'</div>').join('')
 const captures=sites.map(r=>'<div class="site-line"><strong>'+r[lang]+' · '+r[2]+'</strong><span>'+r[6+lang]+'</span><small>+'+r[3]+t(' монет · капсулы ×',' coins · capsules ×')+r[4]+(r[5]?t(' · ящиков в день ×',' · daily chests ×')+r[5]:'')+'</small></div>').join('')
 const info=(label,body)=>'<details><summary>'+label+'</summary>'+body.map(x=>'<p>'+x+'</p>').join('')+'</details>'
 return '<section class="season"><div class="label">'+t('40 дней без доната','40 days without spending')+'</div><h2>'+t('Три варианта развития за сезон','Three ways to play a season')+'</h2>'+
 '<p>'+t('У всех одинаковые ежедневные задания и подарки за вход. Сравним, что меняется в зависимости от силы альянса и твоего участия. Это примеры, реальные награды зависят от сезона.','Everyone earns the same daily mission and login rewards. Compare how alliance strength and your participation affect the outcome. Actual rewards vary by season.')+'</p>'+cards+
 '<h3>'+t('Что даёт альянс за 40 дней','Alliance rewards over 40 days')+'</h3>'+
 '<div class="yield-row headings"><span>'+t('Без альянса','Solo')+'</span><span>'+t('Слабый','Weak')+'</span><span>'+t('Сильный','Strong')+'</span></div>'+payouts+
 '<p>'+t('Здесь только награды за альянс и покупки на заработанные очки. Ноль в первой колонке означает, что этих наград у одиночки нет. Героя и снаряжение можно развивать и другими способами.','Only alliance rewards and the items bought with those points count here. Solo players can still improve heroes and gear through other activities.')+'</p>'+
 '<p>'+t('В сильном альянсе 25 шифров даёт Шоудаун и ещё 30 можно купить. Это первая звезда легендарного героя и 30 из 50 шифров на вторую. Из 350 ядер на пистолет D5 магазин закроет 120. Остальные 230 собирай на фабрике, на Арене и в магазине трофеев.','In the strong alliance, 25 ciphers come from Showdown and 30 from the shop. That covers a legendary hero’s first star and 30 of the 50 ciphers for the second. The shop supplies 120 of the 350 cores for a D5 pistol. Find the other 230 in the factory, Arena and Trophy shops.')+'</p>'+
 '<details><summary>'+t('Зачем идти на захват вместе со всеми','Why show up for captures')+'</summary>'+
 '<p>'+t('Пока союзники бьют защитника, оставайся в зоне цели. Каждый отряд помогает занять пункт. За первую оккупацию каждый в альянсе получает 50 монет. Ниже показаны дополнительные монеты и капсулы за первое участие в каждом бою. По наблюдениям AVG за первый захват с твоим участием дают ещё один ящик.','Stay in the zone while teammates fight the defender. Every squad helps claim the point. First occupation awards every member 50 coins. The coins and capsules below are extra for your first participation at each site. AVG has also observed one extra chest for each first capture you join.')+'</p>'+captures+
 '<p>'+t('За все восемь пунктов каждый получает 400 монет. Участник дополнительно заберёт 1 900 монет, 11 обычных капсул и 8 ящиков. За удержание этих объектов по 10 дней предусмотрено ещё 110 ящиков. Их распределение уточни в альянсе. Содержимое ящиков и личные места за устранение защитника в итог не входят.','All eight sites pay 400 coins to each member. Participants earn another 1 900 coins, 11 regular capsules and 8 chests. Holding each site for ten days yields 110 more chests. Check distribution with your alliance. Chest contents and personal defender rankings are excluded.')+'</p></details>'+
 info(t('Откуда берутся монеты','Where the coins come from'),t([
 'У всех по 50 монет за 150 очков ежедневных миссий и восемь подарков по 100 за вход. Получается 2 800 за 40 дней. Среднее за день включает разовые призы.',
 'Слабый альянс удерживает три территории посадочной зоны 30 дней по 20 монет и впервые занимает четыре пункта по 50. За ранг B и места 11–20 в «Крестоносцах» боец получает по 500, за места 7–10 в гонке «Доминион Дэш» на уровне 8 ещё 288. На уровнях 12 и 16 альянс остаётся без призов.',
 'Сильный альянс даёт полные припасы 30 дней по 80 монет. Боец получает 400 + 1 900 за захваты, 35 × 50 за победы над Дредвирмом и 700 за «Развитие» с личным вкладом. Ранг SS за 20 000 очков и победа в «Крестоносцах» дают по 2 000. Три первых места в «Доминион Дэш» дают 1 100 + 1 300 + 1 500 = 3 900.'
 ],[
 'Everyone earns 50 coins for 150 Daily Mission points plus eight login gifts of 100 coins. That is 2 800 over 40 days. Daily averages include one-off prizes.',
 'The weak alliance holds three landing territories for 30 days at 20 coins per day and claims four sites at 50 each. Rank B and places 11–20 in Crusaders pay 500 each. Places 7–10 in level 8 Dominion Dash pay 288. No prizes at levels 12 or 16.',
 'The strong alliance earns full supplies for 30 days at 80 coins per day. The player earns 400 + 1 900 from captures, 35 × 50 from Dreadwyrm kills and 700 for contributing to Development. SS at 20 000 points and first in Crusaders pay 2 000 each. Winning all three Dominion Dash races pays 1 100 + 1 300 + 1 500 = 3 900.'
 ]))+
 info(t('Что купить на очки альянса','How to spend alliance points'),t([
 'Слабый альянс выполняет одну общую миссию в неделю. За пять недель боец получает 15 000 очков и покупает 50 ядер Энергии по 300. За каждую совместную миссию также дают 3 000 пластин. Ещё 60 000 пластин приносят 10 маяков за 30 дней.',
 'Активный боец закрывает по три личных задания в день, участвует в 15 общих миссиях и делает по пять взносов. Суммарно это 120 × 1 000 + 15 × 3 000 + 200 × 325 = 230 000 очков. Криты до ×5 не учитывали. При цене взноса 14 000 уйдёт 2 800 000 ресурсов.',
 'За шесть циклов магазина 8-го уровня весь запас очков можно потратить на 120 ядер Энергии за 36 000, 30 легендарных шифров за 180 000, 180 000 пластин за 9 000 и 5 чипов Тоби Эрнеста за 5 000. Лимит за цикл — 20 ядер, 5 шифров и 30 пачек по 1 000 пластин. Проверяй таймер, чтобы успеть выкупить их до обновления.'
 ],[
 'The weak alliance completes one shared mission a week. Over five weeks the member earns 15 000 points and buys 50 Energy Cores at 300 each. Each shared mission also pays 3 000 plates. Holding ten beacons for 30 days adds 60 000 plates.',
 'An active member finishes three personal missions a day, joins 15 shared missions and contributes five times a day. That is 120 × 1 000 + 15 × 3 000 + 200 × 325 = 230 000 points before critical bonuses of up to ×5. At 14 000 per contribution, this costs 2 800 000 resources.',
 'Across six level 8 shop cycles, the full budget buys 120 Energy Cores for 36 000, 30 legendary ciphers for 180 000, 180 000 plates for 9 000 and 5 Toby Ernest chips for 5 000. Each cycle offers 20 cores, 5 ciphers and 30 packs of 1 000 plates. Check the refresh timer and buy before it resets.'
 ]))+
 info(t('Другие награды за бои и места','Other battle and ranking rewards'),t([
 'За 35 побед над Дредвирмом первого уровня с личным участием боец получает по 7 млн провианта, энергии и металла до расходов, 1,4 млн опыта героев, 70 Виталити кристаллов и 10 500 батареек.',
 'В примере сильный альянс выигрывает пять полных недель Шоудауна и все 30 боевых дней. При 150 000 личных очков за день и 500 000 за неделю суммарно выходит 25 шифров, 4 500 ядер синтеза, 70 000 пластин и 2 000 батареек. За проигранную неделю с нужными очками дают 3 шифра вместо 5.',
 'В 565 000 пластин уже входят 270 000 за 40 маяков в течение 30 дней, 45 000 за совместные задания, 70 000 за Шоудаун и 180 000 из магазина.',
 'За B и низкое призовое место в «Крестоносцах» боец получит 500 жетонов завоевателя, 100 энергокристаллов и 1 ящик. За SS и первое место — 2 000 жетонов, первоклассную капсулу, 200 энергокристаллов и 6 ящиков.'
 ],[
 'Taking part in 35 level 1 Dreadwyrm kills earns 7 million each of food, energy and metal before expenses, 1.4 million hero EXP, 70 Vitality Crystals and 10 500 batteries.',
 'The strong alliance wins five full Showdown weeks and all 30 battle days. With 150 000 personal points per day and 500 000 per week, that awards 25 ciphers, 4 500 Fusion Cores, 70 000 plates and 2 000 batteries. A qualifying weekly loss gives three ciphers instead of five.',
 'The 565 000 plates already include 270 000 from holding 40 beacons for 30 days, 45 000 from shared tasks, 70 000 from Showdown and 180 000 from the shop.',
 'B and a low paid Crusaders place earn 500 Conqueror Tokens, 100 energy crystals and one crate. SS and first place earn 2 000 tokens, a premium capsule, 200 energy crystals and six crates.'
 ]))+'</section>'
}
function accessories(){
 const a=accessoryExample
 const total=a.charge.reduce((n,v)=>n+v,0)
 const num=v=>String(+v.toFixed(2)).replace('.',t(',','.'))
 const [gun,armor,nav]=a.charge
 const gain=a.defense[1]-a.defense[0]
 const heal=num(gain*a.healing/100)
 const extra=num(a.driveAttack+a.armorAttack)
 return '<section class="reference acc"><h2>'+t('Как читать карточку аксессуара','Reading a vehicle accessory')+'</h2>'+
 '<p>'+t('Открой ТС и проверь вооружение, тягу, броню и навигацию. У некоторых машин есть дополнительный слот. Сначала реши, чего не хватает отряду. Для раннего выстрела ОТС ищи начальный заряд. Для частых срабатываний от обычных атак пригодится скорость атаки. Для лечения проверь, от какой характеристики оно зависит.','Open your vehicle and check armament, propulsion, armor and navigation. Some vehicles have an extra slot. Start with the squad’s job. Look for starting charge to fire the vehicle weapon sooner, attack speed for effects triggered by basic attacks, or the stat your healing skill scales with.')+'</p>'+
 '<ol><li>'+t('<b>Основная характеристика.</b> Сравни два предмета одного слота. У пушки это может быть огневая атака, у брони — основная защита.','<b>Main stat.</b> Compare items for the same slot. A gun might give Firepower and armor might give base defense.')+'</li>'+
 '<li>'+t('<b>Дополнительные характеристики.</b> Прочитай все строки под основной. Даже броня может дать заряд для первого выстрела. Складывай очки одного параметра отдельно от процентов.','<b>Secondary stats.</b> Read every line. Even armor can give starting charge. Add up flat points for the same stat separately from percentage bonuses.')+'</li>'+
 '<li>'+t('<b>Особая функция.</b> Проверь условие. Например, «Драконья чешуя» на броне «Обратный прилив» работает только на Стегозавре. При переносе на Кентавра обычные характеристики сохранятся.','<b>Special function.</b> Check its condition. For example, Dragon Scales on Reverse Tide armor only works on Stegosaurus. Centaur still gets the regular stats.')+'</li></ol></section>'+
 '<section class="reference acc"><h2>'+t('Саммер на Стегозавре','Summer on Stegosaurus')+'</h2><p>'+t('В сохранённой сборке переднего ряда заменили несколько аксессуаров. Посмотри, что дали три дополнительные строки на разных предметах.','Several accessories changed in this saved front-line build. Three secondary stats on different pieces contributed to the same goal.')+'</p>'+
 '<div class="charge"><small>'+t('Начальный заряд ОТС от аксессуаров','Starting weapon charge from accessories')+'</small><strong>'+a.before+' → '+total+' <em>+'+(total-a.before)+'</em></strong><div aria-hidden="true">'+a.charge.map(n=>'<i style="flex:'+n+'"></i>').join('')+'</div>'+
 [t('Рельсовая пушка +6','Railgun +6'),t('Броня «Обратный прилив» +9','Reverse Tide armor +9'),t('Навигация «Чёрное перо»','Black Feather navigation')].map((label,i)=>'<div class="charge-line"><b>'+label+'</b><strong>+'+a.charge[i]+'</strong></div>').join('')+'</div>'+
 '<p>'+t('Раньше комплект давал '+a.before+' очков. Теперь '+gun+' + '+armor+' + '+nav+' = '+total+'. До первого выстрела нужно накопить на '+(total-a.before)+' очков меньше при том же пороге. Урон одного выстрела от этого не меняется.','The old set gave '+a.before+' points. The new set gives '+gun+' + '+armor+' + '+nav+' = '+total+'. With the same firing threshold, the weapon needs '+(total-a.before)+' fewer points to fire. Starting charge does not change damage per shot.')+'</p>'+
 '<p>'+t('<b>Что изменилось у отряда.</b> Основная защита выросла с 351 до 360. При коэффициенте «Милосердия» 975% это ещё '+gain+' × 9,75 = <b>'+heal+'</b> единицы лечения за срабатывание до других модификаторов.','<b>Squad impact.</b> Base defense went from 351 to 360. At a 975% multiplier, Mercy gains '+gain+' × 9.75 = <b>'+heal+'</b> healing per trigger before other modifiers.')+'</p>'+
 '<dl>'+[ [t('Основная защита','Base defense'),a.defense],[t('Защита от огневой мощи','Firepower defense'),a.fire],[t('Энергетическая защита','Energy defense'),a.energy] ].map(([label,v])=>'<div><dt>'+label+'</dt><dd>'+v.join(' → ')+'</dd></div>').join('')+'</dl>'+
 '<p>'+t('Обе профильные защиты снизились. Проверь в отчёте, доживает ли Саммер до лечения и успевает ли ОТС выстрелить раньше. Это расчёт по карточкам. После замены контрольных боёв не было.','Both specialized defenses fell. Check if Summer survives long enough to heal and whether the weapon fires earlier. These figures come from stat cards. No follow-up battles were recorded.')+'</p></section>'+
 '<details class="more"><summary>'+t('Сколько атаки дают тяга и броня Иштар?','How much Firepower did Ishtar gain from propulsion and armor?')+'</summary><p>'+
 t('У Иштар на Ударнике пушка даёт +22,48 огневой атаки. В дополнительных строках тяги есть ещё +5,82, у брони +2,15. Вместе это +'+extra+' очка сверх пушки, итого +30,45. В навигации есть ещё +1,82%. Для точного пересчёта процента нужна база, к которой его применяет игра.','On Ishtar’s Striker, the gun gives 22.48 Firepower. Secondary stats add 5.82 from propulsion and 2.15 from armor. That’s an extra '+extra+' points, bringing the flat bonus to 30.45. Navigation adds a separate 1.82%. Converting that percentage to points requires knowing which base the game uses.')+'</p></details>'
}
function chapterExtra(i,j){
 if(i===5&&j===5)return accessories()
 if(i===0&&j===2)return '<button class="earn-link" data-page="8">'+icon('team')+t('Сравнить доход за сезон с альянсом и без него','Compare season earnings with and without an alliance')+icon('right')+'</button>'
 if(i===5&&j===1)return energySources()
 if(i===7&&j===2)return ringRewards()
 if(i===8&&j===0)return contributionExample()
 if(i===7&&j===0)return arenaRewards()
 if(i===7&&j===1)return arenaFormation()
 if(i===5&&j===4)return weaponChoice()
 return ''
}
function picture(i){
 switch(i){
  case 0:return routePanel()+unitDiagram(false)
  case 1:return table(t('Сколько схем можно получить за день','Daily boss schematics'),t(['Источник','Схемы'],['Source','Schematics']),t([
   ['Пополнение в 00:00 UTC','5'],['Миссии дня · 125 очков','+1'],['Фонды «Альфа» и «Бета»','+1 за каждый']
  ],[['Refill at 00:00 UTC','5'],['Daily Missions · 125 points','+1'],['Alpha and Beta funds','+1 each']]))+schemePanel()
  case 2:return buildingPanel()
  case 3:return table(t('Пример полка на 25 очков','Sample 25-point regiment'),t(['Герой','Роль','Очки'],['Hero','Role','Cost']),t([
   ['Лоррейн','Защита',5],['Татьяна','Усиление полка',7],['Билли','Ожог',4],['Юкико','Урон по площади',4],['Нингаль','Щиты',5]
  ],[['Lorraine','Defense',5],['Tatiana','Team buffs',7],['Billy','Burn',4],['Yukiko','Area damage',4],['Ningal','Shields',5]]))
  case 4:return '<section class="reference stars"><h2>'+t('Цена каждой новой звезды','Cost per new star')+'</h2><div class="star-grid">'+costs.map((cost,j)=>'<div><span>'+(j+1)+' ★</span><strong>'+(cost*5)+'</strong><small>'+t('чипов','chips')+'</small></div>').join('')+'</div></section>'+chipPanel()
  case 5:return gearOverview()+table(t('Что усиливать у героя','Match the stat to the skill'),t(['Способность','Характеристика'],['Skill','Stat']),t([
   ['Урон Юкико','Огневая атака'],['Прочность щита Нингаль','Атака энергии'],['Частота щитов Нингаль','Скорость атаки'],['Лечение Вульф','Основная защита']
  ],[['Yukiko’s damage','Firepower'],['Ningal’s shield strength','Energy attack'],['Ningal’s shield frequency','Attack speed'],['Wulf’s healing','Base defense']]))
  case 6:return unitDiagram(true)
  case 7:return modeGuide()
  case 8:return seasonPanel()+table(t('Порядок действий на день','Daily routine'),t(['Когда','Что сделать'],['When','What to do']),t([
   ['При входе','Прочитать объявления альянса, проверить время сбора, запас схем и груз исполина'],['В хранилище','Проверить попытки и пополнить нужный ресурс'],['В Кольце','Проверить, сколько наград за победы осталось из трёх'],['На Арене','Сделать пять бесплатных вызовов в турнире и забрать 30 очков миссий'],['За 125 очков','Забрать схему из ящика миссий дня'],['Перед расходом запасов','Проверить тему Шоудауна'],['Перед боем','Сверить время и точку сбора с альянсом'],['До 00:00 UTC','Забрать награды миссий и освободить место для пяти схем']
  ],[['On login','Read alliance notices and check rally time, schematics and boss cargo'],['In Storage','Check attempts and contribute the resource your alliance needs'],['In the Ring','Check how many of the three daily victory rewards remain'],['In the Arena','Use five free tournament challenges and claim 30 mission points'],['At 125 points','Claim the Daily Missions schematic'],['Before spending','Check the Showdown theme'],['Before battle','Confirm the alliance rally time and location'],['Before 00:00 UTC','Claim mission rewards and make room for five schematics']]))
  case 9:return table(t('Что выбрать под свою задачу','Choose by goal'),t(['Цель','Сначала проверь'],['Goal','Check first']),t([
   ['Забрать больше наград за задания','Контракт снабжения · уровень и срок'],
   ['Чаще охотиться','Альфа и Бета · запас схем и время на бои'],
   ['Усилить полк','Стартовый набор D5 · какие вещи заменишь'],
   ['Закончить улучшение','Чипы ×2 или ОТС · состав и шансы']
  ],[['More mission rewards','Supply Contract · level and time left'],['More hunts','Alpha and Beta · storage and time to fight'],['Stronger regiment','D5 starter pack · gear you can replace'],['Finish an upgrade','Double chips or a weapon crate · contents and odds']]))
 }
}
function resetTable(){
 return table(t('Что переносится в новый сезон','What carries over'),t(['Остается','Сбрасывается'],['Keep','Reset']),t([
   ['Герои и специализации','Уровни героев'],['Транспорт и чертежи','Уровни транспорта'],['Чипы и фишки','Основные ресурсы'],['Аксессуары','Уровни зданий и резервисты']
  ],[['Heroes and specializations','Hero levels'],['Vehicles and blueprints','Vehicle levels'],['Hero and faction chips','Basic resources'],['Accessories','Building levels and reserves']]))
}
function galleryButton(i){
 if(!vehicles[i]&&!portraits[art[i]])return ''
 return '<button class="enlarge" data-view aria-haspopup="dialog"><span aria-hidden="true">⤢</span>'+(i===4?t('Рассмотреть героя','View hero'):i===2?t('Рассмотреть базу','View base'):i===1?t('Рассмотреть бой','View battle'):t('Рассмотреть ТС','View vehicles'))+'</button>'
}
function showArt(key,caption){
 const viewer=$('#viewer')
 viewer.querySelector('img').src=asset(key)
 viewer.querySelector('h2').textContent=caption[lang]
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
 (i===5?'<button class="earn-link" id="jump-acc">'+icon('aim')+t('Перейти к аксессуарам ТС','Jump to vehicle accessories')+icon('right')+'</button>':'')+
 picture(i)+
 '<div class="walkthrough">'+c.slice(3,-2).map((s,j)=>{const [h,p]=s.split('|');return '<section><h2'+(i===5&&j===5?' id="acc-title" tabindex="-1"':'')+'><span>'+num(j)+'</span>'+h+'</h2><p>'+p+'</p></section>'+chapterExtra(i,j)}).join('')+'</div>'+
 (i===2?supportBuildings():i===9?resetTable():'')+
 '<details class="more"><summary>'+more+'</summary><p>'+example+'</p></details><label class="task"><input type="checkbox" id="done" '+(done.includes(i)?'checked':'')+'>'+c.at(-1)+'</label>'+
 arrows(i,false)+homeButton(false)+sources()+'</article></main>'
}
function render(){
 document.documentElement.lang=t('ru','en')
 document.title='Star Expansion | '+(nick&&!mapOpen?chapters[profile.page][0][lang]:t('Гайд для новичков','Beginner’s guide'))+' | AVG'
 app.className=nick?'reader':'gate'
 const prompt=nick&&visitInterval&&read('visits:'+nick)===null
 app.innerHTML=header()+(prompt?visitControl():'')+(nick?(mapOpen?contents():reader()):gate())+(nick&&!prompt?visitControl():'')+footer()
 if(prompt){
  $('[data-visits-yes]').onclick=()=>chooseVisits(true)
  $('[data-visits-no]').onclick=()=>chooseVisits(false)
 }else if(visitInterval){
  $('#share-visits').onchange=e=>{
   if(nick)chooseVisits(e.target.checked)
   else shareDraft=e.target.checked
  }
 }
 if(!nick){
  $('#nick').value=draft
  $('#nick').oninput=e=>{draft=e.target.value;e.target.setCustomValidity('')}
  $('form').onsubmit=e=>{
   e.preventDefault()
   const name=$('#nick').value.trim().normalize('NFC')
   if(!name){$('#nick').setCustomValidity(t('Введи ник','Enter your nickname'));$('#nick').reportValidity();return}
   selectPlayer(name)
   rememberPlayer()
   if(visitInterval)save('visits:'+nick,$('#share-visits').checked)
   shareDraft=false
   visitActivity()
   draft='';render();window.scrollTo(0,0)
  }
  return
 }
 $('.who b').textContent=nick
 $('#logout').onclick=()=>{forgetPlayer();render();window.scrollTo(0,0)}
 if(mapOpen)return
 if(profile.page===5){
  $('#jump-acc').onclick=()=>{
   const target=$('#acc-title')
   target.focus({preventScroll:true})
   target.scrollIntoView({block:'start'})
  }
  $('#gear-select').onchange=e=>{
   chosenGear=Number(e.target.value)
   $('#gear-levels').innerHTML=gearLevels(chosenGear)
  }
 }
 if(profile.page===2){
  $('#build-from').onchange=e=>{
   buildFrom=Number(e.target.value)
   $('#comparison').innerHTML=compareBuildings(buildFrom)
  }
 }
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
 if(b.dataset.art)return showArt(b.dataset.art,portraits[b.dataset.art])
 if(b.hasAttribute('data-view'))return showArt(art[profile.page],vehicles[profile.page]||portraits[art[profile.page]])
 if(b.hasAttribute('data-map'))return openHome()
 if(b.hasAttribute('data-rally')){
  const trigger=$('.rally-teaser')
  rallyExpanded=!rallyExpanded
  trigger.setAttribute('aria-expanded',String(rallyExpanded))
  $('.rally-toggle').innerHTML=rallyToggleText()
  if(b!==trigger){
   trigger.focus({preventScroll:true})
   trigger.scrollIntoView({block:'start'})
  }
  return
 }
 if(b.hasAttribute('data-chapters')){
  const grid=$('.stage-grid')
  grid.focus({preventScroll:true})
  grid.scrollIntoView({block:'start'})
  return
 }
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
 rallyExpanded=false;mapOpen=true;profile.home=true;persist();render()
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
function refreshRally(){
 const now=Date.now()
 const boundary=[passDay.from,passDay.until].find(ms=>ms>now)
 if(nick&&mapOpen&&$('.rally')){
  const title=$('#rally-title')
  if(title.textContent!==rallyMessage(now).title)render()
 }
 if(boundary&&boundary-now<2147483647){
  window.clearTimeout(refreshRally.timer)
  refreshRally.timer=window.setTimeout(refreshRally,boundary-now+100)
 }
}
resumePlayer()
render()
if(typeof window.setTimeout==='function'){
 refreshRally()
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshRally()})
 window.addEventListener('pageshow',refreshRally)
}

if(visitInterval){
 visitActivity()
 const active=e=>{if(!e.target?.closest?.('.visits'))visitActivity()}
 for(const event of ['visibilitychange','pointerdown','keydown','scroll'])document.addEventListener(event,active,{passive:true})
 window.addEventListener('pageshow',active)
}
