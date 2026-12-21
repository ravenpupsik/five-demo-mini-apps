function summary(){return `<div class="summary"><div>${art(device,b[1])}</div><span><b>${label(draft.service)}</b><small>${esc(draft.model)||equipment[device][kk]} · ${quote(draft.service)}</small></span></div>`}
function booking(){
 const models=equipment[device][2].split('|').filter(m=>brand!=='goodok'||/^(iPhone|Mac|iPad)/.test(m))
 return title(t('О технике','Құрылғы туралы'),'go:catalog')+`<section class="panel block">${summary()}<form id="info">
 <label>${t('Модель устройства','Құрылғы моделі')}<input name="model" maxlength="70" required pattern=".*\\S.*" placeholder="${models[0]}" value="${esc(draft.model)}" autocomplete="off"></label><div class="chips mini">${models.slice(0,3).map(m=>btn('model',m)).join('')}</div>
 <label>${t('Что случилось?','Не болды?')}<textarea name="note" maxlength="450" placeholder="${t('Например, после падения мигает экран','Мысалы, құлағаннан кейін экран жыпылықтайды')}" ${draft.service==='other'?'required':''}>${esc(draft.note)}</textarea></label>
 <label class="upload">${ic('photo')}${t('Добавить фото','Фото қосу')}<input type="file" accept="image/jpeg,image/png,image/webp" id="file"></label><div id="preview">${preview()}</div>
 <p class="hint">${t('Демо. Используйте тестовые данные и фото без личной информации. Итоговая цена после диагностики.','Демо. Жеке мәліметсіз сынақ деректері мен фотосуретті қолданыңыз. Нақты баға диагностикадан кейін белгілі болады.')}</p>
 <button class="primary">${t('Выбрать время','Уақыт таңдау')} ${ic('arrow')}</button></form></section>`
}
const preview=()=>draft.photo?`<div class="row"><img class="pic" src="${draft.photo}">${btn('remove',ic('close'),'round')}</div>`:''
const calendar=(manage=false)=>`<div class="row"><b>${format(date,{month:'long',year:'numeric'})}</b><small>Астана · UTC+5</small></div>
<div class="days">${Array.from({length:14},(_,i)=>{const d=day(i);return btn('date:'+d,`<small>${format(d,{weekday:'short'})}</small>${Number(d.slice(8))}`,d===date?'chosen':'')}).join('')}</div>
<div class="slots">${slots(date).map(s=>{
 const unavailable=state.busy.includes(s)||s<=ast(),closed=state.blocked.includes(s)
 return btn('slot:'+s,s.slice(11)+(manage&&closed?' ×':''),!manage&&draft.slot===s?'chosen':closed?'closed':'',unavailable||closed&&!manage?'disabled':'')
}).join('')}</div>`
function schedule(){return title(t('Запись на приём','Қабылдауға жазылу'),'go:booking')+`<section class="panel block">${summary()}<div id="calendar">${calendar()}</div><form id="reserve"><label>${t('Имя','Атыңыз')}<input name="name" maxlength="50" required pattern=".*\\S.*" value="${esc(draft.name||t('Демо клиент','Демо клиент'))}"></label>
<label>${t('Телефон','Телефон')}<input type="tel" name="phone" maxlength="22" required value="${esc(draft.phone||'+7 700 000 00 00')}"></label>
<p class="hint">${t('Тестовая запись. Сервисный центр не получит заявку.','Сынақ жазбасы. Өтінім сервис орталығына жіберілмейді.')}</p>
<button id="submit" class="primary" ${draft.slot?'':'disabled'}>${submitText()}</button></form></section>`}
const submitText=()=>t('Записаться','Жазылу')+(draft.slot?' · '+slotText(draft.slot):'')
function updateCalendar(){
 $('calendar').innerHTML=calendar(isAdmin())
 if($('submit')){$('submit').disabled=!draft.slot;$('submit').innerHTML=submitText()}
 const sel=document.querySelector('.days .chosen')
 if(sel)sel.parentElement.scrollLeft=sel.offsetLeft-sel.parentElement.offsetLeft-90
}
function detail(id){
 const o=state.orders.find(x=>x.id===id)
 if(!o)return
 selected=id
 const next=o.status+1
 popup(`<h2>${esc(o.model)} · № ${oid(o)}</h2>
 <p>${label(o.service)} · ${quote(o.service,o.price)}</p>
 <p>${ic('date',16)} ${slotText(o.slot)} · ${b[3]}</p>
 ${isAdmin()?`<b>${esc(o.name)} · ${esc(o.phone)}</b>`:''}
 <p style="overflow-wrap:anywhere">${esc(o.note)}</p>
 ${o.photo?`<img src="${esc(o.photo)}" style="max-width:100%;max-height:220px;border-radius:14px">`:o.hasPhoto?btn('loadPhoto',t('Открыть фото','Фотоны ашу'),'link'):''}
 ${o.status===6?badge(o):`<div class="timeline">${phases.slice(0,6).map((x,i)=>`<div class="${i===o.status?'now':i<o.status?'done':''}"><i>${ic(i<o.status||i===5&&o.status===5?'tick':'clock',14)}</i> ${x[kk]}</div>`).join('')}</div>`}
 <div class="stack">${isAdmin()&&next<=5?btn('status:'+next,phases[next][kk]+ic('arrow'),'primary'):''}
 ${o.status<2?btn('cancel',t('Отменить запись','Жазылудан бас тарту'),'danger'):''}
 ${!isAdmin()?btn('repeat',t('Записаться повторно','Қайта жазылу'),'soft'):''}</div>`)
}
function orders(){
 return state.orders.length?`<div class="orders">${state.orders.map(orderCard).join('')}</div>`:`<div class="panel block"><h3>${t('Заявок пока нет','Әзірге өтінімдер жоқ')}</h3><p>${t('Здесь будут время приёма и статус ремонта.','Қабылдау уақыты мен жөндеу күйі осында көрсетіледі.')}</p>${btn('go:catalog',t('Выбрать услугу','Қызмет таңдау'),'primary')}</div>`
}
function contacts(){
 return title(t('Контакты','Байланыс'))+`<div class="panel block"><h2>${b[0]}</h2><p>${b[7+kk]}</p><p>${ic('pin',16)} Астана, ${b[3]}</p><p>+7 ${b[4]}</p><p class="hint">${t('Это демонстрация. Для реальной записи свяжитесь с сервисом.','Бұл демо нұсқа. Жазылу үшін сервиске хабарласыңыз.')}</p><a class="link" rel="noopener noreferrer" target="_blank" href="https://2gis.kz/astana/search/${encodeURIComponent(b[0]+' '+b[3])}">${t('Показать на карте','Картадан көрсету')} ↗</a></div>`
}
function dashboard(){
 const tabs=[['orders',t('Заявки','Өтінімдер')+' · '+state.orders.length],['time',t('График','Кесте')],['prices',t('Цены','Бағалар')]]
 const list=[...new Set(ranges[brand].flatMap(d=>equipment[d][3].split(' ')))]
 return title(t('Панель мастера','Шебер панелі'))+`<div class="chips">${tabs.map(([k,v])=>btn('tab:'+k,v,k===tab?'chosen':'')).join('')}</div>`+(tab==='orders'?orders():tab==='time'?`<div class="panel block"><p>${t('Нажмите на час, чтобы закрыть или открыть запись.','Жазылуды ашу немесе жабу үшін уақытты басыңыз.')}</p><div id="calendar">${calendar(true)}</div></div>`:`<div class="panel block"><p class="hint">${t('Стартовая цена в тенге. Изменения действуют для новых записей.','Бастапқы баға теңгемен. Өзгерістер жаңа жазбаларға қолданылады.')}</p>${list.map(s=>`<form class="priceform" data-service="${s}"><label>${label(s)}<input type="number" name="amount" min="0" max="1000000" step="1" required value="${price(s)}"></label><button class="soft" aria-label="${t('Сохранить','Сақтау')}">${ic('tick')}</button></form>`).join('')}</div>`)
}
async function attachment(file){
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12e6)failure(413)
 const img=await createImageBitmap(file)
 const canvas=document.createElement('canvas')
 const scale=Math.min(1,950/Math.max(img.width,img.height))
 canvas.width=Math.max(1,img.width*scale);canvas.height=Math.max(1,img.height*scale)
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close()
 for(const q of [.8,.6,.4,.25]){const url=canvas.toDataURL('image/jpeg',q);if(url.length<420000)return url}
 failure(413)
}
