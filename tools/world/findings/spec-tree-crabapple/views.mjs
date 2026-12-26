// Adapted from the ornamental pear setup. Replays the existing game only. Use a new absolute sibling directory for each take.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
const wall=Date.UTC(2026,6,15,20)
const park=[1000.92,255.44,0,-.18],walkway=[603.03,1068.8,0,.21]
let pose=park,target=[998.92,250.44]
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
  },null,{timeout:90000})
  await page.evaluate(async pose=>{
    walk.controls.clear()
    await document.fonts.ready
    walk.clockQA.live()
  })
  await travel(page)
}
async function travel(page){
  await page.evaluate(async pose=>{
    await walk.streaming.drain()
    if(!await walk.go(...pose))throw Error('Travel failed')
    await walk.terrain.loadStart(pose[0],pose[1],410)
    await walk.streaming.drain()
    while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
    walk.phenologyQA.setDepartures(0,0)
  },pose)
}
async function take(page,date,wide,march=0,wind=0){
  const instant=Date.UTC(2026,Number(date.slice(0,2))-1,Number(date.slice(3)),date==='01-15'||date.startsWith('11-')?17:16)
  const {jpg,...data}=await page.evaluate(({instant,wide,target,march,wind})=>{
    walk.phenologyQA.setDepartures(march,0)
    walk.clockQA.pin(instant,undefined)
    walk.environmentQA.replacePins('season-check',{wind:[wind,0],celsius:15,humidityPct:60,
      sky:'Clear',precipitation:'none',rateMmH:0,cloud:0,storm:false})
    walk.update(0,true)
    const cam=walk.chase.camera
    if(wide){
      if(wide==='patch'){
        cam.position.set(target[0],walk.plan.terrain.finished(...target)+.4,target[1])
        cam.rotation.set(-Math.PI/2,0,0,'YXZ')
      }else if(wide==='bark'){
        cam.position.set(target[0],walk.plan.terrain.at(target[0],target[1])+1.3,target[1]+1)
        cam.rotation.set(0,0,0,'YXZ')
      }else{
        cam.position.set(target[0],wide,target[1])
        cam.rotation.set(-Math.PI/2,0,0,'YXZ')
      }
      cam.updateMatrixWorld(true)
      walk.gfx.sky.position.copy(cam.position)
      walk.woods.update(cam.position.x,cam.position.z,cam)
      walk.atmosphere.view(walk.renderer,cam,true)
    }
    walk.render()
    walk.render()
    const s=walk.phenologyQA.service
    const keys=['crabapple','harvest-gold','prairifire','paradise-apple']
    const profiles=keys.map(k=>s.plant(k))
    const gl=walk.renderer.getContext()
    const anchor=walk.plan.terrain.at(target[0],target[1])
    const terrain=walk.plan.terrain
    const surface=[]
    for(let z=-2;z<=2;z+=.5){
      const row=[]
      for(let x=-2;x<=2;x+=.5)row.push(terrain.surface(target[0]+x,target[1]+z))
      surface.push(row)
    }
    const support=terrain.surfaces?.groundAt(...target)??null
    return {surface,support,jpg:gl.canvas.toDataURL('image/jpeg',.94),info:walk.info(),angles:cam.rotation.toArray(),env:walk.environmentQA.current(),
      snapshot:s.current(),profiles,position:cam.position.toArray(),fov:cam.fov,anchor,error:gl.getError()}
  },{instant,wide,target,march,wind})
  const name=(pose===park?'park-':'walk-')+date+(march?'-march'+march:wind?'-wind'+wind:'')+(typeof wide==='number'?'-over-'+wide:wide?'-'+wide:'-follow')
  writeFileSync(join(out,name+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
  writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2))
  const {info,env,snapshot,profiles}=data
  console.log(name,info.calls,info.triangles,data.position,info.y,data.anchor,data.fov,profiles[0].cover,profiles[0].flower,profiles[0].seeds[0])
  assert(!info.blocked&&!info.wet&&!info.inside&&!data.error)
  assert(Math.hypot(info.x-pose[0],info.z-pose[1])<.001)
  assert.equal(env.instant,instant)
  assert.equal(snapshot.instant,instant)
  assert.deepEqual([env.sky,env.celsius,env.humidityPct,env.cloud,env.storm,env.precipitation,env.rateMmH,...env.wind],
    ['Clear',15,60,0,false,'none',0,wind,0])
}
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  const exited=once(server,'exit')
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',
      ...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    await setup(page,url)
    for(const day of ['05-18','05-25','10-25','10-26','10-28','10-29','11-02','11-09','01-15']){
      for(const wide of [false,30])await take(page,day,wide)
    }
    for(const [march,wind] of [[2,0],[-2,0]]){
      for(const wide of [false,30])await take(page,'05-18',wide,march,wind)
    }
    for(const wide of [false,30])await take(page,'05-18',wide,0,20)
    for(const view of ['bark',545])await take(page,'05-18',view)
    pose=walkway
    target=[601.03,1063.8]
    await travel(page)
    for(const day of ['10-25','10-26','10-28','10-29','11-02','11-09']){
      for(const view of [false,30,'patch'])await take(page,day,view)
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM');await exited}
  }
})
