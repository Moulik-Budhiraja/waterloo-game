import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,sep} from 'node:path'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

// Run with Node 24 from the pre-change source. Pass a fresh directory outside it.
// A real staged build serves the streamed world and the normal QA controls.
assert(process.argv[2],'Pass a fresh output directory outside source')
const dir=resolve(process.argv[2])
assert(dir!==process.cwd()&&!dir.startsWith(process.cwd()+sep))
mkdirSync(dir,{recursive:true})
const output=realpathSync(dir)
assert(output!==process.cwd()&&!output.startsWith(process.cwd()+sep))
const utc='2026-10-06T17:00:00Z'
function savePair(name,chase,wide){
  for(const [suffix,shot] of [['',chase],['-wide',wide]]){
    const bytes=Buffer.from(shot.split(',')[1],'base64')
    writeFileSync(resolve(output,name+suffix+'.jpg'),bytes,{flag:'wx'})
  }
}
await withViewBuild(output,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  const [line]=await once(server.stdout,'data')
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
  browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
  const page=await browser.newPage({hasTouch:true,viewport:{width:1152,height:720}})
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  await page.clock.setFixedTime(new Date(utc))
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
  await page.addInitScript(()=>{
    let s=12345
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
  })
  await page.goto(url)
  await page.waitForFunction(()=>{
    if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
    return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
      +getComputedStyle(document.querySelector('#loading')).opacity===0
  },null,{timeout:90000})
  await page.evaluate(utc=>{walk.freeze();walk.clockQA.pin(Date.parse(utc),'Clear');walk.waterloo.set({minute:780,sky:'Clear'});walk.chase.distance=2.7},utc)
  const advance=async(n=5)=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/30);walk.render()},n)
  const go=async(x,z,a,p=.14)=>{
    await page.evaluate(async v=>{
      if(!await walk.go(...v))throw Error('Travel failed')
      walk.chase.place(v[2],v[3])
      walk.update(0,true)
    },[x,z,a,p])
    await advance()
  }
  const press=async()=>{await page.keyboard.down('e');await advance(2);await page.keyboard.up('e');await advance(28)}
  async function snap(name,wide,target,measure=false){
    const {a,b,...info}=await page.evaluate(async({wide,target,measure})=>{
      const {p,chase,renderer,waterloo,rooms,arch,plan}=walk
      if(rooms.active)await rooms.active.ready
      const c=chase.camera,copy=c.clone()
      const shot=()=>{walk.render();return renderer.domElement.toDataURL('image/jpeg',.9)}
      const a=shot(),info=walk.info(),pose=c.position.toArray()
      let costs=[]
      if(measure){
        // Frozen render submission time, including driver stalls, no readback.
        for(let i=0;i<35;i++){
          const t=performance.now()
          walk.render()
          if(i>=5)costs.push(performance.now()-t)
        }
        costs.sort((a,b)=>a-b)
        costs=[costs[14],costs[28]]
      }
      try{
        c.position.set(...wide);c.lookAt(...target);c.updateMatrixWorld(true)
        return {a,b:shot(),info,pose,costs,id:rooms.active?.l.b.id,level:rooms.active?.level,
          minute:waterloo.value.minute,sky:waterloo.value.sky,
          panels:arch.live.get(plan.layouts.find(l=>l.b.id===565144326))?.panels.length,
          action:document.querySelector('#act').innerText,message:walk.city.message}
      }finally{c.copy(copy);c.updateMatrixWorld(true)}
    },{wide,target,measure})
    console.log(name,JSON.stringify(info))
    assert.equal(info.minute,780)
    assert.equal(info.sky,'Clear')
    savePair(name,a,b)
    return info
  }
  const hold=async n=>{await page.keyboard.down('w');await advance(n);await page.keyboard.up('w');await advance(6)}
  const lester=name=>snap(name,[454,16,-687],[464.1313,12.85,-689.8506],name==='lester')
  await go(460.12253,-687.80615,-1.099172,.14)
  await lester('lester')
  await snap('flight',[454,85,-687],[464.1313,12.85,-689.8506])
  await hold(72);await press()
  const threshold=await lester('threshold')
  assert.equal(threshold.id,undefined)
  assert.equal(threshold.panels,0)
  // Stage an observer on a known floor. This does not prove entry from outside.
  const interior=async(id,u,v,turn,eye,aim,name)=>{
    const {wide,target}=await page.evaluate(async({id,u,v,turn,eye,aim})=>{
      const w=walk,l=w.plan.layouts.find(l=>l.b.id===id)
      const yaw=l.yaw+turn
      await w.go(...l.origin,yaw,.12)
      const r=w.rooms.load(l,1)
      await r.ready
      w.rooms.enter(r)
      w.p.teleport(...place([u,0,v]),yaw)
      function place([a,h,b]){
        const [x,z]=r.world(a,b)
        return [x,r.y+h,z]
      }
      w.chase.place(yaw,.12);w.update(0,true)
      return {wide:place(eye),target:place(aim)}
    },{id,u,v,turn,eye,aim})
    await advance()
    const state=await snap(name,wide,target)
    assert.equal(state.id,id)
    assert.equal(state.level,1)
    assert.equal(state.info.blocked,false)
  }
  await interior(270412928,40.714,-2.1,-Math.PI,[46,2.68,-4.3],[40.714,1.4,.848],'desk')
  await interior(2100256003,.35,1.5,Math.PI/2,[1.9,2.75,4.7],[-2.62,1.2,1.56],'shop')
  await go(593.04,-845.23,1.9917,-.14)
  await snap('albert',[621,44,-867],[560,21,-820])
  assert.deepEqual(errors,[])
 }finally{
   try{await browser?.close()}finally{server.kill()}
 }
})
