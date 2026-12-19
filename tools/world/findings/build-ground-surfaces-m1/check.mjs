import assert from 'node:assert/strict'
import {withViewBuild} from '../../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {pathPoint,eastInset} from '../../../../src/two-row-path.ts'
const out=realpathSync(process.argv[2])
if((out+sep).startsWith(realpathSync('.')+sep))throw Error('Use an external output directory')
const epoch=Date.parse('2026-10-06T17:00:00Z')
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']})
  let browser
  try {
    const url=(await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server stopped')})]))[0].toString().match(/http:.+\//)[0]
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    for(const test of [1,2,8]){
     const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
     const errors=[]
     page.on('pageerror',e=>errors.push(String(e)))
     page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
     const c={seed:713,when:'2026-10-06T13:00:00-04:00',sky:'Clear',pose:[57.8,58.1,1.438,.35],fixtures:{'ground-surfaces':{}},wait:['ground-surfaces/ready']}
     await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
     await page.addInitScript(()=>window.realNow=performance.now.bind(performance))
     await page.addInitScript(prime,c)
     await page.goto(url+'?qa',{timeout:90000})
     await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
     console.log(test,await page.evaluate(settle,c))
     await page.evaluate(()=>{
      const live=window.live=new Set()
      window.allocations=0
      const track=g=>{
       if(g.userData.extra==null)return
       allocations++
       live.add(g)
       g.addEventListener('dispose',()=>live.delete(g))
      }
      const t=walk.terrain,shape=t.shape.bind(t)
      for(const {mesh} of t.tiles.values())track(mesh.geometry)
      t.shape=(...args)=>{const g=shape(...args);track(g);return g}
     })
     const snap=async(name,pose,overlay=false)=>{
      console.log(name,await page.evaluate(async({pose,overlay})=>{
       const q=walk.groundQA
       q.overlay(overlay);const eye=q.pose(pose);await q.settled();walk.render();return eye
      },{pose,overlay}))
      return page.screenshot({path:join(out,name+'.png')})
     }
     if(test===1){
      await snap('Path','Path');await snap('Quad','Quad');await snap('Owners','Quad',true);await snap('Off','Quad')
      await snap('Bends','Bends')
      const audit=await page.evaluate(()=>{
       const q=walk.groundQA
       return {standing:q.probe(57.8,58.1),widths:[59,61.75,64.5].map(s=>q.section(s).width),buffers:q.stats(),bends:q.bends()}
      })
      console.log(audit)
      assert.equal(audit.standing.code,4)
      assert.ok(Math.abs(audit.standing.height-5.207)<.001)
      assert.ok(audit.buffers.every(t=>t.extra<=65536))
      assert.ok(audit.widths.every((w,i)=>Math.abs(w-(40+i)*6.4/42)<.002))
      assert.ok(audit.bends.count>100&&!audit.bends.failures.length)
     }
     if(test===2){
      const start=await snap('Before','Quad')
      const samples=async offsets=>page.evaluate(points=>{
       return points.map(([d,x,z])=>{const q=walk.groundQA.probe(x,z)
        return [d,q.code,q.sound,q.grass,q.hit?.triangle,q.weights,q.height-walk.terrain.ground.at(x,z)]})
      },offsets.map(d=>[d,...pathPoint(51,eastInset(51)-3.2+d)]))
      const row=await samples([-.25,-.01,0,.01,.25,.5])
      console.log(row)
      for(const [d,code,sound,grass,id,,error] of row){
       assert.equal(code,d<0?1:4);assert.equal(sound,d<0?'grass':'paving')
       assert.ok(id&&Math.abs(error)<.001&&(d<0||!grass))
      }
      const band=[-.12,-.06,0,.06,.12],before=await samples(band)
      await snap('Worn','Quad','worn')
      const after=await samples(band)
      console.log(after)
      assert.ok(before.every((p,i)=>p[4]===after[i][4]))
      assert.ok(after.every((p,i)=>Math.abs(p[5][1]-[0,.15625,.5,.84375,1][i])<.001&&Math.abs(p[5][0]+p[5][1]-1)<.001))
      assert.ok(start.equals(await snap('After','Quad')))
     }
     if(test===8)for(const pose of ['Path','Quad'])for(const mode of ['original','active']){
      console.log(pose,mode,await page.evaluate(async({pose,mode})=>{
       const w=walk,q=w.groundQA
       q.compareMode(mode);q.pose(pose);await q.settled()
       const gl=w.renderer.getContext(),pixel=new Uint8Array(4),times=[]
       for(let i=0;i<25;i++){
        const start=realNow();w.render();gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        if(i>=5)times.push(realNow()-start)
       }
       times.sort((a,b)=>a-b)
       return [times[9],times[18],w.renderer.info.render.calls,w.renderer.info.render.triangles,gl.getError()]
      },{pose,mode}))
     }
     const counts=await page.evaluate(()=>{
      const index=walk.terrain.ground.surfaces
      window.dispatchEvent(new PageTransitionEvent('pagehide'))
      return {allocations,live:live.size,indices:index.tiles.size,qa:!!walk.groundQA}
     })
     console.log('stop',counts)
     assert.ok(!counts.live&&!counts.indices&&!counts.qa)
     assert.deepEqual(errors,[])
     await page.close()
    }
  }finally{try{await browser?.close()}finally{server.kill('SIGTERM')}}
})
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'
