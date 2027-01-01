import test from 'node:test'
import assert from 'node:assert/strict'
import {cpSync,existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {pack} from '../tools/things/world-streaming/pack.mjs'
import {base,packPages} from '../tools/things/building-classification/pages.mjs'
import {buildings} from '../src/things/building-classification/index.ts'
import classification from '../src/things/building-classification/thing.ts'
import {Navigation} from '../src/things/navigation/index.ts'
import {LocalGround,Session,grid} from '../src/things/world-streaming/ground.ts'
import {LocalScene} from '../src/things/world-streaming/local.ts'
import {select,key,WorldStreaming} from '../src/things/world-streaming/index.ts'
import {Terrain} from '../src/terrain.ts'
import {Ground} from '../src/height.ts'
import {dropLandUpload} from '../src/things/ground-surfaces/masks.ts'
import {Plan} from '../src/layout.ts'
import {afterRow} from '../src/geo.ts'

test('terrain bitmaps have one vertical flip and are released on retirement or cancellation',async t=>{
  const saveBitmap=globalThis.createImageBitmap,saveImage=globalThis.Image
  t.after(()=>{
    if(saveBitmap)globalThis.createImageBitmap=saveBitmap
    else delete globalThis.createImageBitmap
    if(saveImage)globalThis.Image=saveImage
    else delete globalThis.Image
  })
  const session=Object.create(Session.prototype)
  const world={payload:async()=>new ArrayBuffer(4),decode:(_signal,run)=>run()}
  let closed=0
  const bitmap={close:()=>closed++}
  const decode=async(blob,options)=>{
    assert.equal(blob.type,'image/png')
    assert.deepEqual(options,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})
    return bitmap
  }
  globalThis.createImageBitmap=decode
  const first=await session.image(world,{},new AbortController().signal)
  assert.equal(first.image,bitmap)
  assert.equal(first.flipY,false)
  assert.equal(closed,0)
  let drops=0
  first.addEventListener('dispose',()=>drops++)
  dropLandUpload(first)
  dropLandUpload(first)
  assert.equal(drops,2)
  assert.equal(closed,0)
  first.dispose()
  assert.equal(closed,1)
  first.dispose()
  assert.equal(closed,1)
  const stop=new AbortController()
  globalThis.createImageBitmap=async(...args)=>{stop.abort();return decode(...args)}
  await assert.rejects(session.image(world,{},stop.signal),{name:'AbortError'})
  assert.equal(closed,2)
  globalThis.createImageBitmap=async()=>{throw Error('unsupported')}
  globalThis.Image=class{async decode(){this.loaded=true}}
  const fallback=await session.image(world,{},new AbortController().signal)
  assert(fallback.image.loaded)
  assert.equal(fallback.flipY,true)
  fallback.dispose()
})

test('overlapping pages insert after ties in source order, including after retirement',()=>{
  const actual=[],expected=[]
  for(const [i,row] of [7,3,1,7,2,2,0,5,2,1,9,8,0].entries()){
    if(i===6){actual.splice(2,2);expected.splice(2,2)}
    const item={row,i}
    actual.splice(afterRow(actual,row,q=>q.row),0,item)
    expected.push(item)
    expected.sort((a,b)=>a.row-b.row)
    assert.deepEqual(actual,expected)
  }
})

test('snapshot IDs reflect the committed pages even when first read after disposal',async t=>{
  t.mock.method(globalThis,'fetch',async url=>{
    const key=url.split('/').pop().split('.')[0]
    return Response.json({schema:1,key,version:'v',covered:true,ground:{bytes:4},bounds:[0,0,256,256]})
  })
  const world=new WorldStreaming('v')
  world.register({id:'people',layer:'people',stage:({key})=>{
    const ids=['shared','people:'+key,'shared']
    return {publish(){},rollback(){},dispose(){ids.length=0},snapshot:()=>ids}
  }})
  const snapshot=await world.prepare({x:60,z:60},'start').commit()
  world.stop()
  assert.deepEqual(snapshot.ids,['shared',...snapshot.keys.flatMap(k=>['people:'+k,'ground:'+k])].sort())
  assert(Object.isFrozen(snapshot.ids))
  assert.equal(snapshot.ids,snapshot.ids)
})

test('signed cells, prefetch limits and strict visibility',()=>{
  assert.deepEqual([-256.001,-256,-.001,0,255.999,256].map(x=>key(x,0)),['-2_0','-1_0','-1_0','0_0','0_0','1_0'])
  assert.deepEqual([0,31.999,32,223.999,224,255.999].map(x=>select(x,70).length/5),[6,6,5,5,6,6])
  assert.deepEqual(select(1,70),select(-1,70))
  for(const v of [NaN,Infinity,-Infinity,Number.MAX_VALUE])assert.throws(()=>new WorldStreaming('x').prepare({x:v,z:0},'move'))
  const visible=x=>Terrain.prototype.near(x,0).some(([i,j])=>!i&&!j)
  assert(visible(-409.999));assert(!visible(-410))
})
test('transaction rollback and observer order',async t=>{
  t.mock.method(globalThis,'fetch',async url=>{
    const key=url.split('/').pop().split('.')[0]
    return Response.json({schema:1,key,version:'v',covered:true,ground:{bytes:4},bounds:[0,0,256,256]})
  })
  const w=new WorldStreaming('v'),live=new Set(),events=[]
  let fail=false
  for(const e of ['entering','ready','failed','removed'])w.on(e,n=>events.push(n.event))
  w.register({id:'test',layer:'terrain',stage:page=>({
    publish(){live.add(page.key);if(fail)throw Error('injected')},
    rollback(){live.delete(page.key)},dispose(){live.delete(page.key)},snapshot(){return page.key}
  })})
  const first=await w.prepare({x:60,z:60},'start').commit()
  assert.equal(live.size,25)
  fail=true;events.length=0
  await assert.rejects(w.prepare({x:1,z:70},'move').commit(),/injected/)
  assert.deepEqual(events,['failed']);assert.equal(w.current(),first);assert.equal(live.size,25)
  w.stop();w.stop();assert.equal(live.size,0)
})
test('all packed cells, cover nibbles, grade cuts and normals match the original survey',async t=>{
  const root=mkdtempSync('../areas-')
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const result=pack(root)
  const file=n=>readFileSync(join(root,'assets/things/world-streaming',n))
  const bytes=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
  await t.test('the startup chart matches all 64 map sheets without fetching them',async t=>{
    const h=JSON.parse(file('start.json'))
    const create=()=>new Session(h.version,bytes(file(h.queries.url)),new LocalScene(JSON.parse(file(h.cast.url))))
    const packed=create(),legacy=create(),requests=[]
    t.after(()=>{packed.stop();legacy.stop()})
    t.mock.method(globalThis,'fetch',async url=>{
      requests.push(url)
      return new Response(file(url.split('/').pop()))
    })
    const chart=await packed.world.payload(h.chart,new AbortController().signal)
    const {mapView,...old}=JSON.parse(new TextDecoder().decode(chart))
    assert.ok(mapView)
    await packed.chart(chart)
    assert.equal(requests.length,1)
    await legacy.chart(bytes(Buffer.from(JSON.stringify(old))))
    assert.equal(requests.length,129)
    assert.deepEqual(packed.campus,legacy.campus)
    assert.deepEqual(packed.mapBlocks,legacy.mapBlocks)
    assert.deepEqual(packed.fixed,legacy.fixed)
    assert.equal(packed.local.fixed,packed.fixed)
  })
  await t.test('every square around the library and University Shops Plaza opens with its buildings and walking routes',async t=>{
    // Serve this pack over the committed assets, as the browser checks do.
    t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync([join(root,url),join('public',url)].find(existsSync))))
    const errors=[],cleanup=[],ctrl=new AbortController(),world=new WorldStreaming(result.version)
    t.mock.method(console,'error',e=>errors.push(String(e)))
    t.after(()=>{ctrl.abort();world.stop();for(const fn of cleanup.reverse())fn()})
    await world.prepare({x:60,z:60},'start').commit()
    const {service}=classification.setup({id:'building-classification',signal:ctrl.signal,onCleanup:fn=>cleanup.push(fn),
      get:id=>id==='world-streaming'?world:{register:()=>()=>{}}})
    const navigation=new Navigation(world)
    cleanup.push(()=>navigation.stop())
    await Promise.all(world.starting)
    for(const [x,z,first] of [[60,60,'-2_-2'],[-100,-100,'-3_-3'],[160,-350,'-2_-4']]){
      const {keys}=await world.prepare({x,z},'move').commit()
      assert.equal(keys[0],first)
      assert.deepEqual(errors,[])
      assert.deepEqual(keys.filter(k=>!service.inArea(k)),[])
      assert(keys.reduce((n,k)=>n+service.inArea(k).length,0)>100)
      assert(navigation.ready)
    }
  })
  const raw=n=>readFileSync('public/assets/'+n)
  const c=JSON.parse(raw('campus.json'))
  c.assembly=JSON.parse(raw('assembly.json'))
  const old=new Ground(bytes(raw('ground.bin')),bytes(raw('cover.bin')))
  const local=new LocalGround(bytes(file(JSON.parse(file('start.json')).queries.url)))
  new Plan(structuredClone(c),old);new Plan(structuredClone(c),local)
  assert.equal(result.count,141)
  const single=c.streets.findIndex(r=>r.p.length===1)
  if(single>=0){
    const [x,z]=c.streets[single].p[0],ref=JSON.parse(file(key(x,z)+'.json')).records
    const record=JSON.parse(file(ref.url)).find(r=>r.id==='streets:'+single)
    assert.deepEqual(record.value,c.streets[single])
  }
  const a=new Terrain(c,old,{}),b=new Terrain(c,local,{})
  for(const k of c.tiles){
    const page=JSON.parse(file(k+'.json')),data=grid(bytes(file(page.ground.url)))
    local.pages.clear();local.pages.set(k,data)
    const [x,z]=page.bounds
    for(let j=0;j<512;j++)for(let i=0;i<256;i++){
      const u=x*2+i*2+3584,v=z*2+j+3584
      if(local.code(u,v)!==old.code(u,v))assert.fail('surface '+k+' '+i+' '+j)
    }
    for(let j=0;j<=128;j++)for(let i=0;i<=128;i++){
      const u=x+i*2,v=z+j*2
      if(local.at(u,v)!==old.at(u,v))assert.fail('height '+k+' '+i+' '+j)
    }
    const left=a.shape(x,z),right=b.shape(x,z)
    for(const attr of ['position','normal'])assert(Buffer.from(left.attributes[attr].array.buffer).equals(Buffer.from(right.attributes[attr].array.buffer)),attr+' '+k)
    left.dispose();right.dispose()
  }
})
test('a new world version can load the same surveyed footprints without changing their revision',async t=>{
  const root=mkdtempSync('../footprints-'),out=join(root,'public')
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  cpSync(base,join(root,base),{recursive:true})
  const page=()=>JSON.parse(readFileSync(join(root,base,'pages/0_0.json'))).payload
  const before=page(),version=before.version==='a'.repeat(64)?'b'.repeat(64):'a'.repeat(64)
  const world=new WorldStreaming(version),ctrl=new AbortController()
  t.after(()=>{ctrl.abort();world.stop()})
  const {provider}=buildings(world,ctrl.signal)
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync(join(out,url))))
  const stage=key=>provider.stage({key,version},ctrl.signal,{onCleanup(){}})
  await assert.rejects(stage('0_0'),/Page mismatch/)
  packPages(out,version,['0_0','999_999'])
  assert.deepEqual(page(),{...before,version})
  const quad=await stage('0_0'),empty=await stage('999_999')
  try{
    assert(quad.snapshot().some(row=>row.attributes.legacy===43250626))
    assert.deepEqual(empty.snapshot(),[])
  }finally{quad.dispose();empty.dispose()}
})
test('a late provider that cannot load says why, and the area stays whole for everyone else',async t=>{
  t.mock.method(globalThis,'fetch',async url=>{
    const key=url.split('/').pop().split('.')[0]
    return Response.json({schema:1,key,version:'v',covered:true,ground:{bytes:1},bounds:[0,0,256,256]})
  })
  const errors=[],attached=new Set(),heard=[]
  t.mock.method(console,'error',e=>errors.push(String(e)))
  const w=new WorldStreaming('v')
  t.after(()=>w.stop())
  const batch=key=>({publish(){attached.add(key)},rollback(){attached.delete(key)},dispose(){attached.delete(key)},snapshot(){return [key]}})
  await w.prepare({x:58,z:58},'start').commit()
  w.register({id:'sound',layer:'props',stage:({key})=>batch(key)})
  w.register({id:'broken',layer:'footprints',stage({key}){
    if(key==='0_0')throw Error('Page mismatch '+key)
    return batch('broken '+key)
  }})
  w.on('ready',()=>{if(!Array.isArray(w.sample('0_0','footprints','broken')))throw Error('Missing buildings')})
  await Promise.all(w.starting)
  w.on('ready',()=>heard.push(w.current().keys.filter(k=>!Array.isArray(w.sample(k,'props','sound')))))
  const {keys}=await w.prepare({x:1,z:70},'move').commit()
  assert.match(errors[0]??'',/stage broken 0_0 Error: Page mismatch 0_0/)
  assert.deepEqual(errors.slice(1),['Error: Missing buildings'])
  assert.deepEqual(heard,[[]])
  assert.deepEqual([...attached].sort(),[...keys].sort())
})
test('late providers stage before transfer and abort on disposal',async t=>{
  t.mock.method(globalThis,'fetch',async url=>{
    const key=url.split('/').pop().split('.')[0]
    return Response.json({schema:1,key,version:'v',covered:true,ground:{bytes:1},bounds:[0,0,256,256]})
  })
  const w=new WorldStreaming('v'),attached=new Set()
  await w.prepare({x:58,z:58},'start').commit()
  const remove=w.register({id:'extra',layer:'props',stage:async({key})=>{
    await Promise.resolve()
    return {publish(){attached.add(key)},rollback(){attached.delete(key)},dispose(){attached.delete(key)},snapshot(){return key}}
  }})
  const transfer=w.prepare({x:1,z:70},'move')
  await transfer.commit()
  assert.equal(attached.size,30)
  remove();remove()
  assert.equal(attached.size,0)
  let release
  const hold=new Promise(r=>{release=r})
  let aborted=0
  w.register({id:'slow',layer:'props',stage:async(_,signal)=>{
    signal.addEventListener('abort',()=>aborted++)
    await hold
    throw Error('discard')
  }})
  w.stop();release()
  assert.equal(aborted,30)
})

test('rail pages keep surveyed chainage, stations, tangents and grades',async()=>{
  const {phys,data}=await import('./world.mjs')
  for(const track of phys.tracks){
    const seen=new Set()
    for(const k of data.tiles){
      const [x,z]=k.split('_').map(n=>Number(n)*256)
      const s=track.section(x,z)
      if(!s)continue
      assert.deepEqual(s.stations,track.stations)
      assert.equal(s.length,track.length)
      for(let i=1;i<s.metres.length;i++){
        const d=(s.metres[i]+s.metres[i-1])/2
        assert.deepEqual(s.sample(d),track.sample(d))
        seen.add(d)
      }
    }
    assert.equal(seen.size,track.points.length-1)
  }
})

test('local rail beds restore the same supports and draw work, then release every membership',async()=>{
  const {site,data}=await import('./world.mjs')
  const {Group}=await import('three')
  const {Bounds}=await import('../src/physics.ts')
  const {rails}=await import('../src/rail-bed.ts')
  const {railPage}=await import('../src/things/world-streaming/rail.ts')
  const fixture=()=>Object.assign(Object.create(site),{group:new Group(),cells:new Map(),
    physics:Object.assign(Object.create(site.physics),{outdoor:new Bounds()})})
  const original=fixture(),candidate=fixture()
  for(const track of original.tracks)rails(original,track)
  // Walls with no owner or placement are numbered as they load. Nothing saved
  // refers to that number, so compare everything else about them.
  const walls=s=>[...new Set([...s.physics.outdoor.grid.cells.values()].flat())].map(({segment,...w})=>{
    assert(!w.owner&&!w.placement)
    return JSON.stringify(w)
  }).sort()
  const work=s=>[...s.cells].map(([k,v])=>[k,v.work.length,!!v.rail]).sort((a,b)=>a[0]-b[0])
  const pages=data.tiles.map(k=>railPage(candidate,k))
  assert.equal(candidate.physics.outdoor.grid.cells.size,0)
  for(const page of pages)page.publish()
  assert.deepEqual(walls(candidate),walls(original))
  assert.deepEqual(work(candidate),work(original))
  for(const page of pages.reverse()){page.dispose();page.dispose()}
  assert.equal(candidate.cells.size,0)
  assert.equal(candidate.physics.outdoor.grid.cells.size,0)
  assert.equal(candidate.group.children.length,0)
})

test('all five layers retain the source on publish failure and can retry',async t=>{
  t.mock.method(globalThis,'fetch',async url=>{
    const key=url.split('/').pop().split('.')[0]
    return Response.json({schema:1,key,version:'v',covered:true,ground:{bytes:4},bounds:[0,0,256,256]})
  })
  const layers=['terrain','shells','props','rooms','people']
  for(const fault of layers){
    const world=new WorldStreaming('v'),ids=new Set(),events=[]
    let armed=false
    for(const event of ['failed','ready','removed','leaving','entering'])world.on(event,n=>events.push(n.event))
    for(const layer of layers)world.register({id:layer,layer,stage:page=>{
      const id=layer+'/'+page.key
      const drop=()=>ids.delete(id)
      return {publish(){
        assert(!ids.has(id));ids.add(id)
        if(armed&&layer===fault)throw Error(fault+' fault')
      },dispose:drop,rollback:drop,snapshot:()=>id}
    }})
    const source=await world.prepare({x:1219.8,z:505.07},'start').commit(),before=new Set(ids)
    armed=true;events.length=0
    await assert.rejects(world.prepare({x:-22.71,z:39.35},'flight').commit(),new RegExp(fault+' fault'))
    assert.deepEqual(events,['failed'])
    assert.equal(world.current(),source)
    assert.deepEqual(ids,before)
    armed=false
    const dest=await world.prepare({x:-22.71,z:39.35},'flight').commit()
    assert.deepEqual(ids,new Set(layers.flatMap(layer=>dest.keys.map(k=>layer+'/'+k))))
    world.stop();assert.equal(ids.size,0)
  }
})

test('paged family identity, duplicate delivery, ownership and edited balances',async()=>{
  const {identityPages,castFor}=await import('../tools/things/world-streaming/cast.mjs')
  const {createResidents}=await import('../src/things/resident-model/index.ts')
  const {balances}=await import('../src/household.ts')
  const town=JSON.parse(readFileSync('public/assets/population.json'))
  const cast=castFor(town),service=createResidents(1023,cast)
  const current=cast.people
  const pages=identityPages(town)
  const wallet={money:{h0001:42}}
  for(const page of pages.reverse()){
    service.identityPage(page)
    assert.equal(service.identityPage(page),false)
    balances(wallet,page.households)
  }
  assert.equal(cast.people,current)
  assert.deepEqual(Object.keys(wallet.money),['h0001'])
  assert.equal(wallet.money.h0001,42)
  assert.equal(wallet.money.h0002,2500*(1+town.households[1].incomeBand))
  wallet.money.h0002=0
  balances(wallet,town.households)
  assert.deepEqual(JSON.parse(JSON.stringify(wallet.money)),{h0001:42,h0002:0})
  assert.equal(service.size(),town.people.length)
  for(const p of town.people)assert.equal(service.get(p.id).household,p.household)
  for(const [a,label,b] of town.edges)assert.equal(service.edge(a,b).label,label)
  service.stop()
})

test('traffic leaves its spatial cells and resumes without a duplicate or a new driver',async()=>{
  const {phys}=await import('./world.mjs')
  const {Traffic}=await import('../src/traffic.ts')
  const traffic=new Traffic(phys,12,6,true)
  const all=traffic.cars.slice(),first=all[0],area=key(first.x,first.z)
  traffic.transfer([area])
  assert.ok(traffic.cars.length&&traffic.cars.length<all.length)
  assert.ok([...traffic.cells.cells.values()].flat().every(d=>key(d.x,d.z)===area))
  traffic.transfer([])
  assert.equal(traffic.cells.cells.size,0)
  traffic.transfer([...new Set(all.map(d=>key(d.x,d.z)))])
  assert.equal(traffic.cars.length,all.length)
  for(const [i,d] of all.entries())assert.equal(traffic.cars[i],d)
})

test('start selectors resolve the saved destination before opening any page',async t=>{
  const {startTarget,sheets}=await import('../src/things/world-streaming/ground.ts')
  const saved={},normal={x:57.8,z:58.1},position={x:1219.8,z:505.07}
  const receipt={pose:{x:-300,z:0},officer:normal,trail:[],index:10,remaining:3,deadline:0,reply:'pending',escaped:false}
  const prior=['location','localStorage'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)])
  t.after(()=>{for(const [k,v] of prior)if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]})
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>JSON.stringify(saved[k])}})
  Object.defineProperty(globalThis,'location',{configurable:true,value:{search:'',hash:''}})
  const check=(want,duty=false)=>{
    const target=startTarget(normal,duty)
    assert.equal(key(target.x,target.z),want)
    if(want==='4_1')assert(!select(target.x,target.z).includes('0_0'))
  }
  check('0_0')
  location.search='?ion=1';check('0_-2')
  saved['waterloo.households.v1']={phase:'carrying',position};check('4_1')
  location.hash='#platform5';assert.equal(startTarget(normal,false).x,162.86)
  saved['waterloo.city.1']={custody:receipt};check('-2_0')
  assert.equal(startTarget(normal,true).x,162.86)
  receipt.escaped=true;location.hash='';check('4_1')
  assert.equal(sheets(-2048,-2048,2048,2048).length,64)
  assert.deepEqual(sheets(-512,0,512,512),['-1_0','0_0'])
})
