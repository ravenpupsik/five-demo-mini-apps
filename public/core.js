const $=id=>document.getElementById(id),root=$('app'),modal=$('dialog')
const params=new URLSearchParams(location.search),tg=window.Telegram?.WebApp
tg?.ready();tg?.expand()
const brand=profile.id,b=profile.info,services=profile.services,equipment=profile.devices,ranges={[brand]:Object.keys(equipment)}
let kk=localStorage.getItem('language')==='kk'?1:0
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
const slotText=s=>format(s)+' · '+s.slice(11,16), slots=d=>hoursFor(profile,d).map(h=>d+'T'+h+':00')
let state,local=location.protocol==='file:',admin='',page='home',draft={},date=day(0),selected='',tab='orders',locked=false,device=b[5]
const key=()=>'repair.v1.'+brand,price=s=>state.prices[s]??services[s]?.[2]??0,label=s=>services[s]?.[kk]||esc(s),money=v=>Number(v).toLocaleString('ru-RU')+' ₸'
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
const navs=()=>[['home','home',t('Главная','Басты бет')],['catalog','grid',t('Услуги','Қызметтер')],['orders','list',t('Заявки','Өтінімдер')],['contacts','pin',t('Контакты','Байланыс')]]
function popup(html){modal.innerHTML=`<div class="row"><b>${b[0]}</b>${btn('close',ic('close'),'round','aria-label="×"')}</div>`+html;if(!modal.open)modal.showModal()}
const demo=()=>t('Демо · Цены и время условные','Демо · Бағалар мен уақыт шартты')
function devices(){return `<div class="devices" style="--count:${ranges[brand].length}">${ranges[brand].map(d=>btn(deviceAction(d),`<div>${art(brand==='goodok'?({sell:'chip',buy:'phone',help:'hero',phone:'phone'})[d]:equipment[d][4],d==='android'?'#509479':d==='mac'?'#6c79bc':b[1])}</div><span>${equipment[d][kk]}</span>${ic('right',16)}`,'device')).join('')}</div>`}
function serviceRow(s,d=device){
 const data=services[s]
 return btn('service:'+d+':'+s,`<i class="symbol">${ic(data[4],22)}</i><span>${label(s)}<small>${data[3][kk]||equipment[d][kk]}</small></span><strong>${quote(s)}</strong>${ic('right',17)}`,'service')
}
function badge(o){return `<span class="tag s${o.status}">${stages(o.service)[o.status][kk]}</span>`}
function orderCard(o){
 return btn('detail:'+o.id,`<div class="row"><small>№ ${oid(o)}</small>${badge(o)}</div><h3>${esc(o.model)}</h3>${label(o.service)}<div class="row"><small>${slotText(o.slot)}</small>${ic('arrow')}</div>`,'panel order')
}
function title(x,back='go:home'){return `<div class="title">${btn(back,ic('back'),'round','aria-label="←"')}<h2>${x}</h2></div>`}
const choices=()=>equipment[device][3].split(' ')
function catalog(){return title(t('Услуги','Қызметтер'))+`<div class="chips">${ranges[brand].map(d=>btn('device:'+d,equipment[d][kk],device===d?'chosen':'')).join('')}</div><div class="panel stack">${choices().map(s=>serviceRow(s)).join('')}</div>`}
function quiz(step){
 const problems={check:t('Не уверен, нужна проверка','Тексерту керек'),screen:t('Повреждён экран','Экран зақымдалған'),battery:t('Быстро разряжается','Тез қуаты таусылады'),water:t('Залили жидкостью','Сұйықтық төгілді'),port:t('Не заряжается','Зарядталмайды'),clean:t('Шумит и греется','Шулап, қызып кетеді'),upgrade:t('Мало памяти','Жад жетіспейді'),system:t('Зависает','Қатып қалады')}
 popup(`<h2>${step?t('Что случилось?','Не болды?'):t('Какое устройство?','Қай құрылғы?')}</h2><div class="stack">${step?choices().map(s=>btn('service:'+device+':'+s,(problems[s]||label(s))+ic('right'),'line')).join(''):ranges[brand].map(d=>btn('quiz:'+d,equipment[d][kk]+ic('right'),'line')).join('')}</div>`)
}
