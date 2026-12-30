import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Group} from 'three'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {stock,models,origin,patterns,bedding,supported,canUse,rugSurface,furnishings,accepts} from '../../../src/things/soft-furnishings/index.ts'
import {movable,berth} from '../../../src/things/soft-furnishings/hosts.ts'
import {box,room} from '../furniture-asset-contract/fixture.mjs'
const signal=new AbortController().signal,api=furniture(signal)
function support(){
 const r=room();r.required=[]
 return {room:r,capacity:9000,extrema:[],approved:()=>true,consent:()=>true,parent:new Group()}
}
test('metric files, all levels and prices',()=>{
 assert.equal(new Set(patterns.map(p=>p.ground+p.motif+p.scale)).size,192)
 assert.equal(models.length,21)
 for(const model of models){
  const d=stock(api,model)
  const limit=model.startsWith('panel')?[960,240,60]:model.startsWith('cushion')?[480,120,32]:
   ['drape','folded'].includes(model)?[640,160,40]:[240,60,16]
  Object.entries(d.asset.files).forEach(([k,file],i)=>{
   const b=readFileSync('public/assets/things/soft-furnishings/'+model+'/'+k)
   assert.equal(createHash('sha256').update(b).digest('hex'),file.sha256)
   assert(file.parts.cloth.triangles<=limit[i],model+' '+k)
   const gltf=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
   assert(!gltf.images)
   const mesh=gltf.meshes[0],p=mesh.primitives[0]
   if(model.startsWith('panel'))assert.deepEqual(mesh.weights??[0,0],[0,0])
   assert.equal(gltf.accessors[p.indices].count/3,file.parts.cloth.triangles)
   assert(p.attributes.NORMAL!=null&&p.attributes.TEXCOORD_0!=null)
  })
 }
 assert.equal(stock(api,'rug-762').data.grips[0].operators.length,1)
 assert.equal(stock(api,'rug-1168').data.grips[0].operators.length,2)
})
test('bearing sign, door, protected spaces and loaded custody',()=>{
 const def=stock(api,'rug-1168'),s=support()
 const fit=mm=>!!supported(api,def,{...origin,center:[0,mm/1000,0]},s)
 assert.deepEqual([-1,0,1,2].map(fit),[false,true,true,false])
 s.room.obstacles=[{...box('opening',[0,1,.225],[1.4,2,.45]),kind:'installation'}]
 assert.deepEqual([-1,0,1,2].map(fit),[false,false,false,false])
 assert.deepEqual([7,8,9].map(h=>{
  s.room.obstacles=[{...box('door',[0,1+h/1000,0],[1,2,.1]),kind:'door'}]
  return fit(0)
 }),[false,true,true])
 s.room.obstacles=[];s.extrema=[[0,.002,.003]]
 assert(!fit(0))
 const grant={detached:true,permission:true,route:true,level:true,hand:true,body:true,barrier:false}
 s.loaded=true;assert(!movable(s,grant))
 s.loaded=false;assert(movable(s,grant));assert(!movable(s,{...grant,barrier:true}))
 assert.deepEqual([584,574,564,0].map(x=>rugSurface(1168,1829,x,0).height),[2,5,8,8])
 assert.equal(rugSurface(1168,1829,0,0).lateral,false)
})
test('spare shelf, seam and drape',()=>{
 const s=support()
 s.room.support.id='shelf'
 for(const model of ['cushion-500','folded']){
  const d=stock(api,model)
  s.room.obstacles=[]
  assert(supported(api,d,origin,s))
  s.room.obstacles=[box('seam',[0,.03,0],[.05,.1,.2])]
  assert(!supported(api,d,origin,s))
 }
 s.room.obstacles=[];s.room.support.id='rail';s.rail={radius:20,endsClear:true}
 const rail=stock(api,'drape')
 assert(supported(api,rail,origin,s))
 s.room.support.gap=([x])=>x>.19?.002:0
 assert(!supported(api,rail,origin,s))
})
test('bedroom commitments and pose refusal',()=>{
 const sheet='sheet-914-1981'
 assert.deepEqual([0,1/3,2/3,1].map(t=>bedding(sheet,t).panels[0].covered),[1001,1351,1601,1601])
 assert.deepEqual(bedding('sheet-700-1320',0),{sheet:true,panels:[]})
 assert.deepEqual(bedding(sheet,1,false,true),{sheet:false,panels:[]})
 const p={surface:1520,ceiling:2520,stacked:true,ladder:true,transfer:true,clear:true,gap:5,slip:5,penetration:2,hand:.05236}
 assert(canUse(p));assert(!canUse({...p,ceiling:2519}));assert(!canUse({...p,ladder:false}))
 const folds=[0,0],host={surface:()=>p,berth:i=>folds[i],setFold(i,e){folds[i]=e;return true}}
 for(const i of [0,1]){
  const b=berth(host,i,()=>{})
  assert(b.sample('reserve','r'));assert(b.sample('cancel','c'));assert.equal(folds[i],0)
  for(const k of ['reserve','load'])assert(b.sample(k,k))
  assert(!b.sample('lift','short',{crest:125,cloth:129}))
  for(const k of ['lift','lower','rest'])assert(b.sample(k,k,{crest:125,cloth:k==='rest'?125:130}))
  assert(!b.sample('make','occupied'));assert(b.sample('exit','done'))
  assert.equal(folds[i],600);assert.equal(folds[1-i],0)
  assert(b.sample('make','vacant'));assert.equal(folds[i],0)
 }
})
test('failed cosmetic write, retry and fresh reader',async()=>{
 const old=globalThis.fetch
 globalThis.fetch=async url=>new Response(readFileSync('public'+url))
 const open=()=>({pack:{arrays:[{},{}]},ready:Promise.resolve(),release(){},attach(){return ()=>{}}})
 let failed=true,disk
 const write=()=>{if(failed)throw Error('storage');disk=service.save()}
 let service=furnishings(api,open,signal,[],write)
 const s=support(),r={id:'rug',model:'rug-1168',pattern:0,pose:origin,phase:[0,0],wear:'used'}
 const load=async()=>service.publish(await service.stage(service.plan(r,s),signal))
 try{
  await load()
  assert.throws(()=>service.apply('rug',1,'one',{pattern:32}),/storage/)
  failed=false;write();assert(accepts(disk))
  service.clear();service=furnishings(api,open,signal,disk,write)
  assert.equal((await load()).pattern,32)
  assert.equal(service.apply('rug',1,'one',{pattern:32}).revision,2)
  assert.equal(service.apply('rug',1,'one',{pattern:33}),undefined)
  assert.equal(service.apply('rug',3,'two',{pattern:34}),undefined)
  assert.equal(service.read('rug',()=>false),undefined)
 }finally{service.clear();globalThis.fetch=old}
})
import {furnitureOnRug,travel,chooseThrow} from '../../../src/things/soft-furnishings/hosts.ts'
test('loaded plane, home travel and fallback',()=>{
 const load={feet:[{height:8,full:true},{height:8,full:true}],owner:true,stable:true,approach:true,body:true,headroom:true,exit:true,fit:true}
 assert(furnitureOnRug(load));load.feet[0].height=0;assert(!furnitureOnRug(load))
 const space={front:700,back:102,side:100,table:450,width:700,height:2000,route:900,turn:350,exit:true,sweeps:true}
 assert.deepEqual([449,450,594,595,699,700].map(front=>travel('home',{...space,front})),[false,false,false,false,false,true])
 for(const [kind,front] of [['futon',1130],['recliner',838]]){
  assert(travel(kind,{...space,front}));assert(!travel(kind,{...space,front:front-1}))
 }
 assert(!travel('home',{...space,exit:false}));assert(!travel('home',{...space,side:99}))
 assert.equal(chooseThrow(true,[support(),{...support(),rail:{endsClear:false,radius:20}}],m=>m),'folded')
})
import {compare} from './pair.mjs'
test('pair rule detects single code excursion and silhouette error',()=>{
 const a=new Uint8Array([40,99,10,255]),b=a.slice()
 b[1]+=2;assert(compare(a,b,[1],[1]).ok)
 b[1]++;assert(!compare(a,b,[1],[1]).ok)
 assert(!compare(a,a,[0],[1]).ok)
})
import {loadLevel} from '../../../src/things/asset-pipeline/index.ts'
test('load every level and measure panel and rail rest charts',async()=>{
 const old=globalThis.fetch
 globalThis.fetch=async url=>new Response(readFileSync('public'+url))
 try{
  for(const model of models)for(const level of [0,1,2]){
   const d=stock(api,model),reader=await loadLevel(d.asset,'stock',level,signal)
   try{
    const mesh=reader.parts.get('cloth'),g=mesh.geometry
    const uv=g.attributes.uv,p=g.attributes.position
    assert.equal(uv.count,p.count)
    for(let k=0;k<uv.count;k++)assert(Number.isFinite(uv.getX(k)+uv.getY(k)))
    if(model.startsWith('panel')){
     assert.deepEqual(mesh.morphTargetDictionary,{fold250:0,fold600:1})
     for(const [target,exposed] of [[0,250],[1,600]]){
      mesh.morphTargetInfluences[target]=1
      const zs=Array.from({length:p.count},(_,i)=>mesh.getVertexPosition(i,new (mesh.position.constructor)()).z)
      assert(Math.abs((Math.max(...zs)-Math.min(...zs))*1000+exposed-d.data.size[2])<.01)
      mesh.morphTargetInfluences[target]=0
     }
    }
    if(model==='drape'){
     const vs=Array.from({length:uv.count},(_,k)=>uv.getY(k))
     assert(Math.abs(Math.max(...vs)-Math.min(...vs)-.8)<1e-5)
    }
   }finally{reader.release()}
  }
 }finally{globalThis.fetch=old}
})
import {lift} from '../../../src/things/soft-furnishings/hosts.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
test('confirmed grip rechecks glass, load and permission before custody',()=>{
 const inventory=createInventory(),damage=new DamageModel()
 const f=furniture(signal,{inventory,damage}),s=support()
 s.loaded=false
 const p={provider:'soft-furnishings',key:'rug',revision:1,owner:'H',place:{city:'Waterloo',anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1],level:0,room:'test'}}
 const h=f.bind(stock(f,'rug-762'),p,{room:()=>s.room,dismount(){}})
 const q={id:h.id,actor:'H',producer:p.provider,operation:'one'}
 const e={profile:'adult',minute:720,clear:true,stance:true,level:true,reach:true}
 const g={carry:true,detached:true,permission:true,route:true,level:true,hand:true,body:true,barrier:false}
 assert.equal(lift(f,s,q,e,{...g,barrier:true}),undefined)
 assert.equal(lift(f,s,q,e,g).contact(e,{...g,barrier:true},true),false)
 assert.equal(inventory.get(h.id).place.support,'floor')
 const second=lift(f,s,{...q,operation:'two'},e,g)
 s.loaded=true
 assert(!second.contact(e,g,true))
 s.loaded=false
 const final=lift(f,s,{...q,operation:'three'},e,g)
 assert(final.contact(e,g,true))
 const revision=inventory.get(h.id).revision
 assert(final.contact(e,g,true))
 assert.equal(inventory.get(h.id).revision,revision)
 assert.equal(inventory.get(h.id).place.actor,'H')
 h.release();f.clear()
})
test('furniture cannot be its own shelf or rail',()=>{
 for(const [model,id] of [['cushion-500','shelf'],['folded','shelf'],['drape','rail']]){
  const s=support(),d=stock(api,model)
  s.room.instance=s.room.support.id=id
  s.rail={radius:20,endsClear:true}
  assert(!supported(api,d,origin,s))
  s.room.instance='fixture-'+id
  assert(supported(api,d,origin,s))
 }
})
import {station,catalogue as beds,supported as bedSupport} from '../../../src/things/beds-and-bedroom-furniture/index.ts'
import {bedroomStation} from '../../../src/things/soft-furnishings/hosts.ts'
test('installed bedroom provider commits only after safe exit',()=>{
 const get=k=>JSON.parse(readFileSync('public/assets/things/beds-and-bedroom-furniture/'+k+'/bed.json'))
 assert.equal(beds.length,14)
 assert.equal(beds.reduce((sum,key)=>sum+get(key).places.length,0),19)
 const bunk=get('bunk'),upper=bunk.places.findIndex(p=>p[1]===1520)
 assert(bedSupport(bunk,upper,{ceiling:2520,ladder:true}))
 assert(!bedSupport(bunk,upper,{ceiling:2519,ladder:true}))
 assert(!bedSupport(bunk,upper,{ceiling:2520,ladder:false}))
 const f=furniture(signal,{inventory:createInventory(),damage:new DamageModel()})
 const c={},host=station(f,get('double'),1,c)
 try{
  const surface=()=>({surface:461,ceiling:2600,stacked:false,ladder:false,transfer:true,gap:0,slip:0,penetration:0,hand:0,clear:true})
  const owner=bedroomStation(host,surface)
  let shown
  const left=berth(owner,0,e=>shown=e)
  assert(host.request('P','west'))
  const start=host.active.get('P').start
  assert(left.sample('reserve','r'))
  host.advanceTo(start+250);assert(left.sample('load','c'))
  host.advanceTo(start+930);assert(left.sample('lift','l',{crest:140,cloth:145}))
  assert(left.sample('lower','d',{crest:70,cloth:75}))
  host.advanceTo(start+1590);assert(left.sample('rest','s',{crest:60,cloth:60}))
  assert(!left.sample('make','invalid'))
  assert(host.exit('P'))
  host.advanceTo(start+3079);assert(!left.sample('exit','early'))
  host.advanceTo(start+3080);assert(left.sample('exit','safe'))
  assert.equal(shown,600);assert.deepEqual(host.folds,[600,0])
  assert(left.sample('make','make'));assert.deepEqual(host.folds,[0,0])
  assert(host.request('R2','east'));c.blocked=true;host.advanceTo(start+3081)
  assert.deepEqual(host.folds,[0,0]);assert.equal(host.events.at(-1).event,'cancel')
 }finally{host.release();f.clear()}
})
import {programmes} from '../../../src/things/sofas-and-armchairs/room.ts'
import {spareSlots} from '../../../src/things/soft-furnishings/hosts.ts'
test('installed seating grants no accessory at the search seam or lie strip',()=>{
 const {owner,tile,dispose}=programmes()
 try{
  const {id}=tile()[0].handle
  const before=owner.read(id,'player').available
  const seam=support(),lie=support(),shelf=support()
  seam.room.support.id=lie.room.support.id='spare'
  shelf.room.support.id='shelf'
  seam.room.required=['bay1'];lie.room.required=['lie']
  assert.deepEqual(spareSlots(owner,id,'player',[seam,lie],[shelf]),[shelf])
  assert.deepEqual(owner.read(id,'player').available,before)
  assert(owner.crevices(id,'player').every(c=>c.free))
 }finally{dispose()}
})
import {laboratory,gamesFinish} from '../../../src/things/soft-furnishings/qa.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
test('RSH test rug bears on the board finish above the walker origin',async()=>{
 const scene=new Group(),kit=new Group(),frame=new Group()
 frame.name='frame';kit.add(frame);kit.position.set(-379.306347,3.099,80.721633)
 kit.rotation.y=-.836163;scene.add(kit)
 const previous=GLTFLoader.prototype.loadAsync,fetch=globalThis.fetch
 GLTFLoader.prototype.loadAsync=async()=>({scene:new Group()})
 globalThis.fetch=async url=>new Response(readFileSync('public'+url))
 const open=()=>({pack:{arrays:[{},{}]},ready:Promise.resolve(),release(){},attach(){return ()=>{}}})
 const service=furnishings(api,open,signal),qa=laboratory({scene,signal},service)
 try{
  for(const name of ['cushion-500','folded']){
   const r=await qa.stage(name)
   const rug=r.records.find(x=>x.model==='rug-1168')
   assert.equal(gamesFinish,.010)
   assert.deepEqual(rug.pose.center,[0,.010,2])
   assert.equal(rug.pose.center[1]*1000+rug.dimensions[1],18)
   assert.equal(rug.pose.center[2]*1000-rug.dimensions[0]/2,1416)
  }
 }finally{qa.reset();service.clear();GLTFLoader.prototype.loadAsync=previous;globalThis.fetch=fetch}
})
