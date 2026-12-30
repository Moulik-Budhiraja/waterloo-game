import test from 'node:test'
import assert from 'node:assert/strict'
import {audit,allocate,bin,cuts,bundle} from '../../../src/things/desks-and-office-chairs-home/allocation.ts'
import {chairs,desks} from '../../../src/things/desks-and-office-chairs-home/fit.ts'
import {stream} from '../../../src/things/desks-and-office-chairs-home/stream.ts'
import {check,verifyExports} from './fit.mjs'

const room={space:{obstacles:[],rear:900,aisle:900,ceiling:2600,trim:20,wallTie:true,route:()=>true,gap:()=>0},
  city:'Waterloo',beneficiary:'B',width:6000,depth:3000,room:'R',draw:()=>0}
test('both cities, title and registration order',()=>{
  const rows=['Waterloo','Kitchener'].flatMap(city=>Array.from({length:6},(_,i)=>({
    ...room,city,beneficiary:String(i),room:'R'+i,worker:i===0||i===5,student:i<4,teen:i===4,gamer:i===4,
    supplied:i<4?{desk:'full',chair:'task',title:'landlord'}:undefined
  })))
  const a=audit(rows)
  assert.deepEqual(a,audit(rows.reverse()))
  assert.equal(a.length,12)
  assert(a.every(x=>x.status==='dedicated'))
  assert.equal(a.filter(x=>x.title==='landlord').length,8)
  assert.equal(a.filter(x=>x.bundle&&x.desk==='gaming'&&x.chair==='racer').length,2)
  assert.equal(bundle.writing[2],bundle.keyboard[0])
  const patches=Object.values(bundle)
  for(const [i,[x,z,X,Z]] of patches.entries())for(const [a,b,A,B] of patches.slice(i+1))
    assert(X<=a||A<=x||Z<=b||B<=z)
  console.log(JSON.stringify(a))
})
test('draw boundaries and all supplied choices',()=>{
  for(const [p,limits] of Object.entries(cuts)){
    assert.equal(bin(p,0),0)
    for(const [i,v] of limits.entries()){
      assert.equal(bin(p,v-.001),i);assert.equal(bin(p,v),i+1)
    }
    assert.equal(bin(p,.999),limits.length)
    assert.throws(()=>bin(p,1))
  }
  for(const desk of desks)for(const chair of chairs){
    const a=allocate({...room,supplied:{desk,chair,title:'H'}})
    assert.deepEqual([a.desk,a.chair],[desk,chair])
  }
  for(const v of [0,.399,.4,.999])assert.equal(allocate({...room,teen:true,draw:()=>v}).desk,v<.4?'gaming':'full')
  assert.equal(allocate({...room,teen:true,gamer:false}).desk,'full')
})
test('tight recess, protected dining grant, missing aisle and invalid bearing',()=>{
  assert.equal(allocate({...room,student:true,width:940,depth:570}).desk,'compact')
  const r={...room,width:800,space:{...room.space,wallTie:false},dining:{id:'lunch',granted:true,meal:false}}
  assert.equal(allocate(r).status,'shared')
  r.dining.meal=true
  assert.equal(allocate(r).status,'unmet')
  assert.equal(allocate({...room,space:{...room.space,aisle:899}}).status,'unmet')
  assert.equal(allocate({...room,space:{...room.space,gap:()=>NaN}}).status,'unmet')
})
test('generation supersession, abort, timeout and stale completion',()=>{
  const s=stream(),parent=new AbortController(),start=()=>s.begin('H',parent.signal)
  start().finish()
  const old=start()
  s.tick(1000);s.stop('H');s.tick(1000)
  const next=start()
  old.finish();assert(old.signal.aborted);assert.equal(next.generation,3);assert.equal(s.count(),1)
  s.tick(44999);assert(!next.signal.aborted);s.tick(1);assert(next.signal.aborted)
  const retry=start();parent.abort();assert(retry.signal.aborted);assert.equal(s.count(),0)
})
test('installed contacts and Blender extents',async()=>{check();await verifyExports()})
test('storage failure retains session pose until retry',async()=>{
  const {checkpoints}=await import('../../../src/things/feature-modules/storage.ts')
  const {valid}=await import('../../../src/things/desks-and-office-chairs-home/station.ts')
  let disk,blocked=true
  const open=checkpoints({read:()=>disk,write:(_,v)=>{if(blocked)throw Error('quota');disk=v}})
  const item={id:'desks-and-office-chairs-home',version:1,accepts:s=>Object.values(s).every(valid)}
  const state={H:{desk:'lift',chair:'task',height:910,leaf:0,drawer:0,target:{height:1080},placement:'park',receipt:0}}
  assert.throws(()=>open(item).write(state),/quota/)
  assert.equal(disk,undefined)
  const retry=open(item)
  assert.deepEqual(retry.saved,state)
  blocked=false;retry.write(retry.saved)
  assert.deepEqual(disk.data,state)
})
