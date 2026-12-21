import test from 'node:test'
import assert from 'node:assert/strict'
import {profiles,estimate,hoursFor} from '../lib/profiles.js'
import {active} from '../lib/active.js'
import {buildRequest} from '../lib/repair.js'
import {randomUUID} from 'node:crypto'
test('All catalog paths resolve. Only the published profile can call the API.',()=>{
 for(const p of Object.values(profiles)){
  for(const pair of p.popular){
    const [d,s]=pair.split('.')
    assert.ok(p.devices[d][3].split(' ').includes(s))
    assert.ok(p.services[s][0]&&p.services[s][1])
  }
  if(p.id!==active)assert.throws(()=>buildRequest({owner:randomUUID(),action:'state',brand:p.id}))
 }
})
test('Model and component determine the price. Opening hours are brand-specific.',()=>{
 const p=profiles.rempoint
 assert.equal(estimate(p,{model:'iPhone 14 Pro',service:'battery'}),20000)
 assert.equal(estimate(p,{model:'iPhone 14 Pro',service:'battery',part:'original'}),35000)
 assert.equal(estimate(p,{model:'unknown',service:'battery'}),0)
 assert.deepEqual(hoursFor(p,'2028-04-01'),[10,11,12,13])
 assert.deepEqual(hoursFor(p,'2028-04-02'),[])
 assert.deepEqual(hoursFor(profiles.bazaar,'2028-04-01'),[])
 assert.equal(hoursFor(profiles.goodok,'2028-04-02').at(-1),19)
 assert.equal(hoursFor(profiles.garant,'2028-04-01')[0],11)
})
