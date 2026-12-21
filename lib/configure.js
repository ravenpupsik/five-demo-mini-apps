import {ensure} from './repair.js'

// Server-only. The Telegram token is never returned by this route.
async function request(method,params={}){
  const res=await fetch('https://api.telegram.org/bot'+process.env.BOT_TOKEN+'/'+method,{
    method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(params),
    redirect:'error',signal:AbortSignal.timeout(5000)
  })
  const data=await res.json()
  ensure(res.ok&&data.ok,method+' HTTP '+res.status,502)
  return data.result
}
export async function configure(write){
  const root=process.env.APP_URL
  ensure(root==='https://five-demo-mini-apps.vercel.app'&&process.env.BOT_TOKEN,'Check server configuration')
  const url=root+'/api/repair?action=telegram'
  const [me,old]=await Promise.all([request('getMe'),request('getWebhookInfo')])
  ensure(me.username.toLowerCase()==='demoversionapp_bot','Unexpected bot',409)
  if(write){
    ensure(!old.url||old.url===url,'Existing webhook has a different URL',409)
    await request('setWebhook',{url,secret_token:process.env.WEBHOOK_SECRET,allowed_updates:['message','callback_query']})
    await request('setChatMenuButton',{menu_button:{type:'web_app',text:'Открыть',web_app:{url:root+'/'}}})
  }
  const [hook,menu]=await Promise.all([request('getWebhookInfo'),request('getChatMenuButton')])
  let adminReachable=false
  if(process.env.TELEGRAM_ADMIN_ID){
    try{
      const chat=await request('getChat',{chat_id:process.env.TELEGRAM_ADMIN_ID})
      adminReachable=chat.type==='private'&&String(chat.id)===process.env.TELEGRAM_ADMIN_ID
    } catch { /* The owner may still have to start the bot. */ }
  }
  return {bot:me.username,webhook:hook.url===url,pending:hook.pending_update_count,adminReachable,
    menu:menu.web_app?.url===root+'/',adminConfigured:Boolean(process.env.TELEGRAM_ADMIN_ID),
    lastErrorAt:hook.last_error_date||null}
}
