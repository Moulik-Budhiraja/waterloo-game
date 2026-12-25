// Run from the claimed source with Node 24 and a separate output directory.
// Launch matches the service shop view probe. No game code is patched.
import {withViewBuild} from '../../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

import {sites,sample} from './audit.mjs'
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
    for(const site of sites){
      const sampleRow=sample(site)
      const {key,level,y}=sampleRow
      const entry=log[key]=await page.evaluate(async({id,level,trials,aim,label})=>{
        const w=walk
        if(!await w.go(...trials[0].pose))throw Error('Travel failed')
        let r=w.rooms.active
        if(r?.l.b.id!==id)throw Error(JSON.stringify(w.info()))
        if(level!==r.level){
          r=w.rooms.load(r.l,level)
          await r.ready
          w.rooms.enter(r)
        }
        await r.ready
        const [x,z]=r.world(aim[0],aim[2])
        const point=[...r.activity.points.cells.values()].flat().find(p=>Math.hypot(p.x-x,p.z-z)<.001)
        if(!point)throw Error('missing target')
        function stand([a,b,yaw,pitch]){
          w.p.teleport(a,r.y,b,yaw)
          w.chase.distance=2.7
          w.chase.place(yaw,pitch)
          w.update(0,true);w.update(0,true)
          const offer=w.controls.arbitration.service.current().interact
          return !w.info().blocked&&offer?.label===label&&decodeURIComponent(offer.key).includes(String(point.x)+':')
        }
        const eligible=trials.filter(t=>stand(t.pose))
        // Favour a clear shoulder ray, then recheck the exact selected key after arrival.
        const rating=t=>Math.abs(Math.hypot(t.local[0]-aim[0],t.local[1]-aim[2])-1.05)
        const pick=eligible.filter(t=>!t.first).sort((a,b)=>rating(a)-rating(b)).find(t=>stand(t.pose))
        if(!pick)throw Error('No repeatable clear approach for '+label)
        window.eventsForProbe=[]
        window.stopProbe=w.controls.arbitration.service.subscribe(e=>{
          if(!['selection','progress','reject'].includes(e.event))window.eventsForProbe.push([e.event,e.reason??''])
        })
        const offer=w.controls.arbitration.service.current().interact
        // Independently check the walk segment to the legacy .732 m stand-off.
        // This does not sample subsequent animation, other actors or return sight.
        const dx=point.x-w.p.x,dz=point.z-w.p.z,d=Math.hypot(dx,dz)
        const travel=Math.max(0,d-.732)
        const steps=Math.max(1,Math.ceil(travel/.001))
        let firstBlocked=null
        for(let i=0;i<=steps;i++){
          const t=i/steps*travel
          if(w.phys.blocked(w.p.x+dx*t/d,r.y+.11,w.p.z+dz*t/d)){
            firstBlocked=t
            break
          }
        }
        return {travel,firstBlocked,pose:pick.pose,local:pick.local,offered:offer?.label,target:offer?.key,point:[point.x,point.z],
          trials:trials.length,hits:trials.filter(t=>t.first).length,offers:eligible.length,hitOffers:eligible.filter(t=>t.first).length}
      },sampleRow)
      for(const wide of [false,true]){
        const {data,...row}=await page.evaluate(({wide,key})=>{
          const w=walk,c=w.chase.camera,saved=c.clone(),r=w.rooms.active
          if(wide){
            const [u,v,h,i,j]={
              chair:[-1.5,3.3,2.8,2.6,-.4],nails:[-2,3.8,2.8,.9,-.5],bath:[.1,3.5,2.8,-3.6,-.6],
              pole:[-2.6,2.4,2.65,1,4.8],lights:[-.5,4.5,2.65,4.3,2.2],studio:[1,-10,3,4,-15]
            }[key]
            const [x,z]=r.world(u,v),[a,b]=r.world(i,j)
            c.fov=70;c.updateProjectionMatrix()
            c.position.set(x,r.y+h,z);c.lookAt(a,r.y+1,b);c.updateMatrixWorld()
          }
          w.render();w.render()
          const {year,month,day,minute,sky}=w.waterloo.value
          const result={info:w.info(),level:r.level,eye:c.position.toArray(),fov:c.fov,year,month,day,minute,sky,data:w.renderer.domElement.toDataURL()}
          c.copy(saved);c.updateMatrixWorld()
          return result
        },{wide,key})
        const shot=wide?'wide':'player'
        entry[shot]=row
        writeFileSync(join(out,key+'-'+shot+'.png'),Buffer.from(data.split(',')[1],'base64'))
        assert.deepEqual([row.year,row.month,row.day,row.minute,row.sky,row.level],[2026,10,6,780,'Clear',level])
        assert(Math.hypot(row.info.x-entry.pose[0],row.info.z-entry.pose[1])<.001)
        assert(!row.info.wet&&!row.info.blocked&&Math.abs(row.info.y-y)<.001)
      }
      const press=async()=>{
        await page.keyboard.down('e')
        await page.evaluate(()=>{walk.update(.025);walk.update(.025)})
        await page.keyboard.up('e')
        return page.evaluate(()=>{
          for(let i=0;i<52;i++)walk.update(2.15/52)
          const s=walk.life.seat?.point,g=walk.rooms.active.group
          return {events:window.eventsForProbe.splice(0),seat:s?[s.x,s.z]:null,spin:g.getObjectByName('Counter barber pole')?.rotation.y,lit:g.getObjectByName('Vanity lights')?.visible}
        })
      }
      entry.down=await press()
      entry.again=await press()
      await page.evaluate(()=>{window.stopProbe();delete window.stopProbe;delete window.eventsForProbe})
      console.log(key,entry.offers,entry.hitOffers,entry.target,entry.down,entry.again)
      writeFileSync(join(out,'baseline.json'),JSON.stringify({log,errors},null,2))
    }
    assert.deepEqual(errors,[])
  }finally{await browser?.close();server.kill()}
})
