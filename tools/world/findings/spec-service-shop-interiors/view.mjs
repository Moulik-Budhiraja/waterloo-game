// Run from the claimed source with Node 24 and a separate output directory.
// Use the same build and deterministic launch as the equipment probe.
import {withViewBuild} from '../../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

import {where,interior} from '../../../../tests/world.mjs'
import {approaches} from '../../../../tests/activity.mjs'
const candidates=approaches(interior(where(555850423))).find(row=>row.point.label==='Print a test page').positions
const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chromium',timeout:90000,args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    const clock=Date.parse('2026-10-06T17:00:00Z')
    await page.clock.setFixedTime(new Date(clock))
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null,stale:false}}))
    await page.addInitScript(()=>{
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({minute:780,sky:'Clear'}))
      const obs=new MutationObserver(()=>{
        if(document.body?.classList.contains('ready')&&window.walk){walk.freeze();obs.disconnect()}
      })
      obs.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    await page.goto(url,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(async()=>{walk.freeze();await document.fonts.ready;walk.waterloo.set({sky:'Clear',minute:780})})
    const log={}
    for(const [key,id,pose,name] of [
      ['print',555850423,[486.566916,-292.581440,2.049697,.14],'Printed page'],
      ['phone',2100280103,[522.537539,-584.891564,-1.051539,.14],'Ringing phone'],
      ['parcel',2100256003,[391.956816,-405.703127,-1.069458,.14],'Shipping label']
    ]){
      const tried=await page.evaluate(async({id,pose,candidates})=>{
        const w=walk
        if(!await w.go(...pose))throw Error('Travel failed')
        const r=w.rooms.active
        if(r?.l.b.id!==id)throw Error(JSON.stringify(w.info()))
        await r.ready
        w.chase.distance=2.7
        w.chase.place(pose[2],pose[3])
        w.update(0,true)
        if(id===555850423){
          for(const [i,[u,v,yaw,pitch]] of candidates.entries()){
            const [x,z]=r.world(u,v)
            w.p.teleport(x,r.y,z,yaw);w.chase.place(yaw,pitch)
            w.update(0,true);w.update(0,true)
            if(!w.info().blocked&&w.controls.arbitration.service.current().interact?.label==='Print a test page')return i+1
          }
          w.p.teleport(pose[0],r.y,pose[1],pose[2]);w.chase.place(pose[2],pose[3])
          w.update(0,true);w.update(0,true)
          return candidates.length
        }
      },{id,pose,candidates})
      const entry=log[key]={tried}
      for(const wide of [false,true]){
        const {data,...result}=await page.evaluate(wide=>{
          const w=walk,c=w.chase.camera,saved=c.clone(),r=w.rooms.active
          if(wide){
            const [x,z]=r.world(-1.85,3.8),[a,b]=r.world(0,-1.4)
            c.fov=70;c.updateProjectionMatrix()
            c.position.set(x,r.y+2.65,z);c.lookAt(a,r.y+1.25,b);c.updateMatrixWorld()
          }
          w.render();w.render()
          const {year,month,day,minute,sky}=w.waterloo.value
          const row={offer:w.controls.arbitration.service.current().interact?.label,info:w.info(),level:r.level,eye:c.position.toArray(),fov:c.fov,year,month,day,minute,sky,
            data:w.renderer.domElement.toDataURL()}
          c.copy(saved);c.updateMatrixWorld()
          return row
        },wide)
        const shot=wide?'wide':'player'
        entry[shot]=result
        writeFileSync(join(out,key+'-'+shot+'.png'),Buffer.from(data.split(',')[1],'base64'))
      }
      await page.keyboard.press('e')
      entry.motion=await page.evaluate(name=>{
        const mesh=walk.rooms.active.group.getObjectByName(name)
        const rows=[]
        for(let i=0;i<=96;i++){
          if(i)walk.update(1/24)
          if([0,2,12,24,96].includes(i))rows.push([i/24,mesh.visible,mesh.rotation.z,mesh.scale.z])
        }
        return rows
      },name)
      console.log(key,JSON.stringify(entry))
      writeFileSync(join(out,'baseline.json'),JSON.stringify({log,errors},null,2))
    }
    assert.deepEqual(errors,[])
    for(const row of Object.values(log))for(const v of [row.player,row.wide]){
      assert.deepEqual([v.year,v.month,v.day,v.minute,v.sky,v.level],[2026,10,6,780,'Clear',1])
      assert(!v.info.wet&&!v.info.blocked)
    }
    if(log.print.player.offer!=='Print a test page')assert.equal(log.print.tried,candidates.length)
    assert.equal(log.phone.player.offer,'Try the demo ringtone')
    assert.equal(log.parcel.player.offer,'Weigh a parcel')
    assert.equal(log.print.motion[3][1],log.print.player.offer==='Print a test page')
    assert(!log.print.motion.at(-1)[1])
    assert(log.phone.motion[1][2]!==0)
    assert(log.parcel.motion[2][3]>.5)
  }finally{await browser?.close();server.kill()}
})
