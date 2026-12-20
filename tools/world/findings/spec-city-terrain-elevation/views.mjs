// From the source root, pass a new scratch directory outside source.
// Use the same real renderer, clock, seeded fixture and poses as build-ground-surfaces.
import {withViewBuild} from '../../../build.mjs'
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'
import {lotAt} from '../../../../src/tatham-lot.ts'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'

const out=realpathSync(process.argv[2])
if((out+sep).startsWith(realpathSync('.')+sep))throw Error('Use external output')
const path=[57.8,58.1,1.438,.35],curb=[78.829,-300,-Math.PI/2,.48]
const c={seed:713,when:'2026-10-06T13:00:00-04:00',sky:'Clear',pose:path,
 fixtures:{'ground-surfaces':{}},wait:['ground-surfaces/ready']}
await withViewBuild(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const url=(await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server stopped')})]))[0].toString().match(/http:.+\//)[0]
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
  await page.addInitScript(()=>window.realNow=performance.now.bind(performance))
  await page.addInitScript(prime,c)
  await page.goto(url+'?qa',{timeout:180000})
  await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
  console.log(JSON.stringify(await page.evaluate(settle,c)))
  const probes=[[57.8,58.1],[112.4,152.5],[113.4,150.3],lotAt(8,12),lotAt(-1.3,10),
   [79.829,-300],[80.829,-300],[405.70,-320.32],[-38.75,-23.75],[91.25,-269.25]]
  for(const [name,pose] of [['Path',path],['Quad'],['Flight'],['Curb',curb],['Ring'],['Plaza',[405.7,-320.32,Math.PI/2,.43]]]){
   const row=await page.evaluate(async({name,pose,probes})=>{
    const w=walk,q=w.groundQA,g=w.terrain.ground
    if(pose){
     if(!await w.go(...pose))throw Error('Travel failed')
     w.update(0,true)
    }
    const eye=q.pose(name)
    await q.settled()
    await __take.drain()
    const gl=w.renderer.getContext(),pixel=new Uint8Array(4),times=[]
    for(let i=0;i<25;i++){
     const start=realNow()
     w.render()
     gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     if(i>=5)times.push(realNow()-start)
    }
    times.sort((a,b)=>a-b)
    const {calls,triangles}=w.renderer.info.render
    const {x,y,z,blocked,wet}=w.info()
    return {name,x,y,z,eye,blocked,wet,fov:w.chase.camera.fov,ms:[times[9],times[18]],calls,triangles,error:gl.getError(),
     state:q.flightMode(),points:pose?[[x,z],...probes].filter(([x,z])=>g.surfaces.tiles.has(Math.floor(x/256)+'_'+Math.floor(z/256))).map(([x,z])=>{
      const {hit,code,height,sound,grass}=q.probe(x,z)
      return [x,z,g.raw(x,z),g.at(x,z),height,hit?.y,hit?.part,code,sound,grass]
     }):[]}
   },{name,pose,probes})
   console.log(JSON.stringify(row))
   assert.ok(!row.blocked&&!row.wet&&!row.error)
   await page.screenshot({path:join(out,name+'.png')})
  }
  if(process.argv.includes('--walk'))for(const [x,key] of [[78.829,'w'],[80.829,'s']]){
   const start=await page.evaluate(async x=>{
    if(!await walk.go(x,-300,-Math.PI/2,.48))throw Error('Crossing start unavailable')
    walk.update(0,true)
    await walk.groundQA.settled()
    walk.groundQA.pose('Ring')
    return walk.info().y
   },x)
   const advance=steps=>page.evaluate(n=>{
    let peak=0,air=0,error=0
    const {p,terrain,groundQA:q}=walk,codes=new Set()
    for(let i=0;i<n;i++){
     walk.update(1/60)
     const {hit,code}=q.probe(p.x,p.z)
     if(!hit)throw Error('Missing contact')
     codes.add(code)
     peak=Math.max(peak,p.y-terrain.ground.at(p.x,p.z))
     error=Math.max(error,Math.abs(hit.y-p.y))
     if(!p.grounded)air++
    }
    return {x:p.x,y:p.y,z:p.z,peak,air,error,codes:[...codes]}
   },steps)
   let held
   await page.keyboard.down(key)
   try{held=await advance(90)}finally{await page.keyboard.up(key)}
   const end=await advance(30)
   console.log(JSON.stringify({key,x,start,held,end}))
   assert.ok(!held.air&&!end.air&&Math.max(held.error,end.error)<.001)
   assert.ok(Math.abs(end.x-(key==='w'?81.670444:77.987556))<.01)
  }
  if(process.argv.includes('--edges'))for(const reverse of [false,true]){
   console.log(JSON.stringify({reverse,...await page.evaluate(r=>walk.groundQA.scan(r),reverse)}))
  }
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')))
  await page.close()
  assert.deepEqual(errors,[])
 }finally{
  try{await browser?.close()}finally{if(server.exitCode===null){server.kill('SIGTERM');await once(server,'exit')}}
 }
})
