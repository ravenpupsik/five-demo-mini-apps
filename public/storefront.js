function logo(){
 let mark=brand==='rempoint'?'<span class="rp"><b>Rem</b>'+ic('tool',17)+'<b>Point</b></span>':
 brand==='bazaar'?'<span class="tb">THE <b>BAZAAR</b></span>':
 `<i class="logo">${brand==='goodok'?'G':brand==='remteam'?'R':ic('tool')}</i>${b[0]}`
 return btn('go:home',mark,'brand')
}
function header(){return `<header><div class="wrap top">${logo()}<nav>${navs().map(([p,i,x])=>btn('go:'+p,ic(i)+x,page===p?'active':'')).join('')}</nav><div class="actions">${btn('lang',t('RU','ҚАЗ')+ic('down',14),'lang')}${btn(isAdmin()?'go:home':'go:orders',ic(isAdmin()?'back':'person',21),'avatar','aria-label="'+(isAdmin()?t('Выйти','Шығу'):t('Мои заявки','Өтінімдерім'))+'"')}</div></div></header>`}
const deviceAction=d=>equipment[d][3].includes(' ')?'device:'+d:'service:'+d+':'+equipment[d][3]
const commercial=s=>['sell','buy','build','apple'].includes(s)
const stages=s=>!commercial(s)?phases:[...phases.slice(0,2),[t('Уточнение деталей','Мәліметтерді анықтау'),'Мәліметтерді анықтау'],['Согласование','Келісу'],['Предложение готово','Ұсыныс дайын'],['Завершено','Аяқталды'],phases[6]]
function quote(s,value=price(s),fixed=false){
 if(!value)return s==='check'?t('Бесплатно','Тегін'):t('По запросу','Сұрау бойынша')
 if(profile.ceiling?.[s]&&value===services[s][2])return money(value).replace(' ₸','')+'–'+money(profile.ceiling[s])
 if(fixed&&s==='battery'&&profile.cells)return money(value)
 return t('от '+money(value),money(value)+' бастап')
}
function hoursLabel(){
 const time=h=>h?h[0]+':00–'+h[1]+':00':t('выходной','демалыс')
 const [week,sat,sun]=profile.hours
 return sun?t('Ежедневно ','Күн сайын ')+time(week):t('Пн–пт ','Дс–жм ')+time(week)+' · '+(sat?t('Сб ','Сб ')+time(sat)+t(' · Вс выходной',' · Жс демалыс'):t('Сб–вс выходные','Сб–жс демалыс'))
}
function contacts(){
 return title(t('Контакты','Байланыс'))+`<div class="panel block"><h2>${b[0]}</h2><p>${b[7+kk]}</p><p>${ic('pin',16)} Астана, ${b[3]}</p><p>${ic('clock',16)} ${hoursLabel()}</p><p>+7 ${b[4]}${brand==='garant'?'<br>+7 702 006 55 70 · garantfixservice@gmail.com':''}</p><p>${profile.detail[kk]}</p><p class="hint">${t('Демонстрация. Для реального обращения свяжитесь с сервисом.','Демо. Нақты өтінім үшін сервиске хабарласыңыз.')}</p>
 <div class="stack"><a class="primary" rel="noopener noreferrer" target="_blank" href="https://2gis.kz/astana/search/${encodeURIComponent(b[0]+' '+b[3])}">${t('Показать на карте','Картадан көру')} ↗</a><a class="soft" rel="noopener noreferrer" target="_blank" href="${profile.web}">${t('Сайт сервиса','Сервис сайты')} ↗</a></div></div>`
}
function home(){
 const q=profile.shortcut,last=state.orders[0]
 const act=q[7]==='triage'?'triage':q[6]?'service:'+q[6]+':'+q[7]:'quiz'
 const shortcut=`<section class="quick panel"><i class="symbol">${ic(services[q[7]]?.[4]||'pulse',26)}</i><h2>${q[kk]}</h2><p>${q[2+kk]}</p>${btn(act,q[4+kk]+ic('arrow',18),'soft')}</section>`
 return `<div class="feature"><section class="hero"><div class="orb"></div><div class="art">${art(profile.hero,b[1])}</div><div class="heroText"><small>${ic('pin',15)} Астана · Демо</small><h1>${profile.title[kk]}</h1>${btn(brand==='remteam'?'service:phone:check':'go:catalog',profile.action[kk]+ic('arrow'),'white')}</div></section>${last?orderCard(last):shortcut}</div>
 <div class="fact">${ic('tick',18)}<span>${profile.lead[kk]}</span></div>
 <div class="heading"><h2>${['goodok','bazaar'].includes(brand)?t('Что вас интересует?','Не қажет?'):t('Ваша техника','Құрылғыңыз')}</h2>${btn('go:catalog',t('Все услуги','Барлық қызмет')+ic('right',15),'link')}</div>${devices()}
 ${last?'<div class="again">'+shortcut+'</div>':''}
 <div class="heading"><h2>${t('Услуги и цены','Қызметтер мен бағалар')}</h2></div>
 <div class="panel rows">${profile.popular.map(pair=>{const [d,s]=pair.split('.');return serviceRow(s,d)}).join('')}</div>
 ${btn('go:contacts',ic('pin')+'<span>'+b[3]+'<small>'+hoursLabel()+'</small></span>'+ic('right',16),'panel address')}`
}
function triage(){
 popup(`<h2>${t('Что с экраном iPhone?','iPhone экранына не болды?')}</h2><p class="hint">${t('Предварительный выбор. Мастер проверит дисплей на диагностике.','Алдын ала таңдау. Шебер экранды тексереді.')}</p><div class="stack">${[['glass','Трещина, но картинка и сенсор работают','Жарық бар, кескін мен сенсор жұмыс істейді'],['screen','Есть пятна, полосы или сенсор не работает','Дақ, жолақ бар немесе сенсор істемейді'],['check','Не уверен, нужна диагностика','Диагностика қажет']].map(([s,a,b])=>btn('service:phone:'+s,t(a,b)+ic('right'),'line')).join('')}</div>`)
}
function summary(){return `<div class="summary"><div>${art(equipment[device]?.[4]||'phone',b[1])}</div><span><b>${label(draft.service)}</b><small id="estimate">${summaryText()}</small></span></div>`}
function summaryText(){
 const special=draft.service==='battery'&&profile.cells&&draft.model
 return (esc(draft.model)||equipment[device][kk])+' · '+(special?quote('battery',estimate(profile,draft),true):quote(draft.service))
}
function parts(){
 const values=batteryPrices(profile,draft.model)
 if(!values.length)return `<small>${t('Выберите модель, чтобы увидеть варианты аккумулятора.','Батарея нұсқаларын көру үшін модель таңдаңыз.')}</small>`
 const options=[t('Без привязки','Байланыстырусыз'),t('Подлинный','Түпнұсқа')]
 return values.map((p,i)=>`<label class="part"><input type="radio" name="part" value="${i?'original':'standard'}" ${(draft.part==='original'&&values[1]?1:0)===i?'checked':''}>${options[i]}<strong>${money(p*1000)}</strong></label>`).join('')
}
function updateParts(){
 if(!$('info'))return
 draft.model=$('info').elements.model.value
 if(!batteryPrices(profile,draft.model)[1])draft.part='standard'
 if($('parts'))$('parts').innerHTML=parts()
 $('estimate').innerHTML=summaryText()
}
document.addEventListener('input',e=>{
 if(e.target.name==='model')updateParts()
 if(e.target.name==='part'){draft.part=e.target.value;$('estimate').innerHTML=summaryText()}
})
function extras(){
 const s=draft.service
 if(s==='battery'&&profile.cells)return '<div id="parts">'+parts()+'</div>'
 if(s==='apple')return '<p class="hint">'+t('Только консультация. Не сообщайте пароль, коды и данные аккаунта.','Тек кеңес. Құпиясөз, код не аккаунт деректерін жібермеңіз.')+'</p>'
 if(s==='build'||s==='buy')return `<label>${t('Бюджет, ₸','Бюджет, ₸')}<input type="number" inputmode="numeric" name="budget" value="${esc(draft.budget)}" min="1" max="100000000" placeholder="350000" required></label>`
 let f=s==='sell'?[t('Состояние','Күйі'),t('Работает|Есть дефекты|Не включается','Жұмыс істейді|Ақауы бар|Қосылмайды')]:
 brand==='garant'?[t('Тип обращения','Өтінім түрі'),t('Ремонт|Диагностика|Вопрос о гарантии','Жөндеу|Диагностика|Кепілдік туралы сұрақ')]:
 brand==='remteam'?[t('Формат ремонта','Жөндеу түрі'),t('Оставлю устройство|Хочу подождать, если возможно','Құрылғыны қалдырамын|Мүмкін болса күтемін')]:
 brand==='rempoint'?[t('Сопровождение','Қосымша ақпарат'),t('Получить фото этапов|Только статус','Кезеңдердің фотосын алу|Тек күйі')]:null
 return f?`<label>${f[0]}<select name="preference">${f[1].split('|').map((v,i)=>`<option ${draft.preference===v?'selected':''}>${v}</option>`).join('')}</select></label>`:''
}
function submission(){
 const extra=[draft.preference,draft.budget&&t('Бюджет ','Бюджет ')+money(draft.budget),draft.part&&batteryPrices(profile,draft.model).length&&(draft.part==='original'?t('Подлинный','Түпнұсқа'):t('Без привязки','Байланыстырусыз')),draft.note].filter(Boolean)
 return {...draft,price:state.prices[draft.service]??estimate(profile,draft),note:extra.join(' · ')}
}
function booking(){
 const s=draft.service,cells=s==='battery'&&profile.cells
 const models=cells?Object.keys(profile.cells).map(x=>'iPhone '+x).sort((a,b)=>b.localeCompare(a,'en',{numeric:true})):equipment[device][2].split('|')
 const unknown=t('Не знаю модель','Моделін білмеймін')
 const field=s==='build'?t('Для чего нужен ПК?','ДК не үшін қажет?'):s==='buy'?t('Желаемая модель','Қалаған модель'):t('Модель устройства','Құрылғы моделі')
 const entry=cells?`<select name="model" required><option value="">${t('Выберите iPhone','iPhone таңдаңыз')}</option>${[...models,unknown].map(m=>`<option ${m===draft.model?'selected':''}>${m}</option>`).join('')}</select>`:
 `<input name="model" maxlength="70" required pattern=".*\\S.*" placeholder="${models[0]}" value="${esc(draft.model)}" autocomplete="off">`
 const hint=s==='build'?t('Игры, программы, требования к видеокарте','Ойындар, бағдарламалар, бейнекартаға талаптар'):s==='sell'?t('Память, комплект, повреждения','Жад, жинақ, зақымдар'):s==='buy'?t('Память, цвет, состояние','Жад, түс, күйі'):commercial(s)?t('Коротко опишите вопрос','Сұрағыңызды қысқаша жазыңыз'):t('Что произошло с устройством?','Құрылғыға не болды?')
 return title(commercial(s)?label(s):t('О технике','Құрылғы туралы'),'go:catalog')+`<section class="panel block">${summary()}<form id="info">
 <label>${field}${entry}</label><div class="chips mini">${(cells?['iPhone 14 Pro','iPhone 13','iPhone 15']:models.slice(0,3)).map(m=>btn('model',m)).join('')}</div>${extras()}
 <label>${t('Подробности','Қосымша мәлімет')}<textarea name="note" maxlength="450" placeholder="${hint}" ${s==='other'?'required':''}>${esc(draft.note)}</textarea></label>
 <label class="upload">${ic('photo')}${t('Добавить фото','Фото қосу')}<input type="file" accept="image/jpeg,image/png,image/webp" id="file"></label><div id="preview">${preview()}</div>
 <p class="hint">${t('Демо. Используйте тестовые данные и фото без личной информации. Сумма ориентировочная.','Демо. Жеке мәліметсіз сынақ деректері мен фото қолданыңыз. Баға шамамен көрсетілген.')}</p>
 <button class="primary">${t('Выбрать время','Уақыт таңдау')} ${ic('arrow')}</button></form></section>`
}
