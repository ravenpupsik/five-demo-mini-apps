// Run locally only. The default action checks the bot without changing it.
import { existsSync } from 'node:fs'
if (existsSync('.env')) process.loadEnvFile('.env')
const { BOT_TOKEN: token, APP_URL: origin, WEBHOOK_SECRET: secret } = process.env
const operation = process.argv[2] || '--check'
function check(condition, error) {
  if (!condition) {
    console.error(error)
    process.exit(1)
  }
}
async function telegram(method, params = {}) {
  try {
    const response = await fetch('https://api.telegram.org/bot' + token + '/' + method, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params), signal: AbortSignal.timeout(12000), redirect: 'error'
    })
    const data = await response.json()
    check(response.ok && data.ok, method + ' — ошибка Telegram, HTTP ' + response.status)
    return data.result
  } catch {
    check(false, method + ' — не удалось подключиться к Telegram')
  }
}
check(['--check','--set','--replace'].includes(operation), 'Допустимо --check, --set или --replace')
check(/^\d+:[A-Za-z0-9_-]+$/.test(token || ''), 'Заполните BOT_TOKEN')
check(/^https:\/\/[a-zA-Z0-9.-]+\/?$/.test(origin || ''), 'APP_URL должен содержать только https:// и домен')
const url = new URL('/api/repair?action=telegram', origin).href
const me = await telegram('getMe')
console.log('Бот @' + me.username)
const current = await telegram('getWebhookInfo')
console.log('Вебхук', !current.url ? 'не задан' : current.url === url ? 'совпадает' : 'на другом адресе')
console.log('Ожидают доставки', current.pending_update_count)
if (operation !== '--check') {
  check(me.username.toLowerCase() === (process.env.BOT_USERNAME || 'demoversionapp_bot').toLowerCase(),
    'Другой бот. Проверьте BOT_TOKEN или явно задайте BOT_USERNAME без @')
  check(/^[a-zA-Z0-9_-]{32,256}$/.test(secret || ''), 'Проверьте WEBHOOK_SECRET')
  check(!current.url || current.url === url || operation === '--replace',
    'У бота уже есть другой вебхук. Используйте --replace только при намеренной смене адреса.')
  await telegram('setWebhook', {url, secret_token: secret, allowed_updates: ['message','callback_query']})
  const result = await telegram('getWebhookInfo')
  check(result.url === url, 'Адрес после установки отличается. Проверьте настройки.')
  console.log('Адрес зарегистрирован. Проверьте /start и /id в личном чате бота.')
}
