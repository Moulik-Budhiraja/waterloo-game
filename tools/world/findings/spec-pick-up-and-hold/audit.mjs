// Node 24, from source. These are isolated service trials, not gameplay.
import assert from 'node:assert/strict'
import {globSync,readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {createInventory,itemId,profiles} from '../../../../src/things/inventory-and-ownership/index.ts'
import {resolve} from '../../../../src/things/perception/senses.ts'

const consumers=load().filter(x=>x.deps.includes('pick-up-and-hold')).map(x=>x.id)
const callers=globSync(['src/**/*.{ts,mjs}','tests/**/*.mjs','tools/**/*.{py,mjs,js}']).filter(p=>
  !p.includes('/spec-pick-up-and-hold/')&&/\bsatchels?\b|\.bags\(|\.carrying\b|\.bag\(/i.test(readFileSync(p,'utf8'))).sort()
const producer='audit',actor='player',id=itemId(producer,'case'),child=itemId(producer,'inside')
const right={actor,slot:'right'}
const results=[]
for(const mode of ['legacy','paired','theft','permitted','fixed','occupied','fold','fold-paired']){
  const inv=createInventory(),laptop=mode.startsWith('fold')
  const def=laptop?{kind:'laptop',mass:1000,size:[320,220,24]}:{...profiles.satchel}
  if(!['legacy','fold'].includes(mode))def.hands=2
  if(mode==='fixed')def.fixed=true
  const other=mode==='theft'||mode==='permitted'
  const units=[{key:'case',owner:other?'resident':actor,def,place:{anchor:'shelf',offsite:true}}]
  if(mode==='permitted')units[0].permitted=[actor]
  if(mode==='occupied')units.push({key:'held',owner:actor,def:profiles.phone,place:{actor,slot:'left'}})
  if(!laptop)units.push({key:'inside',owner:actor,def:profiles.wallet,place:{parent:id,slot:'main'}})
  inv.register(producer,1,{units})
  const changes=mode==='theft'?[{id,kind:'take',place:right,case:'case1',location:'shelf'}]:[]
  changes.push({id,kind:'hold'})
  const q={actor,producer,serial:inv.serial(producer),minute:720,changes,expected:{}}
  const plan=inv.preview(q)
  if(mode==='fixed'||mode==='occupied'){
    assert.equal(plan.reason,mode)
    assert.equal(inv.audit().sequence,0)
    assert.equal(inv.get(id).grip,0)
  }else{
    assert.equal(plan.status,'valid')
    q.expected=plan.expected
    assert.equal(inv.commit(q).status,'committed')
    assert.equal(inv.commit(q).status,'duplicate')
    assert.equal(inv.history(id).length,1)
    assert.equal(inv.selection(actor),id)
    assert.equal(inv.get(id).grip,def.hands??1)
    assert.equal(inv.get(id).owner,units[0].owner)
    assert.equal(inv.get(id).thefts?.length??0,+(mode==='theft'))
    if(!laptop){
      assert.equal(inv.get(child).holder,actor)
      assert.equal(inv.get(child).grip,0)
      assert.equal(inv.get(child).thefts,undefined)
    }
    assert.deepEqual(createInventory(inv.save()).get(id),inv.get(id))
  }
  const {gross,grip,owner}=inv.get(id)
  results.push({mode,reason:plan.reason,grip,gross,owner,events:inv.audit().sequence})
}
// Use the graph alone to vary storage dimensions independently of visible art.
const limits=[]
for(const [mass,length,back,expected] of [
  [1,1,false,1],[5000,600,false,1],[5001,600,false,2],[5000,601,false,2],
  [20000,1200,false,2],[20001,1200,false,'carried'],[20000,1201,false,'grip'],
  [19400,1200,true,2],[19401,1200,true,'carried']
]){
  const inv=createInventory(),units=[{key:'case',owner:actor,def:{kind:'parcel',mass,size:[length,1,1]},
    place:{anchor:'shelf',offsite:true}}]
  if(back)units.push({key:'pack',owner:actor,def:profiles.pack,place:{actor,slot:'back'}})
  inv.register(producer,1,{units})
  const q={actor,producer,serial:inv.serial(producer),minute:720,changes:[{id,kind:'hold'}],expected:{}}
  const plan=inv.preview(q)
  if(typeof expected==='number'){
    assert.equal(plan.status,'valid')
    assert.equal(inv.commit({...q,expected:plan.expected}).status,'committed')
    assert.equal(inv.get(id).grip,expected)
  }else{
    assert.equal(plan.reason,expected)
    assert.equal(inv.get(id).grip,0)
  }
  limits.push({mass,length,back,result:plan.reason??inv.get(id).grip})
}
// Check proposed destinations against the actual Inventory API, without Life or CityState.
const sales=['packed','right','occupied'].map(mode=>{
  const inv=createInventory(),seller='counter',order=itemId(producer,'order',1)
  const packed={parent:itemId(producer,'pack'),slot:'main'}
  const units=[{key:'pack',owner:actor,def:profiles.pack,place:{actor,slot:'back'}}]
  if(mode==='occupied')units.push({key:'held',owner:actor,def:profiles.phone,place:right})
  inv.register(producer,1,{units})
  const def={kind:'drink',mass:350,size:[90,90,140],portions:3,refill:false,use:'life'}
  const q={producer,actor:seller,serial:inv.serial(producer),minute:780,expected:{},
    sale:{seller,buyer:actor,currency:'CAD',cents:200},changes:[
      {kind:'issue',id:order,def,owner:seller,place:{anchor:seller,offsite:true}},
      {kind:'sell',id:order,place:mode==='packed'?packed:right}]}
  const plan=inv.preview(q)
  if(mode==='occupied'){
    assert.equal(plan.reason,'occupied')
    assert(!inv.get(order))
    return {mode,reason:plan.reason}
  }
  assert.equal(plan.status,'valid')
  q.expected=plan.expected
  let confirms=0
  const ledger={source:producer,confirm:()=>{confirms++;return 'durable'}}
  assert.equal(inv.settleSale(q,ledger).status,'committed')
  assert.equal(inv.settleSale(q,ledger).status,'duplicate')
  assert.equal(confirms,1)
  const {grip,owner}=inv.get(order),selected=inv.selection(actor)
  assert.equal(selected,'fists')
  assert.equal(owner,actor)
  assert.equal(grip,+(mode==='right'))
  if(grip){
    const stow={producer,actor,serial:inv.serial(producer),minute:781,expected:{},
      changes:[{kind:'stow',id:order,place:packed}]}
    assert.equal(inv.settleSale({...stow,expected:inv.preview(stow).expected},ledger).status,'committed')
  }
  const restored=createInventory(inv.save()).get(order)
  assert.deepEqual(restored.place,packed)
  assert.equal(restored.def.portions,3)
  return {mode,grip,selected,restored:restored.def.portions}
})
// Relative coordinates. The observer stands 2.5 m ahead, looking back.
const sample={world:'waterloo',revision:0,actor,action:'transfer',points:[
  {role:'hand',detail:'action',x:.25,y:.812,z:-.45},
  {role:'object',detail:'action',x:.25,y:.812,z:-.5},
  {role:'face',detail:'face',x:0,y:1.58,z:0,normal:{x:0,y:0,z:-1}}]}
const observations=['clear','glass','wall','masked','away','down'].map(mode=>{
  const observer={world:sample.world,x:0,y:0,z:-2.5,yaw:mode==='away'?0:Math.PI,unconscious:mode==='down'}
  sample.points[2].mask=mode==='masked'
  const scene={light:()=>1,hits:()=>mode==='glass'||mode==='wall'?[{id:'pane',kind:mode==='glass'?'clear':'wall'}]:[]}
  const {visible}=resolve(observer,sample,scene)
  const transfer=visible?.action==='transfer',face=!!visible?.points.some(p=>p.role==='face')
  assert.equal(transfer,['clear','glass','masked'].includes(mode))
  assert.equal(face,['clear','glass'].includes(mode))
  return {mode,transfer,face}
})
console.log(JSON.stringify({consumers,callers,results,limits,sales,observations},null,2))
