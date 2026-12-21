import {active} from './active.js'
import {profile} from './repair.js'
import { createHmac } from 'node:crypto'
import { ApiError, brands, services, matches, ensure, query, slot } from './repair.js'

const statuses = ['Новая', 'Подтверждена', 'Диагностика', 'В ремонте', 'Готово к выдаче', 'Выдано', 'Отменена']
const statusesKk = ['Өтінім берілді','Жазылу расталды','Диагностикада','Жөнделіп жатыр',
  'Алып кетуге дайын','Берілді','Бас тартылды']
const servicesKk=Object.fromEntries(Object.entries(profile.services).map(([k,v])=>[k,v[1]]))
const codes={[active]:profile.info[6]}
function stage(service,status,kk=false){
 if(['buy','sell','build','apple'].includes(service)&&status>=2&&status<=5)return (kk?['Мәліметтерді анықтау','Келісу','Ұсыныс дайын','Аяқталды']:['Уточнение деталей','Согласование','Предложение готово','Завершено'])[status-2]
 return (kk?statusesKk:statuses)[status]
}
const adminId = () => process.env.TELEGRAM_ADMIN_ID
export function verifiedUser(raw) {
  const token = process.env.BOT_TOKEN
  if (!token || typeof raw !== 'string' || !raw || raw.length > 16384) return
  const data = new URLSearchParams(raw)
  const hash = data.get('hash')
  data.delete('hash')
  data.sort()
  const payload = [...data].map(([key, value]) => key + '=' + value).join('\n')
  const secret = createHmac('sha256', 'WebAppData').update(token).digest()
  const signature = createHmac('sha256', secret).update(payload).digest('hex')
  const age = Date.now()/1000 - Number(data.get('auth_date'))
  if (!matches(hash, signature) || !(age >= -60 && age <= 86400)) return
  try {
    const { id } = JSON.parse(data.get('user'))
    if (Number.isSafeInteger(id) && id > 0) return String(id)
  } catch { /* An ordinary browser booking still works. */ }
}

function webButtons(brand, admin = false, kk = false) {
  const root = process.env.APP_URL
  if (!/^https:\/\/[a-zA-Z0-9.-]+\/?$/.test(root || '')) return []
  const url = new URL(root)

  if (admin) url.searchParams.set('admin', '1')
  const text = admin ? 'Панель центра' : kk ? brands.get(brand) + ' · Ашу' : 'Открыть ' + brands.get(brand)
  return [[{ text, web_app: { url: url.href } }]]
}
async function bot(method, obj) {
  const token = process.env.BOT_TOKEN
  if (!token) return
  try {
    const res = await fetch('https://api.telegram.org/bot' + token + '/' + method, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(obj), signal: AbortSignal.timeout(3500)
    })
    if (!res.ok) console.warn('Telegram rejected', method, res.status)
  } catch {
    console.warn('Telegram unavailable', method)
  }
}
function send(chat_id, text, keyboard = []) {
  const body = { chat_id, text, link_preview_options: { is_disabled: true } }
  if (keyboard.length) body.reply_markup = { inline_keyboard: keyboard }
  return bot('sendMessage', body)
}
function adminButtons(brand, { id, status,service }) {
  const rows = []
  if (status < 5) {
    const set = n => ({ text: stage(service,n), callback_data: ['s', brand, id, status, n].join(':') })
    rows.push([set(status+1)])
    if (status < 2) rows[0].push(set(6))
  }
  return rows.concat(webButtons(brand, true))
}

// The database operation always commits first. Notification failures cannot roll it back.
export async function notify(brand, order) {
  if (!order || !process.env.BOT_TOKEN) return
  const { id, slot, status, service, name, model, phone, tg } = order
  const header = (kk = false) => [brands.get(brand) + ' · №' + codes[brand] + '-' + id.slice(0,5).toUpperCase(),
    stage(service,status,kk), (kk ? 'Қабылдау ' : 'Приём ') + slot.replace('T',' ') + ' · Астана',
    kk ? (servicesKk[service]||service) : (services.get(service)||service)].join('\n')
  const tasks = []
  if (/^[1-9]\d+$/.test(adminId())) {
    tasks.push(send(adminId(), [header(), model, order.note?.slice(0,500), name + ' · ' + phone].filter(Boolean).join('\n'),
      adminButtons(brand, order)))
  }
  if (tg && tg !== adminId()) {
    const kk = order.language === 'kk'
    tasks.push(send(tg, 'Демо · ' + header(kk), webButtons(brand, false, kk)))
  }
  await Promise.all(tasks)
}

async function callback(cb) {
  const { id, from, message } = cb
  const answer = text => bot('answerCallbackQuery', { callback_query_id: id, text })
  if (!adminId() || String(from?.id) !== adminId() || message?.chat?.type !== 'private' ||
      String(message.chat.id) !== adminId()) return answer('Доступ только администратору')
  const [op, brand, orderId, before, after] = (cb.data || '').split(':')
  if (op !== 's' || !brands.has(brand) || !/^[a-f0-9-]{36}$/i.test(orderId) ||
      !/^[0-4]$/.test(before) || !(+after === +before+1 || (after === '6' && +before < 2))) {
    return answer('Кнопка недоступна')
  }
  try {
    const { update } = await query({ action: 'status', admin: true, brand, id: orderId,
      previous: +before, status: +after })
    await Promise.all([
      answer(stage(update?.service,+after)),
      notify(brand, update),
      bot('editMessageReplyMarkup', { chat_id: adminId(), message_id: message.message_id,
        reply_markup: { inline_keyboard: [] } })
    ])
  } catch (e) {
    return answer(e instanceof ApiError ? e.message : 'Ошибка обновления')
  }
}

export async function webhook(secret, body) {
  ensure(process.env.BOT_TOKEN && matches(secret, process.env.WEBHOOK_SECRET), 'Доступ запрещён', 403)
  if (body.callback_query) return callback(body.callback_query)
  const msg = body.message
  if (msg?.chat?.type !== 'private' || !msg.from?.id || msg.chat.id !== msg.from.id || !msg.text) return
  const user = String(msg.from.id)
  const [op, key, day, hour] = msg.text.trim().split(/\s+/)
  const admin = user === adminId()
  if (op === '/id') return send(user, 'Telegram ID · ' + user)
  if (op === '/start') {
    const brand=active
    const kk = msg.from.language_code?.startsWith('kk')
    const intro = kk ? 'Сынақ өтінімдері сервис орталығына жіберілмейді.' : 'Заявки учебные. Сервисный центр их не получает.'
    return send(user, 'Демо · ' + brands.get(brand) + '\n' + intro, webButtons(brand, false, kk))
  }
  if (!admin) return
  if(op==='/admin'&&!key){
    const current=active
    return send(user,'Панель мастера · '+brands.get(current),webButtons(current,true))
  }
  if (!brands.has(key)) return send(user, 'Укажите один из центров — ' + [...brands.keys()].join(', '))
  if (op === '/admin') return send(user, brands.get(key), webButtons(key, true))
  if (op === '/block' || op === '/unblock') {
    try {
      const time = slot(day + 'T' + hour)
      const blocked = op === '/block'
      await query({ action:'block', brand:key, admin:true, slot:time, blocked })
      return send(user, brands.get(key) + ' · ' + time.replace('T',' ') +
        (blocked ? ' — время закрыто' : ' — ручной блокировки нет'))
    } catch (e) {
      return send(user, e instanceof ApiError ? e.message : 'Проверьте подключение базы')
    }
  }
}
