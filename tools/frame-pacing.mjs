// A local diagnostic for the live loop. Capture and release checks use a
// fixed simulation clock and cannot exercise adaptation to real frame times.
import {tmpdir} from 'node:os'
import {parseArgs} from 'node:util'
import {cases} from './things/performance-budget/cases.mjs'
import {withPlayer} from './things/performance-budget/session.mjs'

const {values:{retina,touch,orbit}}=parseArgs({options:{
  retina:{type:'boolean'},touch:{type:'boolean'},orbit:{type:'boolean'}
}})
if(retina&&touch)throw Error('Choose one display layout')
const [width,height]=retina?[1440,900]:cases[touch?1:0].viewport
const deviceScaleFactor=retina||touch?2:1

async function sample(c){
 const {renderer,waterloo,controls,terrain,lens,p}=walk
 const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
 walk.freeze()
 // Seed the wall clock through /conditions, then let schedules advance
 // normally. Setting a fixture minute suppresses all clock ticks.
 const clock=walk.clockQA.live()
 waterloo.set({sky:c.sky})
 walk.clockQA.unpin()
 if(!await walk.go(...c.pose))throw Error('Destination unavailable')
 await terrain.loadStart(c.pose[0],c.pose[1],410)
 await document.fonts.ready
 controls.clear()
 walk.render()
 const key=(state,code)=>window.dispatchEvent(new KeyboardEvent('key'+state,{code}))
 const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
 const rows=[]
 try{
   walk.freeze(false)
   let stamp=await frame()
   const start=stamp+4000
   while(stamp<start)stamp=await frame()
   const elapsed=p.elapsed,initial=clock.now().instant
   let turning=true,running=false,x=p.x,z=p.z,distance=0
   let angle=0,yaw=walk.chase.yaw
   let straighten=false,aligned=c.id!=='budget-shops'
   const sidewalk=.5-Math.PI/2
   key('down','ArrowLeft')
   let before=performance.now()
   const origin=before
   while(before-origin<10000){
     const tick=await frame(),now=performance.now()
     if(document.hidden||!document.hasFocus()||gl.isContextLost())throw Error('Interrupted sample')
     rows.push({ms:now-before,interval:tick-stamp,width:lens.screen.width,height:lens.screen.height})
     distance+=Math.hypot(p.x-x,p.z-z)
     x=p.x;z=p.z
     stamp=tick;before=now
     if(c.orbit){
       const d=walk.chase.yaw-yaw
       angle+=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))
       yaw=walk.chase.yaw
       continue
     }
     if(turning&&now-origin>=250){
       turning=false;key('up','ArrowLeft')
       // Correct the fraction of a frame between the timed release and this
       // callback so fast and slow machines run the same route.
       walk.chase.yaw=c.pose[2]+.54
     }
     // Face along the covered sidewalk after looking at the storefronts.
     // Running at the end of the first turn walks straight into a window.
     if(!aligned&&!straighten&&now-origin>=1100){straighten=true;key('down','ArrowRight')}
     if(straighten&&walk.chase.yaw<=sidewalk){
       key('up','ArrowRight');straighten=false;aligned=true
       walk.chase.yaw=sidewalk
     }
     if(!running&&now-origin>=2000){running=true;key('down','ShiftLeft');key('down','KeyW')}
   }
   const clockMs=clock.now().instant-initial
   if(!(p.elapsed>elapsed&&clockMs>0&&(c.orbit?angle>=2*Math.PI:distance>1))||gl.getError()!==gl.NO_ERROR)throw Error('No valid moving gameplay sample')
   return {gpu,rows,distance,angle,clockMs}
 }finally{controls.clear();walk.freeze()}
}

await withPlayer(tmpdir(),async(browser,url)=>{
 console.log('Live gameplay diagnostic',browser.version(),{width,height,deviceScaleFactor,touch:!!touch})
 for(const c of cases.filter(c=>c.device===(touch?'phone':'desktop'))){
   const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor,isMobile:!!touch,hasTouch:!!touch,timezoneId:'America/Toronto',locale:'en-CA'})
   let timer
   try{
     const page=await ctx.newPage(),errors=[]
     page.on('pageerror',e=>errors.push(e))
     page.on('response',r=>{if(r.status()>=400)errors.push(Error(r.url()))})
     await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
     await page.addInitScript(seed=>{
       Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
     },c.seed)
     await page.goto(url,{timeout:90000})
     await page.waitForFunction(()=>{
       if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
       return window.walk&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
     },null,{timeout:90000})
     const {gpu,rows,distance,angle,clockMs}=await Promise.race([page.evaluate(sample,{...c,orbit:!!orbit}),new Promise((_,reject)=>{
       timer=setTimeout(()=>reject(Error('Gameplay sample stalled')),90000)
     })])
     if(errors.length)throw errors[0]
     const n=rows.length,ms=rows.map(r=>r.ms).sort((a,b)=>a-b)
     const intervals=rows.map(r=>r.interval).sort((a,b)=>a-b)
     const percentile=(q,values=ms)=>+values[Math.ceil(q*n)-1].toFixed(2)
     const {width:w,height:h}=rows.toSorted((a,b)=>a.width-b.width)[Math.floor(n/2)]
     console.log(c.id,JSON.stringify({gpu,frames:n,fps:+(1000*n/ms.reduce((x,y)=>x+y,0)).toFixed(2),
       medianMs:percentile(.5),p95Ms:percentile(.95),p99Ms:percentile(.99),maxMs:percentile(1),
       p95IntervalMs:percentile(.95,intervals),p99IntervalMs:percentile(.99,intervals),
       maxIntervalMs:percentile(1,intervals),intervalsOver25ms:intervals.filter(t=>t>25).length,
       clockMs,...(orbit?{turns:+(angle/(2*Math.PI)).toFixed(2)}:{distanceM:+distance.toFixed(1)}),medianScene:[w,h]}))
   }finally{clearTimeout(timer);await ctx.close()}
 }
})
