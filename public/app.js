function render(){
 document.documentElement.lang=kk?'kk':'ru'
 document.title=b[0]+' · '+b[7+kk]
 document.body.dataset.brand=brand
 for(const [k,v] of Object.entries({accent:brand==='bazaar'?'#176343':brand==='remteam'?'#c13b18':brand==='goodok'?'#0966cd':b[1],bright:b[1],deep:b[2]}))document.body.style.setProperty('--'+k,v)
 const pages={home,catalog,contacts,booking,schedule,orders:()=>title(t('Мои заявки','Өтінімдерім'))+orders(),admin:()=>presenter()+dashboard()}
 root.innerHTML=header()+`<main class="wrap ${page==='home'?'':'narrow'}">${pages[page]()}</main><footer class="wrap">${demo()} · ${local?t('Данные в этом браузере','Деректер осы браузерде'):state.sqlite?'SQLite':'Supabase'} ${btn(isAdmin()?'go:home':'manage',isAdmin()?t('К клиенту','Клиентке'):t('Панель мастера','Шебер панелі'),'link')}</footer>`
 if(!ownerView()){
   const logo=root.querySelector('.brand')
   logo.dataset.act='go:home'
   logo.querySelector(':scope > svg')?.remove()
   const avatar=root.querySelector('.avatar')
   avatar.dataset.act='go:orders'
   avatar.setAttribute('aria-label',t('Мои заявки','Өтінімдерім'))
   root.querySelector('footer').textContent=demo()
 }
 if($('calendar'))updateCalendar()
 if(tg?.BackButton)page==='home'?tg.BackButton.hide():tg.BackButton.show()
}
function go(p){modal.close();page=p;render();window.scrollTo(0,0)}
function remember(){
 const f=$('reserve')||$('info')
 if(f)Object.assign(draft,Object.fromEntries(new FormData(f)))
}
function error(e){
 const msg={400:t('Проверьте данные и время записи','Мәлімет пен уақытты тексеріңіз'),403:t('Неверный ключ мастера','Кілт дұрыс емес'),409:t('Данные изменились. Проверьте доступное время.','Деректер өзгерді. Бос уақытты тексеріңіз.'),413:t('Выберите JPG, PNG или WebP до 12 МБ','12 МБ дейін JPG, PNG немесе WebP таңдаңыз'),429:t('Слишком много заявок. Повторите позже.','Өтінім тым көп. Кейін қайталаңыз.')}
 const message=e.name==='QuotaExceededError'?t('Память браузера заполнена. Удалите фото.','Жад толы. Фотоны өшіріңіз.'):msg[e.message]||t('Не удалось обновить данные. Проверьте подключение и заявки.','Деректерді жаңарту мүмкін болмады. Байланысты тексеріңіз.')
 if(modal.open){let p=$('err');if(!p){p=document.createElement('p');p.id='err';modal.append(p)}p.textContent=message}else toast(message)
}
async function run(job){
 if(locked)return
 locked=true;document.body.setAttribute('aria-busy','true')
 try{await job()}catch(e){
 if(e.message==='409'){
 try{await sync();if(page==='schedule'){draft.slot='';updateCalendar()}else{modal.close();render()}}catch{}
 }
 error(e)
 }finally{locked=false;document.body.removeAttribute('aria-busy')}
}
async function adminLogin(password){
 const res=await api('state',{admin:password})
 if(!local&&!res.sqlite)activeBrand=(await api('showcase')).brand
 admin=password;state=res;tab='orders';go('admin')
}
function manage(){
 if(local||state.localAdmin)return adminLogin(local?'local':'demo')
 popup(`<h2>${t('Вход мастера','Шебердің кіруі')}</h2><form id="login"><label>${t('Ключ доступа','Кіру кілті')}<input type="password" name="pass" required autocomplete="current-password"></label><button class="primary">${t('Войти','Кіру')}</button></form>`)
}
async function leave(){
 if(admin){
   if(!local)history.replaceState(null,'','/?brand='+brand+location.hash)
   admin='';state=empty();modal.replaceChildren();go('home');await sync()
 }
}
async function dispatch(action,el){
 let [a,x,...xs]=action.split(':'),value=action.slice(a.length+1)
 remember()
 switch(a){
 case 'close':return modal.close()
 case 'menu':if(ownerView())return menu();return
 case 'activate':
   if(!isAdmin())return
   activeBrand=(await api('choose')).brand
   render();return toast(t('В боте и по общей ссылке откроется ','Бот пен ортақ сілтемеде ашылады · ')+b[0])
 case 'copy':
   if(!isAdmin())return
   try{await navigator.clipboard.writeText(clientURL());toast(t('Ссылка скопирована','Сілтеме көшірілді'))}
   catch{popup('<input readonly id="shareLink" value="'+esc(clientURL())+'">');$('shareLink').select()}
   return
 case 'present':
   if(!isAdmin())return
   draft={};selected='';await leave();return render()
 case 'brand':
   if(!ownerView()||!Object.hasOwn(brands,x))return
   if(isAdmin()){
     const next=await api('state',{brand:x})
     brand=x;b=brands[x];device=b[5];draft={};date=day(0);selected='';state=next;tab='orders'
     if(!local)history.replaceState(null,'','/?admin=1&brand='+brand+location.hash)
     return go('admin')
   }
   await leave();brand=x;b=brands[x];device=b[5];draft={};date=day(0);state=empty()
   if(location.protocol!=='file:'){const u=new URL(location.href);u.searchParams.set('brand',x);u.searchParams.delete('admin');history.replaceState(null,'',u)}
   go('home');await sync();return render()
 case 'reset':
   if(confirm(t('Удалить тестовые заявки и настройки этого центра?','Осы орталықтың сынақ өтінімдері мен баптауларын өшіру керек пе?'))){localStorage.removeItem(key());admin='';draft={};await sync();go('home')}return
 case 'lang':kk=1-kk;localStorage.setItem('language',kk?'kk':'ru');return render()
 case 'manage':if(ownerView()||params.get('admin')==='1')return manage();return
 case 'go':
   await leave()
   if(x==='orders'||x==='home')await sync()
   return go(x)
 case 'tab':tab=x;await sync();return render()
 case 'quiz':if(x)device=x;return quiz(x)
 case 'device':device=x;return go('catalog')
 case 'service':device=x;draft={service:xs[0],device:x,id:crypto.randomUUID()};return go('booking')
 case 'repeat':{const prev=state.orders.find(o=>o.id===selected);device=prev.device;draft={service:prev.service,device,model:prev.model,id:crypto.randomUUID()};return go('booking')}
 case 'model':$('info').elements.model.value=el.textContent;return
 case 'remove':draft.photo='';$('file').value='';$('preview').innerHTML='';return
 case 'date':date=x;draft.slot='';await sync();return updateCalendar()
 case 'slot':
   if(isAdmin()){await api('block',{slot:value,blocked:!state.blocked.includes(value)});await sync()}
   else draft.slot=value
   return updateCalendar()
 case 'detail':await sync();return detail(x)
 case 'loadPhoto':{const obj=await api('photo',{id:selected});state.orders.find(o=>o.id===selected).photo=obj.photo;return detail(selected)}
 case 'cancel':
   if(!confirm(t('Отменить запись?','Жазылудан бас тартасыз ба?')))return
   x='6'
 case 'status':
   await api('status',{id:selected,status:Number(x)});await sync();render();detail(selected);return
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]')
 if(el)run(()=>dispatch(el.dataset.act,el))
})
document.addEventListener('change',e=>{
 if(e.target.id==='file'&&e.target.files.length)run(async()=>{draft.photo=await attachment(e.target.files[0]);$('preview').innerHTML=preview()})
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 const f=e.target
 run(async()=>{
 const data=Object.fromEntries(new FormData(f))
 if(f.id==='login')return adminLogin(data.pass)
 if(f.dataset.service){
   await api('price',{service:f.dataset.service,price:Number(data.amount)});await sync();toast(t('Цена сохранена','Баға сақталды'));return
 }
 remember()
 if(f.id==='info'){
   await sync()
   if(!draft.slot)date=Array.from({length:14},(_,i)=>day(i)).find(d=>slots(d).some(s=>s>ast()&&!state.busy.includes(s)&&!state.blocked.includes(s)))||day(0)
   return go('schedule')
 }
 if(f.id==='reserve'&&draft.slot){
   if(!/^[78][0-9]{10}$/.test(data.phone.replace(/[ ()+\-]/g,'')))return toast(t('Введите номер из 11 цифр','11 таңбалы нөмірді енгізіңіз'))
   $('submit').textContent=t('Сохраняем…','Сақталуда…')
   try{
    await api('create',{language:kk?'kk':'ru',order:{...draft,price:price(draft.service)}})
    const id=draft.id;draft={};go('orders');await sync();render();detail(id);tg?.HapticFeedback?.notificationOccurred('success')
   }finally{if($('submit'))$('submit').textContent=submitText()}
 }
 })
})
async function refresh(){
 if(document.hidden||locked||!['home','orders','admin'].includes(page)||modal.open&&!modal.querySelector('.timeline')||isAdmin()&&tab!=='orders')return
 const prev=state,token=brand,view=page,open=modal.open
 try{
 const next=await api('state')
 if(locked||token!==brand||prev!==state||view!==page||open!==modal.open||JSON.stringify(prev)===JSON.stringify(next))return
 state=next;render()
 if(modal.open)detail(selected)
 }catch{}
}
async function start(){
 try{
   if(!local&&!Object.hasOwn(brands,slug)&&!['localhost','127.0.0.1'].includes(location.hostname)){
     const choice=await api('showcase')
     if(choice&&Object.hasOwn(brands,choice.brand)){
       brand=activeBrand=choice.brand;b=brands[brand];device=b[5]
     }
   }
   await sync();render();if(params.get('admin')==='1')await manage()
 }
 catch(e){root.innerHTML=`<main class="wrap"><h2>${t('Нет связи с сервером','Сервермен байланыс жоқ')}</h2><button class="primary" onclick="location.reload()">${t('Повторить','Қайталау')}</button></main>`;error(e);return}
 tg?.BackButton?.onClick(()=>{if(modal.open)modal.close();else run(()=>dispatch('go:'+({schedule:'booking',booking:'catalog'}[page]||'home')))})
 window.addEventListener('storage',refresh)
 if(!local)setInterval(refresh,15000)
}
start()
