// Run from source with Node 24 and a fresh sibling folder. No hedge art is added.
import {withViewBuild} from '../../../build.mjs'
import {load} from '../../wishlist.mjs'
import {project} from '../../../things/placement-data/geometry.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,dirname,join} from 'node:path'
import assert from 'node:assert/strict'

const data=JSON.parse(readFileSync('public/assets/campus.json'))
const runs=data.streets.filter(r=>r.type==='hedge')
const length=({p})=>p.slice(1).reduce((n,[x,z],i)=>n+Math.hypot(x-p[i][0],z-p[i][1]),0)
console.log(data.date,runs.map(r=>[r.p[0],r.w,length(r),Object.keys(r)]))
console.log('lines, metres, species fields, shrubs',runs.length,runs.reduce((n,r)=>n+length(r),0),
  runs.filter(r=>'species' in r).length,data.props.filter(p=>p[2]==='shrub').length)
console.log('readers',load().filter(i=>i.deps.includes('cedar-hedges')).map(i=>i.id))
for(const [u,v] of [[195,200],[216,205]]){
  const pt=[538085+u/10,4813795-v/10]
  console.log('Hazel',u,v,pt,project(pt,'EPSG:26917').map(n=>n/100))
}
console.log('spacing',Math.hypot(21,5)/10)
const stations=Array.from({length:8},(_,i)=>45+90*i)
for(const [lo,hi] of [[270,450],[269,451]]){
  console.log('gate cm',lo,hi,stations.filter(d=>d+45<=lo||d-45>=hi))
}
if(!process.argv[2])process.exit(0)
const out=resolve(process.argv[2])
assert.equal(dirname(out),dirname(process.cwd()))
mkdirSync(out)
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto'})
    page.setDefaultTimeout(90000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
    const epoch=Date.UTC(2026,6,16,16)
    await page.clock.setFixedTime(new Date(epoch))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(()=>{
      let seed=17
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{window.walk?.freeze();f(t)})
    })
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0)
    await page.evaluate(async()=>{
      walk.freeze()
      walk.controls.clear()
      await document.fonts.ready
      walk.phenologyQA.setDepartures(0,0)
      walk.phenologyQA.setWater(20)
    })
    for(const [name,date,depth] of [
      ['summer',epoch,0],['may',Date.UTC(2026,4,15,16),0],
      ['bare',Date.UTC(2026,0,16,17),0],['half',Date.UTC(2026,0,16,17),.1],
      ['loaded',Date.UTC(2026,0,16,17),.2],['thaw',Date.UTC(2026,3,1,16),0]
    ]){
      const state=await page.evaluate(async({date,depth,name})=>{
        const w=walk
        w.clockQA.pin(date,undefined)
        w.environmentQA.replacePins('cedar-check',{wind:[0,0],sky:'Clear',precipitation:'none',rateMmH:0,
          celsius:new Date(date).getUTCMonth()===0?-5:15,humidityPct:60,wetness:0,ice:0,snowDepthM:depth,cloud:0,storm:false})
        if(name==='summer'&&!await w.go(1071,-652,Math.PI/2,.10))throw Error('Arrival failed')
        await w.streaming.drain()
        w.update(0,true)
        await Promise.all([...w.gfx.lights.maps.values()].map(m=>m.ready))
        await Promise.all([...w.terrain.pending.values()])
        await w.groundQA?.settled()
        w.update(0,true)
        const e=w.environmentQA.current(),{x,y,z,inside,wet,blocked}=w.info()
        if(inside||wet||blocked||Math.hypot(x-1071,z+652)>.001||e.instant!==date||e.sky!=='Clear'||e.snowDepthM!==depth)throw Error(JSON.stringify({e,x,y,z,inside,wet,blocked}))
        const calendar=w.phenologyQA.service
        const {G,cover,K,D,leaf}=calendar.plant('eastern-white-cedar')
        const g=w.terrain.ground
        const sites=Array.from({length:8},(_,i)=>{
          const q=-655.15+i*.9,h=g.finished(1066,q)
          return [q,h,g.surface(1066,q),w.phys.blocked(1066,h+.14,q,.45,2.4)]
        })
        const coverCells={}
        for(let i=0;i<4;i++)for(let j=0;j<16;j++){
          const code=g.surface(1065.25+i*.5,-655.75+j*.5)
          coverCells[code]=(coverCells[code]??0)+1
        }
        return {x,y,z,sky:e.sky,date:e.instant,depth:e.snowDepthM,wind:e.wind,G,cover,K,D,leaf,
          ...(name==='summer'?{sites,coverCells}:{})}
      },{date,depth,name})
      console.log(name,JSON.stringify(state))
      for(const view of ['player','wide','close','high']){
        const {image,...stats}=await page.evaluate(({view,measure})=>{
          const w=walk,c=w.chase.camera,original=c.clone()
          try{
            if(view==='wide'){c.position.set(1082,14,-645);c.lookAt(1066,3,-652)}
            if(view==='close'){c.position.set(1067.4,3,-654.25);c.lookAt(1066,3,-654.25)}
            if(view==='high'){c.position.set(1066,545,-652);c.rotation.set(-Math.PI/2,0,0,'YXZ')}
            c.updateMatrixWorld(true)
            w.render()
            const {calls,triangles}=w.info()
            const gl=w.renderer.getContext(),px=new Uint8Array(4),samples=[]
            if(measure)for(let i=0;i<35;i++){
              const t=performance.now()
              w.render()
              gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
              if(i>=5)samples.push(performance.now()-t)
            }
            samples.sort((a,b)=>a-b)
            return {eye:c.position.toArray(),fov:c.fov,calls,triangles,median:samples[14],p95:samples[28],
              size:[gl.drawingBufferWidth,gl.drawingBufferHeight],error:gl.getError(),image:w.renderer.domElement.toDataURL('image/png')}
          }finally{c.copy(original);c.updateMatrixWorld(true)}
        },{view,measure:view==='player'&&name==='summer'})
        console.log(name,view,JSON.stringify(stats))
        assert.equal(stats.error,0)
        writeFileSync(join(out,name+'-'+view+'.png'),Buffer.from(image.split(',')[1],'base64'))
      }
    }
    // Observe the real map transition from the last (April) setup.
    await page.emulateMedia({reducedMotion:'no-preference'})
    const result=await page.evaluate(async()=>{
      const {renderer,chase}=walk,draw=renderer.render
      let peak
      renderer.render=function(scene,cam){
        const result=draw.call(this,scene,cam)
        if(cam===chase.camera&&cam.position.y===545&&!peak){
          peak={eye:cam.position.toArray(),rotation:cam.quaternion.toArray()}
        }
        return result
      }
      try{
        await walk.travel(-1,{x:-727,z:-688,yaw:0,pitch:-.18,label:'QA'})
        return {peak,arrival:walk.info(),eye:chase.camera.position.toArray()}
      }finally{renderer.render=draw}
    })
    console.log('flight',JSON.stringify(result))
    assert.equal(result.peak?.eye[1],545)
    assert.ok(Math.hypot(result.arrival.x+727,result.arrival.z+688)<.1)
    await page.screenshot({path:join(out,'arrival.png')})
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})
