import { createHash, timingSafeEqual } from 'node:crypto'

import {active} from './active.js'
import {profiles,hoursFor,estimate} from './profiles.js'
export const profile=profiles[active]
export const brands=new Map([[active,profile.info[0]]])
export const services=new Map(Object.entries(profile.services).map(([s,data])=>[s,data[0]]))
export class ApiError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}
export function ensure(condition, message = 'Проверьте данные заявки', code = 400) {
  if (!condition) throw new ApiError(code, message)
}
function digest(value) {
  return createHash('sha256').update(value).digest()
}
export function matches(value, secret) {
  return typeof value === 'string' && !!secret && timingSafeEqual(digest(value), digest(secret))
}
function uuid(value, secret = false) {
  ensure(typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value),
    secret ? 'Нужен ключ клиента' : 'Некорректный номер заявки')
  return value.toLowerCase()
}
export function slot(value, now = Date.now()) {
  ensure(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T1[0-9]:00$/.test(value),
    'Выберите начало часа')
  const local = new Date(now + 5 * 3600000)
  const time = Date.parse(value + ':00Z')
  const start = local.setUTCHours(0, 0, 0, 0)
  ensure(Number.isFinite(time) && new Date(time).toISOString().startsWith(value)
    && time >= now + 5 * 3600000 && time < start + 14 * 86400000,
    'Выберите будущее время в ближайшие 14 дней')
  ensure(hoursFor(profile,value.slice(0,10)).includes(Number(value.slice(11,13))),'Вне графика приёма')
  return value
}
function label(value, max, required = true) {
  ensure(typeof value === 'string' && value.length <= max)
  const safe = value.replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, ' ').trim()
  ensure(!required || safe)
  return safe
}
function price(value) {
  ensure(Number.isInteger(value) && value >= 0 && value <= 100000000, 'Проверьте цену')
  return value
}
function photo(value) {
  if (value == null || value === '') return ''
  const message = 'Требуется фото JPEG до 450 КБ'
  ensure(typeof value === 'string' && value.length <= 615000 &&
    /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value), message)
  const bytes = Buffer.from(value.slice(23), 'base64')
  ensure(bytes.length <= 450 * 1024 && bytes.length > 4 &&
    bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 &&
    bytes.at(-2) === 255 && bytes.at(-1) === 217, message)
  return value
}
export function buildRequest(body, tg) {
  const { action, brand, owner, admin } = body
  ensure(brands.has(brand), 'Неизвестный сервисный центр')
  const authorized = matches(admin, process.env.ADMIN_KEY)
  ensure(!admin || authorized, 'Неверный ключ администратора', 403)
  const p = { action, brand, admin: authorized }
  if (!authorized || action === 'create') p.owner = digest(uuid(owner, true)).toString('hex')
  switch (action) {
    case 'state':
      break
    case 'photo':
      p.id = uuid(body.id)
      break
    case 'create': {
      const o = body.order
      ensure(o && services.has(o.service), 'Выберите услугу')
      ensure(Object.hasOwn(profile.devices,o.device) && profile.devices[o.device][3].split(' ').includes(o.service),
        'Услуга недоступна для этого устройства')
      p.id = uuid(o.id)
      p.slot = slot(o.slot)
      p.photo = photo(o.photo)
      const phone = label(o.phone, 32).replace(/[\s()+-]/g, '').replace(/^8(?=\d{10}$)/, '7')
      ensure(/^7\d{10}$/.test(phone), 'Введите телефон в формате +7 700 000 00 00')
      p.details = {
        service: o.service, device: label(o.device, 64), model: label(o.model, 120),
        name: label(o.name, 100), phone: '+' + phone,
        note: label(o.note ?? '', 1200, false), price: estimate(profile,o),
        language: body.language === 'kk' ? 'kk' : 'ru'
      }
      if (tg) p.tg = tg
      break
    }
    case 'status':
      p.id = uuid(body.id)
      ensure(Number.isInteger(body.status) && body.status >= 0 && body.status <= 6)
      ensure(authorized || body.status === 6, 'Недостаточно прав', 403)
      p.status = body.status
      break
    case 'block':
      ensure(authorized, 'Недостаточно прав', 403)
      ensure(typeof body.blocked === 'boolean')
      p.slot = slot(body.slot)
      p.blocked = body.blocked
      break
    case 'price':
      ensure(authorized, 'Недостаточно прав', 403)
      ensure(services.has(body.service), 'Выберите услугу')
      p.service = body.service
      p.price = price(body.price)
      break
    default:
      throw new ApiError(400, 'Неизвестное действие')
  }
  return p
}

export function databaseReady() {
  return !!(process.env.SUPABASE_URL && (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.REPAIR_GATEWAY_KEY))
}
export async function query(p) {
  ensure(databaseReady(), 'offline', 503)
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const gateway = process.env.REPAIR_GATEWAY_KEY
  const headers = { 'Content-Type': 'application/json' }
  if (gateway) headers['x-repair-key'] = gateway
  else {
    headers.apikey = key
    if (!key.startsWith('sb_secret_')) headers.Authorization = 'Bearer ' + key
  }
  const path = gateway ? '/functions/v1/repair-gateway' : '/rest/v1/rpc/repair_request'
  const response = await fetch(new URL(path, process.env.SUPABASE_URL), {
    method: 'POST', headers, body: JSON.stringify({ p }), redirect:'error', signal: AbortSignal.timeout(11500)
  })
  ensure(response.ok, 'Сервис записи временно недоступен', 502)
  const result = await response.json()
  switch (result.error) {
    case undefined: return result
    case 'conflict': throw new ApiError(409, 'Это время уже занято. Обновите расписание')
    case 'stale': throw new ApiError(409, 'Статус заказа изменился. Обновите список')
    case 'rate': throw new ApiError(429, 'Слишком много заявок. Повторите через 15 минут')
    case 'missing': throw new ApiError(404, 'Заявка не найдена')
    default: throw new ApiError(403, 'Недостаточно прав')
  }
}
