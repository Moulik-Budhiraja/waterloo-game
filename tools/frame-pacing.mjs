// A local diagnostic for the live loop. Capture and release checks use a
// fixed simulation clock and cannot exercise adaptation to real frame times.
import {tmpdir} from 'node:os'
import {parseArgs} from 'node:util'
import {cases} from './things/performance-budget/cases.mjs'
import {details,qualities} from '../src/graphics-quality.ts'
import {withPlayer} from './things/performance-budget/session.mjs'

const {values:{retina,touch,orbit,tour,night,route,quality='full',detail,'min-seconds':seconds}}=parseArgs({options:{
  retina:{type:'boolean'},touch:{type:'boolean'},orbit:{type:'boolean'},tour:{type:'boolean'},
  night:{type:'boolean'},route:{type:'string'},quality:{type:'string'},detail:{type:'string'},'min-seconds':{type:'string'}
}})
if(!qualities.includes(quality))throw Error('Choose a quality from '+qualities.join(', '))
// Single choices from Settings over that quality, such as pace=smooth,rooms=near.
const own=(detail?.split(',')??[]).map(pair=>pair.split('='))
for(const [key,value] of own)if(!Object.hasOwn(details,key)||!Object.hasOwn(details[key],value))
  throw Error('Unknown detail '+key+'='+value)
if(retina&&touch)throw Error('Choose one display layout')
if(orbit&&tour)throw Error('Choose one camera route')
// Slow frames cap simulated movement. A longer tour can complete a full
// turn without changing the input sequence or accepting incomplete turns.
const minimum=seconds===undefined?0:Number(seconds)*1000
if(seconds!==undefined&&(!tour||!(minimum>0&&minimum+90000<=0x7fffffff)))
  throw Error('Use --min-seconds with --tour and a positive duration within the timer limit')
const [width,height]=retina?[1440,900]:cases[touch?1:0].viewport
const deviceScaleFactor=retina||touch?2:1

// The longer courtyard run revisits the glass after a full circuit.
// Keep new cases local to this tool. The release checks use fixed inputs.
const available=tour?[
 {id:'engineering',pose:[161.3,-371.445,-3.427,.024],duration:47000},
 {id:'courtyard-turn',pose:[159.874266,-376.172448,7.1,.024],turn:true,duration:9000},
 {id:'student-life',pose:[-240.469,-259.437,1.801,-.074]},
 {id:'davis',pose:[21.41,-319.976,1.833,-.112]},
 {id:'terminal',pose:[162.86,-488.18,0,.17]},
 {id:'creek',pose:[-217,-25.8,-1.76,.31],sky:'Snow'},
 {id:'perimeter',pose:[1219.8,505.07,1.353,-.167]},
 {id:'silver-lake',pose:[720.51,448.82,-1.045,.16],sky:'Snow'}
].map(c=>({...cases[touch?1:0],tour:true,...c,duration:Math.max(c.duration??22000,minimum)})):
 cases.filter(c=>c.device===(touch?'phone':'desktop'))
const routes=available.filter(c=>route===undefined||route===c.id)
  .map(c=>night?{...c,night,when:c.when.replace(/T\d\d:\d\d:\d\d/,'T22:00:00')}:c)
if(!routes.length)throw Error('Choose a route from '+available.map(c=>c.id).join(', '))

async function sample(c){
 const {renderer,waterloo,controls,terrain,lens,p}=walk
 const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
 walk.freeze()
 walk.graphics=c.quality
 for(const [key,value] of c.own)walk.detail(key,value)
 // Seed the wall clock through /conditions, then let schedules advance
 // normally. Setting a fixture minute suppresses all clock ticks.
 const clock=walk.clockQA.live()
 waterloo.set({sky:c.sky})
 walk.clockQA.unpin()
 if(!await walk.go(...c.pose))throw Error('Destination unavailable')
 // Tours include normal streaming after arrival. Keep the original
 // sprint's explicit starting conditions for comparisons with past runs.
 if(!c.tour){
   await terrain.loadStart(c.pose[0],c.pose[1],410)
   await document.fonts.ready
 }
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
   if(c.night&&!(waterloo.value.minute>=1320&&waterloo.value.minute<1325))
     throw Error('Expected the game clock to start at 22:00')
   const elapsed=p.elapsed,initial=clock.now().instant
   let turning=true,running=false,x=p.x,z=p.z,distance=0
   let angle=0,yaw=walk.chase.yaw
   let straighten=false,aligned=c.id!=='budget-shops'
   const sidewalk=.5-Math.PI/2
   // Change keys only at the boundaries. Driving from animation timestamps
   // keeps later key changes on schedule after a missed frame.
   const steps=c.turn?[[0,['ArrowRight']]]:[
     [0,['ArrowLeft']],[6000,['ShiftLeft','KeyW']],[10000,['ShiftLeft','KeyS']],
     [14500,['ArrowRight']],[20500,[]]
   ]
   let held=[]
   const drive=elapsed=>{
     const t=elapsed%30000
     const keys=steps.findLast(([start])=>start<=t)[1]
     if(held===keys)return
     for(const code of held)if(!keys.includes(code))key('up',code)
     for(const code of keys)if(!held.includes(code))key('down',code)
     held=keys
   }
   if(c.tour)drive(stamp-start)
   else key('down','ArrowLeft')
   let before=performance.now()
   const origin=before
   while(c.tour?stamp-start<c.duration:before-origin<10000){
     const tick=await frame(),now=performance.now()
     if(document.hidden||!document.hasFocus()||gl.isContextLost())throw Error('Interrupted sample')
     const {width,height,samples}=lens.screen
     rows.push({ms:now-before,interval:tick-stamp,width,height,samples,shadow:walk.sun.shadow.mapSize.x})
     distance+=Math.hypot(p.x-x,p.z-z)
     x=p.x;z=p.z
     stamp=tick;before=now
     if(c.orbit||c.tour){
       if(c.tour)drive(stamp-start)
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
   const error=gl.getError()
   if(!(p.elapsed>elapsed&&clockMs>0&&(c.orbit||c.tour?angle>=2*Math.PI:distance>1))||error!==gl.NO_ERROR)
     throw Error('No valid moving gameplay sample '+JSON.stringify({
       route:c.id,frames:rows.length,elapsed:p.elapsed-elapsed,clockMs,distance,angle,error
     }))
   return {gpu,rows,distance,angle,clockMs}
 }finally{controls.clear();walk.freeze()}
}

await withPlayer(tmpdir(),async(browser,url)=>{
 console.log('Live gameplay diagnostic',browser.version(),{width,height,deviceScaleFactor,touch:!!touch,quality,detail})
 for(const c of routes){
   const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor,isMobile:!!touch,hasTouch:!!touch,timezoneId:'America/Toronto',locale:'en-CA'})
   let timer
   try{
     const page=await ctx.newPage(),errors=[]
     page.on('pageerror',e=>errors.push(e))
     // Streaming catches rejected tile loads and reports them to the console.
     // Missing scenery can make a broken run look faster.
     page.on('console',m=>{if(m.type()==='error')errors.push(Error(m.text()))})
     page.on('response',r=>{if(r.status()>=400)errors.push(Error(r.url()))})
     await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(c.when),report:null}}))
     await page.addInitScript(({seed,sky})=>{
       if(sky)localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky}))
       Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
     },{seed:c.seed,sky:c.tour?c.sky:undefined})
     await page.goto(url,{timeout:90000})
     await page.waitForFunction(()=>{
       if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
       return window.walk&&getComputedStyle(document.querySelector('#loading')).opacity==='0'
     },null,{timeout:90000})
     const {gpu,rows,distance,angle,clockMs}=await Promise.race([page.evaluate(sample,{...c,quality,own,orbit:!!orbit}),new Promise((_,reject)=>{
       timer=setTimeout(()=>reject(Error('Gameplay sample stalled')),90000+(c.duration??0))
     })])
     if(errors.length)throw errors[0]
     const n=rows.length,ms=rows.map(r=>r.ms).sort((a,b)=>a-b)
     const intervals=rows.map(r=>r.interval).sort((a,b)=>a-b)
     const percentile=(q,values=ms)=>+values[Math.ceil(q*n)-1].toFixed(2)
     const {width:w,height:h}=rows.toSorted((a,b)=>a.width-b.width)[Math.floor(n/2)]
     // A median hides temporary resolution, sampling and shadow reductions.
     // Read the actual render target each frame, then group the settings
     // outside the timed loop. HDR can support fewer samples than requested.
     const settings=new Map()
     for(const {width,height,samples,shadow} of rows){
       const key=[width,height,samples,shadow].join('/')
       if(!settings.has(key))settings.set(key,{scene:[width,height],samples,shadow,frames:0})
       settings.get(key).frames++
     }
     console.log(c.id,JSON.stringify({gpu,frames:n,fps:+(1000*n/ms.reduce((x,y)=>x+y,0)).toFixed(2),
       medianMs:percentile(.5),p95Ms:percentile(.95),p99Ms:percentile(.99),maxMs:percentile(1),
       intervalFps:+(1000*n/intervals.reduce((x,y)=>x+y,0)).toFixed(2),
       p95IntervalMs:percentile(.95,intervals),p99IntervalMs:percentile(.99,intervals),
       maxIntervalMs:percentile(1,intervals),intervalsOver25ms:intervals.filter(t=>t>25).length,
       missedRefreshes:intervals.reduce((n,t)=>n+Math.max(0,Math.round(t*60/1000)-1),0),
       clockMs,...(c.night?{when:c.when}:{}),...(orbit||c.tour?{turns:+(angle/(2*Math.PI)).toFixed(2)}:{}),
       ...(!orbit?{distanceM:+distance.toFixed(1)}:{}),medianScene:[w,h],settings:[...settings.values()]}))
   }finally{clearTimeout(timer);await ctx.close()}
 }
})
