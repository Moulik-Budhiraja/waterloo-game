import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {approach,sample} from './motion.ts'
import {bindSupport,reserve} from './support.ts'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {cost} from './cost.ts'
const e={profile:'adult',minute:720,reach:true,level:true,stance:true,clear:true}
function stage(kind){
  const api=furniture(new AbortController().signal,{inventory:createInventory(),damage:new DamageModel()})
  const {id,release}=bindSupport(api,kind,'RSH/1/-381.81/78.90',{x:-381.81,y:3.099,z:78.9,seat:-.836163},'RSH',1,()=>{})
  let serial=0
  return {api,release,take:(target,actor='player',proof=e)=>reserve(api,id,target,actor,String(++serial),proof),
    load:t=>api.contact(t,{...e,actor:t.actor,target:t.target,confirmed:true}),read:()=>api.read(id,'player')}
}
test('assisted approach and separate seat, quilt and mattress beats',()=>{
  assert.deepEqual([0,.384,.385,1.77,2.344,2.357].map(approach),[300,300,301,1383,1832,1842])
  assert.deepEqual(sample(250,true),{weight:1,settle:0,knees:0,back:0})
  assert.deepEqual(sample(930,true),{weight:1,settle:1,knees:1,back:0})
  assert.equal(sample(1590,true).back,1)
  assert.equal(sample(1590,false).back,0)
})
test('both cushions exclude spanning use through the entire handoff',()=>{
  const {api,load,take,read}=stage('sofa')
  const a=take('left'),b=take('right','resident')
  assert(!take('lie'))
  assert(load(a).ok&&load(b).ok)
  assert.deepEqual(read().occupants,['left','right'])
  api.release(a,'exit');assert(!take('lie'))
  api.release(b,'exit')
  const lie=take('lie')
  assert(load(lie).ok)
  assert(!take('left','resident')&&!take('right','resident'))
})
for(const kind of ['bed','chair'])test(kind+' rejects lost route, stale contact and unauthorised actor',()=>{
  const {api,take,load,read,release}=stage(kind),target=kind==='bed'?'lie':'left'
  assert(!take(target,'player',{...e,clear:false}))
  assert(!take(target,'outsider'))
  const t=take(target)
  api.release(t,'cancel')
  assert(!load(t).ok)
  const now=take(target,'resident')
  assert(load(now).ok&&load(now).ok)
  assert.deepEqual(read().occupants,[target])
  api.release(now,'exit');release()
})
test('kit bytes match Blender exports and geometry budget',()=>{
  for(const [k,c] of Object.entries(cost)){
    const b=readFileSync('public/assets/things/furniture-interactions/'+k+'.glb')
    assert.equal(createHash('sha256').update(b).digest('hex'),c.sha256)
    assert(c.triangles>0&&c.triangles<=4096)
  }
})
test('fitted contact accounts for parent scale and rejects unsupported height',async()=>{
  const {Bone,Group}=await import('three')
  const {fitSeat}=await import('./motion.ts')
  const parent=new Group(),hips=new Bone()
  parent.add(hips);parent.scale.setScalar(.94);parent.position.y=3.099
  hips.position.y=.461/.94+.098+.018
  const actor={body:{},bones:{Hips:hips}}
  assert(fitSeat(actor,3.56))
  assert(Math.abs(hips.position.y-.461/.94-.098)<1e-6)
  assert(!fitSeat(actor,4.56))
  actor.body.controlled=true
  assert(!fitSeat(actor,3.56))
})
