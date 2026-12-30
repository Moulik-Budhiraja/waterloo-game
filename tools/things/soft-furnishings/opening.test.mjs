import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {furnitureGrant,definition,dimensions,fitOpening,operation,treatments} from '../../../src/things/soft-furnishings/opening.ts'
import {hole} from '../../../src/things/soft-furnishings/window-view.ts'
import {room,box} from '../furniture-asset-contract/fixture.mjs'
import {setup} from '../furniture-asset-contract/trials.mjs'
import {compare} from './pair.mjs'

const api=furniture(new AbortController().signal)
function ceiling(){
 const r=room()
 r.required=[];r.support.id='ceiling';r.support.gap=()=>0
 r.obstacles=[{...box('prism',[0,-.6,.225],[1.4,1.2,.45]),kind:'installation'}]
 return r
}
test('stock exports, all levels, masses, fixed decorations',()=>{
 for(const k of treatments)for(const w of [800,1200,1600,2000])for(const h of [1000,1200,1600,2000]){
  const {asset,data}=definition(api,k,w,h)
  assert.equal(data.roles.reduce((a,r)=>a+r.grams,0),data.dryGrams)
  assert.equal(data.points.length,['flag','foil'].includes(k)?0:1)
  for(const [i,[name,f]] of Object.entries(asset.files).entries()){
   const b=readFileSync('public/assets/things/soft-furnishings/'+asset.model+'/'+name)
   assert.equal(createHash('sha256').update(b).digest('hex'),f.sha256)
   assert(f.parts.rail.triangles+f.parts.field.triangles<=[1600,400,100][i],asset.model+' '+name)
  }
 }
})
test('actual installation prism and signed bearings',()=>{
 for(const kind of treatments){
  const o={id:'home',kind,width:1200,height:1200,room:ceiling(),approved:()=>true,privateStudent:true}
  assert.deepEqual([499,500,501].map(depth=>!!fitOpening(api,{...o,depth})),[false,true,true])
  assert.equal(fitOpening(api,{...o,approved:d=>d>520}).depth,530)
  for(const gap of [-1,0,1,2]){
   o.room.support.gap=()=>gap/1000
   assert.equal(!!fitOpening(api,o),gap===0||gap===1)
  }
 }
})
test('slat pitch, gaps, lace repeat, rejection controls',()=>{
 for(const k of ['vertical','venetian']){
  const expected=k==='vertical'?15:60
  assert.equal(dimensions(k,1200,1200,0).count,expected)
  assert.equal(dimensions(k,1201,1201,0).count,expected+1)
  assert.deepEqual([0,.5,1].map(f=>dimensions(k,1200,1200,f).angle),[90,52.5,15])
 }
 const d=[0,.5,1].map(f=>dimensions('lined',1200,1200,f))
 assert.deepEqual(d.map(v=>v.gap),[1200,600,0]);assert.deepEqual(d.map(v=>v.drop),[0,600,1200])
 let clear=0
 for(let i=0;i<1000;i++)for(let j=0;j<1000;j++)clear+=hole((i+.5)*.012,(j+.5)*.012)
 console.log({clear});assert(Math.abs(clear-550000)<=10000)
 const black=[0,0,0,255]
 assert(!compare(black,[3,0,0,255],[0],[0]).ok)
 assert(!compare(black,black,[0],[1]).ok)
})
test('Furniture grip, interruption, withdrawal, replay, damage',()=>{
 const s=setup(),{api,damage}=s
 const def=definition(api,'roller',1200,1200)
 const p=structuredClone(s.placement)
 p.provider='window-test';p.key='home/roller';p.place.anchor=p.place.support='ceiling';p.place.xyz=[0,0,.5]
 let blocked=false,serial=0,held=false,confirmed=0
 const binding=api.bind(def,p,{room:ceiling,perform:()=>true,clear:()=>true,dismount:()=>{}})
 const id=binding.id,read=()=>api.read(id,'H')
 const e={profile:'adult',minute:1260,clear:true,stance:true,level:true,reach:true,confirmed:true,actor:'R',target:'draw'}
 function grant(){
  return furnitureGrant(api,id,'R',String(++serial),()=>e,{
   claim:()=>!held&&(held=true),release:()=>{held=false},
   sweep:(a,b)=>!blocked||Math.max(a,b)*1200<610})
 }
 const m=operation('roller',0,()=>confirmed++)
 let g=grant()
 assert(m.start(g));m.withdraw();assert(!m.contact(g));assert.equal(m.fraction(),0)
 g=grant();assert(m.start(g));assert(m.contact(g));assert(m.move(g,.5,'half'))
 blocked=true;assert(!m.move(g,1,'end'));blocked=false;assert(!m.move(g,1,'end'))
 assert.equal(m.fraction(),.5);assert(!held)
 g=grant();assert(m.start(g));assert(m.contact(g));assert(m.move(g,1,'end'));assert(m.move(g,1,'end'))
 assert.equal(confirmed,2);assert(!held)
 assert.equal(damage.applyBatch([s.hit(binding.keys.rail,200)]).status,'accepted')
 assert.deepEqual(read().available,[])
 const target=binding.keys.rail,producer='furniture-asset-contract'
 assert.equal(damage.readPart(target).cp,0)
 for(const [method,extra] of [['beginRepair',{}],['advanceRepair',{phase:'working'}],['finishRepair',{amount:100,replacement:true,clear:true}]]){
  const serial=damage.next(producer)
  assert.equal(damage[method]({target,revision:damage.readPart(target).revision,producer,actor:'R',authorizedBy:id,incident:'fix',
   serial,job:'replace',receipt:'work'+serial,...extra}).status,'accepted')
 }
 assert.deepEqual(read().available,['draw'])
 binding.release();s.controller.abort()
})
import {Group} from 'three'
import {windows} from '../../../src/things/soft-furnishings/window-view.ts'
import {loadLevel} from '../../../src/things/asset-pipeline/index.ts'
test('mounted meshes, both sight directions, atomic refresh and release',async()=>{
 const old=globalThis.fetch,signal=new AbortController().signal,parent=new Group()
 globalThis.fetch=async url=>new Response(readFileSync('public'+url))
 let readers=0
 const service=windows(api,()=>({pack:{arrays:[{},{}]},ready:Promise.resolve(),release(){},
  attach(){readers++;return ()=>{readers--}}}),signal)
 try{
  for(const kind of treatments){
   const o={kind,id:'H',room:ceiling(),approved:()=>true,width:1200,height:1200,privateStudent:true}
   const v=await service.mount(o,parent,0)
   assert.equal(readers,2)
   const grant={clear:()=>true,reserve:()=>true,contact:()=>true,release(){}}
   const ray={from:[.017,.033,-1],to:[.017,.033,1]}
   const reverse={from:ray.to,to:ray.from}
   if(kind==='flag'||kind==='foil'){
    assert(!v.motion.start(grant))
    assert.equal(v.sample(ray).diffuse,kind==='flag'?.12:0)
   }else{
    if(kind==='roller')assert.equal(v.sample(ray).direct,1)
    assert(v.motion.start(grant));assert(v.motion.contact(grant))
    assert(v.motion.move(grant,.5,'half'));assert(v.motion.move(grant,1,'full'))
    if(kind!=='lace')assert.equal(v.sample(ray).direct,0,kind)
   }
   assert.deepEqual(v.sample(ray),v.sample(reverse))
   await assert.rejects(service.mount(o,parent,0,0,async()=>{throw Error('failed')}),/failed/)
   assert.equal(readers,2);assert.equal(parent.children.length,1)
   v.damage('rail',0);assert.equal(v.sample(ray).direct,1)
   for(const w of [800,1200,1600,2000])for(const h of [1000,1200,1600,2000]){
    const def=definition(api,kind,w,h)
    for(const level of [0,1,2]){
     const reader=await loadLevel(def.asset,'stock',level,signal)
     assert.equal(reader.parts.size,2);reader.release()
    }
   }
  }
 }finally{globalThis.fetch=old;service.clear()}
 assert.equal(readers,0);assert.equal(parent.children.length,0)
})
test('persistent roller resumes a partial close and ignores the last receipt',async()=>{
 const old=globalThis.fetch,signal=new AbortController().signal,parent=new Group()
 globalThis.fetch=async url=>new Response(readFileSync('public'+url))
 const saved=new Map(),o={kind:'roller',id:'permanent',persistent:true,endpoint:()=>1,room:ceiling(),approved:()=>true,width:1200,height:1200}
 let writes=0
 const open=()=>windows(api,()=>({pack:{arrays:[{},{}]},ready:Promise.resolve(),release(){},attach(){return ()=>{}}}),signal,saved,()=>writes++)
 let runtime=open()
 try{
  const grant={clear:()=>true,reserve:()=>true,contact:()=>true,release(){}}
  const {motion}=await runtime.mount(o,parent,0)
  assert(motion.start(grant)&&motion.contact(grant)&&motion.move(grant,.5,'half'))
  runtime.clear()
  runtime=open()
  const next=await runtime.mount(o,parent,0)
  assert.equal(next.motion.fraction(),.5)
  assert.equal(saved.get(o.id).endpoint,1)
  assert(next.motion.move(grant,.5,'half'))
  assert(!next.motion.move(grant,1,'half'))
  assert.equal(writes,1)
 }finally{runtime.clear();globalThis.fetch=old}
})
