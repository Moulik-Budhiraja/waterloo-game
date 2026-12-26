// Read-only camera and calendar baseline. Adapted from the red and Freeman maple setup.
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
const pose=[-922.2,613.58,0,-.18]
const x=-924.2,z=608.58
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
async function take(page,date,view){
  const instant=Date.parse('2026-'+date+'T12:00:00'+(date.startsWith('01')||date.startsWith('11')?'-05:00':'-04:00'))
  const {png,...data}=await page.evaluate(({instant,view,x,z})=>{
    walk.clockQA.pin(instant,undefined)
    walk.environmentQA.replacePins('season-check',{wind:[0,0],celsius:15,humidityPct:60,
      sky:'Clear',precipitation:'none',rateMmH:0,cloud:0,storm:false})
    walk.update(0,true)
    const cam=walk.chase.camera
    const t=[...walk.woods.grid.around(x,z,10)].find(r=>r.x===x&&r.z===z)
    if(!t)throw Error('Missing legacy anchor')
    const {row,h,y,sx,sz,variant,turn,type}=t
    const cameras={wide:[x,y+16,z+22,.5],nut:[x,y+.45,z+1.35,.68],high:[x,545,z,Math.PI/2],ring:[x,y+1.3,z+.8,0]}
    if(view!=='follow'){
      const [a,b,c,pitch]=cameras[view]
      cam.position.set(a,b,c)
      cam.rotation.set(-pitch,0,0,'YXZ')
      cam.updateMatrixWorld(true)
      walk.gfx.sky.position.copy(cam.position)
      walk.woods.update(cam.position.x,cam.position.z,cam)
      walk.atmosphere.view(walk.renderer,cam,true)
    }
    walk.render()
    walk.render()
    const {calls,triangles}=walk.renderer.info.render
    const s=walk.phenologyQA.service
    const profiles=['red-oak','pin-oak','northern-pin-oak','scarlet-oak','black-oak','shumard-oak'].map(k=>s.plant(k))
    const gl=walk.renderer.getContext()
    return {png:gl.canvas.toDataURL(),calls,triangles,info:walk.info(),env:walk.environmentQA.current(),
      snapshot:s.current(),profiles,position:cam.position.toArray(),fov:cam.fov,error:gl.getError(),
      anchor:{row,h,y,sx,sz,variant,turn,type},ground:walk.plan.terrain.at(x,z+.8),
      juvenile:s.plant('red-oak',s.current(),{juvenile:true}).seedAvailable}
  },{instant,view,x,z})
  const name=date+'-'+view
  writeFileSync(join(out,name+'.png'),Buffer.from(png.split(',')[1],'base64'))
  writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2))
  const {info,env,snapshot,profiles,calls,triangles}=data
  const {cover,K,D,seeds}=profiles[0]
  console.log(name,calls,triangles,data.position,info.y,data.fov,{cover,K,D,seeds})
  if(view==='ring')console.log(data.anchor,data.ground)
  assert(!info.blocked&&!info.wet&&!info.inside&&!data.error&&!data.juvenile)
  assert(Math.hypot(info.x-pose[0],info.z-pose[1])<.001)
  assert.equal(env.instant,instant)
  assert.equal(snapshot.instant,instant)
  assert(profiles.every(p=>p.cover===cover&&p.K===K&&p.D===D&&p.seeds[0]===seeds[0]))
  assert.deepEqual([env.sky,env.celsius,env.humidityPct,env.cloud,env.storm,env.precipitation,env.rateMmH,...env.wind],
    ['Clear',15,60,0,false,'none',0,0,0])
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
    page.on('console',m=>{if(m.type()==='error')console.error('Game console:',m.text().slice(0,300))})
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    await setup(page,url)
    for(const day of ['10-25','10-05','10-12','11-10','01-15','05-15','07-15']){
      for(const view of ['follow','wide','nut','ring','high'])await take(page,day,view)
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill('SIGTERM');await exited}
  }
})
