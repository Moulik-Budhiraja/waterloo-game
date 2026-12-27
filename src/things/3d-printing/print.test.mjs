import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {sample,orient,motor} from './index.ts'
import {models} from './view.ts'
import {machine} from '../makerspace-equipment/machines.ts'
import {display} from '../makerspace-equipment/display.ts'
import {loadLevel,readAsset} from '../asset-pipeline/index.ts'

test('layer edges use active seconds, including partial bands and the last gram',()=>{
  for(const run of [1,15,30,60,120,240,86400]){
    const frame=t=>sample(.6+t,run,5000,[300,320,325])
    assert.equal(frame(0).grams,5000)
    assert.equal(frame(run/2).grams,2500)
    assert.equal(frame(run-1e-6).grams,1)
    assert.equal(frame(run).turns,run/15)
    for(const k of [1,17,1625]){
      const boundary=k*run/1625
      assert.equal(frame(boundary-2e-9).complete,k-1)
      assert.equal(frame(boundary-5e-10).complete,k)
      assert.equal(frame(boundary).complete,k)
    }
  }
  assert.throws(()=>sample(0,86401))
  const half=sample(15.6)
  assert.deepEqual([half.complete,half.fraction,half.bands,half.grams,half.turns,half.drop,half.segments,half.radius,half.remaining],[37,.5,7,15,1,7.5,5,40,15])
  assert.equal(sample(30.6).complete,75)
  assert.deepEqual(orient([320,300,325],[300,320,325]),[300,320,325])
  assert.equal(orient([60,30,257],[256,256,256]),undefined)
})
test('carriage reflects rows, chirp follows carriage, one positional loop resumes at phase',()=>{
  for(const [n,x,hz] of [[0,-30,340],[14,0,460],[28,30,580],[64,-30,340]]){
    const m=sample(.6+n/60)
    assert.ok(Math.abs(m.x-x)<1e-8&&Math.abs(m.hz-hz)<1e-8)
  }
  assert.equal(sample(.6,30,30,[1,1,1]).z,0)
  const a=new Float32Array(153600)
  const source={connect(){},start(t,o){this.offset=o},stop(){this.onended()},disconnect(){}}
  const node=motor({sampleRate:48000,createBuffer:()=>({getChannelData:()=>a,duration:3.2}),createBufferSource:()=>source},{},0,5)
  assert.ok(source.loop&&Math.abs(source.offset-1.8)<1e-7)
  assert.equal(a.reduce((v,x)=>Math.max(v,Math.abs(x)),0),1)
  node.stop()
  return node.ended
})
test('actual equipment draw swaps the two existing batches and frees their geometry',async t=>{
  const old=globalThis.fetch
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  t.after(()=>{globalThis.fetch=old})
  const ac=new AbortController(),spec=machine('printer')
  const model=await loadLevel(readAsset(spec.asset),'printer',0,ac.signal)
  const view=await models(ac.signal),parts=model.parts
  const panel=display('printer',id=>parts.get(id),.75)
  const product=parts.get('product'),stock=parts.get('stock'),original=product.geometry
  function draw(t,active,result,failed=false){
    const f=panel(t,30.6,true,false,true,!!active,!!result,failed)
    view.motion(f,parts,{id:'printer',active:active?{total:30.6,product:'cable-clip'}:undefined,result,failed})
    return f
  }
  draw(0)
  assert.ok(!product.visible&&stock.visible)
  for(const t of [.61,5.6,15.6,30.6]){
    const f=draw(t,true),g=product.geometry
    assert.ok(product.visible&&g.drawRange.count>0&&g.drawRange.count/3<2000)
    assert.ok(Math.abs(product.position.y+f.drop/1000-1.429)<1e-7)
    let top=0
    for(let i=0;i<g.drawRange.count;i++)top=Math.max(top,g.attributes.position.getY(i))
    assert.ok(Math.abs(top-Math.ceil(f.complete+f.fraction)*.0002)<1e-8)
  }
  draw(30.6,false,'cable-clip')
  assert.ok(Math.abs(product.position.y-.385)<.001)
  product.geometry.computeBoundingBox()
  const bounds=product.geometry.boundingBox
  assert.deepEqual(['x','z','y'].map(k=>Math.round(1000*(bounds.max[k]-bounds.min[k]))),[60,30,15])
  draw(30.6,false,undefined,true)
  assert.ok(product.visible&&product.position.y>1.4)
  view.release(parts);view.release(parts)
  assert.equal(product.geometry,original)
  view.dispose();model.release()
  ac.abort()
  await assert.rejects(models(ac.signal))
})

test('all basic bodies have catalogue extents, cut solids and matching shelf geometry',async t=>{
  const {basic}=await import('../../../tools/things/3d-printing/bills.mjs')
  const {products}=await import('../crafting-system/catalogue.ts')
  const old=globalThis.fetch
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  t.after(()=>{globalThis.fetch=old})
  const ac=new AbortController(),spec=machine('printer')
  const model=await loadLevel(readAsset(spec.asset),'printer',0,ac.signal)
  const view=await models(ac.signal),parts=model.parts,seen=new Set()
  t.after(()=>{view.dispose();model.release()})
  const panel=display('printer',id=>parts.get(id),.75)
  for(const b of basic){
    const f=panel((b.seconds+.6)/2,b.seconds,true,false,true,true,false,false)
    view.motion(f,parts,{id:'test',active:{total:b.seconds,product:b.product},feed:b.stock[0],failed:false})
    assert.equal(f.product,b.product)
    assert.equal(f.supports,Number(b.supported))
    const product=parts.get('product')
    assert.ok(product.geometry.drawRange.count>0,b.product)
    view.motion(f,parts,{id:'test',result:b.product,feed:b.stock[0],failed:false})
    const g=product.geometry
    g.computeBoundingBox()
    const {min,max}=g.boundingBox
    assert.deepEqual(['x','z','y'].map(k=>Math.round((max[k]-min[k])*1000)),products.find(p=>p.id===b.product).def.size,b.product)
    assert.ok(g.index.count<=6000,b.product)
    seen.add(g)
  }
  assert.equal(seen.size,20)
})

test('a deeper output accepts reclaimed feeder but cannot enlarge the four-unit input',async()=>{
  const {createInventory,itemId,key}=await import('../inventory-and-ownership/index.ts')
  const {createCrafting}=await import('../crafting-system/index.ts')
  const printer=machine('printer'),bins=Object.fromEntries(printer.data.stores.map(b=>[b.id,b]))
  const inside=[400,300,200]
  bins.output={...bins.output,inside,opening:inside,volume:24000000}
  const id='wide',actor='player',unit=itemId(id,id),place={anchor:id,city:'waterloo',room:'E5',level:1}
  for(const route of ['print','print-2']){
    const inv=createInventory(undefined,()=>true)
    inv.register(id,1,{units:[{key:id,owner:'shop',place:{anchor:id,offsite:true},
      def:{fixed:true,kind:'store',mass:printer.mass,size:printer.size,bins}}]})
    const run=createCrafting({inventory:inv,minute:()=>720,clear:()=>true,seed:37}),c=run.service
    try{
      c.registerActor(actor,{read:()=>({...place,feet:{x:0,y:0,z:.8},ready:true})})
      c.registerStation({id,family:printer.family,place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},slots:1,
        tools:[{id:'head',capability:printer.capability,level:1,powered:true,maxLength:256}],
        input:{unit,slot:'input'},output:{unit,slot:'output'}})
      for(let i=0;i<(route==='print'?1:8);i++){
        const r=c.supply(actor,'lot-'+i,route==='print'?'print-scrap':'print-filament',actor,{parent:unit,slot:'input'},'fixture')
        if(i===4){assert.equal(r.reason,'capacity');break}
        assert.equal(r.status,'committed')
      }
      const p=c.preview(actor,id,key('bird-feeder',route))
      if(route==='print-2'){assert.equal(p.status,'blocked');continue}
      assert.equal(p.waste,30)
      run.test.force(99)
      assert.equal(c.start(p.plan,c.nextStart(actor)).status,'started')
      run.advance(p.seconds)
      assert.equal(c.waiting(actor,id).gross,220)
    }finally{run.dispose()}
  }
})

test('break is a single 70 ms tapered shot, never a second loop',async()=>{
  const {snap}=await import('./index.ts')
  let samples,starts=0
  const source={connect(){},start(){starts++},stop(){this.onended()},disconnect(){}}
  const cue=snap({sampleRate:48000,createBuffer:(_,n)=>({getChannelData:()=>samples=new Float32Array(n)}),
    createBufferSource:()=>source},{},0,0)
  assert.equal(samples.length,3360)
  assert.equal(Math.abs(samples[0])+Math.abs(samples.at(-1)),0)
  assert.equal(samples.reduce((v,x)=>Math.max(v,Math.abs(x)),0),1)
  assert.equal(starts,1)
  assert.ok(!source.loop)
  cue.stop()
  await cue.ended
})

test('44 costs, four full-detail printer variants, all active parts, shadows and map release',async t=>{
  const {catalogue,sites}=await import('../makerspace-equipment/sites.ts')
  const {finish,allocation}=await import('../makerspace-equipment/finish.ts')
  const {costFor}=await import('../asset-pipeline/index.ts')
  const {basic}=await import('../../../tools/things/3d-printing/bills.mjs')
  const prior=globalThis.fetch,ac=new AbortController()
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  t.after(()=>{globalThis.fetch=prior})
  const view=await models(ac.signal),variants=new Map(),all=[]
  const totals=[[0,0,0],[0,0,0],[0,0,0]]
  let peak=0,draws=0,productPeak=0
  try{
    for(const row of sites.flatMap(catalogue).filter(r=>r.kind==='printer')){
      const variant=row.site==='eastside'?'printer':row.variant
      const asset=readAsset(machine('printer',variant).asset)
      for(const [i,total] of totals.entries()){
        const cost=costFor(asset,variant,i,{instance:row.id},1)
        assert.ok(cost.colourDraws<=[8,4,2][i]&&cost.triangles<=[8000,2000,500][i])
        assert.ok(cost.shadowDraws<=[8,4,2][i])
        assert.equal(cost.textureBytes,0)
        total[0]+=cost.triangles;total[1]+=cost.colourDraws;total[2]+=cost.shadowDraws
        assert.equal(asset.levels[i].eligible,i===0)
      }
      const m=await loadLevel(asset,variant,0,ac.signal)
      const release=finish(m.scene)
      all.push(()=>{view.release(m.parts);release();m.release()})
      const panel=display('printer',id=>m.parts.get(id),.75)
      assert.equal(allocation(),4194300)
      const frame=(b,time,active,result,failed=false,blocked=false)=>{
        const f=panel(time,b.seconds,active&&!blocked,blocked,true,active,!!result,failed)
        view.motion(f,m.parts,{variant,id:row.id,active:active?{total:b.seconds,product:b.product}:undefined,
          result,failed,feed:b.stock[0],inserts:b.stock.includes('insert-pack')})
        let calls=0,triangles=0
        m.scene.traverseVisible(o=>{
          if(!o.isMesh)return
          const g=o.geometry
          calls++
          triangles+=Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)/3
        })
        const g=m.parts.get('product').geometry
        productPeak=Math.max(productPeak,Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)/3)
        peak=Math.max(peak,triangles);draws=Math.max(draws,calls)
        assert.ok(calls<=8&&triangles<=8000,variant+' '+b.product+' '+calls+' / '+triangles)
      }
      const clip=basic.find(b=>b.product==='cable-clip')
      frame(clip,.5,true)
      if(variant==='twin'){
        assert.deepEqual(m.parts.get('stock').position.toArray(),[.315,1.357,0])
        const g=m.parts.get('bed').geometry
        g.computeBoundingBox()
        assert.deepEqual(['x','z','y'].map(k=>Math.round(1000*(g.boundingBox.max[k]-g.boundingBox.min[k]))),[300,320,20])
      }
      variants.set(variant,(variants.get(variant)??0)+1)
      if(variants.get(variant)>1)continue
      for(const b of basic){
        frame(b,(b.seconds+.6)/2,true)
        frame(b,b.seconds,false,b.product)
      }
      frame(clip,30.6,false,undefined,true)
      frame(clip,30.6,true,undefined,false,true)
      m.parts.get('head').visible=false
      frame(clip,15.6,true)
    }
    assert.equal(all.length,44)
    assert.deepEqual(['printer','grey','twin','specialty'].map(v=>variants.get(v)),[27,12,2,3])
    t.diagnostic(JSON.stringify({totals,peak,draws,productPeak,bytes:allocation()}))
    assert.ok(productPeak<=2000)
  }finally{
    for(const release of all.reverse())release()
    view.dispose()
  }
  assert.equal(allocation(),0)
})
