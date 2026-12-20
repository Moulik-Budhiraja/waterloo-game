// From source: node tools/things/seasonal-phenology/check.mjs ../proof
// The capture-harness fixture april.json provides a separate tick-zero pair.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {load} from '../../world/wishlist.mjs'
import {exercise,skip} from './cases.mjs'
import {ground,water} from './ground.mjs'
import {measure} from './performance.mjs'
import {survey} from './survey.mjs'
import {checkWindows} from './windows.mjs'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
const save=(key,row)=>writeFileSync(join(out,key+'.json'),JSON.stringify(row,null,2))
const {tiles,trees}=JSON.parse(readFileSync('public/assets/campus.json'))
const readers=load().filter(r=>r.deps.includes('seasonal-phenology')).map(r=>r.id)
const audit=survey(trees,tiles,readers,save)
const installed=readers.filter(id=>existsSync('src/things/'+id+'/thing.ts'))
const counts={manifest:new Set(tiles).size,rows:trees.length,types:[0,1,2].map(n=>trees.filter(t=>t[3]===n).length),
  readers:readers.length,treeReaders:readers.filter(id=>id.startsWith('tree-')).length}
save('coverage',{...counts,installed,absent:readers.filter(id=>!installed.includes(id))})
console.log(counts,{installed})
const wall=Date.UTC(2026,6,15,20)
const near=(a,b)=>assert(Math.abs(a-b)<.000001,a+' vs '+b)
async function setup(page,url){
  await page.addInitScript(time=>{
    Date.now=()=>time
    let seed=17
    Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
    const watch=new MutationObserver(()=>{
      if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
    })
    watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  },wall)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:wall,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.goto(url)
  await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
      +getComputedStyle(document.querySelector('#loading')).opacity===0
  },null,{timeout:180000})
  await page.evaluate(async()=>{
    walk.controls.clear()
    await document.fonts.ready
    walk.clockQA.live()
    if(!await walk.go(57.8,58.1,1.438,.084))throw Error('Travel failed')
    await walk.terrain.loadStart(57.8,58.1,410)
    await walk.streaming.drain()
    while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
    walk.phenologyQA.setDepartures(0,0)
  })
}

async function record(page,check,second,date,wide){
  const instant=Date.parse('2026-'+date+'T12:00:00'+(date<'03'||date>'11-01'?'-05:00':'-04:00'))
  await page.evaluate(({instant,wide})=>{
    walk.clockQA.pin(instant,undefined)
    walk.environmentQA.replacePins('season-check',{wind:[0,0],celsius:15,humidityPct:60,
      sky:'Clear',precipitation:'none',rateMmH:0,cloud:0,storm:false})
    walk.update(0,true)
    const cam=walk.chase.camera
    if(wide){
      cam.position.set(69,18,63)
      cam.lookAt(57.8,6.4,58.1)
      cam.updateMatrixWorld(true)
      walk.gfx.sky.position.copy(cam.position)
      walk.woods.update(cam.position.x,cam.position.z,cam)
      walk.atmosphere.view(walk.renderer,cam,true)
    }
  },{instant,wide})
  const probe={4:skip,5:water,6:ground,8:measure}[check]
  let values
  if(probe)values=await page.evaluate(probe,second)
  else if(check===7)values=await audit(page,second)
  else if(check===2&&second===2)values=await page.evaluate(checkWindows)
  else values=await page.evaluate(exercise,{check,second})
  const {jpg,...data}=await page.evaluate(()=>{
    const {service:s}=walk.phenologyQA
    const snapshot=s.current(),env=walk.environmentQA.current()
    const wind=walk.windQA.trace(),sky=walk.ephemerisQA.service().at({x:57.8,z:58.1},snapshot.instant)
    if(wind.instant!==snapshot.instant||wind.revision!==env.revision||sky.instant!==snapshot.instant||
       wind.failures.length||wind.city.some(v=>v!==0))throw Error('Weather / clock mismatch')
    const concurrent={wind:wind.instant,ephemeris:sky.instant,environment:wind.revision,windResources:wind.resources}
    function counts(){
      const {calls,triangles,textures}=walk.info()
      return [calls,triangles,textures,walk.scene.children.length]
    }
    // Changing view can alter the first draw. Preserve this control separately
    // from the two frozen draws bracketing the calendar reads.
    walk.render()
    const first=counts()
    walk.render()
    const before=counts(),info=walk.info()
    const plant=s.plant('sugar-maple')
    if(plant!==s.plant('sugar-maple')||snapshot!==s.current())throw Error('Unstable samples')
    const queried=counts()
    walk.render()
    const after=counts()
    if(before.some((n,i)=>n!==queried[i]||n!==after[i]))
      throw Error('Scene changed while reading '+JSON.stringify({first,before,queried,after}))
    const gl=walk.renderer.getContext()
    return {jpg:gl.canvas.toDataURL('image/jpeg',.92),env,snapshot,info,position:walk.chase.camera.position.toArray(),
      error:gl.getError(),concurrent,first,before,queried,after,loaded:[...walk.terrain.all],failures:walk.environmentQA.trace().failures}
  })
  const name=[check,second,date,wide?'wide':'follow'].join('-')
  writeFileSync(join(out,name+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
  save(name,{check,second,...data,values})
  const {info,env,snapshot}=data
  console.log(name,info.calls,info.triangles,'loaded',data.loaded.length,'revision',snapshot.revision,values)
  assert(!info.blocked&&!info.wet&&!info.inside&&!data.error)
  assert(data.loaded.length>0&&data.loaded.every(k=>tiles.includes(k)))
  assert.deepEqual(data.failures,[])
  near(info.x,57.8);near(info.z,58.1);near(info.y,5.207);near(info.yaw,1.438);near(info.pitch,.084)
  if(wide)assert.deepEqual(data.position,[69,18,63])
  assert.equal(env.instant,instant)
  assert.equal(snapshot.instant,instant)
  assert.equal(snapshot.date,'2026-'+date)
  assert.deepEqual([env.source,env.sky,env.celsius,env.humidityPct,env.cloud,env.storm,env.precipitation,env.rateMmH,...env.wind],
    ['offline','Clear',15,60,0,false,'none',0,0,0])
}

// Use the existing map controls after the frozen acceptance takes.
async function mapPreview(page){
  await page.evaluate(()=>{walk.environmentQA.clearPins('season-check');walk.clockQA.unpin();walk.phenologyQA.clearOverrides()})
  const read=()=>page.evaluate(()=>{
    const q=walk.phenologyQA.service,now=walk.clockQA.live().now()
    return {committed:now.instant,minute:now.minuteOfDay,projected:q.current().instant,env:walk.environmentQA.current().instant,
      sugar:q.plant('sugar-maple').cover,turf:q.ground('turf')}
  })
  const before=await read()
  const select=async()=>{
    await page.keyboard.press('m')
    await page.locator('#conditions').click()
    await page.locator('#timeOfDay').press('ArrowRight')
  }
  await select()
  const preview=await read()
  assert.equal(preview.projected,before.committed+60000)
  assert.equal(preview.committed,before.committed)
  assert.equal(preview.projected,preview.env)
  await page.locator('#autoClock').click()
  await page.locator('#resume').click()
  assert.deepEqual(await read(),before)
  await select()
  await page.locator('#resume').click()
  const committed=await read()
  assert.equal(committed.committed,preview.projected)
  assert.equal(committed.projected,committed.committed)
  // The same resident and plot see a different sky, but no rain has
  // elapsed. A manual preset cannot retroactively water a lawn.
  await page.keyboard.press('m')
  await page.locator('#conditions').click()
  const presets=[]
  for(const sky of ['Rain','Clear']){
    await page.locator('#skies').getByRole('button',{name:sky,exact:true}).click()
    const env=await page.evaluate(()=>walk.environmentQA.current())
    assert.equal(env.sky,sky)
    assert.equal(env.source,'manual')
    assert.deepEqual(await read(),committed)
    presets.push([env.sky,env.precipitation,env.rateMmH])
  }
  await page.locator('#autoWeather').click()
  await page.locator('#resume').click()
  const destination=await page.evaluate(async()=>{
    if(!await walk.go(165.0124,-371.311,1.4,.16))throw Error('Engineering 7 unavailable')
    walk.update(0,true)
    return walk.info()
  })
  assert(!destination.blocked&&!destination.inside)
  assert.deepEqual(await read(),committed)
  save('map',{before,preview,committed,presets,destination})
  console.log('map',before,preview,committed,presets)
}

const scenes=[
  ['04-25','04-25','04-25','04-25w','04-25w'],
  ['05-15w','06-05','06-05','06-05'],
  ['10-15','10-15','10-15','11-10w','01-15'],
  Array(6).fill('10-15w'),
  ['08-15','08-15','08-15','08-15','08-15w','08-15w'],
  ['01-15w','04-25','06-05w','06-05w','06-05w'],
  ['10-15','10-15w'],
  ['10-15','10-15w','10-15w']
]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  const exited=once(server,'exit')
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const [i,frames] of scenes.entries()){
      if(process.argv[3]&&!process.argv.slice(3).includes(String(i+1)))continue
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
      const errors=[]
      page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
      try{
        await setup(page,url)
        for(const [second,input] of frames.entries())await record(page,i+1,second,input.slice(0,5),input.endsWith('w'))
        if(i===3)await mapPreview(page)
        await page.evaluate(()=>{
          walk.environmentQA.clearPins('season-check')
          walk.phenologyQA.clearOverrides()
          walk.clockQA.unpin()
          walk.update(0,true)
        })
        assert.deepEqual(errors,[])
      }finally{await page.close()}
    }
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM');await exited}
  }
})
