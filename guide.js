const version='1.6.0'
const units=[['Герой','Hero'],['ТС','Vehicle'],['ОТС','Vehicle weapon']]
const alliance={author:'Slesgar',tag:'AVG',name:'AVENGERS',officers:['Slesgar','Commander-','Лейка','Алекс60','Сергей210977','Vetter']}
const limits=[3,3,3,6,7,8,10,11,12,13,15,18,20,22,25,25,25,25,25,25,25,25,25,25,25]
const milestones=[1,4,7,12,15]
const costs=[5,10,30,40]
function route(level){
 return {slots:milestones.filter(n=>n<=level).length,cap:limits[level-1],next:milestones.find(n=>n>level)}
}
function gap(star,steps,stock){return Math.max(0,(5-steps)*costs[star-1]-stock)}
// Each chapter has a short title, headline, lead, sections, optional drill-down, action.
const chapters=[
[
['План развития','Progression plan'],
['От базы до пяти отрядов','From one squad to five'],
['С первых дней ходи с альянсом на захваты. Твои войска ускорят захват, а занятые земли принесут тебе ежедневные припасы. Доведи Командный центр (КЦ) до 15-го уровня, чтобы вывести в бой пять полных отрядов. Затем займись зданиями, которые усиливают всю пятерку.','Join alliance captures from day one. Your troops speed up occupation and the land you hold brings daily supplies. Your first goal in Star Expansion is to field five complete squads. Get your Command Center (CC) to level 15, then invest in buildings that strengthen all five.'],
["От юнита к полку|Герой, ТС и ОТС — три юнита одного отряда. В пяти полностью укомплектованных отрядах полка будет 15 юнитов. Сильный полк побеждает исполинов на карте. Если у тебя есть схемы исполинов, за победы ты получаешь ресурсы для следующего уровня базы. А с новым уровнем КЦ ты приближаешься к открытию ещё одного отряда.", "From unit to regiment|A hero, a vehicle and a vehicle weapon make three units in one squad. A regiment with five full squads contains 15 units. Use your regiment to defeat Grod bosses on the world map. With boss schematics, those victories earn resources for base upgrades. Each CC upgrade brings you closer to unlocking another squad."],
['Почему сначала отряды|Новый отряд добавляет бойцов, собственные атаки и навык героя. Иногда он усиливает и соседей. На старте это обычно самый большой прирост урона. Подготовь технику и резервистов заранее, иначе новое место останется пустым.','Why squads come first|Another squad brings troops, its own attacks and a hero skill. Some heroes also boost their allies. That usually makes a full extra squad your biggest early damage gain. Prepare vehicles and reserves so the new slot can fight right away.'],
["Вступи в альянс пораньше|Пока строится база, открой миссии альянса и узнай время ближайшего сбора. На захвате каждый отряд в зоне помогает занять цель. За задания и взносы ты получишь личные очки. В магазине альянса их можно обменять на материалы для легендарного снаряжения.", "Join an alliance early|While your base is upgrading, check alliance missions and ask when the next rally starts. Every squad in the capture zone helps take the objective. Missions and contributions earn personal points that you can exchange for legendary crafting materials in the Alliance Shop."],
['Что делать дальше|До пятого отряда улучшай здания, нужные для следующего уровня КЦ. За недостающими ресурсами отправляй отряды в бой. После КЦ 15 развивай здания, которые повышают атаку, защиту и лимит войск в отряде. Когда основной полк окрепнет, собирай варианты под исполинов, турнир и бои на карте.','What comes next|Until squad five, prioritize CC requirements and the fights that pay for them. After CC 15, upgrade buildings that raise attack, defense and squad capacity. Once your main regiment is reliable, adapt it for Grod bosses, the tournament and field battles.'],
['Как читать таблицу КЦ|В окне улучшения КЦ нажми значок информации. Уровни 1, 4, 7, 12 и 15 дают соответственно от одного до пяти мест. Базовый лимит командования на этих рубежах составляет 3, 6, 10, 18 и 25 очков. Стоимость героя указана в кружке рядом с именем. Например, на КЦ 4 в лимит помещаются два героя по три очка.','Reading the CC table|Open the information icon on the CC upgrade screen. Levels 1, 4, 7, 12 and 15 give you one through five slots respectively. Base command budgets at these milestones are 3, 6, 10, 18 and 25 points. The circle next to each hero’s name shows their cost. For example, at CC 4 you can field two heroes costing three points each.'],
['Выбери свой уровень КЦ и найди ближайшую цель.','Select your CC level and identify your next goal.']
],
[
["Исполины и ресурсы", "Map bosses and resources"],
["Как добыть ресурсы для базы", "How to fund your base upgrades"],
["Основную часть провианта, энергии и металла ты получаешь за победы над исполинами на карте. Для ресурсной награды нужна схема исполина. Добыча на базе и сбор роботами PB2 дают лишь небольшую часть запасов.", "Most of your food, energy and metal comes from defeating Grod bosses on the world map. You need a boss schematic to earn the resource drop. Base production and PB2 gathering provide a small share of your supplies."],
["Выбери цель по значку груза|Открой улучшение КЦ и посмотри, чего не хватает. В поиске исполинов на карте выбери нужный ресурс и проверь значок груза у цели. Если нужны именно стройматериалы, атакуй рои гродов. Их также можно собирать с помощью PB2.", "Check the cargo icon|Open the CC upgrade screen to see what you lack. Filter bosses on the map by resource and check the cargo icon on your target. For construction materials specifically, hunt Grod swarms or send PB2 to gather them."],
["Проверь схемы перед боем|За победу без схемы ресурсы не выпадут. Выбери исполина, которого полк уверенно побеждает. После боя проверь награду и потери, пополни отряды и отправляйся за следующей партией. Как только ресурсов хватит, запускай стройку.", "Check your schematics before fighting|Without a schematic, victory gives no resource drop. Choose a boss your regiment can reliably defeat. Check the reward and your losses, replenish your squads and hunt again. Start the upgrade as soon as you have enough."],
["Как охота помогает союзникам|Победы над роями и исполинами пополняют фонд альянса и помогают подготовить призыв Дредвирма. Загляни в «Альянс → Награды → Добыча» за ящиками от побед союзников. Забери их, пока не истёк таймер.", "How hunts help your allies|Defeating swarms and bosses contributes to the alliance fund and helps prepare a Dreadwyrm summon. Visit Alliance → Rewards → Loot for chests earned by allies and claim them before they expire."],
["Оставь место для пополнения|Каждый день в 00:00 UTC приходит до пяти схем. Базовый запас ограничен десятью. Забери ещё одну схему из ящика за 125 очков в «Миссиях дня». С платными фондами «Альфа» и «Бета» можно получать ещё по одной схеме в день от каждого.", "Make room for the refill|Up to five schematics arrive at 00:00 UTC each day. The base storage limit is ten. Claim one more schematic from the 125-point Daily Missions chest. The paid Alpha and Beta funds each offer one additional schematic per day."],
["Что меняется от сезона к сезону|Охоться на исполинов прямо на карте. Отдельный режим «Испытания исполинов» был доступен во втором сезоне. В первом и последующих сезонах его может не быть. Схема за 125 очков относится к «Миссиям дня».", "What changes between seasons|Hunt bosses on the world map. The separate Boss Trials mode was available in Season 2 and may be absent in Season 1 or later seasons. The 125-point schematic comes from Daily Missions."],
["Проверь запас схем и выбери исполина с нужным грузом.", "Check your schematics and choose a boss carrying the resource you need."]
],
[
["Постройки после КЦ 15","Buildings after CC 15"],
["Как стройка усиливает пять отрядов","How buildings strengthen all five squads"],
["На КЦ 15 у тебя пять мест и 25 базовых очков командования. До КЦ 25 эти цифры останутся прежними. Теперь развивай сразу три направления — атаку, защиту и численность войск в каждом отряде. Посмотри отчёт о бое, чтобы решить, что улучшить в первую очередь.","CC 15 gives you five squad slots and 25 base command points. Both stay the same through CC 25. Build up attack, defense and troop capacity per squad together. Let your last fight tell you which upgrade to start next."],
["Отряды держатся, но не успевают добить цель|Начни с Центра управления огнем. Он повышает и атаку огневой мощи, и атаку энергии. Открой навык основного стрелка и посмотри, от чего зависит урон. Например, кассетная бомба Р71 использует огневую мощь ТС. Для термального «Грифона» эту же характеристику повышает ещё и Термальная станция.","Your squads survive but the target gets away|Start with the Fire Control Center. It raises both Firepower and Energy attack. Check which stat your main damage skill uses. The P71 Cluster Bomb scales with vehicle Firepower. On a thermal Gryphon, the Thermal Station also raises that stat."],
["Передний ряд быстро теряет бойцов|Проверь Завод сплавов. Он повышает основную защиту и снижает весь входящий урон. Станция сборки транспортных средств добавляет защиту от огневой мощи и энергии. Если танк продержится дольше, стрелки успеют сделать ещё несколько выстрелов. Сравни потери переднего ряда в отчётах.","Your front line falls early|Check the Alloy Plant. It raises base defense and reduces all incoming damage. The Vehicle Assembly Station adds Firepower defense and Energy defense. A tank that lasts longer buys your shooters extra shots. Compare front-line losses in your battle reports."],
["В резерве есть бойцы, а отряды уже полные|На КЦ 15 откроется Стратегический институт. С 5-го на 6-й уровень его бонус к лимиту вырастет с 500 до 700. Это 200 дополнительных мест на отряд. Если заполнить их во всех пяти, в бой выйдет на 1 000 бойцов больше. При пустом резерве сначала запусти обучение. Перед захватом попроси союзников помочь с обучением резервистов, чтобы заполнить новые места.", "Full squads and troops to spare|The Strategic Institute unlocks at CC 15. Upgrading it from level 5 to 6 raises its capacity bonus from 500 to 700. That gives you 200 more slots per squad. Fill them across five squads and you field 1,000 extra troops. If your reserves are empty, start training first. Before a capture, ask allies to help train reserves to fill those new slots."],
["Какая станция пригодится твоему полку|Посчитай ТС каждой стихии в основном составе. Допустим, у тебя три термальные машины и две электромагнитные. Термальная станция усилит три машины, Электромагнитная — две. Атомная пригодится, когда возьмёшь ядерное ТС. При близкой цене начни со станции, которая охватит больше машин, или с той, что усилит главного стрелка.","Which station fits your lineup?|Count the vehicles of each element in your main regiment. With three thermal and two electromagnetic vehicles, the Thermal Station benefits three and the Electromagnetic Station benefits two. Save the Atomic Station for a nuclear vehicle. At similar cost, favor the station that covers more vehicles or boosts your main shooter."],
["Как проверить отдачу от стройки|Сохрани отчёт о бое до стройки. В окне «Улучшить» нажми ⓘ и сравни соседние уровни. Сверь стоимость и время с запасами. Если не хватает ресурсов, выбери на карте исполина с нужным грузом и проверь запас схем. После улучшения пополни отряды и проведи несколько боёв с тем же типом исполина того же уровня. Сохрани тот же состав. Сравни урон и потери.","How to check the payoff|Save a battle report before building. Tap ⓘ on the upgrade screen and compare adjacent levels. Check the cost and build time. Short on resources? Check your schematics and hunt a map boss with the right cargo. After the upgrade, refill your squads and fight the same type and level of boss several times. Keep your lineup fixed. Compare damage and casualties."],
["Пример выбора при ограниченном запасе ресурсов|Хватает либо на Институт 6, либо на Завод сплавов 10. Если танк быстро погибает и бойцов едва хватает на пополнение, сначала улучши завод и запусти обучение. Если все пять отрядов доживают до конца боя и тысяча резервистов ждёт на базе, Институт позволит сразу отправить их в бой.","Example on a tight budget|You can afford either Institute 6 or Alloy Plant 10. If your tank falls early and you can barely replace losses, upgrade the plant and start training. If all five squads survive and 1,000 reserves sit idle, the Institute lets them join the fight immediately."],
["Выбери следующую стройку и проверь её эффект в отчёте о бое.","Choose your next building upgrade and check the result in a battle report."]
],
[
['Состав и слияние','Squads and fusion'],
['Как собрать первый полк','Building your first regiment'],
['Сначала заполни доступные места. Затем проверь, что в каждом отряде работают навыки слияния. Для слияния подбери герою подходящие ТС и ОТС. Условия указаны в описании навыка.','Fill your slots first. Then check each squad’s fusion skills. These are hero abilities that require a compatible vehicle and vehicle weapon.'],
['Распредели роли|Одному отряду поручишь принимать первые удары. Другие будут наносить урон. Для поддержки выбери героя, который дает щиты, лечит, ослабляет цель или усиливает соседей. Если поддержка гибнет в начале боя, остальная четверка теряет ее помощь.','Assign roles|Have one squad absorb the opening hits. Others deal damage. For support, choose a hero who shields, heals, weakens enemies or boosts allies. Losing that squad early can leave four others without its help.'],
['Проверь три значка|Открой описание слияния у героя. Если навык требует ТС и ОТС термальной стихии, поставь оба юнита в отряд этого героя. В других отрядах могут быть ядерные и электромагнитные комплекты. После каждой замены снова проверь активные навыки.','Match the three icons|Read the hero’s fusion requirements. If both the vehicle and its weapon must be thermal, equip two thermal units in that squad. You can still run nuclear and electromagnetic squads alongside it. Recheck active skills after every swap.'],
['Проверь условие в бою|Даже открытый навык может ждать попадания, щита или эффекта на цели. Например, Билли накладывает ожог. На первой звезде его дополнительный удар требует, чтобы цель уже горела. Если противник быстро погибает, часть пользы пропадает.','Check the combat trigger|An unlocked skill may still need a hit, a shield or a status effect. Billy can apply Burn. At one star, his extra strike needs an enemy that is already burning. Very short fights can end before that pays off.'],
['Пример пятерки на 25 очков|В этом примере Лоррейн отвечает за защиту (5), Татьяна усиливает полк (7), Билли (4) и Юкико (4) наносят урон, а Нингаль даёт щиты (5). Лоррейн и Юкико нужны два электромагнитных комплекта, остальным нужны три термальных. Если техники мало, замени одного героя на того, кому можешь включить слияние.','A sample 25-point lineup|In this example, Lorraine provides defense (5), Tatiana buffs the regiment (7), Billy (4) and Yukiko (4) deal damage, and Ningal provides shields (5). Lorraine and Yukiko need two electromagnetic sets between them. The other three need thermal sets. If gear is limited, swap in a hero whose fusion you can activate.'],
['Сложи цены героев и проверь слияние в каждом отряде.','Add up your hero costs and verify fusion in each squad.']
],
[
['Герои и чипы','Heroes and chips'],
['Кому отдать опыт и чипы','Where to spend EXP and chips'],
['Опыт повышает уровень героя. Чипы двигают его к следующей звезде и открывают новые свойства навыка. Выбирай героя по тому, какую задачу он решит уже на ближайшей звезде.','EXP raises hero levels. Chips advance specialization toward the next star and unlock skill effects. Choose a hero based on what their next star will do for your team.'],
['Дай опыт пяти инструкторам|Пять героев с самым высоким уровнем автоматически становятся инструкторами. Кадеты в Центре управления расстановкой получают уровень младшего из пятерки. Если у инструкторов уровни 32, 32, 31, 31 и 28, подними последнего до 31. Вместе с ним вырастут все кадеты.','Level five instructors|Your five highest-level heroes automatically become instructors. Cadets in Formation Management match the lowest of those five. With levels 32, 32, 31, 31 and 28, take the last hero to 31. Every cadet will reach 31 as well.'],
['Сравни ближайшие звезды|На первой звезде Татьяна снижает урон по всему полку, пока ее отряд в бою. Юкико на первой звезде снижает защиту цели. Если главная проблема в ранних потерях, начни с Татьяны. Если полк выживает, но долго бьет исполина, присмотрись к Юкико.','Compare the next stars|Tatiana’s first star reduces incoming damage for the regiment while her squad is fighting. Yukiko’s first star lowers enemy defenses. Prioritize Tatiana for early losses. If your squads survive but struggle against a boss, consider Yukiko.'],
["Сохрани универсальные шифры|Сначала посчитай именные чипы. Универсальный шифр можно обменять один к одному на шифр героя той же редкости. Перед обменом проверь число шагов до полной звезды. Знак плюс рядом со звездой означает частичный прогресс. Проверь тему дня в Шоудауне. Если сегодня за шифры дают очки, обмен поможет и твоему герою, и альянсу.", "Keep universal ciphers flexible|Count hero-specific chips first. You can exchange a universal cipher one for one for a hero cipher of the same rarity. Check how many steps remain before trading. A plus sign beside a star indicates partial progress. Check the daily Showdown theme. When ciphers score, upgrading your hero also helps your alliance."],
['Звезды, биохакинг и сброс|На каждую из первых четырех звезд уходит пять шагов. Полная цена переходов по очереди составляет 25, 50, 150 и 200 чипов. У Юкико на второй звезде базовый биохакинг меняет множитель огневой атаки с 300% на 360%. При сбросе уровня инструктора игра предупреждает, что уровень обучения может упасть до 1. Сначала проверь запас опыта.','Stars, biohacking and resets|Each of the first four stars takes five steps. The successive upgrades cost 25, 50, 150 and 200 chips. At two stars, Yukiko’s basic biohack raises her firepower multiplier from 300% to 360%. Resetting an instructor can drop the training level to 1. Check your EXP supply first.'],
['Назови эффект следующей звезды до обмена универсальных шифров.','Identify the next star’s effect before trading universal ciphers.']
],
[
["Снаряжение D5 и техника","D5 gear and vehicles"],
["Как D5 усиливает полк","How D5 gear helps your regiment"],
["Когда открыты все пять отрядов, проверь снаряжение каждого героя. Иногда исход боя решает одна вещь. Если броня помогает переднему ряду выдержать ещё одну атаку, стрелки получают время на дополнительный залп. Так усиление одного отряда помогает остальным.","Once you have five squads, check each hero’s gear. One piece can change a fight. If better armor lets the front line survive another hit, your shooters may get an extra volley. That’s how an upgrade on one squad can help the rest."],
["Кому достанется первая легендарная вещь|Открой несколько отчётов. Если один отряд постоянно гибнет первым, посмотри на его броню и шлем. Если он держится, а полку не хватает урона, проверь пистолет основного стрелка. Для героя поддержки прочитай описание навыка. Например, прочность щита Нингаль зависит от атаки энергии. Она встречается и на ботинках.","Who gets your first legendary item?|Check several battle reports. If the same squad keeps falling first, inspect its armor and helmet. If it holds but the regiment lacks damage, check your main shooter’s pistol. For support heroes, read the skill description. Ningal’s shield strength, for example, scales with Energy attack, which can also appear on boots."],
["Как перейти от D3 и D4 к D5|Пока собираешь материалы, используй доступные вещи с нужными характеристиками. Для создания редких вещей D3 нужен высокотемпературный сплав, для эпических D4 — сверхпроводящая керамика, для легендарных D5 — Ядро Энергии. Фабрика снаряжения на 10-м уровне даёт 100 Пустокамня в час и +25% к скорости создания. Перед изготовлением проверь полный рецепт.","Moving from D3 and D4 to D5|Use gear with relevant stats while collecting materials. Rare D3 gear uses High-Temperature Alloy, epic D4 uses Superconducting Ceramics and legendary D5 uses an Energy Core. At level 10 the Equipment Factory produces 100 Void Stone per hour and gives +25% crafting speed. Check the full recipe before crafting."],
["Когда стоит вложиться в следующий уровень|Для улучшения вещей нужны кристаллы Амп. Сравни ближайшие бонусы до того, как раздашь кристаллы всем поровну. Например, у «Сингулярности» при переходе с 29-го уровня на 30-й огневая атака растёт с 45,5 до 47 и открывается ещё +10 к пробитию защиты от огневой мощи. После 40-го уровня на каждое четвёртое улучшение нужен компонент CG-T4.","When is the next level worth it?|Use Amp Crystals to upgrade gear. Compare upcoming bonuses before splitting crystals evenly. Going from level 29 to 30, Singularity’s flat Firepower rises from 45.5 to 47 and it unlocks +10 Firepower defense penetration. Every fourth upgrade after level 40 also requires a CG-T4 component."],
["Как проверить пользу для полка|Замени одну вещь. Сохрани состав и начальную численность. Если режим позволяет задать позиции, оставь их прежними. Сравни несколько боёв с одинаковым противником до и после замены. У брони смотри потери и время жизни переднего ряда. У пистолета сравни урон стрелка и общий урон полка. Строки «Урон по исполину гродов» и «Снижение урона от исполина гродов» работают только против этой цели.","How to measure the impact|Swap one piece, keeping your lineup and starting troop counts the same. Keep positions fixed where the mode allows it. Compare several fights against the same opponent before and after. For armor, check losses and front-line survival. For a pistol, compare the shooter’s damage and the regiment’s total damage. Grod boss damage and damage reduction bonuses only apply against that boss."],
['ТС и ОТС|Сравни дальность, частоту атак и условие особого навыка машины. Затем проверь, как заряжается ОТС. В коротком бою ценен ранний первый выстрел. В длинном посчитай, сколько раз оружие успеет сработать. Пистолет входит в снаряжение героя. ОТС занимает отдельное место в отряде и считается самостоятельным юнитом.','Vehicle and vehicle weapon|Compare range, attack interval and the vehicle skill trigger. Then check how its weapon charges. An early first shot matters in a short fight. In longer battles, count total activations. A pistol is part of the hero’s gear. A vehicle weapon takes its own squad slot and counts as a separate unit.'],
['Как развивать технику|За каждую ступень транспорта дают 10 очков характеристик. Направляй их в то, от чего зависит основной эффект отряда. Пластины идут на исследования аксессуаров, которые также дают опыт транспорту.','Upgrading vehicles|Each vehicle tier gives ten stat points. Invest in the stat behind the squad’s main effect. Spend plates on accessory research, which also grants vehicle EXP.'],
['Три примера подбора|Юкико наносит урон по площади от огневой атаки машины. Прибавка в 20 единиц при множителе 300% дает 60 базового урона до защиты. У Нингаль прочность щита зависит от атаки энергии, а частота попыток наложить щит зависит от скорости атак. У Вульф восстановление после применения ядерного оружия зависит от основной защиты.','Three examples|Yukiko’s area damage scales with vehicle firepower. Adding 20 at a 300% multiplier adds 60 raw damage before defenses. Ningal’s shield strength scales with energy attack, while faster attacks give her more chances to cast it. Wulf’s healing after firing a nuclear weapon scales with base defense.'],
['Выбери вещь для основного полка и проверь, что она получит на ближайшем рубеже.','Pick an item for your main regiment and check its next milestone bonus.']
],
[
['Фракции и фишки','Factions and chips'],
['Как включить бонусы фракции','Activating faction bonuses'],
['У героя есть чипы специализации, у фракции есть отдельная страница фишек. Фишки дают боевые бонусы, когда в расстановке есть три юнита одной фракции.','Hero chips advance specialization. Faction chips use their own board and provide combat bonuses when you deploy three units of the same faction.'],
['Собери одну тройку|Чтобы включить бонусы страницы, достаточно одного отряда, где герой, ТС и ОТС принадлежат одной стихии. Это уже три юнита для бонуса. Сочетание трех юнитов из разных отрядов проверь по характеристикам в игре.','Build one matching trio|A tested way to activate a board is to put a hero, a vehicle and a vehicle weapon of the same element in one squad. That single squad supplies all three units. If your three units are split across squads, check the stat panel to see whether the effect applies.'],
['Заполни страницы|У электромагнитной, термальной и ядерной фракций по шесть мест. Универсальная фишка подходит для любой страницы, фракционная подходит только для своей. На одной странице одинаковый эффект работает один раз. Подбери разные полезные эффекты.','Fill your boards|Electromagnetic, thermal and nuclear factions have six slots each. Universal chips fit any board. Faction-specific chips only fit their own. Each effect counts once per board, so combine different useful effects.'],
['Когда делать синтез|Три фишки одного уровня с одинаковым эффектом дают одну уровнем выше. Сначала проверь, где стоят универсальные копии. Один усиленный бонус может оставить две другие страницы без нужного эффекта.','When to synthesize|Three chips of the same level and effect become one chip of the next level. Check where your universal copies are equipped. One stronger chip may cost you coverage on two other boards.'],
['Как проверить активацию|В одном отряде Юкико (герой), Грозовая турбина (ТС) и Шоковые гранаты (ОТС) дали бонус фишек к электромагнитному урону. При замене гранат на ядерное оружие раздел пропал. После возврата гранат бонус вернулся. Так можно проверить свою тройку до боя.','How to test activation|Yukiko (hero), Storm Turbine (vehicle) and Shock Grenades (vehicle weapon) activated the electromagnetic damage bonus from chips. Replacing the grenades with a nuclear weapon removed that section. Restoring the grenades brought it back. Try the same check before fighting.'],
['Найди бонус от фишек в характеристиках своего отряда.','Find the faction chip bonus in your squad stats.']
],
[
["Турнир, Кольцо и поле","Tournament, Ring and field"],
["Как собрать полк под бой","Build for the battle mode"],
["Состав — это пять отрядов, которые ты берёшь в бой. Расстановка задаёт их стартовые позиции там, где игра позволяет их выбрать. В турнирном автобою от этих позиций зависит первый удар. В ручном бою противник сам решает, кого атаковать. Поэтому один и тот же полк может хорошо выступать на Арене и быстро терять стрелков в поле.","Your lineup is the set of squads you take into battle. Formation means their starting positions in modes where you can set them. In tournament auto-battles, positions influence the first hit. In manual combat your opponent can choose a target. A strong Arena lineup can lose its shooters quickly in the field."],
["Зачем участвовать в Межзвёздном турнире|Место в рейтинге приносит жетоны Арены каждый день. В магазине Арены за 600 жетонов можно взять универсальный легендарный шифр героя или универсальный легендарный чертёж ТС. Ядро Энергии для D5 стоит 15 жетонов, кристалл Амп — один. В конце сезона место определяет награду в монетах и доступ к чертежам «Центавра». Каждый день есть пять бесплатных вызовов. За пять вызовов дают 30 очков миссий дня, даже если ты не выиграл все бои. Дальше нужны билеты.","Why enter the Interstellar Tournament?|Your rank earns daily Arena Tokens to spend in the Arena Shop. A universal legendary hero cipher or vehicle blueprint costs 600 tokens. An Energy Core for D5 costs 15 and an Amp Crystal costs one. Your final season rank determines your coin reward and whether you earn Centaur blueprints. You get five free challenges per day. Making five challenges earns 30 Daily Mission points regardless of the results. Further challenges require tickets."],
["Как подготовиться к автобою|Открой в рейтинге соперника выше тебя. Посмотри его позиции, героев, снаряжение и ТС. При победе вы поменяетесь местами. В автобою первой целью часто становится ближайший отряд. Проверь, кто выйдет вперёд из-за короткой дальности и успеет ли поддержка прикрыть его щитом.","Preparing for auto-battle|Inspect a higher-ranked opponent’s formation, heroes, gear and vehicles. Win and you swap ranks. Auto-battle often targets the nearest squad first. Check which short-range squad will advance and whether your support can reach it with a shield."],
["Зачем выходить в Галактическое кольцо|В Кольце ты управляешь пятью отрядами в реальном времени против игрока своего сезона. Отряды, герои, ТС и ОТС получают 50-й уровень. Стартовая численность всё равно может отличаться, в том числе из-за Стратегического института. За победы ты получаешь галактические билеты и пластины для исследования аксессуаров. Награду за победу можно забрать до трёх раз в день.", "Why play Galactic Ring?|Control five squads in real time against another player from your season. Squads, heroes, vehicles and vehicle weapons are set to level 50. Starting troop counts can still differ, partly because of the Strategic Institute. Wins earn Galactic Tickets and plates for accessory research. You can earn up to three victory rewards per day."],
["Как сменить состав для ручного боя|Допустим, в турнире стойкий отряд впереди защищал двух стрелков. В Кольце противник сразу атакует одного из них. Если стрелок гибнет до первого навыка, попробуй заменить один отряд усиления на поддержку со щитом или взять более живучего стрелка. Проверь слияние после замены. Состав Кольца сохраняется отдельно, а снаряжение героя общее для режимов.","Adapting a lineup for manual combat|Suppose a sturdy front squad protected two shooters in the tournament. In the Ring an opponent can target one shooter immediately. If that shooter falls before using a skill, try swapping a buff squad for shield support or bringing a more durable shooter. Recheck fusion after a swap. The Ring saves a separate lineup, but hero equipment is shared across modes."],
["Дуэль и массовый бой на карте|В поле отряды могут начать в линию или в случайном порядке. В дуэли сосредоточь огонь на доступной цели, которую получится быстро вывести из боя. В массовой схватке держись рядом с союзниками. Урон по площади особенно полезен против плотной группы. Если ради одной цели половина полка едет вперёд и перестаёт стрелять, выбери цель ближе.","Duels and large battles on the map|Field squads may start in a line or in random order. In a duel, concentrate fire on a reachable target you can eliminate quickly. In a large fight, stay near allies. Area attacks work best against clustered enemies. If half your regiment stops shooting to chase one target, switch to a closer one."],
["Зачем сражаться с командирами на карте|За победы над другими командирами на карте ты получаешь жетоны трофеев. В магазине трофеев за 1 000 можно взять 3 000 резервистов, за 2 500 — Ядро Энергии для D5, за 5 000 — универсальный легендарный шифр героя. Доступность части товаров зависит от звания. В понедельник в 00:00 UTC обновляется магазин и сбрасывается недельный прогресс трофеев.", "Why fight commanders on the map?|Defeating commanders on the map earns Trophy Tokens. The Trophy Shop offers 3,000 reserves for 1,000 tokens, an Energy Core for D5 gear for 2,500, or a universal legendary hero cipher for 5,000. Some offers require a specific rank. The shop and weekly trophy progress reset on Mondays at 00:00 UTC."],
['Пример разбора отчета|В одном бою ты уничтожил 12 000 бойцов и потерял 20 000. В другом уничтожил 15 000, потеряв 30 000. На каждые 100 потерянных бойцов ты уничтожил 60 противников в первом бою и 50 во втором. При одинаковом исходе первый вариант выгоднее по обмену. Разные режимы и уровни соперников сравнивай отдельно.','A battle report example|In one fight you defeated 12,000 troops and lost 20,000. That is 60 per 100 lost. In another, you defeated 15,000 and lost 30,000, or 50 per 100. With the same outcome, the first trade was better. Compare different modes and opponent levels separately.'],
['Выбери один режим и проверь одну замену в похожих боях.','Pick a mode and test one swap in comparable battles.']
],
[
["Альянс и захваты", "Alliance and captures"],
["Чем ты полезен альянсу уже сегодня", "How to help your alliance today"],
["Приходи на захваты, даже если пока собираешь первую пятёрку. Чем больше союзных войск в зоне стратегического пункта, тем быстрее альянс получает право на оккупацию. А между боями твои взносы, миссии и участие в событиях помогают подготовить следующий захват.", "Join captures even while building your first five squads. The more allied troops inside a strategic point’s zone, the faster your alliance can secure occupation rights. Between battles, contributions, missions and events help prepare the next capture."],
["Пополни хранилище|Открой «Альянс → Хранение → Ресурсы альянса». Выбери провиант, энергию или металл с учётом потребностей клана и ближайшей стройки. Попытки восстанавливаются по таймеру, одновременно можно накопить пять. Если видишь 5/5, используй доступные взносы, чтобы освободить место для новых. Пять взносов за день дают 15 очков в «Миссиях дня».", "Restock alliance supplies|Open Alliance → Storage → Alliance Resources. Choose food, energy or metal based on the alliance’s needs and your next build. Attempts refill on a timer and you can hold five. At 5/5, contribute to make room for the next refill. Five contributions earn 15 Daily Mission points."],
["На что идут ресурсы и фонд|Провиант, энергия и металл нужны для маяков, политик альянса и вызова Дредвирма. Для объявления войны стратегическому пункту нужен отдельный фонд. Его пополняют взносы, бои с роями и исполинами, турнир, разведмиссии и получение трофеев. Дневной предел пополнения — 10 000, вместимость — 15 000. Даже когда фонд полон, у альянса могут заканчиваться обычные ресурсы.", "Where contributions go|Food, energy and metal pay for beacons, alliance policies and Dreadwyrm summons. Declaring war on a strategic point uses a separate fund. Contributions, swarm and boss fights, tournament participation, intel missions and trophies help fill it. The fund can gain 10 000 per day and hold 15 000. Even with a full fund, alliance resources can run low."],
["Помоги своим между боями|Загляни в «Помощь», откликнись на запросы союзников и попроси помощь с обучением резервистов и исследованиями. Забирай личные задания каждый день. За них и за взносы ты получаешь очки для магазина альянса. Совместные миссии обновляются по понедельникам в 00:00 UTC. Рои, разведка и захваты могут одновременно идти в личный и общий зачёт.", "Support teammates between fights|Open Help, respond to requests and ask for help with reserve training and research. Claim personal missions daily. Missions and donations earn points for the Alliance Shop. Shared missions reset on Mondays at 00:00 UTC. Swarms, intel and captures can count toward both personal and shared goals."],
["Подготовься к захвату|Проход открывает путь дальше. Лаборатория ускоряет обучение, а солнечная батарея и центр мониторинга повышают урон всего альянса. Уточни время и точку сбора у офицера. Пополни отряды и оставь резерв для повторного выхода. Если доступно плановое развёртывание, назначенные отряды переместятся на сбор за пять минут до боя. Войди в зону цели вместе с союзниками. Погоня за одним противником за пределами зоны может замедлить захват.", "Prepare for a capture|Passes open routes. Labs speed up training, while the solar array and monitoring center boost damage across the alliance. Confirm the time and rally point with an officer. Refill your squads and keep reserves for a second push. When scheduled deployment is available, assigned squads teleport to the rally point five minutes before battle. Enter the objective zone together. Chasing a single opponent out of the zone can slow the capture."],
["Доведи осаду до конца|Сначала альянсу нужно заполнить шкалу и получить право на оккупацию. Затем уничтожьте защитника и атакуйте сам пункт. Его бонусы получит весь альянс, а участникам осады положены отдельные награды. После боя открой «Альянс → Награды». В «Припасах» забирай ежедневную выдачу, в «Добыче» проверяй таймеры ящиков.", "Finish the siege|First fill the occupation bar to secure the right to take the point. Then defeat the defender and attack the point itself. Its benefits apply to the alliance, with separate rewards for siege participants. Open Alliance → Rewards after the fight. Claim daily Supplies and check chest timers under Loot."],
["Приходи на Дредвирма и другие события|Проверь время призыва и найди место боя через «Войны альянса». За участие дают Виталити кристаллы и ресурсы. За победу участники дополнительно получают монеты, батарейки и опыт. Следи за объявлениями о совместной охоте, вызовах альянса и Шоудауне. Если пропускаешь сбор, всё равно можно выполнить задания и пополнить хранилище.", "Join Dreadwyrm and other events|Check the summon time and find the fight under Alliance Wars. Participation earns Vitality Crystals and resources. A kill also rewards participants with coins, batteries and EXP. Watch for joint hunts, alliance challenges and Showdown announcements. Even if you miss a rally, you can still complete missions and restock supplies."],
['Перед крупной тратой|С КЦ 12 проверь участие альянса в Шоудауне. Открой тему дня до расхода запасов. Если завтра засчитывают шифры и замена героя терпит, сохрани их до завтра. Откладывать из-за очков пятый отряд обычно невыгодно.','Before a big spend|From CC 12, check whether your alliance is in Showdown. Look at the daily theme before using stockpiles. If ciphers score tomorrow and your hero upgrade can wait, save them. Delaying your fifth squad just for points is usually a poor trade.'],
["Как набрать 125 очков|Например, вход даёт 10 очков, три победы над исполинами на карте и десять побед над роями дают по 45 с промежуточными наградами. За пять разведмиссий и пять взносов в альянс получишь ещё по 15. В сумме 130 очков. Сверь задания и награды со своим списком.", "How to reach 125 points|For example, logging in earns 10 points. Three map boss wins and ten swarm wins earn 45 each, including intermediate milestones. Five intel missions and five alliance contributions earn 15 each. That makes 130 points. Check the tasks and rewards in your current list."],
["Сделай взнос, проверь время ближайшего сбора и забери ящик за 125 очков.", "Contribute, check the next rally time and claim the 125-point chest."]
],
[
['Донат и сезоны','Spending and seasons'],
["Месячные пропуски и разовые покупки", "Monthly passes and one-off packs"],
["Пять отрядов доступны бесплатно. Если играешь каждый день и решил донатить, начни с трёх месячных пропусков. Выбирай по тому, что успеешь забрать и использовать. Заранее определи, сколько готов потратить за месяц.", "You can field five squads for free. If you play daily and decide to spend, look at the three monthly passes first. Pick the rewards you have time to claim and use. Set a monthly budget before you start."],
["Что можно взять бесплатно|Забирай пять схем каждый день и шестую из ящика за 125 очков. Сверяй груз исполинов, разведмиссии и задания фракций с чипами, которые нужны твоим героям. Проверь магазины Арены, трофеев и альянса. В Шоудауне за победу по итогам недели при 500 000 личных очков дают пять универсальных легендарных шифров. Это целый шаг к первой звезде.", "Start with free rewards|Collect five daily schematics and a sixth from the 125-point chest. Check boss cargo, intel and faction missions for chips your heroes need. Visit the Arena, Trophy and Alliance shops. A weekly Showdown win with 500 000 personal points earns five universal legendary ciphers. That covers a full step toward star one."],
["Контракт снабжения|Открой задания и посмотри, до какого уровня уже дошёл. Очки открывают ступени наград. Сравни бесплатную дорожку с платными на тех ступенях, до которых успеешь дойти. Если осталось два дня, а нужный ящик далеко, дождись следующего контракта.", "Supply Contract|Open the tasks and check your current level. Points unlock reward tiers. Compare the free track with the paid tracks up to the tier you can realistically reach. If only two days remain and the chest you want is far away, wait for the next contract."],
["Фонды «Альфа» и «Бета»|Каждый фонд даёт дополнительную схему в день. «Альфа» приносит 150 монет в день, добавляет 300 к лимиту стойкости и ещё одну покупку запаса пластин. «Бета» даёт 300 монет в день, расширяет хранилище схем с 10 до 15 и позволяет ещё раз за день купить капсулу за полцены. Сверь условия в «Древе жизни».", "Alpha and Beta funds|Each fund adds one daily schematic. Alpha grants 150 coins a day, raises stamina capacity by 300 and adds one plate supply purchase. Beta grants 300 coins a day, raises schematic storage from 10 to 15 and allows one more half-price capsule purchase each day. Check the terms in the Tree of Life."],
["Когда пригодятся оба фонда|За 30 дней оба фонда дадут до 60 дополнительных схем и 13 500 монет. Если на охоту успеваешь только по выходным и хранилище заполнено, часть пополнений пропадёт. Подписка «Преимущества преследователя» решает другую задачу. Она даёт на 20% больше опыта за исполинов. Восемь схем в день можно собрать без неё.", "When both funds help|Over 30 days the two funds can add 60 schematics and 13 500 coins. If you hunt only on weekends and storage fills up, you will miss refills. Pursuer benefits are separate. They add 20% boss EXP. You can collect eight schematics per day without that subscription."],
["Следом проверь стартовый набор D5|Если в нём есть легендарные шлем и оружие героя вместе с кристаллами Амп, открой главу 6. Сравни их с тем, что уже надето, и проверь, хватит ли материалов на улучшение. Если оба слота уже заняты развитыми D5, ценность такого набора для твоего полка ниже.", "Next, check the D5 starter pack|If it contains a legendary helmet, a hero weapon and Amp Crystals, open chapter 6. Compare the items with your equipped gear and check your upgrade materials. If you already have upgraded D5 gear in both slots, this pack will do less for your regiment."],
["Чипы ×2 и ящики ОТС|Выбери легендарного героя из основной пятёрки. Для первой звезды нужно 25 чипов, для второй ещё 50, всего 75 с нуля. Вычти свои именные чипы и подходящие универсальные шифры. Проверь, что именно удваивается. У ящика оружия ТС посмотри, можно ли выбрать нужное ОТС или оно выпадает случайно.", "Double chips and vehicle weapon crates|Choose a legendary hero from your main five. The first star costs 25 chips and the second another 50, or 75 from scratch. Subtract matching chips and eligible universal ciphers. Check what the ×2 offer doubles. For vehicle weapons, check whether you can select the item or the crate gives a random drop."],
["Ежедневные наборы и пропуски юнитов|Рассматривай их в последнюю очередь, когда точно знаешь, какой герой или ТС останется в полку. Например, если до звезды не хватает пяти шифров, сначала проверь недельную награду Шоудауна. Возможно, одной победы с нужным личным вкладом уже хватит.", "Daily packs and unit passes|Consider these last, once you know which hero or vehicle will stay on the team. If you need five more ciphers for a star, check the weekly Showdown reward first. A win with enough personal points may cover the gap."],
['Перед сменой сезона|В просмотренных правилах сохраняются герои, специализации, биохакинг, чипы, фишки, аксессуары и чертежи. Уровни базы, героев и техники, запас резервистов и основные ресурсы сбрасываются. Сначала прочитай уведомление о сбросе в справке магазина. Правила сезона могут измениться.','Before a season change|In the rules reviewed, heroes, specializations, biohacking, chips, faction boards, accessories and blueprints carry over. Building, hero and vehicle levels reset along with reserves and basic resources. Read the reset notice in shop help before planning. Rules can change between seasons.'],
["Что изменится за неделю|Если каждый день забирать все награды и оставлять место для пополнения, за семь дней получится 42 схемы без покупок, 49 с одним фондом или 56 с двумя. Разница между бесплатным вариантом и двумя фондами составляет 14 схем. Сколько ресурсов они принесут, зависит от побеждённых исполинов.", "What changes over a week|If you collect all rewards and make room for every refill, seven days yield 42 schematics for free, 49 with one fund or 56 with both. Both funds together add 14 schematics a week. The resources you earn depend on the bosses you defeat."],
['Выбери следующую цель на сезон и проверь, какие ресурсы сохранятся.','Pick your next seasonal goal and check what carries over.']
]
]
const stages=[
 {pages:[0,1],image:0,title:['Пять отрядов','Five squads'],hint:['Доведи базу до уровня 15','Reach base level 15']},
 {pages:[2,3],image:2,title:['Сильный полк','A stronger regiment'],hint:['Атака, защита и численность','Attack, defense and troop capacity']},
 {pages:[4,5,6],image:4,title:['Герои и техника','Heroes and vehicles'],hint:['Опыт, чипы и снаряжение D5','EXP, chips and D5 gear']},
 {pages:[7,8,9],image:7,title:['Бои и сезон','Battles and seasons'],hint:['Участвуй в захватах и событиях','Join captures and alliance events']}
]
const art=['cover','resources','science','tank','commander','equipment','circuit','battle','alliance','season']
const vehicles={
 1:['Призма в бою с исполином','Prism hunting a Grod boss'],
 3:['Призма и Высший примат','Prism and Apex Primate'],
 5:['Грифон','Gryphon'],
 6:['Апостол и Ковчег','Apostle and Ark'],
 7:['Дикобраз и Грозовая турбина','Porcupine and Storm Turbine']
}
const briefs=[
 ['Когда откроется новый отряд','When your next squad unlocks'],
 ['Зачем нужны схемы исполинов','How to use boss schematics'],
 ['Что даст следующий уровень здания','Compare building upgrades'],
 ['Как распределить 25 очков','How to spend 25 command points'],
 ['Сколько чипов нужно на звезду','How many chips a star costs'],
 ['Что даёт снаряжение D5','How legendary D5 gear helps'],
 ['Как активировать бонус фракции','How to activate a faction bonus'],
 ['Турнир, Кольцо и бои на карте','Tournament, Ring and field battles'],
 ['Альянс и доход за сезон','Alliance and season earnings'],
 ['Что покупать и что сохранится','What to buy and what carries over']
]
function buildingStats(n){
 const troops=[0,100,200,300,400,500,700,900,1100,1300,1500,1700,1900,2100,2300,2500]
 return {attack:n,base:n,reduction:n,defense:2*n,element:n,troops:troops[n]}
}
const d5Items=[
 {name:['Броня Stellarcore','Stellarcore armor'],bonuses:[
  ['Основная защита +5','Base defense +5'],
  ['Основная защита +2,5%','Base defense +2.5%'],
  ['Получаемый щит +2,5%','Shield received +2.5%'],
  ['Снижение энергетического урона на 2,5%','Energy damage taken −2.5%']]},
 {name:['Шлем «Псионик»','Psionic helmet'],bonuses:[
  ['Защита от огневой мощи +10','Firepower defense +10'],
  ['Энергетическая защита +10','Energy defense +10'],
  ['Получаемое восстановление +2,5%','Healing received +2.5%'],
  ['Снижение урона от огневой мощи на 2,5%','Firepower damage taken −2.5%']]},
 {name:['Пистолет «Сингулярность»','Singularity pistol'],bonuses:[
  ['Атака огневой мощи +10','Firepower +10'],
  ['Атака огневой мощи +2,5%','Firepower +2.5%'],
  ['Пробитие защиты от огневой мощи +10','Firepower defense penetration +10'],
  ['Пробивание основной защиты +10','Base defense penetration +10']]}
]
const portraits={
 commander:['Татьяна Валиева','Tatiana Valieva'],
 equipment:vehicles[5],
 weapon:['Реликварий — Святость','Reliquary — Holiness'],
 p71:['Р71 — Кассетная бомба','P71 — Cluster Bomb'],
 science:['Боевые постройки базы','Combat buildings']
}
const schemePlan=(stock,capacity)=>Math.max(0,stock+5-capacity)
const stageOf=i=>stages.find(s=>s.pages.includes(i))
if(typeof module!=='undefined')module.exports={route,gap,chapters,limits,version,stages,art,stageOf,briefs,vehicles,schemePlan,units,buildingStats}

const sites=[
 ['Станция хранения энергии','Energy storage station',4,100,1,1,'Атака энергии +1%','Energy attack +1%'],
 ['Проход Филипа','Philip Pass',9,100,1,0,'Доступ в новую зону','Access to the next zone'],
 ['Региональный форпост','Regional outpost',10,200,1,2,'Основная защита +5%','Base defense +5%'],
 ['Лаборатория гродов','Grod laboratory',12,300,1,1,'Скорость обучения +5%','Training speed +5%'],
 ['Центр управления полётами','Flight control center',14,300,1,2,'Основная защита +6%','Base defense +6%'],
 ['Проход Дюма','Dumas Pass',15,100,1,0,'Доступ в новую зону','Access to the next zone'],
 ['Солнечная батарея','Solar array',16,300,2,2,'Весь наносимый урон +3%','All damage dealt +3%'],
 ['Центр мониторинга','Monitoring center',18,500,3,3,'Весь наносимый урон +5%','All damage dealt +5%']
]
function siegeLoot(states,held){
 const result={shared:0,personal:0,pods:0,chests:0,first:0}
 sites.forEach((site,i)=>{
  if(!states[i])return
  result.shared+=50
  result.chests+=site[5]*held[i]
  if(states[i]===2){
   result.first++
   result.personal+=site[3]
   result.pods+=site[4]
  }
 })
 return result
}
const seasonDefaults={supply:30,kills:35,captures:true,ss:true,crusade:true,dash:true,min8:true,min12:true,min16:true,growth:true,sites:sites.map(()=>2),held:sites.map(()=>10)}
function selectedSieges(s){
 return siegeLoot(s.captures?s.sites:[],s.held)
}
function seasonCoins(s){
 const base=40*50+8*100
 const prizes=(s.ss?2000:0)+(s.crusade?2000:0)+(s.dash?3900:0)
 const {shared,personal}=selectedSieges(s)
 const minimum=(s.ss?500:0)+(s.crusade?500:0)+(s.dash?((s.min8?288:0)+(s.min12?488:0)+(s.min16?1100:0)):0)
 const common=base+s.supply*80+shared
 const member=common+minimum
 const active=common+prizes+s.kills*50+personal+(s.growth?700:0)
 return {daily:[70,150,200],totals:[base,member,active],prizes,minimum}
}
const lootDefaults={won:5,lost:0,daysWon:30,beaconDays:30,level:1,missions:120,sharedGoals:15,donations:200,rate:325,extra:0,cycles:6,priority:0,stock:0}
function allianceLoot(s,l){
 const {pods,chests,shared,personal}=selectedSieges(s)
 const {level,won,lost,daysWon}=l
 const points=l.missions*1000+l.sharedGoals*3000+l.donations*l.rate+l.extra
 const weekly=5*won+3*lost
 const fusion=daysWon*100+won*300+lost*200
 const freePlates=l.sharedGoals*3000+l.beaconDays*9000+daysWon*2000+won*2000+lost*1000
 const batteries=won*400+lost*200+s.kills*[300,350,400,450,500,550,600,600,650,650,700,700][level-1]
 const exp=s.kills*(level+1)*20000
 const basic=s.kills*(15+5*level)*10000
 const bossCrystals=2*s.kills
 return {shared,personal,pods,chests,points,weekly,fusion,freePlates,batteries,exp,basic,bossCrystals}
}

// Unit price, maximum items per observed Alliance Shop cycle (level 8).
const allianceStock={gear:[300,20],cipher:[6000,5],pack:[50,30],toby:[1000,10],energy:[1500,10],synthesis:[200,20]}
function spendPoints(points,cycles,priority){
 const order=[
  ['gear','cipher','pack','toby','energy','synthesis'],
  ['cipher','gear','toby','pack','energy','synthesis'],
  ['pack','gear','synthesis','energy','cipher','toby']
 ][priority]
 const goods={points,left:points}
 for(const key of order){
  const [price,limit]=allianceStock[key]
  goods[key]=Math.min(limit*cycles,Math.floor(goods.left/price))
  goods.left-=goods[key]*price
 }
 return goods
}
