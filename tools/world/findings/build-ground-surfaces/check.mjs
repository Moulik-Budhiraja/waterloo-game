import assert from 'node:assert/strict'
import {withViewBuild} from '../../../build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import {chromium} from 'playwright-core'

const out=realpathSync(process.argv[2])
if((out+sep).startsWith(realpathSync('.')+sep))throw Error('Use an external output directory')
const epoch=Date.parse('2026-10-06T17:00:00Z')
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']})
  let browser
  try {
    const url=(await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server stopped')})]))[0].toString().match(/http:.+\//)[0]
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    for(const test of process.argv.slice(3).map(Number)){
     const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
     const errors=[]
     let losing=false,losses=0
     page.on('pageerror',e=>{
      // The capture harness treats any unplanned context loss as fatal.
      if(losing&&e.message==='Lost WebGL context'){losses++;return}
      console.error(e);errors.push(String(e))
     })
     page.on('console',m=>{if(m.type()==='error'||m.text().includes('Error'))console.error(m.text())})
     const c={seed:713,when:'2026-10-06T13:00:00-04:00',sky:'Clear',pose:test!==3?[57.8,58.1,1.438,.35]:[78.829,-300,-Math.PI/2,.48],fixtures:{'ground-surfaces':{}},wait:['ground-surfaces/ready']}
     await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
     await page.addInitScript(()=>window.realNow=performance.now.bind(performance))
     await page.addInitScript(prime,c)
     await page.goto(url+'?qa',{timeout:180000})
     await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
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
     const visit=async (x,z,yaw,pitch)=>page.evaluate(async args=>{
      if(!await walk.go(...args))throw Error('Could not load '+args)
      walk.update(0,true)
      await walk.groundQA.settled()
     },[x,z,yaw,pitch])
     if(test===3){
      for(const [x,z,yaw] of [[79.829,-300,-Math.PI/2],[405.7,-320.32,Math.atan2(-4.34,2.34)]])for(const dir of [1,-1]){
       const ring=z===-300
       await visit(x+dir*Math.sin(yaw),z+dir*Math.cos(yaw),yaw,.48)
       const result=await page.evaluate(({dir,x,z,yaw})=>{
        const {p,phys,terrain,groundQA:q}=walk
        let peak=0,error=0,miss=0,air=0
        const codes=new Set(),lip=q.probe(x,z)
        for(let i=0;i<240;i++){
         p.tick(1/120,{right:0,forward:i<180?dir:0,jump:false,run:false},yaw,phys)
         const {hit,code}=q.probe(p.x,p.z)
         codes.add(code)
         if(!p.grounded)air++
         if(!hit)miss++
         else {
          const [key,id]=hit.triangle.split('/'),g=terrain.tiles.get(key).mesh.geometry
          const v=[0,1,2].map(i=>[0,1,2].map(j=>g.attributes.position.array[3*g.index.array[id*3+i]+j]))
          const det=(a,b)=>(a[0]-p.x)*(b[2]-p.z)-(a[2]-p.z)*(b[0]-p.x)
          const weights=v.map((_,i)=>det(v[(i+1)%3],v[(i+2)%3]))
          const y=weights.reduce((s,w,i)=>s+w*v[i][1],0)/weights.reduce((s,w)=>s+w,0)
          error=Math.max(error,Math.abs(y-p.y))
         }
         peak=Math.max(peak,p.y-terrain.ground.at(p.x,p.z))
        }
        walk.update(0,true)
        return {x:p.x,z:p.z,peak,error,miss,air,codes:[...codes],lip:[lip.height,lip.code,lip.hit?.part]}
       },{dir,x,z,yaw})
       console.log('walk',x,dir,result)
       await snap((ring?'Ring':'Plaza')+(dir>0?'Out':'Back'),'Curb')
       assert.ok(!result.air&&!result.miss&&result.error<.001)
       assert.equal(result.lip[1],3)
       if(ring){
        assert.ok(Math.abs(result.peak-.147)<.002)
        assert.ok(Math.abs(result.x-(dir>0?81.670444:77.987556))<.01&&Math.abs(result.z+300)<.001)
        assert.deepEqual(result.codes,dir>0?[5,3,1]:[1,3,5])
       }else{
        assert.equal(result.lip[2],'curb-211-0')
        assert.ok(Math.abs(result.lip[0]-9.359776)<.001)
        assert.ok(dir*((x-result.x)*Math.sin(yaw)+(z-result.z)*Math.cos(yaw))>0)
       }
      }
     }
     if(test===5){
      await snap('Path','Path')
      await snap('Quad','Quad')
      await visit(78.829,-300,-Math.PI/2,.48)
      await snap('Curb','Curb')
      await snap('Ring','Ring')
      console.log('station',await page.evaluate(()=>walk.groundQA.probe(79.829,-300)))
      await visit(405.70,-320.32,Math.PI/2,.43)
      await snap('Plaza','Curb')
      console.log('plaza',await page.evaluate(()=>walk.groundQA.probe(405.70,-320.32)))
     }
     if(test===10){
      for(const pose of ['Path','Quad','Flight','Curb','Ring']){
       if(pose==='Curb')await visit(78.829,-300,-Math.PI/2,.48)
       const stats=await page.evaluate(async name=>{
        walk.groundQA.pose(name);await walk.groundQA.settled();walk.render()
        return walk.groundQA.visibleOwners()
       },pose)
       console.log('pixels',pose,stats)
       assert.ok(stats.points>100)
      }
     }
     if(test===6){
      const state=()=>page.evaluate(()=>walk.groundQA.flightMode())
      console.log('Quad',await state())
      const scan=async reverse=>page.evaluate(reverse=>walk.groundQA.scan(reverse),reverse)
      const forward=await scan(false)
      console.log('forward',forward)
      await page.evaluate(async()=>{
       for(let i=0;i<5;i++)walk.terrain.update(57.8,58.1)
       await walk.groundQA.settled()
      })
      console.log('retained',await state())
      const back=await scan(true)
      console.log('reverse',back)
      assert.deepEqual(back,forward)
      assert.equal(forward.ready,141)
      assert.equal(forward.pairs,65535)
      assert.equal(forward.additionalHandles,0)
     }
     if(test===9){
      const observe=()=>page.evaluate(()=>{
       const w=walk,q=w.groundQA
       w.render()
       return {pose:[w.p.x,w.p.y,w.p.z],hit:q.probe(w.p.x,w.p.z).hit,stats:q.flightMode(),gl:w.renderer.getContext().getError()}
      })
      await page.evaluate(()=>walk.groundQA.pose('Quad'))
      const first=await observe()
      losing=true
      await page.evaluate(async()=>{
       const w=walk,canvas=w.renderer.domElement
       const once=event=>new Promise(resolve=>canvas.addEventListener(event,()=>resolve(true),{once:true}))
       const lost=once('webglcontextlost')
       await w.materialQA.fault('lost');await lost
       await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
       const restored=once('webglcontextrestored')
       await w.materialQA.fault('restore');await restored
       await w.groundQA.settled()
      })
      losing=false
      const restored=await observe()
      console.log('restore',losses,restored.stats,restored.gl)
      assert.deepEqual(restored,first)
      const fault=await page.evaluate(async()=>{
       const w=walk.streaming,target={x:78.829,z:-300},original=window.fetch,timeout=AbortSignal.timeout
       const start=w.trace.length,timers=[],delayed=[]
       let elapsed=0,attempts=0
       AbortSignal.timeout=ms=>{
        const ctrl=new AbortController()
        timers.push({at:elapsed+ms,ctrl})
        return ctrl.signal
       }
       function advance(ms){
        elapsed+=ms
        for(const {at,ctrl} of timers)if(elapsed>=at)ctrl.abort(new DOMException('Ground timeout','TimeoutError'))
       }
       try{
        let entered,gate=new Promise(r=>entered=r),missing
        window.fetch=(url,opt)=>{
         if(!String(url).includes('/things/ground-surfaces/')||missing&&missing!==url)return original(url,opt)
         missing=url;attempts++;entered()
         return new Promise((resolve,reject)=>{
          if(attempts===1)delayed.push(()=>resolve(original(url,{...opt,signal:undefined})))
          else opt.signal.addEventListener('abort',()=>reject(opt.signal.reason),{once:true})
         })
        }
        const cancelled=w.prepare(target)
        await gate;advance(10000);cancelled.cancel()
        const late=await cancelled.ready.catch(e=>e.name)
        gate=new Promise(r=>entered=r)
        const stalled=w.prepare(target)
        await gate;advance(44999)
        const failures=()=>w.trace.slice(start).filter(q=>q.event==='failed').length
        const early=failures()
        advance(1)
        const failure=await stalled.ready.catch(e=>e.message)
        window.fetch=original
        const retry=w.prepare(target)
        await retry.staged
        for(const release of delayed)release()
        await __take.drain()
        retry.cancel()
        return {attempts,late,early,failure,failures:failures(),missing}
       }finally{window.fetch=original;AbortSignal.timeout=timeout}
      })
      console.log('fault',fault)
      assert.match(fault.failure,/^stage ground-surfaces .* TimeoutError:/)
      assert.deepEqual([fault.attempts,fault.late,fault.early,fault.failures],[2,'AbortError',0,1])
      assert.deepEqual(await observe(),first)
      await visit(78.829,-300,-Math.PI/2,.48)
      const arrival=await observe()
      console.log('arrival',arrival.pose,arrival.hit?.part)
      assert.ok(Math.abs(arrival.pose[1]-4.42316)<.001)
     }
     if(test===7){
      for(const pose of ['Path','Quad','Flight','Ring','Curb']){
       if(pose==='Ring')await visit(78.829,-300,-Math.PI/2,.48)
       if(pose==='Flight')await snap('Flight','Flight')
       const pair=await page.evaluate(compare,{pose})
       console.log('pair',pose,pair)
       assert.ok(pair.max<=2)
      }
      await visit(57.8,58.1,1.438,.35)
      for(const reduced of [false,true]){
       if(reduced){
        await page.reload({timeout:180000})
        await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
        await page.evaluate(settle,c)
       }
       for(const dir of [1,-1]){
        const pairs=[]
        for(let i=0;i<=20;i++){
         const h=30+6*(dir>0?i:20-i)
         pairs.push(await page.evaluate(compare,{pose:'Flight',h,reduced}))
        }
        const max=Math.max(...pairs.map(r=>r.max)),saved=Math.max(...pairs.map(r=>r.saved))
        console.log('sweep',{dir,reduced,pairs:pairs.length,max,saved})
        assert.ok(max<=2)
       }
      }
     }
     if(test===8)for(const pose of ['Path','Quad','Curb','Ring','Flight'])for(const mode of ['original','active']){
      if(pose==='Curb'&&mode==='original')await page.evaluate(async()=>{await walk.go(78.829,-300,-Math.PI/2,.48);walk.update(0,true)})

      if(pose==='Flight'&&mode==='original')await visit(57.8,58.1,1.438,.35)
      console.log(pose,mode,await page.evaluate(async({pose,mode})=>{
       const w=walk,q=w.groundQA
       q.compareMode(mode);q.pose(pose);await q.settled()
       if(mode==='active'&&q.stats().some(t=>t.extra>65536))throw Error('Triangle limit')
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
      return {allocations:window.allocations??0,live:window.live?.size??0,indices:index.tiles.size,qa:!!walk.groundQA}
     })
     console.log('stop',counts)
     assert.ok(!counts.live&&!counts.indices&&!counts.qa)
     assert.deepEqual(errors,[])
     await page.close()
    }
  }finally{try{await browser?.close()}finally{server.kill('SIGTERM')}}
})
import {prime,settle} from '../../../../src/things/capture-harness/browser.mjs'


async function compare({pose,h=150,reduced=false}){
 const w=window.walk,q=w.groundQA,gl=w.renderer.getContext()
 q.pose(pose,h);await q.settled()
 const read=mode=>{
  const state=q.flightMode(mode)
  if(pose==='Flight'&&state.blend!==0)throw Error('Unexpected overview pass')
  w.render()
  const pixels=new Uint8Array(1440*900*4)
  gl.readPixels(0,0,1440,900,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  if(gl.getError())throw Error('Reading frame')
  return {pixels,count:w.renderer.info.render.triangles}
 }
 const first=read(reduced?'constrained':'full'),second=read(reduced?'full':'auto')
 const third=read(reduced?'auto':'constrained')
 let max=0
 for(let i=0;i<first.pixels.length;i++){
  max=Math.max(max,Math.abs(first.pixels[i]-second.pixels[i]),Math.abs(first.pixels[i]-third.pixels[i]))
 }
 return {max,saved:(reduced?second:first).count-third.count}
}
