import { ApiError, buildRequest, databaseReady, ensure, query, matches } from '../lib/repair.js'
import { notify, verifiedUser, webhook } from '../lib/telegram.js'

export default async function handler(req, res) {
  const reply = (status, data) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'private, no-store')
    res.statusCode = status
    res.end(JSON.stringify(data))
  }
  try {
    ensure(req.method === 'POST', 'Требуется POST', 405)
    const hook = new URL(req.url || '/', 'http://localhost').searchParams.get('action') === 'telegram'
    if (!hook) ensure(databaseReady(), 'offline', 503)
    const input = req.body
    ensure(input && typeof input === 'object' && !Array.isArray(input), 'Требуется JSON')
    if (hook) {
      await webhook(req.headers['x-telegram-bot-api-secret-token'], input)
      return reply(200, { ok: true })
    }
    if (input.action==='configureBot'||input.action==='botInfo') {
      ensure(matches(req.headers['x-setup-key'],process.env.WEBHOOK_SECRET),'Forbidden',403)
      const {configure}=await import('../lib/configure.js')
      return reply(200,await configure(input.action==='configureBot'))
    }
    const params = buildRequest(input, input.action === 'create' ? verifiedUser(input.initData) : undefined)
    const { update, ...result } = await query(params)
    await notify(params.brand, update)
    return reply(200, result)
  } catch (error) {
    if (error instanceof ApiError) return reply(error.code, { error: error.message })
    return reply(502, { error: 'Не удалось связаться с сервисом. Проверьте список заявок.' })
  }
}
