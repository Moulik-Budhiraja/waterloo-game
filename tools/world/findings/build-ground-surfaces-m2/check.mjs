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
     page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
     page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
     const c={seed:713,when:'2026-10-06T13:00:00-04:00',sky:'Clear',pose:test===8?[57.8,58.1,1.438,.35]:[78.829,-300,-Math.PI/2,.48],fixtures:{'ground-surfaces':{}},wait:['ground-surfaces/ready']}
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
     if(test===3){
      await snap('close','Curb')
      for(const dir of [1,-1]){
       if(dir<0){
        await page.evaluate(async()=>{await walk.go(80.829,-300,-Math.PI/2,.48);walk.update(0,true)})
        await snap('wide','Ring')
       }
       const result=await page.evaluate(dir=>{
        const {p,phys,terrain,groundQA:q}=walk
        let peak=0,error=0,miss=0,air=0
        const codes=new Set(),lip=q.probe(79.829,-300)
        for(let i=0;i<240;i++){
         p.tick(1/120,{right:0,forward:i<180?dir:0,jump:false,run:false},-Math.PI/2,phys)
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
       },dir)
       console.log(result)
       await snap(dir>0?'finish':'return',dir>0?'Curb':'Ring')
       assert.ok(!result.air&&!result.miss&&result.error<.001&&Math.abs(result.peak-.147)<.002)
       assert.ok(Math.abs(result.x-(dir>0?81.670444:77.987556))<.01&&Math.abs(result.z+300)<.001)
       assert.deepEqual(result.codes,dir>0?[5,3,1]:[1,3,5])
       assert.ok(Math.abs(result.lip[0]-4.599369)<.001&&result.lip[1]===3&&result.lip[2].startsWith('curb-'))
      }
     }
     if(test===4)await transaction(page,snap)
     if(test===8)for(const pose of ['Path','Quad','Curb','Ring'])for(const mode of ['original','active']){
      if(pose==='Curb'&&mode==='original')await page.evaluate(async()=>{await walk.go(78.829,-300,-Math.PI/2,.48);walk.update(0,true)})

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

async function transaction(page,snap){
 const baseline=await snap('original','Ring')
 const profile=async value=>page.evaluate(value=>{
  const {terrain,groundQA:q}=walk,s=terrain.ground.surfaces
  const status=q.transaction(value),key='0_-2'
  const rows=new Set([...s.tiles.get(key).values()].flat().filter(f=>f.part.id==='curb-317-0'))
  const faces=new Set()
  let samples=0,miss=0,buried=0,error=0
  for(const {v} of rows){
   faces.add(v.map(p=>p.join()).sort().join('/'))
   for(const w of [[1/3,1/3,1/3],[.5,.5,0],[0,.5,.5],[.5,0,.5]]){
    const [x,y,z]=[0,1,2].map(j=>w.reduce((s,a,i)=>s+a*v[i][j],0)),hit=s.groundAt(x,z)
    if(!hit)miss++
    else error=Math.max(error,Math.abs(hit.y-y))
    if(y<terrain.ground.at(x,z)-.001)buried++
    samples++
   }
  }
  return {status,samples,miss,buried,error,duplicates:rows.size-faces.size,lifts:terrain.tiles.get(key).mesh.geometry.userData.profiles[0]}
 },value)
 for(const b of [0,.5,1,'restore']){
  const p=await profile(b)
  console.log('section',b,p)
  assert.equal(p.status.state,'ready')
  assert.ok(p.samples>1000&&!p.miss&&!p.buried&&!p.duplicates&&p.error<.001)
  if(typeof b==='number')assert.ok([7,11,11+112*b,11+134*b,11+131*b,-64].every((v,i)=>Math.abs(v-1000*p.lifts[i])<1))
 }
 const trace=await page.evaluate(async()=>{
  const q=walk.groundQA,s=walk.terrain.ground.surfaces
  const original=q.probe(79.829,-300).height
  const trace=[]
  q.fault('stall');trace.push(q.transaction(.5),q.advanceClock(8),q.advanceClock(2),q.transaction('cancel'))
  q.fault();trace.push(q.transaction())
  await s.groundReady(['0_-2'])
  trace.push(q.transaction('late'))
  q.fault('stall');q.transaction(0);trace.push(q.advanceClock(18))
  for(const fault of ['missing','nonfinite','duplicate']){q.fault(fault);trace.push(q.transaction())}
  q.fault();q.transaction('stop');const stopped=q.transaction('stop')
  const restart=q.transaction()
  return {trace,stopped,restart,difference:q.probe(79.829,-300).height-original}
 })
 console.log(trace)
 assert.deepEqual(trace.trace.map(s=>s.state),['pending','waiting','pending','stopped','ready','ready',...Array(4).fill('groundFailed')])
 assert.ok(trace.trace.slice(4).every(s=>!s.pending&&s.revision===trace.trace[4].revision))
 assert.ok(trace.difference===0&&trace.restart.ready===trace.stopped.ready+1)
 const after=await snap('restored','Ring')
 assert.ok(baseline.equals(after),'restoration changed pixels')
 const tickets=await page.evaluate(async()=>{
  const w=walk.streaming,fetch0=window.fetch,timeout=AbortSignal.timeout
  const target={x:1000,z:300},start=w.trace.length
  let now=0,held=[],timers=[]
  AbortSignal.timeout=ms=>{
   const ctrl=new AbortController()
   timers.push({at:now+ms,ctrl})
   return ctrl.signal
  }
  const advance=ms=>{
   now+=ms
   for(const {at,ctrl} of timers)if(at<=now)ctrl.abort(new DOMException('Deadline','TimeoutError'))
  }
  window.fetch=(url,opt)=>new Promise((resolve,reject)=>{
   opt.signal.addEventListener('abort',()=>reject(opt.signal.reason),{once:true})
   held.push(()=>resolve(fetch0(url,{...opt,signal:undefined}).catch(reject)))
  })
  try{
   const first=w.prepare(target)
   await Promise.resolve()
   advance(10000);first.cancel()
   window.fetch=fetch0
   const retry=w.prepare(target)
   await retry.staged
   retry.cancel()
   for(const resume of held)resume()
   const late=await first.ready.catch(e=>e.name)
   window.fetch=(url,opt)=>new Promise((_,reject)=>{
    opt.signal.addEventListener('abort',()=>reject(opt.signal.reason),{once:true})
   })
   const stalled=w.prepare(target)
   await Promise.resolve()
   advance(44999)
   const early=w.trace.slice(start).filter(e=>e.event==='failed').length
   advance(1)
   const failed=await stalled.ready.catch(e=>e.name)
   return {early,failed,late,failures:w.trace.slice(start).filter(e=>e.event==='failed').length}
  }finally{window.fetch=fetch0;AbortSignal.timeout=timeout}
 })
 console.log('streaming',tickets)
 assert.deepEqual(tickets,{early:0,failed:'TimeoutError',late:'AbortError',failures:1})
}
