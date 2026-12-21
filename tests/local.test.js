import {active} from '../lib/active.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { localApi } from '../lib/local.js'
import { mkdtempSync,rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('SQLite — приём, права и история, блокировка, отмена, выдача, перезапуск', t=>{
  const env=process.env
  process.env={...env, ADMIN_KEY:'',SUPABASE_URL:'',SUPABASE_SERVICE_ROLE_KEY:''}
  const folder=mkdtempSync(join(tmpdir(),'repair-test-'))
  const path=join(folder,'test.sqlite')
  let api=localApi(path)
  t.after(()=>{api.close();process.env=env;rmSync(folder,{recursive:true,force:true})})
  const network=t.mock.method(globalThis,'fetch',()=>{throw Error('network')})
  const client={brand:active,owner:randomUUID()}
  const stranger={owner:randomUUID()}
  const admin={admin:'demo'}
  const slot=Array.from({length:7},(_,i)=>new Date(Date.now()+29*3600000+i*86400000)).find(d=>d.getUTCDay()>0&&d.getUTCDay()<6).toISOString().slice(0,10)+'T11:00'
  const photo='data:image/jpeg;base64,'+Buffer.from([255,216,255,0,255,217]).toString('base64')
  const order={id:randomUUID(),slot,phone:'+7 700 000 00 00',name:'Демо',device:active==='bazaar'?'laptop':'phone',model:'iPhone',service:(active==='bazaar'?'matrix':'battery'),photo}
  function call(action='state',values={},code=200) {
    const res={setHeader(){},status(n){this.code=n;return this},json(b){this.body=b}}
    api({method:'POST',body:{...client,action,...values}},res)
    assert.equal(res.code,code,JSON.stringify(res.body))
    return res.body
  }
  assert.equal(call().sqlite,true)
  assert.equal(call().localAdmin,true)
  call('price',{service:(active==='bazaar'?'matrix':'battery'),price:19000},403)
  call('price',{...admin,service:(active==='bazaar'?'matrix':'battery'),price:19000})
  call('block',{...admin,slot,blocked:true})
  assert.deepEqual(call().blocked,[slot])
  call('create',{order},409)
  call('block',{...admin,slot,blocked:false})
  call('create',{order})
  assert.equal(call().orders[0].price,19000)
  assert.equal(call('state',stranger).orders.length,0)
  assert.equal(call('state',{...stranger,...admin}).orders.length,1)
  call('state',{brand:'unpublished',...admin},400)
  call('photo',{...stranger,id:order.id},404)
  assert.equal(call('photo',{id:order.id}).photo,photo)
  call('block',{...admin,slot,blocked:true},409)
  call('create',{order:{...order,id:randomUUID()}},409)
  call('status',{...admin,id:order.id,status:1})
  call('status',{id:order.id,status:6})
  assert.equal(call().busy.length,0)
  order.id=randomUUID()
  call('create',{order})
  call('status',{...admin,id:order.id,status:2},409)
  for(let i=1;i<=5;i++){
    call('status',{...admin,id:order.id,status:i})
    if (i>1) call('status',{id:order.id,status:6},409)
  }
  api.close()
  process.env.ADMIN_KEY=randomUUID()
  api=localApi(path)
  call('state',admin,403)
  const result=call('state',{admin:process.env.ADMIN_KEY})
  assert.equal(result.localAdmin,false)
  assert.equal(result.orders[0].status,5)
  assert.equal(result.prices.battery,19000)
  assert.deepEqual(result.busy,[slot])
  assert.equal(network.mock.callCount(),0)
})
