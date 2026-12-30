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
const pose=[299,687,0,-.23]
const target=[297.36,681.21]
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
      if(wide==='crown'){
        cam.position.set(target[0],walk.plan.terrain.at(...target)+7,target[1]+3)
        cam.rotation.set(0,0,0,'YXZ')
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
    const keys=['tulip-tree','columnar-tulip-tree']
    const profiles=keys.map(k=>s.plant(k))
    const gl=walk.renderer.getContext()
    const anchor=walk.plan.terrain.at(target[0],target[1])
    const stem=[...walk.woods.grid.around(...target,1)].find(t=>t.x===target[0]&&t.z===target[1])
    const {h,row,sx,sz,turn,variant,type}=stem
    const people=walk.crowd.selected.map(({id,x,y,z,a,action,route})=>[id,x,y,z,a,action,route?.tag,route?.phase,route?.time])
    const traffic=walk.traffic.visible.map(({id,x,z,segment,s,velocity})=>[id,x,z,segment,s,velocity])
    return {jpg:gl.canvas.toDataURL('image/jpeg',.94),info:walk.info(),angles:cam.rotation.toArray(),env:walk.environmentQA.current(),
      people,traffic,stem:{h,row,sx,sz,turn,variant,type},snapshot:s.current(),profiles,position:cam.position.toArray(),fov:cam.fov,anchor,error:gl.getError()}
  },{instant,wide,target,march,wind})
  const name=date+(march?'-march'+march:wind?'-wind'+wind:'')+(typeof wide==='number'?'-over-'+wide:wide?'-'+wide:'-follow')
  writeFileSync(join(out,name+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
  writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2))
  const {info,env,snapshot,profiles}=data
  console.log(name,info.calls,info.triangles,data.position,info.y,data.anchor,data.fov,profiles[0].cover,profiles[0].flower,profiles[0].K)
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
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    page.on('pageerror',e=>errors.push(String(e)))
    await setup(page,url)
    for(const day of ['06-13','06-06','06-10','06-16','06-20','10-15','11-20','01-15']){
      for(const wide of [false,30])await take(page,day,wide)
    }
    for(const [march,wind] of [[2,0],[-2,0],[0,5]]){
      for(const wide of [false,30])await take(page,'06-13',wide,march,wind)
    }
    for(const view of ['bark','crown',100,545])await take(page,'06-13',view)
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM');await exited}
  }
})
