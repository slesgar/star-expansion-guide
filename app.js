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
 t('Приходи на захваты, охоту и Дредвирма вместе с AVG. Даже если полк ещё растёт, твои отряды помогают занять цель. Найди [AVG] AVENGERS в списке альянсов Star Expansion и подай заявку. Если нужна помощь, напиши в игре любому из офицеров.','Join AVG for captures, hunts and Dreadwyrm battles. Even a growing regiment helps secure objectives. Find [AVG] AVENGERS in the Star Expansion alliance list and apply. For help, message any of our officers in the game.')+'</p><b>'+t('Офицеры AVG','AVG officers')+'</b><div class="names">'+alliance.officers.map(n=>'<b>'+n+'</b>').join('')+'</div><p class="hint">'+t('Состав на 29 декабря 2026 года.','Roster as of December 29, 2026.')+'</p>'
 $('.close').onclick=()=>dialog.close()
 dialog.showModal()
}
function gate(){
 return '<main><div class="label">'+t('Гайд для новичков','Beginner’s guide')+'</div><h1>Star <span>Expansion</span></h1><p class="subtitle">'+
 t('Как открыть пять отрядов и усилить их с помощью построек, героев и техники.','Unlock five squads and strengthen them with buildings, heroes and vehicles.')+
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
 return '<main class="overview"><div class="map-intro"><div><div class="label">Star Expansion</div><h1 tabindex="-1">'+t('План развития','Progression guide')+'</h1><p>'+t('Начни с базы. Пока идёт стройка, узнай время сбора в альянсе. На захвате пригодится даже твой первый отряд.','Start with your base. While you build, ask your alliance about the next rally. Even your first squad helps secure a capture.')+'</p></div>'+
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
const season={...seasonDefaults,sites:[...seasonDefaults.sites],held:[...seasonDefaults.held]}
const coins=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')
function seasonResults(){
 const {daily,totals,prizes,minimum}=seasonCoins(season)
 const names=t(['Без альянса','Без участия · низкие места','Активный боец · лидеры'],['Solo','Passive · low ranks','Active · top ranks'])
 return names.map((name,i)=>'<div class="income"><strong>'+name+'</strong><span>'+daily[i]+' '+t('в день¹','per day¹')+'</span><b>'+coins(totals[i])+'</b>'+
 '<div><i style="width:'+100*totals[i]/18900+'%"></i></div><small>≈ '+Math.round(totals[i]/40)+' '+t('в сутки с учётом разовых наград','per day including one-off rewards')+'</small></div>').join('')+
 '<p>'+t('Призовые за ранг и места — ','Ranking payouts · ')+'<b>'+coins(minimum)+'</b>'+t(' у пассивного игрока и ',' for a passive member and ')+'<b>'+coins(prizes)+'</b>'+t(' у активного. Разница в монетах — ',' for an active member. Of the ')+coins(totals[2]-totals[1])+t('. Из них личное участие даёт ',' extra coins, personal participation adds ')+coins(totals[2]-totals[1]-prizes+minimum)+t(', результаты альянса — ',', alliance results add ')+coins(prizes-minimum)+'.</p>'
}
const loot={...lootDefaults}
function siteChoices(){
 return '<div id="site-list" '+(season.captures?'':'hidden')+'><p>'+t('За первую оккупацию каждый получает 50 монет. Укажи, где ты сам участвовал впервые. За повторный захват того же объекта второй раз награду не считай. Впиши дни владения для расчёта ящиков.','Each first occupation pays every member 50 coins. Mark your own first participation. Do not count a recapture twice. Enter days held for the chest estimate.')+'</p>'+
 sites.map((site,i)=>{
  const name=site[lang]+' · '+site[2]
  return '<div class="objective"><strong>'+name+'</strong><small>'+site[6+lang]+'</small>'+
   '<span>'+t('Участнику дополнительно ','Participation adds ')+site[3]+t(' монет · капсулы ×',' coins · capsules ×')+site[4]+'</span>'+
   '<select id="site-'+i+'" aria-label="'+name+'">'+t(['Не захватили','Только альянс','Я участвовал'],['Not captured','Alliance only','I took part']).map((x,k)=>'<option value="'+k+'" '+(season.sites[i]===k?'selected':'')+'>'+x+'</option>').join('')+'</select>'+
   (site[5]?'<label>'+t('Ящиков в день ×','Chests per day ×')+site[5]+t(' · дней',' · days')+'<input aria-label="'+name+t(' · дней удержания',' · days held')+'" type="number" inputmode="numeric" id="hold-'+i+'" min="0" max="40" value="'+season.held[i]+'" '+(!season.sites[i]?'disabled':'')+'></label>':'')+'</div>'
 }).join('')+'</div>'
}
function siegeResults(){
 const a=selectedSieges(season)
 return '<p>'+t('Каждому в альянсе ','Each member gets ')+'<b>'+coins(a.shared)+'</b>'+t(' монет. За твоё участие ещё ',' coins. Your participation adds ')+'<b>'+coins(a.personal)+'</b>'+t(' монет. Обычных капсул V1.0 — ',' coins. Regular V1.0 capsules · ')+a.pods+t('. Ящиков за первый захват — ','. First capture chests · ')+a.first+t('. Ящиков за удержание — ','. Holding chests · ')+coins(a.chests)+'.</p>'
}
function rewardRows(rows){
 return '<dl class="resource-lines">'+rows.map(([n,v])=>'<div><dt>'+n+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'
}
function lootResults(){
 const a=allianceLoot(season,loot)
 const g=spendPoints(a.points,loot.cycles,loot.priority)
 const pool=loot.stock+g.gear
 const passive=spendPoints(loot.sharedGoals*3000,loot.cycles,loot.priority)
 const passivePlates=loot.beaconDays*9000+loot.sharedGoals*3000+passive.pack*1000
 const tickets=season.ss?2000:0
 const eventCrystals=season.crusade?200:0
 const stats=[
  [t('Легендарные шифры','Legendary ciphers'),a.weekly+g.cipher,a.weekly,g.cipher],
  [t('Ядра Энергии для D5','D5 Energy Cores'),g.gear,0,g.gear],
  [t('Пластины','Plates'),a.freePlates+1000*g.pack,a.freePlates,1000*g.pack],
  [t('Ядра синтеза','Fusion Cores'),a.fusion+g.synthesis,a.fusion,g.synthesis]
 ]
 return '<div class="reward-grid">'+stats.map(([label,total,direct,shop])=>'<div><span>'+label+'</span><b>'+coins(total)+'</b><small>'+coins(direct)+' + '+coins(shop)+'</small></div>').join('')+'</div>'+
 '<p>'+t('Под итогами указаны прямые награды плюс покупки. Один легендарный шифр можно обменять на один шифр подходящего героя. На первые две звезды нужно 75. Осталось собрать ','Each total shows direct rewards plus purchases. Exchange a legendary cipher for one matching hero cipher. Two stars cost 75 from scratch. Still needed · ')+'<b>'+Math.max(0,75-a.weekly-g.cipher)+'</b>.</p>'+
 '<p>'+t('Пистолет D5 требует 350 ядер. С учётом твоего запаса доступно ','A D5 pistol costs 350 cores. Including your starting stock, you have ')+coins(pool)+t('. Хватит на ','. Enough for ')+'<b>'+Math.floor(pool/350)+'</b>'+t(' шт. До следующего не хватает ',' pistol(s). For the next one you need ')+(350-pool%350)+t(' ядер. Сверь рецепт своей вещи на фабрике.',' more cores. Check the recipe for your item in the factory.')+'</p>'+
 '<h3>'+t('На что уйдут очки альянса','Your Alliance Shop plan')+'</h3>'+
 rewardRows([
  [t('Личные миссии','Personal missions'),coins(loot.missions*1000)],
  [t('Совместные миссии','Shared missions'),coins(loot.sharedGoals*3000)],
  [t('Взносы и дополнительные очки','Contributions and extra points'),coins(loot.donations*loot.rate+loot.extra)],
  [t('Всего очков','Total points'),coins(a.points)],
  [t('Потрачено / осталось','Used / left'),coins(a.points-g.left)+' / '+coins(g.left)]
 ])+
 '<p>'+t('Покупки по порядку. В скобках указан расход очков.','Purchases in order, with points spent in parentheses.')+'</p>'+
 rewardRows(Object.keys(g).filter(k=>allianceStock[k]&&g[k]).map(k=>[shopNames[k][lang],coins(g[k])+' ('+coins(g[k]*allianceStock[k][0])+')']))+
 '<h3>'+t('Другие награды бойца','Other rewards')+'</h3>'+
 rewardRows([
  [t('Провиант, энергия и металл, каждого','Food, energy and metal, each'),coins(a.basic)],
  [t('Опыт героев','Hero EXP'),coins(a.exp)],
  [t('Виталити батарейки','Vitality Batteries'),coins(a.batteries)],
  [t('Виталити кристаллы','Vitality Crystals'),a.bossCrystals],
  [t('Обычные / первоклассные капсулы','Regular / premium capsules'),a.pods+' / '+Number(season.ss)],
  [t('Жетоны завоевателя','Conqueror Tokens'),coins(tickets)],
  [t('Энергокристаллы с покупками','Energy crystals incl. purchases'),eventCrystals+g.energy],
  [t('Ящики «Крестоносцев»','Crusaders crates'),season.crusade?6:0]
 ])+
 '<h3>'+t('Если только забирать общие награды','If you only collect shared rewards')+'</h3>'+
 '<p>'+t('Без альянса из этих источников получишь 0. У пассивного бойца есть очки за совместные миссии и тот же порядок покупок. При низких местах итог такой.','Solo players earn zero from these sources. A passive player spends shared mission points in the same order and gets the lowest paid ranks.')+'</p>'+
 rewardRows([
  [t('Очки за общие цели','Shared mission points'),coins(passive.points)],
  [t('Шифры / чипы Тоби','Ciphers / Toby chips'),passive.cipher+' / '+passive.toby],
  [t('Ядра Энергии / синтеза','Energy / Fusion Cores'),passive.gear+' / '+passive.synthesis],
  [t('Пластины с покупками','Plates incl. purchases'),coins(passivePlates)],
  [t('Жетоны завоевателя','Conqueror Tokens'),season.ss?500:0],
  [t('Энергокристаллы с покупками','Energy crystals incl. purchases'),(season.crusade?100:0)+passive.energy],
  [t('Ящики «Крестоносцев»','Crusaders crates'),season.crusade?1:0]
 ])
}
const shopNames={
 gear:['Ядра Энергии','Energy Cores'],cipher:['Легендарные шифры','Legendary ciphers'],
 pack:['Пластины ×1 000','Plates ×1 000'],toby:['Чипы Тоби Эрнеста','Toby Ernest chips'],
 energy:['Энергокристаллы','Energy crystals'],synthesis:['Ядра синтеза','Fusion Cores']
}
function lootPanel(){
 const field=(k,label,min,max)=>'<label>'+label+'<input type="number" inputmode="numeric" id="loot-'+k+'" min="'+min+'" max="'+max+'" value="'+loot[k]+'"></label>'
 const select=(k,label,options)=>'<label>'+label+'<select id="loot-'+k+'">'+options.map((x,i)=>'<option value="'+i+'" '+(loot[k]===i?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
 return '<section class="season loot"><div class="label">'+t('40 дней · активный боец','40 days · active member')+'</div><h2>'+t('Чипы, снаряжение и ресурсы','Chips, gear and resources')+'</h2>'+
 '<p>'+t('Пример для альянса 8-го уровня. Взяли пять полных недель побед в Шоудауне и шесть циклов магазина. Проверь свой календарь и отметь только те награды, которые успеешь получить.','Example for a level 8 alliance with five full weeks of Showdown wins and six shop cycles. Check your calendar and count only rewards you can claim.')+'</p>'+
 '<details><summary>'+t('Миссии и взносы','Missions and contributions')+'</summary>'+
 '<p>'+t('Три личных задания в день по 1 000 очков. За пять недель закроем 15 совместных целей, каждая даёт 3 000 очков и 3 000 пластин. За пять взносов в день получим ещё 200 × 325 очков. Впиши фактические числа за весь период.','Three daily tasks at 1 000 points each. Over five weeks, 15 shared goals each give 3 000 points and 3 000 plates. Five contributions a day add 200 × 325 points. Enter totals for the full period.')+'</p>'+
 field('missions',t('Личные задания','Personal tasks'),0,200)+field('sharedGoals',t('Совместные задания','Shared tasks'),0,21)+field('donations',t('Число взносов','Contributions'),0,9999)+field('rate',t('Очки за обычный взнос','Points per normal contribution'),0,99999)+
 field('extra',t('Сверх базы, включая криты','Extra points incl. critical bonuses'),0,9999999)+
 '<p>'+t('При ×5 на взносе за 325 очков добавь только разницу в 1 300. Взносы расходуют твои запасы. За 200 взносов по 14 000 отдашь 2 800 000 единиц ресурсов. Ниже показан весь полученный объём до расходов.','For a ×5 critical on 325 points, add only the extra 1 300. Contributions use your resources. At 14 000 each, 200 cost 2 800 000 units. Rewards below are gross amounts before spending.')+'</p></details>'+
 '<details><summary>'+t('Шоудаун, маяки и Дредвирм','Showdown, beacons and Dreadwyrm')+'</summary>'+
 '<p>'+t('Считай только выплаты за победные дни с 150 000 личных очков и недели с 500 000. За неделю дают 5 шифров при победе и 3 при поражении. За день победы дают 100 ядер синтеза и 2 000 пластин. В примере максимум пять полных недель по шесть боевых дней. Считаем дни только за указанные недели. В проигранной неделе возможно до трёх побед.','Count only paid wins at 150 000 personal points per day and paid weeks at 500 000. A weekly win pays five ciphers, a loss three. A daily win pays 100 Fusion Cores and 2 000 plates. This example covers up to five full weeks of six battle days each. Count only days in the selected weeks, up to three wins per lost week.')+'</p>'+
 field('won',t('Недель с победой','Weekly wins'),0,5)+field('lost',t('Недель с поражением','Weekly losses'),0,5)+field('daysWon',t('Победных дней с выплатой','Paid daily wins'),0,30)+
 '<p>'+t('За 40 маяков дают 9 000 пластин в день. Число побед над Дредвирмом берём из расчёта монет выше. Учитываем участие и убийство на выбранном уровне. Призы за один лишь призыв и бои без победы не включены.','Holding 40 beacons pays 9 000 plates daily. Dreadwyrm kills come from the coin calculator above. We count both participation and kills at the chosen level. Summon mail and unfinished fights are excluded.')+'</p>'+
 field('beaconDays',t('Дней с 40 маяками','Days with 40 beacons'),0,40)+field('level',t('Уровень Дредвирма','Dreadwyrm level'),1,12)+'</details>'+
 '<details><summary>'+t('Лимиты магазина и план покупок','Shop limits and spending plan')+'</summary>'+
 '<p>'+t('За 40 дней число обновлений зависит от даты старта. Считай доступные партии товара, включая первую. Расчёт предполагает, что к каждой покупке ты успел накопить очки. Неиспользованный лимит прошлой недели может сгореть.','Refreshes depend on your start date. Count available stock cycles including the first. The estimate assumes you have earned points in time to buy before each refresh. Missed stock may expire.')+'</p>'+
 field('cycles',t('Циклов магазина','Shop cycles'),0,7)+field('stock',t('Ядер Энергии в запасе до покупок','Energy Cores before shopping'),0,999999)+
 select('priority',t('Что брать первым','Buy first'),t(['Снаряжение D5','Легендарные шифры','Пластины и технологии'],['D5 gear','Legendary ciphers','Plates and tech']))+
 '<p>'+t('Цена в очках / лимит за цикл. Сверь с разделом «Альянс → Магазин». Очки распределяются по очереди до лимита или исчерпания запаса.','Points per item / stock per cycle. Check Alliance → Shop. Each item is bought in order until it sells out or you run out of points.')+'</p>'+
 rewardRows(Object.keys(allianceStock).map(k=>[shopNames[k][lang],coins(allianceStock[k][0])+' / '+allianceStock[k][1]]))+'</details>'+
 '<div id="loot-results" aria-live="polite">'+lootResults()+'</div></section>'
}
function bindLoot(){
 function refresh(){
  $('#season-results').innerHTML=seasonResults()
  $('#siege-results').innerHTML=siegeResults()
  $('#loot-results').innerHTML=lootResults()
 }
 function number(id,assign){
  const el=$(id)
  el.oninput=()=>{
   if(el.value==='')return
   assign(Math.max(+el.min,Math.min(+el.max,Math.floor(+el.value))))
   refresh()
  }
  el.onchange=()=>{
   el.value=Math.max(+el.min,Math.min(+el.max,Math.floor(+el.value)))
   el.oninput()
  }
 }
 for(const k of Object.keys(loot)){
  if(k==='priority')continue
  number('#loot-'+k,v=>{
   loot[k]=v
   if(loot.won+loot.lost>5){
    const other=k==='won'?'lost':'won'
    $('#loot-'+other).value=loot[other]=5-v
   }
   const maxDays=6*loot.won+3*loot.lost
   if(loot.daysWon>maxDays)$('#loot-daysWon').value=loot.daysWon=maxDays
  })
 }
 $('#loot-priority').onchange=e=>{loot.priority=+e.target.value;refresh()}
 sites.forEach((site,i)=>{
  $('#site-'+i).onchange=e=>{
   season.sites[i]=+e.target.value
   if(site[5])$('#hold-'+i).disabled=!season.sites[i]
   refresh()
  }
  if(site[5])number('#hold-'+i,n=>{season.held[i]=n})
 })
 return refresh
}
function seasonPanel(){
 const slider=(key,title)=>'<div><output id="days-'+key+'" for="season-'+key+'">'+season[key]+'</output><label for="season-'+key+'">'+title+'</label><input id="season-'+key+'" type="range" min="0" max="40" value="'+season[key]+'"></div>'
 const check=(key,title)=>'<label><input type="checkbox" id="season-'+key+'" '+(season[key]?'checked':'')+'>'+title+'</label>'
 return '<section class="season"><div class="label">'+t('Монеты · пример без доната','Coins · free-to-play example')+'</div><h2>'+t('Сколько можно собрать за 40 дней','What can you earn in 40 days?')+'</h2>'+
 '<p>'+t('Все трое ежедневно играют и закрывают миссии дня. В одном альянсе боец только собирает общие награды, а сам альянс занимает последние призовые места. В другом боец участвует в сборах, а альянс выходит в лидеры. Для сравнения считаем одинаковые припасы, владения и совместные миссии.','All three play daily and complete Daily Missions. A passive player collects shared rewards in an alliance taking the lowest paid places. An active player joins rallies in a top alliance. Both scenarios assume the same supplies, holdings and shared missions.')+'</p>'+
 '<div id="season-results" aria-live="polite">'+seasonResults()+'</div>'+
 '<p>¹ '+t('День с полными припасами у альянса и победой активного бойца над Дредвирмом. Подарки за вход усреднены. Разовые призы входят только в итог за 40 дней справа.','A day with full supplies and a Dreadwyrm kill, averaging login gifts. Only the 40-day totals on the right include one-off prizes.')+'</p>'+
 '<div class="season-days">'+slider('supply',t('Дней с полными припасами','Full supply days'))+slider('kills',t('Побед над Дредвирмом','Dreadwyrm kills'))+'</div>'+
 '<details class="prizes"><summary>'+t('Участие в захватах · выбрать объекты','Capture participation · select sites')+'</summary>'+
 check('captures',t('Учитывать захваты в расчёте','Include captures in totals'))+siteChoices()+'</details>'+
 '<h3>'+t('Что принесут захваты','Capture rewards')+'</h3><div id="siege-results" aria-live="polite">'+siegeResults()+'</div>'+
 '<p>'+t('В примере каждый объект удерживали по 10 дней. За первый захват с твоим участием считаем по одному ящику по наблюдениям AVG. Ящики за владение считаем отдельно по карточкам объектов. Проверь, как их распределяет альянс. Случайное содержимое в расчёт не входит.','The example assumes 10 days per site. AVG counts one chest for each first capture you join. Daily holding chests come from site cards. Check how your alliance distributes them. Random contents are excluded.')+'</p>'+
 '<details class="prizes"><summary>'+t('Призовые за события · изменить','Event rewards · adjust')+'</summary>'+
 '<p>'+t('Оставь только полученные награды. Общие выплаты учитываются для обоих бойцов, личные только для активного. Дни с неполными припасами можно пересчитать в полные. Два дня по 40 монет равны одному дню по 80.','Keep only rewards received. Shared awards count for both members and personal awards for the active one. Two days at 40 coins each count as one full 80-coin day.')+'</p>'+
 check('ss',t('Сезонный ранг · B за 5 000 очков даёт 500 монет, SS за 20 000 даёт 2 000','Season rank · B at 5 000 points pays 500 coins, SS at 20 000 pays 2 000'))+
 check('crusade',t('«Альянс Крестоносцы» · места 11–20 дают 500, первое даёт 2 000','Alliance Crusaders · places 11–20 pay 500, first pays 2 000'))+
 check('dash',t('«Доминион Дэш» · три первых места у лидера, 3 900','Dominion Dash · three first places for the leader, 3 900'))+
 '<div id="minimum-races" '+(season.dash?'':'hidden')+'><p>'+t('У пассивного бойца учитывай только этапы с призовым местом. Без места за этап начисляем ноль.','For the passive player, count only races with a paid finish. Unplaced races pay zero.')+'</p>'+
 check('min8',t('Ур. 8 · места 7–10, 288','Level 8 · places 7–10, 288'))+
 check('min12',t('Ур. 12 · места 7–10, 488','Level 12 · places 7–10, 488'))+
 check('min16',t('Ур. 16 · место 3, 1 100','Level 16 · third place, 1 100'))+'</div>'+
 check('growth',t('«Развитие» · альянс от 7-го уровня и личный вклад, полная награда 700','Development · level 7+ alliance and personal contribution, full reward 700'))+'</details>'+
 '<details><summary>'+t('Откуда берутся монеты и что ещё дают','Where the coins come from and other rewards')+'</summary>'+
 '<p>'+t('У всех по 50 монет за 150 очков миссий дня. За вход дают 100 монет каждые пять дней. За 40 дней выходит 2 000 + 800. Без альянса замени взносы другими заданиями.','Everyone earns 50 coins for 150 Daily Mission points and 100 every fifth login. That makes 2 000 + 800 over 40 days. Solo players need other tasks to replace contributions.')+'</p>'+
 '<p>'+t('10 территорий посадочной зоны дают 50 монет в день, 5 территорий зоны столкновений ещё 30. За 40 маяков можно получить до 9 000 пластин в день. За убийство Дредвирма участник получит ещё 50 монет один раз в сутки.','Ten landing territories pay 50 coins a day and five collision territories add 30. Holding 40 beacons yields up to 9 000 plates daily. A Dreadwyrm kill pays participants 50 coins once a day.')+'</p>'+
 '<p>'+t('SS зависит от очков к концу сезона и даёт ещё 2 000 жетонов завоевателя и первоклассную капсулу. «Крестоносцы» — отдельный промежуточный рейтинг. За первое место также дают 200 энергокристаллов и 6 ящиков. В «Доминион Дэш» проверь почту по трём гонкам за пункты уровней 8, 12 и 16. Первые места приносят 1 100 + 1 300 + 1 500.','SS depends on final points and also grants 2 000 Conqueror Tokens and a premium capsule. Crusaders is a separate mid-season ranking. First also earns 200 energy crystals and six crates. Check your mail for three Dominion Dash races at levels 8, 12 and 16. First places pay 1 100 + 1 300 + 1 500.')+'</p>'+
 '<p>'+t('Состав событий меняется. В расчёт не включены случайная добыча, бонусы офицеров и личные рейтинги. Например, за первое место при устранении защитника можно добавить по 300 монет. Если занять первое место на всех восьми захватах, это ещё 2 400.','Events vary. Random loot, officer bonuses and individual rankings are excluded. For instance, first place against a defender adds 300 coins. First in all eight would add 2 400.')+'</p></details></section>'
}
function bindSeason(){
 const refresh=bindLoot()
 for(const key of ['supply','kills','ss','captures','crusade','dash','growth','min8','min12','min16']){
  const input=$('#season-'+key)
  input.oninput=()=>{
   if(input.type==='range'){
    season[key]=Number(input.value)
    $('#days-'+key).textContent=input.value
   }else season[key]=input.checked
   $('#site-list').hidden=!season.captures
   $('#minimum-races').hidden=!season.dash
   refresh()
  }
 }
}
function chapterExtra(i,j){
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
  case 8:return seasonPanel()+lootPanel()+table(t('Порядок действий на день','Daily routine'),t(['Когда','Что сделать'],['When','What to do']),t([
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
 picture(i)+
 '<div class="walkthrough">'+c.slice(3,-2).map((s,j)=>{const [h,p]=s.split('|');return '<section><h2><span>'+num(j)+'</span>'+h+'</h2><p>'+p+'</p></section>'+chapterExtra(i,j)}).join('')+'</div>'+
 (i===2?supportBuildings():i===9?resetTable():'')+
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
 if(profile.page===8)bindSeason()
 if(profile.page===5){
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
