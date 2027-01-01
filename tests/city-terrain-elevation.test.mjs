import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {ground,data,phys} from './world.mjs'
import {LocalGround,Session,sessions} from '../src/things/world-streaming/ground.ts'
import {CityTerrain,covered,keys,plane} from '../src/things/city-terrain-elevation/index.ts'
import {BYTES,COUNT,SIDE,decodePage,encodePage,held,inferred} from '../src/things/city-terrain-elevation/page.ts'
import {accept,bilinear,bridge,encode,overlap,preferred,window} from '../src/things/city-terrain-elevation/register.ts'
import {sources} from '../src/things/city-terrain-elevation/sources.ts'
import {controls} from '../src/things/city-terrain-elevation/qa.ts'
import thing from '../src/things/city-terrain-elevation/thing.ts'
import {settings} from '../src/weather.ts'
import {grid,refresh,sheet} from '../tools/things/city-terrain-elevation/build.mjs'
import {readFamily} from '../tools/things/placement-data/cli.mjs'

const folder='public/assets/things/city-terrain-elevation/'
const manifest=JSON.parse(readFileSync(folder+'survey.json')),readings=JSON.parse(readFileSync(folder+'controls.json'))
const near=(a,b,d=.001)=>assert.ok(Math.abs(a-b)<d,a+' is not within '+d+' of '+b)
const sound={units:'metre',vertical:'CGVD2013',horizontal:'NAD83(CSRS) UTM 17N'}
const files=url=>{
  const b=readFileSync('public'+url)
  return Promise.resolve({ok:true,status:200,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)})
}
function serve(t,read=files){
  const old=globalThis.fetch
  globalThis.fetch=read
  t.after(()=>{globalThis.fetch=old})
}

test('heights quantise once and keep both stored limits',()=>{
  assert.deepEqual([275.350006,330,384.986267,2.32,657.67].map(encode),[-5465,0,5499,-32768,32767])
  assert.equal(encode(330.125),13);assert.equal(encode(329.875),-12)
  for(const H of [2.31,657.68,NaN,Infinity])assert.throws(()=>encode(H),RangeError)
  assert.equal(accept({...sound,H:334.998138}),500)
  assert.throws(()=>accept({...sound,H:334,units:'foot?'}),/units/)
  assert.throws(()=>accept({...sound,H:334,vertical:'CGVD28'}),/transformation/)
  assert.equal(accept({...sound,H:334,vertical:'CGVD28',transform:'HT2_2010v70'}),400)
})
test('a raster sample skips cells that carry no weight',()=>{
  const c=[1,2,3,4]
  assert.deepEqual([[0,0],[1,0],[0,1],[1,1],[.5,.5]].map(([s,t])=>bilinear(c,s,t)),[1,2,3,4,2.5])
  assert.equal(bilinear([1,NaN,3,NaN],0,.5),2)
  assert.ok(Number.isNaN(bilinear([1,NaN,3,4],.5,.5)))
  const w=window({at:(i,j)=>10*j+i},3.25,2.5)
  assert.deepEqual([w.column,w.row,w.s,w.t,w.cells],[3,2,.25,.5,[23,24,33,34]])
})
test('a dry hole bridges level ground and stops at a wall',()=>{
  const row=(i,j)=>j?NaN:{'-1':329,1:331}[i]??NaN
  assert.deepEqual(bridge(row,0,0),{status:'inferred',H:330,span:4})
  assert.equal(bridge(row,0,0,[[.5,-1,.5,1]]).status,'unavailable')
  assert.equal(bridge((i,j)=>j?NaN:i===-1?329:i===3?331:NaN,0,0).status,'unavailable')
  near(bridge((i,j)=>j?NaN:i===-1?329:i===2?332:NaN,0,0).H,330)
})
test('overlap statistics use the nearest rank',()=>{
  assert.equal(overlap([]),null)
  assert.deepEqual(overlap([-3]),{n:1,median:-3,p95:3,max:3})
  const r=overlap(Array.from({length:20},(_,i)=>i+1))
  assert.deepEqual(r,{n:20,median:10.5,p95:19,max:20})
})
test('the newest applicable flight outranks national copies and the old grid',()=>{
  const best=[...sources].reduce((a,b)=>preferred(a,b)<0?a:b)
  assert.equal(best.id,'upper-thames-2025')
  const order=(a,b)=>Math.sign(preferred(sources.find(s=>s.id===a),sources.find(s=>s.id===b)))
  assert.equal(order('lake-erie-2018','lake-erie-2017'),-1)
  assert.equal(order('lake-erie-2018','hrdem-lake-erie-2018'),-1)
  assert.equal(order('legacy-campus','hrdem-waterloo-2014'),1)
  for(const s of sources)assert.ok(s.licence&&s.credit&&s.published&&s.retrieved&&s.horizontal&&s.units&&s.registration)
})
test('pages keep every height, hole and source exactly',()=>{
  const h=Array.from({length:COUNT},(_,k)=>k===700?NaN:k%5===0?32767:k%7===0?-32768:(k*37)%900-400)
  const page=decodePage(encodePage(h,h.map((_,k)=>k%3),h.map((_,k)=>+(k===9))),3)
  for(let k=0;k<COUNT;k++)if(k===700)assert.ok(!held(page,k));else{assert.equal(page.height[k],h[k]);assert.ok(held(page,k))}
  assert.ok(inferred(page,9)&&!inferred(page,10))
  const bytes=encodePage(h,h.map(()=>3),h.map(()=>0))
  assert.throws(()=>decodePage(bytes,3),/source/);assert.throws(()=>decodePage(bytes.slice(1),4),/length/)
})
test('the plane below a point follows the drawn diagonal',()=>{
  const flat=plane(.5,.5,2,1,1,1,1)
  assert.deepEqual([flat.normal,flat.slope,flat.downhill],[[0,1,0],0,[0,0]])
  const east=plane(.2,.2,1,0,.02,0,.02)
  near(east.slope,1.14576,1e-5);assert.deepEqual(east.downhill,[-1,0]);assert.deepEqual(east.gradient,[.02,0])
  assert.notDeepEqual(plane(.4,.4,2,520,521,516,516).gradient,plane(.6,.6,2,520,521,516,516).gradient)
})
test('every current sheet has one intact survey page and matches the ground',()=>{
  assert.deepEqual([...keys].sort(),[...data.tiles].sort())
  assert.ok(data.tiles.every(covered)&&!covered('7_0')&&!covered('01_0')&&!covered('x_0'))
  assert.deepEqual(Object.keys(manifest.pages),keys)
  const field=grid(),edges=new Map()
  for(const key of keys){
    const p=manifest.pages[key],b=readFileSync(folder+'survey/'+p.survey+'.bin'),page=decodePage(b,p.tiles.length),base=sheet(field,key)
    assert.equal(b.length,BYTES);assert.equal(createHash('sha256').update(b).digest('hex'),p.survey)
    assert.equal(createHash('sha256').update(Buffer.from(base.buffer)).digest('hex'),p.ground,key+' ground changed: run node tools/things/city-terrain-elevation/build.mjs')
    assert.ok(page.height.byteLength+base.byteLength+page.mask.byteLength+page.source.byteLength<=131072)
    // Neighbouring sheets repeat the same border and halo.
    const [i,j]=key.split('_').map(Number)
    for(let v=0;v<SIDE;v++)for(let u=0;u<SIDE;u++){
      if(u>4&&u<128&&v>4&&v<128)continue
      const at=(i*128+u)+'/'+(j*128+v),h=page.height[v*SIDE+u]
      if(edges.has(at))assert.equal(edges.get(at),h,at);else edges.set(at,h)
    }
  }
  const {median,p95}=manifest.overlap['hrdem-lake-erie-2018']
  assert.ok(Math.abs(median)<1&&p95<20,'The republished flight registers with its source files')
})
test('the frozen readings keep three separate years',()=>{
  const list=readings.Path.observations
  assert.deepEqual(list.map(o=>o.years[1]),[2018,2014,2018])
  for(const [o,H] of list.map((o,i)=>[o,[334.998138,336.580265,335.020987][i]])){
    near(o.H,H)
    if(o.cells)near(bilinear(o.cells,...o.fractions),H)
  }
  assert.equal(encode(readings.Doon.observations[0].H),-5465)
})
test('base queries read the shipped ground and name what shaped it',()=>{
  const city=new CityTerrain(ground),at=(x,z,kind='base',level=0,rev=1)=>city.terrainAt(x,z,level,rev,kind)
  const path=at(57.8,58.1)
  assert.equal(path.status,'valid');assert.equal(path.H,null);assert.equal(path.confidence,'interpreted')
  near(path.point[1],5.207);near(at(57,59).point[1],5.185)
  assert.equal(path.point[1],ground.at(57.8,58.1));assert.deepEqual(path.sources,['legacy-campus'])
  assert.deepEqual(at(1005.5,664.2).constraints,['legacy-campus','merchant'])
  assert.equal(at(57.8,58.1,'base',1).status,'unavailable');assert.equal(at(57.8,58.1,'base',0,2).status,'stale')
  assert.equal(at(5000,0).status,'outside');assert.equal(at(57.8,58.1,'survey').status,'unavailable')
  for(const bad of [NaN,Infinity])assert.throws(()=>at(bad,0),RangeError)
  assert.throws(()=>at(0,0,'dsm'),RangeError)
  assert.ok(Object.isFrozen(city.terrainInfo())&&city.terrainInfo().keys.length===141)
})
test('every group of grades answers by name, at the detail it is drawn',()=>{
  const city=new CityTerrain(ground)
  for(const [x,z,facets,...names] of [[1005.5,664.2,2,'merchant'],[97.5,27.2,16,'graduate'],[-38.5,135.2,20,'campus-props'],[-56.5,-118.8,16,'science'],
    [41.5,-188.8,4,'cim-lane'],[-144.5,41.2,8,'needles'],[373.5,379.2,8,'creek'],[-12.5,-202.8,16,'campus-props','science'],[57.8,58.1,1]]){
    assert.deepEqual(ground.passes(x,z),names,x+', '+z);assert.equal(ground.facets(x,z),facets,names[0])
    assert.equal(ground.at(x,z)!==ground.raw(x,z),names.length>0)
    const s=city.terrainAt(x,z,0,1,'base')
    assert.deepEqual(s.constraints,['legacy-campus',...names]);assert.equal(s.spacing,2/facets)
  }
  // Steps are finer than the survey, so the slope must come from the facet.
  const step=city.terrainAt(97.5,27.2,0,1,'base'),[u,v]=[97.5,27.2].map(n=>Math.floor(n*8)/8)
  near(step.gradient[0],(ground.at(u+.125,v)-ground.at(u,v))*8,1e-9)
})
test('a game session owns the terrain service and the thing adopts it',async t=>{
  const session=new Session('v',new ArrayBuffer(8)),plan={},cleanup=[],layers=[],old=globalThis.location
  assert.ok(session.base instanceof CityTerrain);assert.equal(session.base.ground,session.ground);assert.equal(session.base.terrainInfo().release,'v')
  globalThis.location={hostname:'example.org',search:'?qa'};sessions.set(plan,session)
  t.after(()=>{globalThis.location=old;session.stop()})
  const {service}=await thing.setup({id:thing.id,plan,ground:session.ground,onCleanup:f=>cleanup.push(f),get:()=>({register:(...a)=>{layers.push(a);return ()=>{}}})})
  assert.equal(service,session.base);assert.deepEqual(layers,[['city-terrain-elevation','surveys']])
  // Connected, it waits for the session's own pages until the game stops.
  const wait=service.terrainReady(['0_0'],1);assert.equal(service.stats().waiting,1)
  cleanup.forEach(f=>f());await assert.rejects(wait,{name:'AbortError'})
})
test('survey leases load on request, verify, and free their pages',async t=>{
  const seen=[]
  serve(t,url=>{seen.push(url);return files(url)})
  const city=new CityTerrain(ground)
  assert.equal(seen.length,0)
  const [a,b]=await Promise.all([city.loadSurvey(['0_0','-1_0']),city.loadSurvey(['0_0'])])
  const s=city.terrainAt(57.8,58.1,0,1,'survey')
  assert.equal(s.status,'valid');assert.match(s.sources[0],/^lake-erie-2018\/1km/);assert.equal(s.uncertainty.checks,813)
  // The 2 m model stays within the flight's half metre detail on the quad.
  near(s.H,readings.Path.native.H,.05)
  a();a();assert.equal(city.stats().surveys,1)
  b();assert.deepEqual([city.stats().surveys,city.stats().bytes],[0,0])
  await assert.rejects(city.loadSurvey(['0_0','9_9']),/No survey page/);assert.equal(city.stats().surveys,0)
})
test('leaving a stalled survey index frees that caller and no other',async t=>{
  const seen=[];let arrive
  serve(t,async url=>{seen.push(url);if(url.endsWith('survey.json'))await new Promise(f=>arrive=f);return files(url)})
  const city=new CityTerrain(ground),ctrl=new AbortController()
  await assert.rejects(city.loadSurvey(['0_0'],AbortSignal.abort()),{name:'AbortError'});assert.equal(seen.length,0)
  const left=city.loadSurvey(['0_0'],ctrl.signal),stays=city.loadSurvey(['0_0'])
  ctrl.abort();await assert.rejects(left,{name:'AbortError'})
  arrive();(await stays)();assert.equal(seen.filter(u=>u.endsWith('survey.json')).length,1);assert.equal(city.stats().surveys,0)
})
test('a snapshot restores the time and sky with the view',async t=>{
  const at={x:0,y:0,z:0},value={minute:780.4,sky:'Clear'},chase={yaw:0,pitch:0},drawn=[],cleanup=[],old=globalThis.window
  globalThis.window={__take:{seed:7},walk:{freeze(){},info:()=>at,chase,waterloo:{value,set:v=>Object.assign(value,settings(v))},update:()=>drawn.push({...value}),
    async go(x,z,yaw,pitch){Object.assign(at,{x,z});Object.assign(chase,{yaw,pitch});return true}}}
  t.after(()=>{globalThis.window=old;cleanup.forEach(f=>f())})
  const qa=controls(new CityTerrain(ground),{ground},{id:'city-terrain-elevation',physics:phys,onCleanup:f=>cleanup.push(f)})
  Object.assign(at,{x:57.8,z:58.1});Object.assign(chase,{yaw:1.438,pitch:.35})
  const saved=await qa.forceSnapshot()
  Object.assign(at,{x:5,z:6});Object.assign(chase,{yaw:2,pitch:1});Object.assign(value,{minute:1300,sky:'Rain'});globalThis.window.__take.seed=99
  assert.deepEqual(await qa.forceSnapshot(saved),saved)
  assert.deepEqual(saved,{x:57.8,z:58.1,yaw:1.438,pitch:.35,minute:780,sky:'Clear',seed:7})
  assert.deepEqual(drawn,[{minute:780,sky:'Clear'}],'The view is drawn under the restored sky')
})
test('a damaged or cancelled survey page leaves nothing behind',async t=>{
  serve(t,async url=>{
    const r=await files(url)
    if(!url.endsWith('.bin'))return r
    const b=new Uint8Array(await r.arrayBuffer());b[40]^=1
    return {ok:true,status:200,arrayBuffer:async()=>b.buffer}
  })
  const city=new CityTerrain(ground)
  await assert.rejects(city.loadSurvey(['0_0']),/Integrity/)
  await assert.rejects(city.loadSurvey(['0_0'],AbortSignal.abort()),{name:'AbortError'})
  assert.equal(city.stats().surveys,0);assert.equal(city.terrainAt(57.8,58.1,0,1,'survey').status,'unavailable')
})
test('readiness and notices follow the streamed pages',async()=>{
  const fns={},live={keys:['0_0'],bounds:[0,0,256,256]}
  const world={current:()=>live,on(e,f){fns[e]=f;return ()=>delete fns[e]}}
  const city=new CityTerrain(ground),stop=city.connect(world),heard=[],lost=[]
  const off=city.terrainChanged(n=>heard.push(n.keys));city.terrainFailed(n=>lost.push(n))
  assert.deepEqual(heard,[['0_0']])
  const wait=city.terrainReady(['1_0'],1),other=city.terrainReady(['2_0'],1),ctrl=new AbortController(),third=city.terrainReady(['3_0'],1,ctrl.signal)
  await assert.rejects(city.terrainReady(['0_0'],2),/Stale/);await assert.rejects(city.terrainReady(['40_0'],1),/No terrain/)
  ctrl.abort();await assert.rejects(third,{name:'AbortError'})
  live.keys=['0_0','1_0'];fns.ready();await wait
  assert.deepEqual(heard.at(-1),['1_0'])
  fns.failed({generation:3,key:'2_0',reason:'preview',error:'Error: HTTP 404'});assert.equal(lost.length,0)
  fns.failed({generation:4,key:'2_0',reason:'move',error:'Error: stage ground 2_0 Error: Integrity'})
  await assert.rejects(other,/Integrity/);assert.deepEqual([lost[0].generation,lost[0].stage],[4,'stage ground'])
  off();off();stop();assert.deepEqual(fns,{});assert.equal(city.stats().subscribers,0)
})
test('a refresh without survey files reproduces the release',()=>{
  const before=readFileSync(folder+'survey.json','utf8')
  const dir=mkdtempSync(join(tmpdir(),'terrain-'))
  try{
    writeFileSync(join(dir,'ground.bin'),readFileSync('public/assets/ground.bin'))
    refresh(dir)
    assert.equal(readFileSync(join(dir,'things/city-terrain-elevation/survey.json'),'utf8'),before)
  }finally{rmSync(dir,{recursive:true})}
})
test('dated footprints find the flight under a point',()=>{
  const family=readFamily('city-terrain-elevation','surveys')
  const found=family.query([57,57,59,59]).map(r=>r.id.split('/').at(-1))
  assert.deepEqual(found,['hrdem-lake-erie-2018','hrdem-waterloo-2014','lake-erie-2018-537-4813','legacy-campus'])
  const tile=family.get('lake-erie-2018-537-4813')
  assert.deepEqual(tile.attributes.acquired,['2018-03','2018-05']);assert.equal(tile.attributes.vertical,'CGVD2013')
  assert.match(tile.attributes.payload,/^sha256:[0-9a-f]{64}$/)
  assert.equal(family.get('legacy-campus').attributes.vertical,null)
  // Every sheet the importer read sits inside the files it names.
  for(const k of keys){
    const [i,j]=k.split('_').map(Number),tiles=family.query([i*256,j*256,i*256+256,j*256+256]).filter(r=>r.variant==='flight-tile').map(r=>r.attributes.payload)
    assert.ok(tiles.length>=1&&manifest.pages[k].tiles.length>=1,k)
  }
})
test('placements and ground queries give every survey the same dates',()=>{
  const table=new Map(sources.map(s=>[s.id,s.acquired])),family=readFamily('city-terrain-elevation','surveys'),rows=family.rows()
  assert.equal(rows.length,19);assert.equal(new Set(rows.map(r=>r.attributes.flight)).size,4)
  for(const r of rows)assert.deepEqual(r.attributes.acquired,table.get(r.attributes.flight),r.id)
  assert.deepEqual(new CityTerrain(ground).terrainAt(57.8,58.1,0,1,'base').dates,[family.get('legacy-campus').attributes.acquired])
  // The cells the game streams, and the record of each source.
  const dir=folder+'placements/surveys/',cells=readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(readFileSync(dir+f))).filter(c=>c.rows)
  let seen=0
  for(const c of cells)for(const r of c.rows){seen++;assert.deepEqual(r.attributes.acquired,table.get(r.attributes.flight),r.id)}
  assert.ok(seen>=169,seen+' rows')
  const record=JSON.parse(readFileSync('tools/things/city-terrain-elevation/placements/surveys/family.json')).sources
  for(const [id,{date}] of Object.entries(record))table.get(id).forEach((d,i)=>assert.ok(date[i].startsWith(d),id))
})
test('the fault controls hold one page against a hand-wound clock',async t=>{
  const cleanup=[],session={ground:{pages:new Map(),pageBytes:0,raw:(...p)=>ground.raw(...p),at:(...p)=>ground.at(...p),passes:()=>[],
    finished:(...p)=>ground.finished(...p),surface:(...p)=>ground.surface(...p)},world:{current:()=>undefined,stats:()=>({jobs:0})}}
  const qa=controls(new CityTerrain(ground),session,{id:'city-terrain-elevation',physics:phys,onCleanup:f=>cleanup.push(f)})
  t.after(()=>cleanup.forEach(f=>f()))
  const hold=key=>{const ctrl=new AbortController(),held=qa.hold(key);return {ctrl,held,page:k=>session.gate(k,ctrl.signal)}}
  let h=hold('3_-2')
  await h.page('0_0')
  let job=h.page('3_-2');await h.held
  assert.deepEqual(qa.advanceRequestClock(44.999),{clock:44.999,pending:true})
  assert.deepEqual(qa.advanceRequestClock(.001),{clock:45,pending:false})
  await assert.rejects(job,{name:'TimeoutError'});assert.equal(session.gate,undefined)
  h=hold('3_-2');job=h.page('3_-2');await h.held;qa.reject();await assert.rejects(job,/Injected/)
  h=hold('3_-2');job=h.page('3_-2');await h.held;qa.release();await job;assert.equal(qa.stats().held,false)
  h=hold('3_-2');job=h.page('3_-2');await h.held;h.ctrl.abort();await assert.rejects(job,{name:'AbortError'})
  const path=qa.trace(57.8,58.1)
  assert.deepEqual([path.cell,path.corners,path.code],[[56,58],[520,521,516,516],4]);near(path.base,5.207);near(path.height,5.207)
  for(const v of qa.trace(57,59).limits)near(v,5.185)
  assert.equal(qa.preview({observation:{...sound,H:275.350006}}).cm,-5465)
  assert.equal(qa.preview({row:[329,null,331]}).H,330);assert.equal(qa.preview({row:[329,null,331],walls:[[.5,-1,.5,1]]}).status,'unavailable')
  assert.throws(()=>qa.preview({observation:{...sound,units:'unknown',H:335}}),/units/)
})
