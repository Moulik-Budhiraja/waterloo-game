// From source, supply a new output directory outside the tree and a staged game directory.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {appendFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {load} from '../../wishlist.mjs'
import {sunlight,aerosol} from '../../../../src/things/sky-and-atmosphere/optics.ts'
import {azimuth,altitude,sunDirection,rad} from '../../../../src/things/sun-moon-ephemeris/orbits.ts'

const out=resolve(process.argv[2]),root=resolve(process.argv[3])
if(out===process.cwd()||out.startsWith(process.cwd()+sep))throw Error('Choose a sibling output directory')
mkdirSync(out)
const map=JSON.parse(readFileSync('public/assets/campus.json','utf8')),items=load()
const roads=map.drives.filter(d=>d.name==='University Avenue West')
console.log({date:map.date,tiles:new Set(map.tiles).size,roads:roads.length,items:items.length,
  dependants:items.filter(v=>v.deps.includes('sun-glare-and-god-rays')).map(v=>v.id)})
const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
  env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try{
  const [line]=await once(server.stdout,'data')
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist']})
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
  page.on('pageerror',e=>console.error(e.message))
  const start=Date.parse('2026-10-06T17:30:00-04:00')
  await page.clock.setFixedTime(start)
  await page.route('**/conditions',r=>r.fulfill({json:{clock:start,report:null}}))
  await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
  await page.addInitScript(()=>{
    let s=17
    window.__take={seed:s}
    Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:1050}))
    const watcher=new MutationObserver(()=>{
      if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watcher.disconnect()}
    })
    watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
  })
  await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
  await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
    +getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
  await page.evaluate(async()=>{
    await document.fonts.ready
    walk.controls.clear()
    const info=walk.renderer.info,reset=info.reset.bind(info)
    let calls=0,triangles=0
    info.reset=()=>{calls+=info.render.calls;triangles+=info.render.triangles;reset()}
    window.draw=()=>{reset();calls=triangles=0;walk.render();return {calls:calls+info.render.calls,triangles:triangles+info.render.triangles}}
  })
  for(const [name,pose,when,wide,snow=0,visibility=30000] of scenes()){
    if(process.argv[4]&&!process.argv.slice(4).includes(name))continue
    const instant=Date.parse(when),[x,z]=pose
    const dir=sunDirection(instant,(43.47-z/111110)*rad,-80.542+x/80920)
    console.log(name,when,azimuth(dir),altitude(dir[1]))
    const info=await page.evaluate(async({pose,instant,snow,visibility})=>{
      const {environmentQA:e,clockQA:k,skyQA:q}=walk
      q.dispose();e.release()
      k.pin(instant,'Clear')
      e.capture({sky:'Clear',cloud:0,storm:false,precipitation:'none',rateMmH:0,snowDepthM:snow,wetness:0,wind:[0,0],visibilityM:visibility})
      e.refresh()
      if(!await walk.go(...pose))throw Error('Invalid teleport')
      await walk.streaming.drain()
      walk.update(0,true)
      q.reset()
      await q.settled()
      const c=walk.chase.camera,{x,y,z,blocked}=walk.info(),v=e.current()
      const {sun,direct}=q.service.frame(c)
      return {x,y,z,blocked,eye:c.position.toArray(),rot:c.rotation.toArray(),fov:c.fov,
        instant:new Date(v.instant).toISOString(),sky:v.sky,cloud:v.cloud,visibility:v.visibilityM,snow:v.snowDepthM,
        sun,direct,parts:walk.arch.skyline.parts.length}
    },{pose,instant,snow,visibility})
    console.log(JSON.stringify(info))
    const T=sunlight(info.eye[1],dir[1],aerosol(visibility))
    assert(!info.blocked&&info.fov===55&&Date.parse(info.instant)===instant)
    assert(info.sky==='Clear'&&info.cloud===0&&info.snow===snow&&info.visibility===visibility)
    assert(dir.every((v,i)=>Math.abs(v-info.sun[i])<1e-6&&Math.abs(T[i]-info.direct[i])<1e-6))
    const rows=[]
    for(const label of ['near','wide',...Array.from({length:['night','cross','east','flight','fog'].includes(name)?0:25},(_,i)=>i)]){
      const view=label==='near'?'near':label==='wide'?wide:[...wide.slice(0,3),wide[3]+(label-12)*.08,wide[4]]
      const {data,...row}=await page.evaluate(async({view,label})=>{
        const q=walk.skyQA,eye=q.pose(view)
        await q.settled()
        const gl=walk.renderer.getContext(),pixel=new Uint8Array(4),times=[]
        const c=q.camera,f=c.getWorldDirection(c.position.clone()),d=q.service.frame(c).sun
        const separation=Math.acos(Math.max(-1,Math.min(1,f.x*d[0]+f.y*d[1]+f.z*d[2])))*180/Math.PI
        const still=typeof label==='string'
        let counts
        for(let i=0;i<(still?13:1);i++){
          const t=performance.now()
          counts=draw()
          gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          if(i>=3)times.push(performance.now()-t)
        }
        times.sort((a,b)=>a-b)
        const data=gl.canvas.toDataURL(still?'image/png':'image/jpeg',.95).split(',')[1]
        return {label,eye,separation,...counts,median:times[4],p90:times[8],pixel:[...pixel],
          error:gl.getError(),data}
      },{view,label})
      if(typeof label==='string'){
        console.log(row)
        writeFileSync(resolve(out,name+'-'+label+'.png'),Buffer.from(data,'base64'))
      }else appendFileSync(resolve(out,name+'-30fps.mjpeg'),Buffer.from(data,'base64'))
      assert.equal(row.error,0)
      rows.push(row)
    }
    writeFileSync(resolve(out,name+'.json'),JSON.stringify({name,pose,when,wide,info,rows},null,2)+'\n')
    if(name==='flight'){
      await page.emulateMedia({reducedMotion:'no-preference'})
      await page.evaluate(async instant=>{
        walk.skyQA.dispose()
        walk.clockQA.pin(instant,'Clear')
        walk.update(0,true)
        window.destination={x:165.0124,z:-371.311,yaw:-1.2,pitch:-.18,label:'Engineering'}
        window.gate=walk.skyQA.gate()
        window.trip=walk.travel(0,destination)
        await Promise.race([gate.ready,trip.then(()=>{throw Error('Missing hold')})])
      },instant)
      console.log('hold',await page.evaluate(()=>[walk.chase.camera.position.toArray(),walk.environmentQA.current().instant]))
      await page.screenshot({path:resolve(out,'held.png')})
      console.log('land',await page.evaluate(async()=>{
        gate.open()
        await trip
        await walk.streaming.drain()
        walk.update(0,true)
        walk.render()
        return [walk.p.x,walk.p.y,walk.p.z,walk.environmentQA.current().instant,document.body.classList.contains('flying')]
      }))
      await page.screenshot({path:resolve(out,'land.png')})
      for(const trial of ['cancel','reduced']){
        await page.emulateMedia({reducedMotion:trial==='reduced'?'reduce':'no-preference'})
        const result=await page.evaluate(async({trial,pose,instant})=>{
          walk.clockQA.pin(instant,'Clear')
          if(!await walk.go(...pose))throw Error('Missing departure')
          walk.update(0,true)
          const hold=trial==='cancel'?walk.skyQA.gate():null
          const pending=walk.travel(0,destination)
          if(window.late){late();delete window.late}
          if(hold){
            await Promise.race([hold.ready,pending.then(()=>{throw Error('Missed gate')})])
            window.late=hold.open
            const a=walk.controls.activity
            if(!a.cancel(a.read().action.token,'Interrupted'))throw Error('Missed cancellation')
          }
          await pending
          return [walk.p.x,walk.p.y,walk.p.z,document.body.classList.contains('flying')]
        },{trial,pose,instant})
        console.log(trial,result)
        assert.equal(result[3],false)
      }
    }
  }
}finally{
  try{await browser?.close()}finally{server.kill()}
}

function scenes(){
  const align=[]
  for(const road of roads)for(let i=0;i<road.p.length;i++){
    const [x,z]=road.p[i]
    if(Math.hypot(x+21.24,z-30.51)>1175)continue
    for(let j=i+1;j<road.p.length;j++){
      const [u,v]=road.p[j],dx=x-u,dz=z-v,d=Math.hypot(dx,dz)
      if(d<42)continue
      if(Math.abs(dx)>Math.abs(dz))align.push({x,z,u,v,d,yaw:Math.atan2(dx,dz)})
      break
    }
  }
  const choices=[]
  for(const a of align){
    if(a.yaw<0)continue
    for(let month=1;month<=12;month++)for(let day=4;day<=25;day+=7){
      for(let minute=16*60;minute<=18*60+30;minute+=3){
        const offset=month>=4&&month<=10?4:5
        if(month===3||month===11)continue
        const t=Date.UTC(2026,month-1,day,offset,minute)
        const s=sunDirection(t,(43.47-a.z/111110)*rad,-80.542+a.x/80920)
        const error=Math.abs(Math.atan2(-s[0],-s[2])-a.yaw)+Math.abs(Math.asin(s[1])-.1)
        if(!choices.length||choices[0].error>error)choices[0]={...a,error,t}
      }
    }
  }
  assert.equal(choices.length,1,'Missing westbound drive')
  const aligned=choices.map(({x,z,u,v,yaw,t,error})=>{
    console.log('road chord',x,z,u,v,yaw,error)
    return ['avenue',[x,z,yaw,-.1],new Date(t).toISOString(),[x,32,z,yaw,-.1]]
  })
  return [
    ...aligned,
    ['clear',[165.0124,-371.311,-1.2,-.18],'2026-06-21T07:00:00-04:00',[164.31,8,-369.23,-1.2,-.2055]],
    ['fog',[165.0124,-371.311,-1.2,-.18],'2026-06-21T07:00:00-04:00',[164.31,8,-369.23,-1.2,-.2055],0,150],
    ['west',[300,-39.592,1.919,-.09],'2026-02-20T17:25:00-05:00',[300,74,-39.592,1.919,-.09]],
    ['east',[300,-39.592,-1.7413,-.04645],'2026-10-06T07:45:00-04:00',[300,74,-39.592,-1.7413,-.04645]],
    ['cross',[300,-39.592,2.755,-.08],'2026-02-20T17:25:00-05:00',[300,18,-39.592,2.755,.16]],
    ['crown',[165.0124,-371.311,-1.2,-.18],'2026-06-21T07:00:00-04:00',[164.31,8,-369.23,-1.2,-.2055],0,1500],
    ['glass',[161.7463,-362.6071,-2.645226,-.04],'2026-06-21T07:00:00-04:00',[151,24,-383,-2.581,.194]],
    ['snow',[280.32,-101.35,.67,.16],'2026-12-21T12:20:00-05:00',[293,20,-86,.68,.53],.05],
    ['night',[300,-39.592,2.755,-.08],'2026-02-20T22:00:00-05:00',[300,18,-39.592,2.755,.16]],
    ...aligned.map(row=>['flight',...row.slice(1)])
  ]
}
