import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac, randomUUID } from 'node:crypto'
import api from '../api/repair.js'
import { buildRequest, slot, profile } from '../lib/repair.js'
import { verifiedUser } from '../lib/telegram.js'

const owner = randomUUID()
const base = { action: 'state', brand: profile.id, owner }
const key = randomUUID()
const start = Date.UTC(2028, 3, 3, 5, 0)
const tomorrow = Array.from({length:7},(_,i)=>new Date(Date.now()+29*3600000+i*86400000)).find(d=>d.getUTCDay()>=1&&d.getUTCDay()<=5).toISOString().slice(0,10)
const order = {
  id: randomUUID(), slot: tomorrow+'T12:00', device:profile.info[5], service:profile.id==='bazaar'?'matrix':'screen',
  name: 'Тест', phone: '8 700 000 00 00', model: 'iPhone 13', price: 28000
}
const webhook = '/api/repair?action=telegram'
async function call(body, url = '/api/repair', headers = {}) {
  const response = { setHeader() {}, end(raw) { this.body = JSON.parse(raw) } }
  await api({ method: 'POST', url, body, headers }, response)
  return [response.statusCode, response.body]
}

test('Сетка приёма в Астане, границы дней', () => {
  assert.equal(slot('2028-04-03T10:00', start), '2028-04-03T10:00')
  assert.equal(slot('2028-04-14T18:00', start), '2028-04-14T18:00')
  for (const t of ['2028-04-03T09:00', '2028-04-14T20:00','2028-04-17T12:00',
    '2028-04-03T10:30','2028-03-31T10:00']) assert.throws(() => slot(t,start))
  assert.throws(() => slot('2028-04-03T10:00',start+1))
})
test('Клиент не может задать внутренние поля, прислать HTML вместо снимка или изменить статус', () => {
  const p = buildRequest({ ...base, action:'create', order:{ ...order, tg:'555', owner, status:5 } })
  assert.notEqual(p.owner,owner)
  assert.equal(p.tg,undefined)
  assert.equal(p.details.status,undefined)
  assert.equal(p.details.phone,'+77000000000')
  const spoofed = buildRequest({ ...base, action:'create', order:{ ...order, phone:'+7 700 000 00 00', price:1 } })
  assert.equal(spoofed.details.phone,'+77000000000')
  assert.equal(spoofed.details.price,profile.prices[order.service])
  for (const photo of ['data:text/html;base64,AAAA','data:image/jpeg;base64,AAAA', 'a'.repeat(620000)]) {
    assert.throws(() => buildRequest({ ...base, action:'create', order:{ ...order,photo } }))
  }
  for (const action of ['price','block','status']) {
    assert.throws(() => buildRequest({ ...base, action, status:3, id:order.id, blocked:true,
      slot:order.slot, price:5, service:'screen' }), { code:403 })
  }
})
test('HTTP контракт и обработка вебхука без настоящих сетевых вызовов', async t => {
  const env = { ...process.env }
  const requests = []
  const telegram = []
  let result = { orders:[], busy:[], blocked:[], prices:{} }
  t.after(() => { process.env = env })
  process.env = { ...env, SUPABASE_URL:'', ADMIN_KEY:key, WEBHOOK_SECRET:key, BOT_TOKEN:key, TELEGRAM_ADMIN_ID:'123', APP_URL:'https://example.invalid/' }
  t.mock.method(globalThis,'fetch', async (url,opts) => {
    if (String(url).startsWith('https://api.telegram.org/')) {
      telegram.push(JSON.parse(opts.body))
      return Response.json({ok:true})
    }
    requests.push(JSON.parse(opts.body).p)
    return Response.json(result)
  })
  assert.deepEqual(await call(base), [503,{error:'offline'}])
  process.env.SUPABASE_URL = 'https://test.invalid'
  process.env.SUPABASE_SERVICE_ROLE_KEY = key
  assert.deepEqual(await call(base), [200,result])
  assert.equal((await call({...base,admin:'wrong'}))[0],403)
  assert.equal((await call({...base,brand:'unknown'}))[0],400)
  assert.equal((await call({...base,admin:key}))[0],200)
  assert.equal(requests.at(-1).admin,true)
  assert.equal((await call({...base,action:'choose'}))[0],400)
  assert.equal((await call({...base,admin:key,action:'choose'}))[0],400)
  result = {error:'conflict'}
  assert.equal((await call({...base,action:'create',order}))[0],409)
  result = {ok:true,update:{...order,tg:'345',status:0,language:'kk'}}
  assert.deepEqual(await call({...base,action:'create',order,language:'kk'}), [200,{ok:true}])
  assert.equal(requests.at(-1).details.language,'kk')
  assert.ok(telegram[1].text.includes('Өтінім берілді'))
  assert.equal(telegram.length,2)
  assert.ok(telegram[0].text.includes(profile.info[6]+'-' + order.id.slice(0,5).toUpperCase()))
  const callback = telegram[0].reply_markup.inline_keyboard[0][0].callback_data
  assert.ok(callback.length<=64)
  const headers = { 'x-telegram-bot-api-secret-token':key }
  const user = {id:123,type:'private'}
  const message = { chat:user,from:user,text:'/block '+profile.id+' '+tomorrow+' 13:00' }
  assert.equal((await call({message},webhook))[0],403)
  const n = requests.length
  await call({message:{...message,text:'/id'}},webhook,headers)
  assert.equal(telegram.at(-1).text,'Telegram ID · 123')
  await call({message:{...message,text:'/start goodok'}},webhook,headers)
  assert.equal(telegram.at(-1).reply_markup.inline_keyboard[0][0].web_app.url,'https://example.invalid/')
  await call({message:{...message,text:'/admin '+profile.id}},webhook,headers)
  assert.equal(telegram.at(-1).reply_markup.inline_keyboard[0][0].web_app.url,'https://example.invalid/?admin=1')
  await call({message:{...message,from:{id:555}}},webhook,headers)
  assert.equal(requests.length,n)
  result={brand:'bazaar'}
  await call({message:{...message,text:'/start'}},webhook,headers)
  assert.equal(telegram.at(-1).reply_markup.inline_keyboard[0][0].web_app.url,'https://example.invalid/')
  await call({message:{...message,text:'/admin'}},webhook,headers)
  assert.equal(telegram.at(-1).reply_markup.inline_keyboard[0][0].web_app.url,'https://example.invalid/?admin=1')
  result = {ok:true}
  await call({message},webhook,headers)
  assert.equal(requests.at(-1).action,'block')
  await call({callback_query:{id:'1',from:user,data:callback,message}},webhook,headers)
  assert.equal(requests.at(-1).status,1)
  const data = new URLSearchParams({auth_date:String(Math.floor(Date.now()/1000)),user:'{"id":345}'})
  const secret = createHmac('sha256','WebAppData').update(key).digest()
  data.set('hash',createHmac('sha256',secret).update('auth_date='+data.get('auth_date')+'\nuser='+data.get('user')).digest('hex'))
  assert.equal(verifiedUser(data.toString()),'345')
  data.set('user','{"id":123}')
  assert.equal(verifiedUser(data.toString()),undefined)
})
