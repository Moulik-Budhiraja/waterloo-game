// Run from the synchronized source with a sibling output folder.
import {chromium} from 'playwright-core'
import {pack} from "../../../things/world-streaming/pack.mjs"
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {load} from '../../wishlist.mjs'
import {resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
assert(!out.startsWith(process.cwd()+'/')&&out!==process.cwd())
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  pack(root)
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const errors=[]
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,450))})
    page.on('response',r=>{if(!r.ok())console.error(r.url(),r.status())})
    page.on('pageerror',e=>errors.push(String(e)))
    const epoch=Date.parse('2026-09-17T21:03:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
    await page.addInitScript(t=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      Date.now=()=>t
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
    },epoch)
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>!document.querySelector("#retry").hidden||window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    assert(await page.evaluate(()=>!!window.walk?.things.ready),errors.join(' '))
    const snap=name=>page.screenshot({path:resolve(out,name+'.png')})
    const result=await page.evaluate(async()=>{
      const w=walk,c=w.chase.camera,h=w.homes,t=h.town
      await w.go(461.62,-688.55,-.32,.17)
      await w.streaming?.drain()
      w.chase.distance=2.7
      w.chase.place(-.32,.17)
      w.update(0,true)
      window.follow=c.clone()
      window.measure=()=>{
        w.render()
        const {x,y,z,yaw,pitch,wet,blocked,calls,triangles,textures}=w.info()
        return {x,y,z,yaw,pitch,wet,blocked,calls,triangles,textures,eye:c.position.toArray(),fov:c.fov}
      }
      const {year,month,day,minute,sky}=w.waterloo.value
      return {year,month,day,minute,sky,follow:measure(),nora:h.actors[2].group.position.toArray(),
        phase:h.s.phase,offer:h.offer(),crowd:w.crowd.selected.map(x=>x.id),
        people:new Set(t.people.map(p=>p.id)).size,households:t.households.length,
        shared:t.households.filter(x=>x.type==='nonFamilyShared').length,
        shared3:t.households.filter(x=>x.type==='nonFamilyShared'&&x.members.length>=3).length,
        ties:Object.fromEntries(['friend','housemates'].map(k=>[k,t.edges.filter(e=>e[1]===k).length]))}
    })
    console.log(result)
    assert.equal(result.offer[0],'hello')
    await snap('follow')
    Object.assign(result,await page.evaluate(()=>{
      const c=walk.chase.camera
      c.fov=72
      c.position.set(459,15.22875,-685)
      c.lookAt(462.8,12.42875,-689.15)
      c.updateProjectionMatrix()
      c.updateMatrixWorld()
      const wide=measure(),batches=[]
      const ids=walk.homes.town.people.map(p=>p.id)
      const index=new Map(ids.map(id=>[id,0]))
      for(let b=0;b<6;b++){
        let matches=0
        const start=performance.now()
        for(let i=0;i<1000000;i++)if(index.get(ids[i%ids.length])===0)matches++
        batches.push([performance.now()-start,matches])
      }
      let t=performance.now()
      while(performance.now()===t){}
      return {wide,batches,resolution:performance.now()-t}
    }))
    await snap('wide')
    result.detail=await page.evaluate(()=>{
      const w=walk,c=w.chase.camera,wide=c.clone()
      const canvas=document.createElement('canvas')
      canvas.width=960
      canvas.height=540
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      const pixels=pose=>{
        c.copy(pose)
        c.updateMatrixWorld()
        w.render()
        ctx.drawImage(w.renderer.domElement,0,0)
        return ctx.getImageData(0,0,960,540).data
      }
      const normal=[pixels(follow),pixels(wide)]
      const original=[...w.terrain.tiles.values()].map(t=>[t.mesh,t.mesh.visible])
      w.streaming.fullDetail()
      const delta=[follow,wide].map((pose,j)=>{
        const data=pixels(pose)
        let max=0
        for(let i=0;i<data.length;i++)if(i%4!==3)max=Math.max(max,Math.abs(data[i]-normal[j][i]))
        return max
      })
      for(const [tile,v] of original)tile.visible=v
      c.copy(follow)
      c.updateMatrixWorld()
      w.render()
      return delta
    })
    await page.keyboard.press('p')
    const panel=page.locator('#phonePanel')
    await panel.waitFor({state:'visible',timeout:5000})
    result.home=await panel.innerText()
    await panel.getByText('Messages',{exact:true}).click({timeout:4000})
    result.messages=await panel.innerText()
    await snap('inbox')
    await page.keyboard.press('Escape')
    result.inputs=[]
    for(const key of ['e','1','1']){
      await page.keyboard.press(key)
      result.inputs.push(await page.evaluate(()=>{
        walk.step(.016)
        return [walk.homes.s.phase,walk.homes.s.revision,walk.homes.s.inventory.books]
      }))
    }
    result.consumers=load().filter(i=>i.deps.includes('messaging-backend')).map(i=>i.id)
    assert.deepEqual(errors,[])
    writeFileSync(resolve(out,'baseline.json'),JSON.stringify(result,null,2)+'\n')
  }finally{
    await browser?.close()
    server.kill('SIGTERM')
    if(server.exitCode===null&&!server.signalCode)await once(server,'exit')
  }
})
