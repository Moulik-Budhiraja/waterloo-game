import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,join,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {coverage} from './coverage.mjs'
import {probe} from './blades.mjs'
import {select} from '../capture-harness/schema.mjs'
import {prime,settle,boundary,draw} from '../../../src/things/capture-harness/browser.mjs'

const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const summer='2026-07-16T06:30:00-04:00',winter='2026-01-16T12:00:00-05:00'
const lawn=[[-705,-694,0,.53],[-705,38,-655],[0,.46]]
const field=[[-705,-654,0,.26],[-705,38,-615],[0,.46]]
const flags=[[-296,-16,Math.PI,-.30],[-300,15,-38],[Math.PI,.29]]
const gap=[[379.68,-977.52,.456,-.15],[400,75,-936],[.456,.84]]
const park=[[1219.8,505.07,.9,.18],[1240,52,535],[.9,.63]]
const garden=[[1121.11,286.815,Math.PI,.25],[1121,25,255],[Math.PI,.7]]
const hedge=[[443.585,-1179.168,-1.91,.4],[431,31,-1186],[-2.14,.74]]
const extended=[
  ['gap',gap,[4.4,8.98]],['lee',gap,[5,0]],['passage',gap,[4.4,8.98]],
  ['rain',field,[5,0]],['rainWest',field,[-5,0]],['rainStill',field,[5,0]],
  ['flakes',field,[10,0]],['flakesWest',field,[-10,0]],
  ['sweepLawn',lawn,[5,0]],['sweepFlags',flags,[5,0]],['park',park,[10,0]],['garden',garden,[10,0]],['hedge',hedge,[5,0]]
]
const northwest=10.7/3.6/Math.sqrt(2)
const cases=[...extended,
  ['offline',field,undefined],['provider',field,[northwest,northwest]],['automatic',field,undefined],
  ['lawn',lawn,[5,0]],['still',lawn,[0,0]],['flags',flags,[5,0]],['reverse',flags,[-5,0]],
  ['hanging',flags,[0,0]],['pinned',flags,[5,0]],['snow',field,[10,0]],['seek',field,[10,0]],
  ['faults',flags,[5,0]],['cost',flags,[5,0]],['costGap',gap,[4.4,8.98]]
]
const near=(v,n,t=.0001)=>assert(Math.abs(v-n)<=t,v+' != '+n)
const profile=[0,250,500,1350,2200],speeds=[5,5+85/36,5+85/18,5+85/36,5]
function setup(name,[pose,at,angles],base){
  const c=select('design/specs/capture-harness.md','quad')
  const snow=name==='snow'||name==='seek'||pose===gap[0]||name.startsWith('flakes')
  const sky=snow?'Snow':name.startsWith('rain')?'Rain':'Clear'
  const when=snow?winter:summer,instant=Date.parse(when)+(name==='seek'?15287:0)
  const [x,z]=pose,y=snow||pose===field[0]?17.165:17.385
  const points=[0,10].map(dx=>({id:'p'+dx,x:x+dx,y,z,enclosure:{exposure:'open'}}))
  if(pose===gap[0])points.splice(0,2,...[14.1136,40,70].map(y=>({id:'height'+y,x,y,z})))
  const global={sky}
  if(name==='rainStill')global.wind=[0,0]
  if(name==='pinned')global.wind=[3,4]
  if(name==='provider')global.cloud=.04
  const wind={points,source:['offline','provider'].includes(name)?name:'report'}
  if(base)wind.base=base
  if(!snow||pose===gap[0]||name.startsWith('flakes'))wind.pulse={origin:[x,z],startMs:instant,amplitude:name.startsWith('cost')||['gap','lee'].includes(name)?0:1}
  c.wait.push('environment-state/published','wind-field/published')
  if(name==='automatic')c.wait.push('weather-system/published')
  const fixtures={'game-clock':{instant},'environment-state':{global},'wind-field':wind}
  if(name==='automatic'){
    fixtures['environment-state']={}
    fixtures['weather-system']={automatic:true,seed:17,draws:{'*':{1:.99,2:.2}}}
    fixtures['wind-field']={points}
  }
  return Object.assign(c,{ticks:1,seed:17,inputs:[],stills:[0],level:'ground',pose,when,sky,
    fixtures,
    cameras:[{id:'close',type:'player'},{id:'wide',type:'fixed',at,angles}]})
}
function pole(){
  let mesh
  walk.scene.traverseVisible(o=>{
    if(o.name==='Wind flags'&&Math.abs(o.position.x+299.889882)<.001)mesh=o
  })
  if(!mesh)throw Error('Expected live flagpole')
  const p=mesh.geometry.attributes.position
  const xyz=mesh.localToWorld(mesh.position.clone().fromBufferAttribute(p,0))
  return {id:'hoist',x:xyz.x,y:xyz.y,z:xyz.z}
}
async function retake(c){
  await capture.prepare(c.fixtures,c.seed)
  await __take.drain()
  walk.update(0,true)
  await capture.ready(c.wait)
  await __take.drain()
}
function blades({base,ms}){
  const m=walk.grass.mesh,a=m.instanceMatrix.array,f=m.geometry.attributes.lawnFlow
  if(!m.count||!f)throw Error('Missing live turf')
  let max=0,min=Infinity,nearest=[null,null],dist=[Infinity,Infinity]
  const S=v=>v<0?0:v>1?1:v*v*(3-2*v)
  for(let i=0;i<m.count;i++){
    const x=a[i*16+12],z=a[i*16+14],t=ms/1000-(x+705)/10
    const g=t<=.5?S(t/.5):1-S((t-.5)/1.7)
    const v=base*(1+17*g/18)
    max=Math.max(max,Math.abs(f.getX(i)-v),Math.abs(f.getY(i)))
    min=Math.min(min,f.getX(i))
    for(let j=0;j<2;j++){
      const d=(x+705-j*10)**2+(z+694)**2
      if(d<dist[j]){dist[j]=d;nearest[j]={x,z,age:t,speed:f.getX(i)}}
    }
  }
  return {count:m.count,max,min,nearest,version:m.instanceMatrix.version}
}
async function views(page,c,name,ms,save,reverse=false){
  const cams=reverse?[...c.cameras].reverse():c.cameras
  const state=await page.evaluate(boundary,{views:cams,tick:0})
  const before=state.observations['wind-field']
  for(const view of cams){
    const {png,calls,triangles}=await page.evaluate(draw,{view,tick:0,control:!save})
    assert(calls>0&&triangles>0)
    if(save){
      const path=join(out,name+'-'+ms+'-'+view.id+'.jpg')
      if(png){
        const jpeg=await page.evaluate(data=>new Promise(resolve=>{
          const img=new Image()
          img.onload=()=>{
            const canvas=document.createElement('canvas')
            canvas.width=img.width;canvas.height=img.height
            canvas.getContext('2d').drawImage(img,0,0)
            resolve(canvas.toDataURL('image/jpeg',.96).split(',')[1])
          }
          img.src='data:image/png;base64,'+data
        }),png)
        writeFileSync(path,Buffer.from(jpeg,'base64'))
      }else await page.screenshot({path,quality:96})
    }
    assert.deepEqual(await page.evaluate(()=>walk.windQA.trace()),before)
  }
  assert.deepEqual(before.failures,[])
  assert.deepEqual(state.held,[])
  assert.equal(state.player.activity,'idle')
  return {snapshot:before,actors:state.actors,player:state.player,events:state.events.length}
}

async function faults(page,c,t){
  const init=await page.evaluate(({config,t})=>{
    const box=window.detachedWind=walk.windQA.sandbox(t)
    let error
    try{box.start(config,true)}catch(e){error=e.message}
    window.deliverLate=box.late()
    return {error,trace:box.trace()}
  },{config:c.fixtures['wind-field'],t})
  assert.match(init.error,/after wind registration/)
  assert.equal(init.trace.registrations,0)
  await views(page,c,'faults',0,false)
  const before=await page.evaluate(({config,t})=>{
    const b=detachedWind
    b.stepTo(t+500)
    b.start(config)
    return [b.trace(),b.sample(config.points[0])]
  },{config:c.fixtures['wind-field'],t})
  assert.equal(before[0].registrations,1)
  near(before[1].speed,speeds[2])
  await page.waitForTimeout(1000)
  const after=await page.evaluate(p=>[detachedWind.trace(),detachedWind.sample(p)],c.fixtures['wind-field'].points[0])
  assert.deepEqual(after,before)
  const recovery=await page.evaluate(({config,t})=>{
    const b=detachedWind,late=deliverLate(()=>{throw Error('Late attachment')})
    b.abort();b.abort()
    const count=b.trace().registrations
    b.restart(config)
    const p=config.points[0],crest=b.sample(p)
    b.stepTo(t+2200)
    const release=b.sample(p)
    const inside={...p,enclosure:{exposure:'inside'},surface:'test/hoist'}
    const zero=b.sample(inside)
    b.pins({local:[{surface:'test/hoist',values:{wind:[0,5]}}]})
    const local=b.sample(inside),other=b.sample({...inside,surface:'test/other'})
    b.clearPins()
    return {late,count,crest,release,zero,local,other,clear:b.sample(inside),trace:b.trace()}
  },{config:c.fixtures['wind-field'],t})
  assert.equal(recovery.late,false)
  assert.equal(recovery.count,0)
  assert.equal(recovery.trace.registrations,1)
  assert.deepEqual(recovery.crest.wind,before[1].wind)
  near(recovery.release.speed,5)
  assert.deepEqual(recovery.local.wind,[0,5])
  for(const s of [recovery.zero,recovery.other,recovery.clear])assert.deepEqual(s.wind,[0,0])
  for(let i=0;i<4;i++){
    const r=await page.evaluate(({config,i})=>{
      const b=detachedWind,p=config.points[0],first=b.sample(p)
      const invalid=[{base:[26,0]},{points:[{...p,y:NaN}]},{points:[p,p]},{pulse:{...config.pulse,amplitude:1.01}}][i]
      try{b.prepare(invalid)}catch(e){return {ok:e instanceof RangeError,first,second:b.sample(p)}}
    },{config:c.fixtures['wind-field'],i})
    assert(r.ok)
    assert.deepEqual(r.first,r.second)
    await views(page,c,'faults',i,false,true)
  }
  await page.evaluate(()=>detachedWind.dispose())
  return {init,before,recovery}
}
function measure({enabled,t}){
  const {renderer,windQA:qa}=walk,gl=renderer.getContext(),px=new Uint8Array(4)
  qa.enabled(enabled)
  qa.stepTo(t)
  const ms=[],frames=[]
  for(let i=0;i<35;i++){
    const start=elapsedNow()
    walk.render()
    gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
    if(i>=5){
      ms.push(elapsedNow()-start)
      const {calls,triangles}=renderer.info.render
      frames.push([calls,triangles,renderer.info.memory.textures])
    }
  }
  const sorted=[...ms].sort((a,b)=>a-b)
  let updates=0
  for(let i=1;i<=30;i++){
    const start=elapsedNow()
    qa.stepTo(t+Math.round(i*1000/60))
    updates+=elapsedNow()-start
  }
  return {ms,median:sorted[14],p95:sorted[28],updates,frames,error:gl.getError(),resources:qa.trace().resources}
}
async function cost(page,t,name){
  const pairs=[]
  for(let k=0;k<3;k++){
    const off=await page.evaluate(measure,{enabled:false,t})
    const on=await page.evaluate(measure,{enabled:true,t})
    pairs.push({off,on})
    assert.deepEqual(on.frames,off.frames)
    assert.equal(off.error|on.error,0)
    assert.equal(off.resources.buffers+off.resources.bindings+off.resources.registrations,0)
    assert.equal(on.resources.registrations,1)
  }
  const median=a=>a.sort((x,y)=>x-y)[1]
  const results={}
  for(const key of ['median','p95','updates']){
    results[key]={off:median(pairs.map(p=>p.off[key])),on:median(pairs.map(p=>p.on[key])),
      delta:median(pairs.map(p=>p.on[key]-p.off[key]))}
  }
  console.log('paired',results,pairs[0].on.frames[0])
  writeFileSync(join(out,name+'-performance.json'),JSON.stringify({results,pairs}))
  assert(results.median.delta<=1.5&&results.p95.delta<=3&&results.updates.delta<=60)
  return results
}

let winterCrest
async function check(page,name,c,pose,base){
  const start=await page.evaluate(settle,c)
  const t=c.fixtures['game-clock'].instant
  const config=c.fixtures['wind-field']
  if(extended.some(row=>row[0]===name))return coverage(page,c,name,t,out)
  if(pose===flags){
    const hoist=await page.evaluate(pole)
    near(hoist.y,9.679812,.001)
    config.points=[hoist]
    config.pulse.origin=[hoist.x,hoist.z]
    await page.evaluate(retake,c)
  }
  if(name.startsWith('cost')){
    if(name==='costGap')assert(await page.evaluate(()=>walk.atmosphere.drops.visible&&walk.atmosphere.drops.material.uniforms.snowpack.value>0))
    return cost(page,t,name)
  }
  if(name==='faults')return faults(page,c,t)
  if(c.sky==='Snow')assert(await page.evaluate(()=>walk.atmosphere.drops.visible))
  const times=name==='lawn'?[...new Set([...profile,...profile.map(u=>1000+u)])].sort((a,b)=>a-b):
    name==='snow'?[0,500,2200,15287,16287,17000,18000]:pose===flags?profile:[0,500,2200]
  const log=[]
  let frozen,patch
  for(const ms of times){
    await page.evaluate(t=>walk.windQA.stepTo(t),t+ms)
    const save=ms===500&&name!=='snow'||name==='snow'&&ms===15287||['lawn','flags'].includes(name)&&[0,2200].includes(ms)
    const a=await views(page,c,name,ms,save),b=await views(page,c,name,ms,false,true)
    assert.deepEqual(a,b)
    frozen??={actors:a.actors,player:a.player}
    assert.deepEqual({actors:a.actors,player:a.player},frozen)
    const {points,receipts,city,instant,revision}=a.snapshot
    assert.equal(instant,t+ms)
    for(const p of points)assert.equal(p.revision,revision)
    const [first,east]=points
    if(name==='automatic'){
      const auto=await page.evaluate(p=>{
        const s=walk.environmentQA.current(),comfort=walk.comfortQA.at(p)
        return {origin:s.origins.wind,cloud:s.cloud,wind:comfort.wind,temperature:comfort.celsius}
      },config.points[0])
      assert.equal(auto.origin,'provider')
      near(auto.cloud,.04)
      near(city[0],northwest);near(city[1],northwest)
      assert(Number.isFinite(auto.temperature))
      assert.deepEqual(auto.wind,[0,0])
    }
    if(name==='offline'||name==='provider'||name==='automatic'){
      assert.deepEqual(first.wind,[0,0])
      assert(Math.hypot(...city)>0)
      assert.equal(await page.evaluate(()=>walk.grass.mesh.count),0)
    }
    let grass=null
    if(pose===lawn){
      grass=await page.evaluate(blades,{ms,base:base[0]})
      if([0,500,2200].includes(ms)){
        const gpu=grass.gpu=await page.evaluate(probe)
        near(gpu.phase,ms/1000)
        near(gpu.maxRoot,0,.000001)
        near(gpu.cross,0,.000001)
        if(base[0])assert(gpu.minTip>0)
        else assert.equal(gpu.maxTip,0)
      }
      patch??=grass.version
      assert.equal(grass.version,patch)
      near(grass.max,0,.00001)
      if(!base[0])assert.equal(grass.min,0)
      else for(const [j,p] of points.entries()){
        const i=profile.indexOf(ms-j*1000)
        if(i>=0)near(p.speed,speeds[i])
        assert.equal(p.exposure,'open')
      }
      const actual=receipts.filter(r=>r.owner==='lawn-grass-system')
      assert(actual.length)
      for(const r of actual){
        assert.equal(r.revision,revision)
        if(base[0])assert(r.tip[0]>0&&r.tip[1]===0)
        else near(Math.hypot(...r.tip),0)
      }
    }
    if(pose===flags){
      const expect=name==='hanging'?0:name==='pinned'?5:speeds[profile.indexOf(ms)]
      near(first.speed,expect)
      if(name==='pinned')assert.deepEqual(first.wind,[3,4])
      const cloth=receipts.filter(r=>r.owner==='flagpoles')
      const top=cloth.find(r=>r.width===1.917)
      assert(top)
      const p=await page.evaluate(pole)
      for(const k of ['x','y','z'])near(p[k],config.points[0][k],.001)
      assert.deepEqual(first.wind,top.wind)
      for(const r of cloth){
        assert.equal(r.revision,revision)
        near(r.min,r.width/21,.001);near(r.max,r.width/21,.001)
        const [x,,z]=r.offset
        if(!expect)near(Math.hypot(x,z),0,.001)
        else if(ms===500)assert(x*r.wind[0]+z*r.wind[1]>0)
      }
      if(ms===500&&name!=='pinned'&&expect)assert(top.offset[0]*base[0]>0)
    }
    if(name==='snow'){
      if(ms===15287){near(first.speed,70/3.6);winterCrest=first.wind}
      if(ms===16287)near(east.speed,70/3.6)
      if(ms===17000)near(first.speed,10)
      if(ms===18000)near(east.speed,10)
    }
    if(name==='seek'&&!ms){
      near(first.speed,70/3.6)
      if(winterCrest)assert.deepEqual(first.wind,winterCrest)
    }
    log.push({ms,grass,snapshot:a.snapshot})
  }
  console.log(name,log.map(r=>[r.ms,...r.snapshot.points.map(p=>p.speed)]))
  if(name==='lawn'){
    // Same instant, same placement, new take. A fixture replacement must
    // invalidate both cached site reads and the already uploaded attribute.
    c.fixtures['game-clock'].instant=t+times.at(-1)
    config.base=[-5,0]
    config.pulse.amplitude=0
    await page.evaluate(retake,c)
    const a=await views(page,c,'changed',0,false)
    assert.equal(a.snapshot.points[0].wind[0],-5)
    assert((await page.evaluate(probe)).maxTip<0)
    await page.evaluate(()=>{walk.windQA.enabled(false);walk.render()})
    assert(await page.evaluate(()=>!walk.grass.mesh.geometry.hasAttribute('lawnFlow')))
    await page.evaluate(()=>walk.windQA.enabled(true))
    await views(page,c,'changed',0,false,true)
    assert((await page.evaluate(probe)).maxTip<0)
  }
  return {start,log,frozen}
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',
      '--disable-accelerated-2d-canvas','--disable-gpu-rasterization','--use-angle=metal']})
    for(const [name,pose,base] of cases){
      if(process.argv[3]&&!process.argv.slice(3).includes(name))continue
      const c=setup(name,pose,base)
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',
        timezoneId:'America/Toronto',reducedMotion:'reduce'})
      const errors=[]
      page.on('pageerror',e=>errors.push(String(e)))
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
      try{
        await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
        await page.addInitScript(()=>{window.elapsedNow=performance.now.bind(performance)})
        await page.addInitScript(prime,c)
        await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
        await page.waitForFunction(()=>{
          if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
          return window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
        },null,{timeout:120000})
        const evidence=await check(page,name,c,pose,base)
        writeFileSync(join(out,name+'.json'),JSON.stringify(evidence))
        await page.evaluate(()=>{__take.close();capture.dispose()})
        assert.deepEqual(errors,[])
        console.log(name,'passed')
      }catch(e){console.error(name,e,errors);process.exitCode=1}
      finally{await page.close()}
    }
  }finally{
    try{await browser?.close()}finally{
      if(server.exitCode===null){const done=once(server,'exit');server.kill();await done}
    }
  }
})
