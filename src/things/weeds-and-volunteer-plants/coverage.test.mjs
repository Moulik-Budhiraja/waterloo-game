import test from 'node:test'
import assert from 'node:assert/strict'
import {ringTrials,lotTrials,resolve,occupied,typeAt,names,page} from './sites.ts'
import {journal,accepts,reached} from './care.ts'
import {checkpoints} from '../feature-modules/storage.ts'
import {day} from '../game-clock/calendar.ts'

const soil=()=>({part:'lawn',code:1,level:'ground',slope:0,y:4.559149})
test('two fence sides, missing support and nested Kitchener lot samples',()=>{
 const fence=[-1,1].flatMap(side=>ringTrials([[-.5,0],[.5,0]],17,side,'Kitchener',.05,'rail',undefined,true))
 const draws=Object.fromEntries(fence.map((r,i)=>[r.id,{species:i?.85:.65,occupancy:0}]))
 const both=resolve(fence,soil,draws)
 assert.deepEqual(both.map(r=>[r.x,r.z,r.species]),[[0,-.35,'thistle'],[0,.35,'chicory']])
 assert.deepEqual(resolve(fence,(_,z)=>({...soil(),code:z>0?3:1}),draws).map(r=>r.reason),['occupied','substrate'])
 assert.equal(resolve([...fence,...fence],(_,z)=>z>.36?null:soil(),draws).filter(r=>r.reason==='pending').length,1)
 const lot={municipality:'Kitchener',id:'detached',p:[[80,-302],[90,-302],[90,-292],[80,-292]],vacant:true}
 const trials=lotTrials(lot,17,true)
 assert.equal(trials.length,100)
 assert.equal(lotTrials({...lot,vacant:false}).length,0)
 const occupancy=Object.fromEntries(trials.map((r,i)=>[r.id,{occupancy:(i+.5)/100}]))
 let previous=[]
 for(const [regime,count] of [['tended',8],['ordinary',40],['neglected',80]]){
  const ids=resolve(trials.map(r=>({...r,regime})),soil,occupancy).filter(r=>r.reason==='occupied').map(r=>r.id)
  assert.equal(ids.length,count);assert(previous.every(id=>ids.includes(id)));previous=ids
 }
 const excluded=trials.map((r,i)=>({...r,reason:['garden','pad'][i]}))
 assert.equal(resolve(excluded,soil,occupancy).filter(r=>r.reason==='occupied').length,78)
 for(const x of [0,-.001]){
  const t={...trials[0],x}
  for(const rows of [[t,{...t}],[{...t},t]])assert.deepEqual(resolve(rows,soil).map(r=>r.page),[page(x,t.z)])
 }
})
test('occupancy and species boundaries, including final nonzero interval',()=>{
 const last=1-2**-32
 for(const [h,thresholds,cutoffs] of [
  ['crack',[.03,.15,.45],[0,.3,.65]],['curb',[.04,.18,.54],[0,.35,.6,.9,.94]],
  ['fence',[.06,.30,.72],[0,.23,.4,.65,.85]],['lot',[.08,.4,.8],[0,.18,.30,.50,.75]]]){
  for(const [i,k] of ['tended','ordinary','neglected'].entries()){
   for(const u of [0,...thresholds,last])assert.equal(occupied(h,k,u),u<thresholds[i])
  }
  for(const [i,u] of cutoffs.entries())assert.equal(typeAt(h,u),names[i])
  assert.equal(typeAt(h,last),names[cutoffs.length-1])
 }
})
const roots=['A','B','C'].map((id,x)=>({id,x,z:0,owner:'fixture',reason:'occupied'}))
const now=Date.UTC(2026,6,10,16)
const pull={owner:'fixture',level:'ground',id:'a',instant:now,kind:'pull',targets:['A']}
const spray={...pull,id:'b',kind:'spray',targets:['B']}
test('committed subset, conflicting retry, host checkpoint failure, reload and recovery',()=>{
 let s=journal(),disk
 const store={read:()=>disk,write(_,v){disk=v}}
 const item={id:'weeds-and-volunteer-plants',version:1,scope:'world',accepts}
 const open=checkpoints(store),fail=()=>assert.fail(),slot=open(item,fail)
 for(const r of [pull,spray]){
  assert(s.apply(r,now,roots));assert(!s.apply(r,now,[]))
 }
 assert.throws(()=>s.apply({...pull,targets:['C']},now,roots))
 for(const r of [{targets:['A','Z']},{targets:['B','A']},{targets:['A','A']},{instant:now+1},{owner:'other'},{level:'deck'}])
  assert.throws(()=>s.apply({...pull,id:'bad',...r},now,roots))
 const write=store.write
 store.write=()=>{throw Error('full')}
 assert.throws(()=>slot.write(s.save()))
 assert.deepEqual(open(item,fail).saved,s.save())
 store.write=write;slot.write(s.save())
 const restored=journal(checkpoints(store)(item,fail).saved)
 assert.equal(restored.save().receipts.length,2)
 for(const [i,t] of [1,2,14,17.5,21,28,31.5,35].entries()){
  const sample=id=>restored.at('fixture',id,now+t*day)
  assert.equal(sample('A').recovery,[0,0,0,.5,1,1,1,1][i])
  assert.equal(sample('B').recovery,[.5,0,0,0,0,0,.5,1][i])
  assert.deepEqual(sample('B'),s.at('fixture','B',now+t*day))
  assert.equal(sample('C').recovery,1)
 }
 assert.equal(restored.at('other','A',now).recovery,1)
 assert.equal(restored.at('fixture','A',now-1).recovery,1)
 assert(restored.apply({...spray,id:'overlap',targets:['A'],instant:now-day},now,roots))
 assert.equal(restored.at('fixture','A',now).recovery,0)
 assert(restored.apply({...pull,id:'cut',kind:'cut',heightM:.05,targets:['C']},now,roots))
 assert.equal(restored.at('fixture','C',now).ceiling,.05)
 assert.equal(restored.at('fixture','C',now+7*day).ceiling,Infinity)
 const invalid=restored.save()
 invalid.receipts[0].starts[0]=.137
 assert(!accepts(invalid))
})
test('late pull recomputes spray starting fraction, hole boundaries exclude contacts',()=>{
 const log=journal()
 log.apply(spray,now,roots)
 log.apply({...pull,instant:now-17.5*day,targets:['B']},now,roots)
 assert.equal(log.at('fixture','B',now+day).recovery,.25)
 assert.equal(log.at('fixture','B',now+day).brown,.5)
 assert.deepEqual(reached(roots,[[0,0],[3,0],[3,2],[0,2]],[[[1,0],[2,0],[2,1],[1,1]]]),['A'])
})

test('dated observations, panel offsets, changed regime and a newer seal',async()=>{
 const {merge,valid}=await import('./evidence.ts')
 const common={municipality:'Kitchener',date:'2026-04-02'}
 const line=[[0,0],[1,0]]
 const p=[[-1,-1],[2,-1],[2,1],[-1,1]]
 const sites=[{...common,id:'panel',line,width:.2,kind:'panel'},
  {...common,id:'joint',line,width:.012,kind:'opening'},
  {...common,id:'seal',p,kind:'seal',date:'2026-05-02'},
  {...common,id:'garden',kind:'regime',p,regime:'tended'}]
 assert(sites.every(valid))
 const rows=merge([],new Map([['crew',{revision:1,sites}]]))
 assert.equal(rows.length,3)
 assert.deepEqual(rows.filter(r=>r.habitat==='fence').map(r=>r.z),[-.4,.4])
 assert.equal(rows.find(r=>r.habitat==='crack').reason,'seal')
 assert(rows.every(r=>r.regime==='tended'&&r.owner==='crew'))
})

test('resident and complete ledgers agree near a fence join and a page seam',async()=>{
 const {survey}=await import('./sites.ts')
 const data={blocks:[],props:[],trees:[],areas:[],date:'2026-12-13',streets:[
  {p:[[-30,0],[30,0]],type:'fence'},{p:[[0,-28],[0,28]],type:'fence'}]}
 const q=survey(data),ground={groundAt:soil,supportsAt:()=>[soil()]}
 const keys=['-1_-1','0_-1','-1_0','0_0']
 const ids=compact=>resolve(q(ground,keys,compact),soil).filter(r=>r.reason==='occupied').map(r=>r.id)
 assert(ids(false).length>0)
 assert.deepEqual(ids(true),ids(false))
})
test('aerial borrowing restores original parent, order and visibility',async()=>{
 const {Group,Scene}=await import('three')
 const {borrow,flightPlants}=await import('./aerial.ts')
 const renderer={},near=new Scene(),far=new Scene(),plants=new Group()
 near.add(new Group(),plants,new Group())
 const order=[...near.children]
 assert.equal(borrow(renderer,far),undefined)
 flightPlants.set(renderer,plants)
 const restore=borrow(renderer,far)
 assert.equal(plants.parent,far)
 restore()
 assert.deepEqual(near.children,order)
 assert.equal(far.children.length,0)
 plants.visible=false
 assert.equal(borrow(renderer,far),undefined)
})
