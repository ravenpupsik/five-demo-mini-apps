const brands={
rempoint:['RemPoint','#3854ed','#152783','Кабанбай батыра, 7/1','705 584 77 37','phone','RP','Ремонт техники','Техниканы жөндеу'],
bazaar:['THE BAZAAR','#9dff58','#16261f','Желтоқсан, 27','705 285 95 54','laptop','TB','Ремонт ПК и ноутбуков','Компьютер жөндеу'],
goodok:['GoodOk','#147eff','#12365e','Туркестан, 30/1','701 601 01 11','phone','GO','Сервис Apple','Apple сервисі'],
garant:['Гарант Фикс','#008a76','#05423e','Кабанбай батыра, 7/2','702 186 08 20','phone','GF','Ремонт смартфонов','Смартфон жөндеу'],
remteam:['REM TEAM','#ed5729','#521e34','Кабанбай батыра, 58Б','707 300 14 14','phone','RT','Сервисный центр','Сервис орталығы']
}
const equipment={
 phone:['Смартфоны','Смартфондар','iPhone 14 Pro|iPhone 15|iPhone 13|Samsung Galaxy S23|Xiaomi Redmi Note 12','screen battery port water check other'],
 laptop:['Ноутбуки','Ноутбуктер','MacBook Air M2|Lenovo IdeaPad|ASUS VivoBook|HP Pavilion','clean upgrade system power screen battery check other'],
 pc:['Компьютеры','Компьютерлер','Игровой ПК|iMac|ASUS ROG|Lenovo Legion','upgrade clean system power check other'],
 tablet:['Планшеты','Планшеттер','iPad Air|iPad Pro|Samsung Galaxy Tab','screen battery port water check other'],
 console:['Консоли','Консольдер','PlayStation 5|PlayStation 4|Xbox Series X|Nintendo Switch','clean power port check other']
}
const ranges={rempoint:['phone','laptop','tablet','pc'],bazaar:['laptop','pc'],goodok:['phone','tablet','laptop'],garant:['phone','tablet'],remteam:['phone','laptop','pc']}
const services={
 check:['Диагностика','Диагностика',0,'30 мин','pulse'],
 screen:['Замена экрана','Экранды ауыстыру',28000,'90 мин','phone'],
 battery:['Замена аккумулятора','Батареяны ауыстыру',14500,'45 мин','battery'],
 port:['Ремонт разъёма','Ұяшықты жөндеу',9000,'60 мин','bolt'],
 water:['После попадания воды','Су тигеннен кейін',12000,'2 ч','drop'],
 clean:['Чистка и термопаста','Тазалау және термопаста',8500,'60 мин','fan'],
 upgrade:['Установка SSD или памяти','SSD немесе жад орнату',6000,'45 мин','chip'],
 system:['Настройка системы','Жүйені баптау',7500,'60 мин','tool'],
 power:['Не включается','Қосылмайды',0,'45 мин','bolt'],
 other:['Другая проблема','Басқа ақау',0,'30 мин','tool']
}
const phases=[['Заявка создана','Өтінім берілді'],['Запись подтверждена','Жазылу расталды'],['На диагностике','Диагностикада'],['В ремонте','Жөнделіп жатыр'],['Готово к выдаче','Алып кетуге дайын'],['Выдано','Берілді'],['Отменено','Бас тартылды']]
const icons={
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M6 3h12a2 2 0 0 1 2 2v16l-4-2-4 2-4-2-4 2V5a2 2 0 0 1 2-2M8 9h8M8 13h5',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 right:'m9 6 6 6-6 6',arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',down:'m6 9 6 6 6-6',
 date:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M8 3v4m8-4v4M3 10h18M8 15h2m4 0h2',
 pulse:'M2 12h5l3-9 4 18 3-9h5',bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M10 18h4',
 battery:'M3 6h15v12H3zM21 10v4M7 10v4m4-4v4',
 drop:'M12 2q14 18 0 20Q-2 20 12 2Z',
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 fan:'M12 12C0 0 22-2 12 12c13-12 14 10 0 0 12 13-10 14 0 0-13 12-14-10 0 0',
 tool:'M21 7a6 6 0 0 1-8 7l-7 7-3-3 7-7a6 6 0 0 1 7-8l-4 4 4 4z',
 close:'m6 6 12 12M6 18 18 6',tick:'m4 12 5 5 11-11',plus:'M12 4v16M4 12h16',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',
 photo:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
}
