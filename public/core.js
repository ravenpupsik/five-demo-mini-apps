const $=id=>document.getElementById(id),root=$('app'),modal=$('dialog')
const params=new URLSearchParams(location.search),tg=window.Telegram?.WebApp
tg?.ready();tg?.expand()
const slug=tg?.initDataUnsafe?.start_param||params.get('brand')||document.body.dataset.default
let brand=Object.hasOwn(brands,slug)?slug:'rempoint',b=brands[brand],kk=localStorage.getItem('language')==='kk'?1:0
let owner=localStorage.getItem('customer')||crypto.randomUUID()
localStorage.setItem('customer',owner)
const t=(ru,kz)=>kk?kz:ru,esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const ic=(k,n=20)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
const btn=(act,html,cl='',attrs='')=>`<button type="button" data-act="${act}" class="${cl}" ${attrs}>${html}</button>`
let timer
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),3600)}
const ast=()=>new Date(Date.now()+18e6).toISOString().slice(0,16), day=i=>new Date(Date.now()+18e6+i*864e5).toISOString().slice(0,10)
// WebViews may lack kk-KZ locale data and render a placeholder month.
function format(s,opts={}){
 const d=new Date(s.slice(0,10)+'T12:00Z')
 if(opts.weekday)return t(['Вс','Пн','Вт','Ср','Чт','Пт','Сб'],['Жс','Дс','Сс','Ср','Бс','Жм','Сб'])[d.getUTCDay()]
 const m=d.getUTCMonth()
 const months=t('Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь','Қаңтар Ақпан Наурыз Сәуір Мамыр Маусым Шілде Тамыз Қыркүйек Қазан Қараша Желтоқсан').split(' ')
 if(opts.year)return months[m]+' '+d.getUTCFullYear()
 return d.getUTCDate()+' '+t('янв фев мар апр мая июн июл авг сен окт ноя дек'.split(' ')[m],months[m].toLowerCase())
}
const slotText=s=>format(s)+' · '+s.slice(11,16), slots=d=>Array.from({length:9},(_,i)=>d+'T'+(10+i)+':00')
let state,local=location.protocol==='file:',admin='',page='home',draft={},date=day(0),selected='',tab='orders',locked=false,device=b[5]
const key=()=>'repair.v1.'+brand,price=s=>state.prices[s]??services[s][2],label=s=>services[s]?.[kk]||esc(s),money=v=>Number(v).toLocaleString('ru-RU')+' ₸'
const quote=(s,v=price(s))=>v?t('от '+money(v),money(v)+' бастап'):s==='check'?t('Бесплатно','Тегін'):t('По запросу','Сұрау бойынша')
const oid=o=>b[6]+'-'+o.id.slice(0,5).toUpperCase(), isAdmin=()=>page==='admin'
function empty(){return {orders:[],busy:[],prices:{},blocked:[]}}
function failure(code){throw Error(String(code))}
function offline(action,p){
 const st=JSON.parse(localStorage.getItem(key())||'null')||empty()
 const o=st.orders.find(x=>x.id===p.id)
 if(action==='state')return st
 if(action==='create'){
 if(st.busy.includes(p.order.slot)||st.blocked.includes(p.order.slot)||p.order.slot<=ast())failure(409)
 st.orders.unshift({...p.order,status:0,created:new Date().toISOString()})
 }else if(action==='status'){
 if(!o||o.status>=5||!(p.status===6?o.status<2:admin&&p.status===o.status+1))failure(409)
 o.status=p.status
 }else if(action==='block'){
 if(st.busy.includes(p.slot))failure(409)
 st.blocked=p.blocked?[...new Set([...st.blocked,p.slot])]:st.blocked.filter(x=>x!==p.slot)
 }else if(action==='price')st.prices[p.service]=p.price
 st.busy=st.orders.filter(o=>o.status!==6).map(o=>o.slot)
 localStorage.setItem(key(),JSON.stringify(st))
 return {ok:true}
}
async function api(action,p={}){
 if(local)return offline(action,p)
 const r=await fetch('/api/repair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,brand,owner,admin,...p,...(action==='create'?{initData:tg?.initData||''}:{})}),signal:AbortSignal.timeout(18000)})
 const j=await r.json()
 if(r.status===503&&j.error==='offline'&&!state){local=true;return offline(action,p)}
 if(!r.ok)failure(r.status)
 return j
}
const sync=async()=>{state=await api('state')}
const ownerView=()=>isAdmin()||local||!!state?.localAdmin
let activeBrand='rempoint'
const clientURL=()=>location.origin+'/?brand='+brand
function presenter(){
 const live=activeBrand===brand
 return `<section class="panel presenter">
 <div class="row"><strong>${t('Показ клиенту','Клиентке көрсету')}</strong><small>${live?'● '+t('Активен','Белсенді'):t('Сейчас','Қазір')+' · '+brands[activeBrand][0]}</small></div>
 ${btn('menu','<span><i class="dot" style="background:'+b[1]+'"></i>'+b[0]+'</span>'+ic('down'),'pick')}
 ${!live&&!local&&!state.sqlite?btn('activate',t('Выбрать для бота и общей ссылки','Бот пен ортақ сілтеме үшін таңдау'),'primary'):''}
 <div class="presentActions">${btn('present',t('Показать','Көрсету')+ic('arrow',17),'primary')}${!local?btn('copy',t('Скопировать ссылку','Сілтемені көшіру'),'soft'):''}</div>
 <small>${t('Персональная ссылка всегда открывает '+b[0]+'.','Жеке сілтеме әрдайым '+b[0]+' ашады.')}</small></section>`
}
const navs=()=>[['home','home',t('Главная','Басты бет')],['catalog','grid',t('Услуги','Қызметтер')],['orders','list',t('Заявки','Өтінімдер')],['contacts','pin',t('Контакты','Байланыс')]]
function logo(){return btn('menu',`<i class="logo"><svg width="27" height="27" viewBox="0 0 28 28"><path fill="currentColor" d="m3 15 9-12h7l-9 12zm6 10 9-12h7l-9 12z"/><circle fill="currentColor" cx="21" cy="6" r="3"/></svg></i>${b[0]}${ic('down',15)}`,'brand')}
function header(){return `<header><div class="wrap top">${logo()}<nav>${navs().map(([p,i,x])=>btn('go:'+p,ic(i)+x,page===p?'active':'')).join('')}</nav><div class="actions">${btn('lang',t('RU','ҚАЗ')+ic('down',14),'lang')}${btn('menu',ic(isAdmin()?'tool':'person',21),'avatar','aria-label="Demo"')}</div></div></header>`}
function popup(html){modal.innerHTML=`<div class="row"><b>${b[0]}</b>${btn('close',ic('close'),'round','aria-label="×"')}</div>`+html;if(!modal.open)modal.showModal()}
const demo=()=>t('Демо · Цены и время условные','Демо · Бағалар мен уақыт шартты')
function menu(){popup(`<p class="muted">${demo()}</p><div class="stack">${Object.keys(brands).map(k=>btn('brand:'+k,`<i style="background:${brands[k][1]}" class="dot"></i>${brands[k][0]} ${k===brand?ic('tick'):''}`,'line')).join('')}${btn(isAdmin()?'go:home':'manage',ic('tool')+(isAdmin()?t('Клиент','Клиент'):t('Панель мастера','Шебер панелі')),'primary')}${local?btn('reset',t('Очистить демоданные','Демо деректерін өшіру'),'subtle'):''}</div>`)}
function devices(){return `<div class="devices" style="--count:${ranges[brand].length}">${ranges[brand].map(d=>btn('device:'+d,`<div>${art(d,b[1])}</div><span>${equipment[d][kk]}</span>${ic('right',16)}`,'device')).join('')}</div>`}
function serviceRow(s,d=device){
 const data=services[s]
 return btn('service:'+d+':'+s,`<i class="symbol">${ic(data[4],22)}</i><span>${label(s)}<small>${data[3].replace(' ч',t(' ч',' сағ'))}</small></span><strong>${quote(s)}</strong>${ic('right',17)}`,'service')
}
function badge(o){return `<span class="tag s${o.status}">${phases[o.status][kk]}</span>`}
function orderCard(o){
 return btn('detail:'+o.id,`<div class="row"><small>№ ${oid(o)}</small>${badge(o)}</div><h3>${esc(o.model)}</h3>${label(o.service)}<div class="row"><small>${slotText(o.slot)}</small>${ic('arrow')}</div>`,'panel order')
}
function home(){
 let last=state.orders[0],pc=brand==='bazaar'
 let headline=pc?t('Ремонт ПК<br>и ноутбуков','Компьютерді<br>жылдамдатамыз'):brand==='goodok'?t('Ремонт техники<br>Apple','Apple техникасын<br>жөндеу'):brand==='garant'?t('Ремонт экрана<br>и батареи','Экран мен<br>батареяны ауыстыру'):brand==='remteam'?t('Сервис для ПК<br>и смартфонов','Компьютер мен<br>телефон жөндеу'):t('Ремонт техники<br>в Астане','Астанада техника<br>жөндеу')
 return `<div class="feature"><section class="hero"><div class="orb"></div><div class="art">${art(pc?'heroPC':'hero',b[1])}</div><div class="heroText"><small>${ic('pin',15)} Астана · Демо</small><h1>${headline}</h1>${btn('go:catalog',t('Записаться','Жазылу')+ic('arrow'),'white')}</div></section>
 ${last?orderCard(last):`<section class="quick panel"><i class="symbol">${ic('pulse',26)}</i><h2>${t('Что сломалось?','Не істемей тұр?')}</h2><p>${t('Ответьте на пару вопросов, чтобы подобрать услугу.','Қызметті таңдау үшін бірнеше сұраққа жауап беріңіз.')}</p>${btn('quiz',t('Подобрать услугу','Қызмет таңдау')+ic('arrow',18),'soft')}</section>`}</div>
 <div class="heading"><h2>${t('Ваша техника','Құрылғыңыз')}</h2>${btn('go:catalog',t('Все услуги','Барлық қызмет')+ic('right',15),'link')}</div>${devices()}
 <div class="heading"><h2>${t('Популярные услуги','Танымал қызметтер')}</h2></div>
 <div class="panel rows">${(pc?['clean','upgrade','power','check']:['screen','battery','port','check']).map(s=>serviceRow(s,b[5])).join('')}</div>`
}
function title(x,back='go:home'){return `<div class="title">${btn(back,ic('back'),'round','aria-label="←"')}<h2>${x}</h2></div>`}
const choices=()=>equipment[device][3].split(' ')
function catalog(){return title(t('Выберите устройство','Құрылғыны таңдаңыз'))+`<div class="chips">${ranges[brand].map(d=>btn('device:'+d,equipment[d][kk],device===d?'chosen':'')).join('')}</div><div class="panel stack">${choices().map(s=>serviceRow(s)).join('')}</div>`}
function quiz(step){
 const problems={check:t('Не уверен, нужна проверка','Тексерту керек'),screen:t('Повреждён экран','Экран зақымдалған'),battery:t('Быстро разряжается','Тез қуаты таусылады'),water:t('Залили жидкостью','Сұйықтық төгілді'),port:t('Не заряжается','Зарядталмайды'),clean:t('Шумит и греется','Шулап, қызып кетеді'),upgrade:t('Мало памяти','Жад жетіспейді'),system:t('Зависает','Қатып қалады')}
 popup(`<h2>${step?t('Что случилось?','Не болды?'):t('Какое устройство?','Қай құрылғы?')}</h2><div class="stack">${step?choices().map(s=>btn('service:'+device+':'+s,(problems[s]||label(s))+ic('right'),'line')).join(''):ranges[brand].map(d=>btn('quiz:'+d,equipment[d][kk]+ic('right'),'line')).join('')}</div>`)
}
