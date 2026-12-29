// Run from the source root. Supply an external output directory and optionally a field ID. Use a fresh launch per field.
import {mkdirSync} from 'node:fs'
import {resolve,relative} from 'node:path'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'
import {grounds} from '../../../../src/things/sports-rules/grounds.ts'

const out=resolve(process.argv[2])
assert(relative('.',out).startsWith('../'))
mkdirSync(out,{recursive:true})
const ground=grounds.find(g=>g.id===(process.argv[3]??"village-green"))
assert(ground)
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
    const epoch=Date.parse('2026-02-07T18:00:00Z')
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.clock.setFixedTime(new Date(epoch))
    await page.addInitScript(()=>{
      let s=12345
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
      const raf=requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>raf(t=>{window.walk?.freeze();f(t)})
    })
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>!document.querySelector('#retry').hidden||window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    {
      const {id,place}=ground
      const field=await page.evaluate(async ({x,z,epoch})=>{
        if(!window.walk)throw Error(document.querySelector('#status').textContent)
        const w=walk
        w.freeze()
        w.chase.camera.fov=55
        w.chase.camera.updateProjectionMatrix()
        if(!await w.go(x,z+1.65,0,.24))throw Error('Destination rejected')
        await w.terrain.loadStart(x,z,410)
        await w.streaming?.drain()
        w.clockQA.pin(epoch,'Clear')
        w.update(0,true)
        const heights=[],pads=[],surfaces={}
        let blocked=0,wet=0
        for(let i=-8;i<=8;i++)for(let j=-6;j<=6;j++){
          const y=w.phys.height(x+i,z+j)
          heights.push(y)
          const code=w.plan.terrain.surface(x+i,z+j)
          surfaces[code]=(surfaces[code]??0)+1
          if(w.phys.blocked(x+i,y+.2,z+j))blocked++
          if(w.phys.wet(x+i,z+j))wet++
          if(j===0&&i%6===0)pads.push([x+i,y,z+j])
        }
        return {pads,surfaces,blocked,wet,n:heights.length,min:Math.min(...heights),max:Math.max(...heights)}
      },{...place,epoch})
      console.log(id,JSON.stringify(field))
      for(const mode of ['normal','wide']){
        const result=await page.evaluate(({mode,x,z})=>{
          const w=walk,c=w.chase.camera,p=w.p
          if(mode==='wide'){
            c.fov=64
            c.position.set(x+4,p.y+8,z+14)
            c.lookAt(x,p.y+.7,z)
            c.updateProjectionMatrix()
            c.updateMatrixWorld()
          }
          w.render()
          return {info:w.info(),eye:c.position.toArray(),fov:c.fov,sky:w.waterloo.value.sky,clock:w.clockQA.live().now().instant}
        },{mode,...place})
        console.log(id,mode,JSON.stringify(result))
        await page.screenshot({path:resolve(out,id+'-'+mode+'.jpg'),quality:90})
        assert.equal(result.clock,epoch)
        assert.equal(result.sky,'Clear')
        assert(!result.info.blocked&&!result.info.wet&&!result.info.inside)
      }
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})
