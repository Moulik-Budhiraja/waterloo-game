import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {products,materials,fits} from '../crafting-system/catalogue.ts'
import {createCrafting} from '../crafting-system/index.ts'
import {bin} from '../inventory-and-ownership/graph.ts'
import {createInventory,itemId,key} from '../inventory-and-ownership/index.ts'
import {rangeBeacon} from '../electronics-bench/beacon.ts'
import {sites,catalogue as placements} from '../makerspace-equipment/sites.ts'
import {assets,load,modelKey,release} from './model.ts'
import {motion,tracks} from './tracks.ts'
import {catalogue} from './index.ts'
import {titles,terms,leads,verbs,stockNames} from './french.ts'

const all=[...products,rangeBeacon].sort((a,b)=>a.id<b.id?-1:1)
const actor='player',place={anchor:'bench',city:'waterloo',room:'E5',level:1}
const point={x:153.525464,y:7.095,z:-324.786880},base={...point,y:6.045},feet={x:152.822009,y:6.045,z:-324.405893}
const shelf={kind:'store',mass:20000,size:[2200,1600,1100],fixed:true,bins:{main:{...bin([2000,1500,1000],100000,32),separate:true}}}
function setup(room=place){
  const inventory=createInventory(undefined,()=>true)
  const runtime=createCrafting({inventory,seed:37,minute:()=>720,clear:()=>true,placement:{check:()=>undefined,stage:()=>({commit(){},dispose(){}})}})
  const c=runtime.service
  c.registerRecipes('electronics-bench',1,[rangeBeacon])
  const body={...room,feet,ready:true}
  c.registerActor(actor,{read:()=>body})
  runtime.test.force(99)
  const input=itemId('stand','input'),output=itemId('stand','output')
  inventory.register('stand',1,{units:['input','output'].map(key=>({key,owner:'shop',def:shelf,place:{anchor:'stores',offsite:true}}))})
  const stand={id:'stand',place:room,point,base,slots:1,input:{unit:input,slot:'main'},output:{unit:output,slot:'main'}}
  return {c,runtime,stand,inventory,body}
}
const gear=(r,weak=false)=>r.needs.map((n,i)=>({id:n.capability,capability:n.capability,level:n.level-Number(weak&&i===0),
  maxLength:2000,materials:['steel','aluminium']}))
function mount(w,p,r,variant,station=w.stand){
  const {c}=w
  c.registerKnowledge({read:(_,id)=>id===p.id?'known':'hidden'})
  c.registerStation({...station,family:r.families[0],tools:gear(r,variant==='tools'),
    ...(p.output==='bay'?{bay:{position:{x:150,y:6.045,z:-325},yaw:0,exit:{x:150,y:6.045,z:-324}}}:{})})
  for(const [i,slot] of r.slots.entries()){
    if(!i&&variant==='stock')continue
    const source=materials.find(m=>fits(slot,m,m.def))
    const v=c.supply(actor,'stock-'+i,source.id,actor,{parent:station.input.unit,slot:'main',position:'c'+(i+1)},'fixture')
    assert.equal(v.status,'committed',v.reason)
  }
  const route=key(p.id,r.id)
  const rows=catalogue(c,station.id,'','?',new Map())
  assert.equal(rows.length,1)
  const chosen=rows[0].methods.find(v=>v.route===route)
  assert.deepEqual(chosen,c.preview(actor,station.id,route))
  return chosen
}

test('all authorised models have real depth, physical bounds and bounded geometry',async t=>{
  const library=assets(),seen=new Set(),restore=globalThis.fetch
  globalThis.fetch=async path=>new Response(await readFile('public'+path))
  let max=0,calls=0
  try{
    for(const p of all){
      const mask=library.get(library.handles.get(p.id))
      assert(mask?.outline,p.id)
      assert(!seen.has(mask.file));seen.add(mask.file)
      const keys=new Set(p.routes.map(r=>modelKey(p.id,key(p.id,r.id))))
      for(const asset of [mask,...[...keys].map(k=>library.get(k))]){
        const {model,size}=await load(asset,new AbortController().signal)
        try{
          let triangles=0
          for(const child of model.children)triangles+=(child.geometry.index?.count??child.geometry.attributes.position.count)/3
          assert(triangles>0&&triangles<=12000&&model.children.length<=8,p.id)
          max=Math.max(max,triangles);calls=Math.max(calls,model.children.length)
          if(asset.stock)for(const [i,n] of [size.x,size.z,size.y].entries())assert(Math.abs(n*1000-p.def.size[i])<=1,p.id)
          const pose=new Group()
          pose.add(model)
          pose.rotation.y=Math.PI/2;pose.updateMatrixWorld()
          assert(Math.abs(model.matrixWorld.elements[2]+1)<1e-6)
        }finally{release(model)}
      }
    }
  }finally{globalThis.fetch=restore}
  t.diagnostic(JSON.stringify({results:seen.size,calls,max}))
})
test('all fallback paths use physical implements within the colour and shadow limits',async t=>{
  const asset=await readFile('public/assets/things/crafting-interface/implements.glb')
  const {scene}=await new GLTFLoader().parseAsync(asset.buffer.slice(asset.byteOffset,asset.byteOffset+asset.byteLength),'')
  const tools=new Set()
  let max=0
  try{
    for(const p of all)for(const r of p.routes)for(const time of [.35,2.9,9.6]){
      const f=motion(r,time,1,30.6)
      tools.add(f.tool)
      const budget=[f.tool,f.stock,f.tool==='torch'?'bead':'kerf'].map(name=>{
        const mesh=scene.getObjectByName(name)
        assert(mesh?.isMesh,name)
        return (mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3
      })
      const triangles=budget.reduce((n,v)=>n+v,0)
      assert(triangles>0&&triangles*2<=4000&&budget.length*2<=6,p.id)
      max=Math.max(max,triangles)
    }
    t.diagnostic(JSON.stringify({tools:[...tools].sort(),triangles:max}))
  }finally{release(scene)}
})
test('saw return, cuts and seam follow confirmed contacts, never elapsed time alone',()=>{
  const route=(name,id)=>all.find(p=>p.id===name).routes.find(r=>r.id===id)
  const saw=route('wooden-spoon','rail'),weld=route('dish-rack','weld')
  for(const [t,x] of [[0,-.045],[.3,.045],[.6,-.045]])assert(Math.abs(motion(saw,t,0,2.4).slide-x)<1e-9)
  assert.deepEqual([.5,1.1,1.7,2.3].map(t=>motion(saw,t,0,2.4).tool),['saw','saw','chisel','chisel'])
  assert.equal(motion(weld,2.3,4,4.8).tool,'cutter')
  for(let i=0;i<4;i++){
    const f=motion(weld,2.9+i*.6,i+5,4.8)
    assert.equal(f.tool,'torch');assert.equal(f.seam,.02*(i+1));assert(Math.abs(f.pool-1)<1e-8)
  }
  assert.equal(motion(weld,4.7,4,4.8).seam,0)
  for(const [t,h] of [[0,0],[.35,.06],[.5,0],[.6,0]])assert(Math.abs(motion(weld,t,0,4.8).lift-h)<1e-9)
})
test('all placement identities remount with exactly one family and no stale rows',()=>{
  const rows=sites.flatMap(placements)
  assert.equal(new Set(rows.map(r=>r.id)).size,80)
  assert.equal(rows.filter(r=>r.city==='kitchener').length,16)
  for(const row of rows){
    const w=setup({...place,city:row.city,room:row.site,level:row.level})
    const expected=all.filter(p=>p.routes.some(r=>r.families.includes(row.family))).length
    for(let i=0;i<2;i++){
      const off=w.c.registerStation({...w.stand,id:row.id,family:row.family,tools:[]})
      assert.deepEqual(w.c.stations(),[row.id])
      assert.equal(catalogue(w.c,row.id,'','?',new Map()).length,expected)
      off();assert.equal(w.c.stations().length,0)
    }
    w.runtime.dispose()
  }
})
test('every method matches its full plan, pins one owner, and denies missing stock or a weak tool',t=>{
  const totals={}
  for(const p of all)for(const r of [...p.routes].sort((a,b)=>a.id<b.id?-1:1)){
    const id=key(p.id,r.id)
    let plan
    for(const variant of ['ready','stock','tools']){
      const w=setup(),{runtime,c}=w
      let starts=0,releases=0,results=0
      const adapter={track(){starts++;return ()=>{releases++}}}
      const work=tracks(c,null,()=>[adapter,{socket:()=>assert.fail('overlap')}])
      c.subscribe({type:'result'},e=>{results++;assert.equal(e.result.outcome,'made',id)})
      try{
        const bill=mount(w,p,r,variant)
        if(variant==='ready'){
          plan=bill.plan
          assert(plan,id+' '+bill.reason)
          assert.equal(c.start(plan,c.nextStart(actor)).status,'started',id)
          assert.equal(starts,1)
          runtime.advance(bill.seconds+.001)
          assert.equal(results,1,id);assert.equal(releases,1,id)
          assert.equal(work.count(),0)
          totals[r.families[0]]=(totals[r.families[0]]??0)+1
        }else{
          assert.equal(bill.reason,variant,id)
          assert.equal(c.start(plan,c.nextStart(actor)).status,'refused',id)
          assert.equal(starts+results,0,id)
        }
      }finally{work.dispose();runtime.dispose()}
    }
  }
  assert.equal(Object.values(totals).reduce((a,b)=>a+b),602)
  t.diagnostic(JSON.stringify(totals))
})

test('a Kitchener print keeps its own destination through travel, pickup-only and revoked collection',()=>{
  const p=all.find(p=>p.id==='cable-clip'),r=p.routes.find(r=>r.machine)
  const w=setup({...place,city:'kitchener',room:'kwartzlab',level:2})
  const {c,runtime,body,inventory}=w
  const access={open:true,permitted:true,power:true,run:true,collect:true}
  try{
    const bill=mount(w,p,r,'ready',{...w.stand,sample:()=>access})
    assert.equal(c.start(bill.plan,1).status,'started')
    runtime.advance(.61)
    Object.assign(body,place)
    runtime.advance(30)
    const [clip]=inventory.contents(w.stand.output.unit)
    assert.equal(clip.def.kind,p.id)
    assert.equal(c.waiting(actor,'stand'),undefined)
    Object.assign(body,w.stand.place)
    access.permitted=false
    assert.equal(c.waiting(actor,'stand').id,clip.id)
    access.collect=false
    assert.equal(c.waiting(actor,'stand'),undefined)
    access.collect=true
    assert.equal(c.collect(actor,'stand',clip.id).status,'committed')
    assert.equal(c.waiting(actor,'stand'),undefined)
  }finally{runtime.dispose()}
})

test('each catalogue result, stock type, public hint, verb and tool has a French label',()=>{
  for(const m of materials)assert(stockNames[m.id],m.id)
  for(const p of all){
    assert(titles[p.id],p.id)
    for(const r of p.routes){
      assert(verbs[r.verb],r.verb)
      for(const slot of r.slots)assert(leads[slot.source],slot.source)
      for(const tool of r.needs)assert(terms[tool.capability],tool.capability)
    }
  }
})
test('language changes the searchable names and labels without changing the offered plan',()=>{
  const p=all.find(p=>p.id==='bike-tail-light'),r=p.routes[0],w=setup()
  try{
    const bill=mount(w,p,r,'ready')
    const [result]=catalogue(w.c,'stand',' FEU ARRIÈRE ','?',new Map(),undefined,true)
    assert.equal(result.name,'Feu arrière de vélo')
    assert.equal(result.methods[0].verb,'Braser')
    assert.deepEqual(result.methods[0].plan,bill.plan)
    assert.equal(catalogue(w.c,'stand','braser','?',new Map(),undefined,true).length,1)
  }finally{w.runtime.dispose()}
})
