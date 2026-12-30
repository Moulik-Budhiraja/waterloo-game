import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {floor} from './routes.mjs'
import {where} from './world.mjs'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

test('Local listings points to the shared Health café approach on HLTH level 1',()=>{
  const r=floor(where('HLTH'),1)
  let cafe
  const city=Object.assign(Object.create(Connections.prototype),{
    state:{data:{jobs:0}},cam:{yaw:r.yaw},motors:{map:{around:()=>[]}},
    crowd:{phys:{plan:{layouts:[r.l]}}},remote:()=>true,
    show(_title,lines){cafe=lines[0]}
  })
  function listing(v){
    const [x,z]=r.world(27.26,v)
    city.p={x,z}
    city.listings()
    assert.equal(cafe.key,'connections.line.health-cafe-direction')
    return cafe.args.direction.literal
  }
  assert.match(listing(45.566),/ 0 m$/)
  assert.equal(listing(51.566),'↑ 6 m')
})
