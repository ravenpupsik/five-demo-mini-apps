// A build serializes just one of these profiles. Prices are starting estimates in KZT.
const iphone='iPhone 14 Pro|iPhone 13|iPhone 15'
const android='Samsung Galaxy S23|Xiaomi 13|Huawei P60|OPPO Reno'
const laptop='ASUS VivoBook|Lenovo IdeaPad|HP Pavilion'
const pc='ASUS ROG|Lenovo Legion|Acer Predator'
const tablet='iPad Air|iPad Pro|Galaxy Tab'
const phoneList=iphone+'|'+android
const daily=[10,20],work=[10,19]
const config={
 rempoint:{
  info:['RemPoint','#cd3025','#262723','Кабанбай батыра, 7/1','705 584 77 37','phone','RP','Сервисный центр','Сервис орталығы'],
  web:'https://rempoint.kz/prices',hours:[work,[10,14],null],
  title:['Ремонт вашей<br>техники','Техникаңызды<br>жөндеу'],hero:'hero',action:['Узнать цену','Бағаны білу'],
  lead:['Согласуем стоимость до ремонта. Покажем этапы работы на фото.','Бағаны жөндеуге дейін келісіп, жұмыс барысын суретпен көрсетеміз.'],
  detail:['Гарантия до 12 месяцев в зависимости от услуги. Варианты аккумулятора зависят от модели iPhone.','Қызмет түріне қарай кепілдік 12 айға дейін. Батарея нұсқалары iPhone моделіне байланысты.'],
  shortcut:['Батарея iPhone','iPhone батареясы','Сравните цены для вашей модели.','Моделіңізге сай бағаны салыстырыңыз.','Рассчитать','Есептеу','phone','battery'],
  devices:{
   phone:['iPhone','iPhone',iphone,'battery screen glass rear board water firmware other','phone'],
   android:['Другие телефоны','Басқа телефондар',android,'androidFix other','phone'],
   mac:['MacBook','MacBook','MacBook Air M2|MacBook Pro 14|MacBook Air M1','macScreen macKeys macBattery macClean macOS other','laptop'],
   laptop:['Ноутбуки','Ноутбуктер',laptop,'clean system upgrade notebookBoard wetPC matrix keys other','laptop'],
   tablet:['Планшеты','Планшеттер',tablet,'tabFix other','tablet'],
   max:['AirPods Max','AirPods Max','AirPods Max|AirPods Max USB-C','sound other','max']},
  prices:{battery:8000,screen:15000,glass:18000,rear:18000,board:25000,water:10000,firmware:5000,clean:10000,system:10000,upgrade:35000,notebookBoard:15000,wetPC:10000,matrix:35000,keys:20000,macScreen:80000,macKeys:30000,macBattery:25000,macClean:15000,macOS:15000,sound:20000},
  cells:{'7':[8],'7 Plus':[9],'8':[9],'8 Plus':[10],X:[13],XS:[13],XR:[13],'XS Max':[15],11:[15],'11 Pro':[16],'11 Pro Max':[17],'12 mini':[16,30],12:[18,30],'12 Pro':[18,30],'12 Pro Max':[22,35],'13 mini':[18,30],13:[18,30],'13 Pro':[20,35],'13 Pro Max':[25,40],14:[19,30],'14 Plus':[19,30],'14 Pro':[20,35],'14 Pro Max':[25,40],15:[20,30],'15 Plus':[20,30],'15 Pro':[25,40],'15 Pro Max':[30,45],16:[25],'16 Plus':[25],'16 Pro':[30],'16 Pro Max':[35],17:[30],'17 Pro':[35],'17 Pro Max':[40]},
  popular:['phone.screen','phone.battery','laptop.clean','max.sound']},
 bazaar:{
  info:['THE BAZAAR','#00d9f6','#060b16','Желтоқсан, 27','705 285 95 54','laptop','TB','Компьютерная мастерская','Компьютер шеберханасы'],
  web:'https://thebazaar.kz/remont',hours:[work,null,null],title:['Сборка и<br>ремонт ПК','Компьютерді<br>жинау, жөндеу'],hero:'heroPC',action:['Сдать в ремонт','Жөндеуге беру'],
  lead:['Ноутбуки, системные блоки и комплектующие. Диагностика бесплатно.','Ноутбуктер, жүйелік блоктар және бөлшектер. Диагностика тегін.'],
  detail:['Для сборки укажите бюджет и задачи. Для оценки техники приложите фото и точную модель. Диагностика ноутбука может занять до трёх дней.','Жинау үшін бюджет пен мақсатыңызды көрсетіңіз. Бағалау үшін сурет пен модель керек. Ноутбук диагностикасы үш күнге дейін созылуы мүмкін.'],
  shortcut:['Собрать свой ПК','Компьютер жинау','Укажите бюджет, игры и программы.','Бюджетті, ойындар мен бағдарламаларды көрсетіңіз.','Подобрать сборку','Жинақ таңдау','build','build'],
  devices:{laptop:['Ноутбуки','Ноутбуктер',laptop,'check dust paste matrix notebookBattery upgrade memory keys other','laptop'],pc:['Компьютеры','Компьютерлер',pc,'check tune system virus clean supply other','pc'],build:['Сборка ПК','ДК жинау','Gaming PC|Workstation|Home PC','build','pc'],sell:['Скупка техники','Техниканы сату','GeForce RTX 4070|Ryzen 7|ASUS TUF','sell','chip']},
  prices:{dust:7000,paste:7000,matrix:20000,notebookBattery:10000,upgrade:5000,memory:5000,keys:10000,tune:5000,system:8000,virus:7000,clean:4000,supply:6000,build:5000},
  popular:['laptop.dust','pc.tune','pc.system','laptop.check']},
 goodok:{
  info:['GoodOk','#2473ff','#0a101c','Туркестан, 30/1','701 601 01 11','phone','GO','Сервис телефонов','Телефон сервисі'],
  web:'https://www.goodok.help/',hours:[daily,daily,daily],title:['Всё для<br>смартфона','Смартфонға<br>керектің бәрі'],hero:'phone',action:['Ремонт телефона','Жөндеуге беру'],
  lead:['Ремонт, выкуп и подбор проверенных смартфонов с пробегом.','Телефон жөндеу, сатып алу және тексерілген қолданыстағы смартфондарды таңдау.'],
  detail:['Вход с улицы Бухар жырау. Диагностика бесплатная. Гарантия на работы от 30 до 90 дней.','Кіреберіс Бұқар жырау көшесінен. Диагностика тегін. Жұмысқа 30–90 күн кепілдік беріледі.'],
  shortcut:['Продать телефон','Телефон сату','Укажите память и состояние для оценки.','Бағалау үшін жад көлемі мен күйін көрсетіңіз.','Запросить оценку','Бағасын сұрау','sell','sell'],
  devices:{phone:['Ремонт','Жөндеу',phoneList,'screen battery glass water check other','phone'],sell:['Выкуп','Сату',phoneList,'sell','phone'],buy:['Б/у смартфоны','Қолданылған',phoneList,'buy','phone'],help:['Помощь с Apple ID','Apple ID көмегі',iphone,'apple','phone']},
  prices:{screen:10000,battery:8000,glass:8000,water:5000,buy:50000,apple:15000},
  popular:['phone.screen','phone.battery','phone.water','phone.check']},
 garant:{
  info:['Гарант Фикс','#007760','#07332b','Кабанбай батыра, 7/2','702 186 08 20','phone','GF','Ремонт и диагностика','Жөндеу және диагностика'],
  web:'https://garantfix.kz/services/telefony/',hours:[work,[11,18],null],title:['Диагностика<br>техники','Техниканы<br>тексеру'],hero:'hero',action:['Записаться','Жазылу'],
  lead:['От телефонов и принтеров до бытовой техники и электротранспорта.','Телефоннан және принтерден бастап тұрмыстық техника мен электр көлігіне дейін.'],
  detail:['Для телефона в каталоге указан ориентировочный срок. По субботам и праздникам сервис работает с 11 до 18 часов. Выходные в демо показаны без переноса праздников.','Телефон үшін болжалды мерзім көрсетілген. Сенбі және мереке күндері 11:00–18:00. Мерекедегі өзгерістер демода ескерілмейді.'],
  shortcut:['Что сломалось?','Не істемей тұр?','Выберите категорию и укажите неисправность.','Санатты таңдап, ақауды сипаттаңыз.','Подобрать услугу','Қызмет таңдау'],
  devices:{phone:['Телефоны','Телефондар',phoneList,'check screen battery board firmware other','phone'],laptop:['Компьютеры','Компьютерлер',laptop,'inspect other','laptop'],office:['Офисная техника','Кеңсе техникасы','HP LaserJet|Epson EcoTank|Canon PIXMA','inspect other','printer'],kitchen:['Кухонная техника','Асүй техникасы','Bosch|Philips|Tefal','inspect other','kettle'],console:['Приставки','Консольдер','PS5|Xbox Series X|Nintendo Switch','inspect other','console'],transport:['Электротранспорт','Электр көлігі','Ninebot|Xiaomi|Kugoo','inspect other','scooter']},
  prices:{screen:10000,battery:8000,board:20000,firmware:7000},
  times:{check:['от 2 часов','2 сағаттан'],screen:['от 2 дней','2 күннен'],battery:['от 2 дней','2 күннен'],board:['от 3 дней','3 күннен'],firmware:['1–2 дня','1–2 күн']},
  popular:['phone.check','phone.screen','phone.battery','phone.board']},
 remteam:{
  info:['REM TEAM','#087bbb','#0b2438','Кабанбай батыра, 58Б, корпус 2','707 300 14 14','phone','RT','Мастерская с 2012 года','2012 жылдан бері'],
  web:'https://remteam.kz/ceny/',hours:[daily,daily,daily],title:['Ремонт<br>при вас','Көз алдыңызда<br>жөндеу'],hero:'hero',action:['На диагностику','Диагностикаға'],
  lead:['Сначала диагностика и согласование. Проверка результата вместе с мастером.','Алдымен диагностика және келісім. Нәтижені шебермен бірге тексеріңіз.'],
  detail:['Для iPhone показан диапазон цен по моделям. Для остальной техники мастер уточнит стоимость после бесплатной диагностики. Ремонт при клиенте возможен не для всех работ.','iPhone үшін модельдерге сай баға аралығы берілген. Басқа техника үшін баға тегін диагностикадан кейін айтылады. Барлық жұмыс клиенттің көзінше орындала бермейді.'],
  shortcut:['Стекло или дисплей?','Әйнек пе, экран ба?','Выберите симптомы повреждения экрана iPhone.','iPhone экранының ақауын көрсетіңіз.','Проверить экран','Экранды тексеру','phone','triage'],
  devices:{phone:['iPhone','iPhone',iphone,'check screen glass battery port rear camera water other','phone'],android:['Android','Android',android,'check androidFix water other','phone'],laptop:['Ноутбуки','Ноутбуктер',laptop,'check clean other','laptop'],pc:['Компьютеры','Компьютерлер',pc,'check other','pc'],tablet:['Планшеты','Планшеттер',tablet,'check tabFix other','tablet']},
  prices:{screen:7500,glass:5000,battery:4000,port:4000,rear:12000,camera:3000},
  ceiling:{screen:227500,glass:52000,battery:45500,port:52000},
  popular:['phone.glass','phone.screen','phone.battery','phone.port']}
}
const names={
 check:['Диагностика','Диагностика','pulse'],screen:['Замена дисплея','Экранды ауыстыру','phone'],glass:['Замена стекла','Әйнекті ауыстыру','phone'],rear:['Задняя крышка','Артқы қақпақ','phone'],battery:['Замена аккумулятора','Батареяны ауыстыру','battery'],board:['Ремонт платы','Платаны жөндеу','chip'],water:['После попадания воды','Су тигеннен кейін','drop'],firmware:['Прошивка','Жүйені қайта орнату','chip'],clean:['Чистка и термопаста','Тазалау және термопаста','fan'],dust:['Чистка от пыли','Шаңнан тазалау','fan'],paste:['Замена термопасты','Термопастаны ауыстыру','fan'],system:['Установка ОС','ОЖ орнату','chip'],upgrade:['Установка SSD','SSD орнату','chip'],memory:['Увеличение ОЗУ','Жедел жадты көбейту','chip'],tune:['Апгрейд ПК','ДК жаңарту','chip'],matrix:['Замена матрицы','Матрицаны ауыстыру','grid'],keys:['Замена клавиатуры','Пернетақтаны ауыстыру','grid'],macKeys:['Клавиатура MacBook','MacBook пернетақтасы','grid'],macScreen:['Матрица MacBook','MacBook матрицасы','grid'],macBattery:['Батарея MacBook','MacBook батареясы','battery'],macClean:['Чистка MacBook','MacBook тазалау','fan'],macOS:['Установка macOS','macOS орнату','chip'],notebookBoard:['Плата ноутбука','Ноутбук платасы','chip'],wetPC:['Чистка после воды','Судан кейін тазалау','drop'],notebookBattery:['Батарея ноутбука','Ноутбук батареясы','battery'],sound:['Ремонт AirPods Max','AirPods Max жөндеу','tool'],androidFix:['Ремонт смартфона','Смартфон жөндеу','phone'],tabFix:['Ремонт планшета','Планшет жөндеу','grid'],camera:['Замена камеры','Камераны ауыстыру','photo'],port:['Разъём зарядки','Зарядтау ұяшығы','bolt'],other:['Другая проблема','Басқа ақау','tool'],virus:['Удаление вирусов','Вирустардан тазарту','chip'],supply:['Блок питания','Қуат көзі','bolt'],build:['Сборка ПК','ДК жинау','chip'],sell:['Оценка для выкупа','Сату үшін бағалау','list'],buy:['Подбор смартфона','Смартфон таңдау','search'],apple:['Консультация по Apple ID','Apple ID кеңесі','person'],inspect:['Запрос на диагностику','Диагностика сұрау','pulse']
}
for(const [id,p] of Object.entries(config)){
 p.id=id
 p.services={}
 for(const d of Object.values(p.devices))for(const s of d[3].split(' ')){
   const [ru,kk,icon]=names[s]
   p.services[s]=[ru,kk,p.prices[s]??0,p.times?.[s]||[],icon]
 }
}
export const profiles=config
export function hoursFor(profile,date){
 const weekday=new Date(date+'T12:00:00Z').getUTCDay()
 const span=profile.hours[weekday===0?2:weekday===6?1:0]
 return span?Array.from({length:span[1]-span[0]},(_,i)=>span[0]+i):[]
}
export function batteryPrices(profile,model){
 return profile.cells?.[String(model||'').trim().replace(/^iphone\s*/i,'')]||[]
}
export function estimate(profile,order){
 if(order.service==='battery'&&profile.cells){
   const value=batteryPrices(profile,order.model)[order.part==='original'?1:0]
   return value?value*1000:0
 }
 return profile.services[order.service]?.[2]||0
}
