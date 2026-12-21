// Deploy after replacing the placeholder with the SHA-256 digest of REPAIR_GATEWAY_KEY.
const expected = '__GATEWAY_SHA256__'
Deno.serve(async req => {
  if (req.method !== 'POST') return new Response(null, { status:405 })
  const key = req.headers.get('x-repair-key') || ''
  if (!/^[a-f0-9]{64}$/.test(key)) return new Response(null,{status:403})
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))
  const hex = Array.from(new Uint8Array(digest), x=>x.toString(16).padStart(2,'0')).join('')
  if (hex !== expected) return new Response(null, { status:403 })
  const secret = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!secret) return new Response(null, {status:503})
  const headers = new Headers({'content-type':'application/json', apikey:secret})
  if (!secret.startsWith('sb_secret_')) headers.set('Authorization','Bearer '+secret)
  const body = await req.text()
  if (body.length>700000) return new Response(null,{status:413})
  try {
    const rpc = await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/repair_request', {
      method:'POST',headers,body,redirect:'error',signal:AbortSignal.timeout(7000)
    })
    if (!rpc.ok) return new Response(null,{status:502})
    return new Response(rpc.body,{headers:{'content-type':'application/json','cache-control':'no-store'}})
  } catch {return new Response(null,{status:502})}
})
