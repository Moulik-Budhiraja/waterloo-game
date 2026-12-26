// Run from source with an output directory outside source.
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

import {pack} from '../../../things/world-streaming/pack.mjs'
import {load} from '../../wishlist.mjs'
import {directory} from '../../../../src/things/food-and-drink-items/directory.ts'
const out=resolve(process.argv[2])
const coffee=directory.filter(p=>p.endsWith('/coffee'))
console.log({consumers:load().filter(i=>i.deps.includes('job-barista')),coffee:coffee.length,buildings:new Set(coffee.map(i=>i.split('/')[0])).size})
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  pack(root)
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:1152,height:720},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
    const epoch=Date.parse('2026-10-06T13:20:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      window.at=t
      Date.now=()=>window.at
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    const snap=async name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:90})
    const data=await page.evaluate(async()=>{
      const w=walk
      w.freeze()
      w.clockQA.pin(window.at,'Clear')
      await w.go(-332.55523,-377.14910,.4657,.42)
      const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='HLTH'),1)
      await r.ready
      if(w.rooms.active!==r)w.rooms.enter(r)
      const mark=(u,v)=>{
        const [x,z]=r.world(u,v)
        return {u,v,x,z,blocked:w.phys.blocked(x,r.y+.2,z)}
      }
      return {id:r.l.b.id,y:r.y,yaw:r.yaw,points:[[23.97,43.19],[25.93,43.19],[25.12,43.19],[26.3,45.16],[27.1,45.16],[27.9,45.16],[28.7,45.16],[29.5,45.16],[30.3,45.16],[25.35,45.25],[24.6,45.25],[26.3,45.96],[29.8,43.19],[30.3,43.19],[22.797,43.19]].map(p=>mark(...p))}
    })
    console.log(data)

    const rows=[]
    for(const minute of [560,680,1080])for(const view of ['machine','order','wide']){
      const row=await page.evaluate(({minute,view})=>{
        const w=walk,r=w.rooms.active,c=w.chase.camera
        window.at=Date.parse('2026-10-06T04:00:00Z')+60000*minute
        w.clockQA.pin(window.at,'Clear')
        if(view!=='wide'){c.fov=55;c.updateProjectionMatrix()}
        const [x,z]=r.world(view==='machine'?23.97:25.93,43.19)
        const a=r.yaw-Math.PI
        w.p.teleport(x,r.y,z,a)
        w.chase.place(a,.50)
        w.update(0,true)
        if(view==='wide'){
          const [u,v]=r.world(25.3,49.7),[i,j]=r.world(25.3,43.9)
          c.position.set(u,r.y+2.54,v);c.lookAt(i,r.y+1.16,j)
          c.fov=76;c.updateProjectionMatrix();c.updateMatrixWorld(true)
        }
        w.render()
        const {x:px,y,z:pz,inside,blocked,calls,triangles}=w.info()
        return {view,minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,px,y,pz,inside,blocked,calls,triangles,eye:c.position.toArray(),fov:c.fov}
      },{minute,view})
      console.log(row);rows.push(row)
      await snap(minute+'-'+view)
    }
    writeFileSync(resolve(out,'probe.json'),JSON.stringify({data,rows,errors},null,2))
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})
