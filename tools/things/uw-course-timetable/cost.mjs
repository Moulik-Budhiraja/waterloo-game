import assert from 'node:assert/strict'
import {fixture,day,mc} from './fixtures.mjs'

// No production term is publishable. Use T at its first tied boundary (590).
// Hold the scene fixed, alternating live lookups and their recorded outputs.
export async function budget(page,phone){
  const cdp=await page.context().newCDPSession(page)
  const sample=async()=>{
    const {usedSize,backingStorageSize}=await cdp.send('Runtime.getHeapUsage')
    return usedSize+backingStorageSize
  }
  const pairs=[]
  const recorded=await page.evaluate(({input,mc,day})=>{
    const q=walk.timetableQA,t=q.create(input),at=q.pin(day,590)
    try{return {at,room:t.roomAt(mc,at).status,next:t.next(mc,at).group}}
    finally{q.dispose()}
  },{input:fixture(),mc,day})
  assert.equal(recorded.room,'free')
  assert.equal(recorded.next,'B')
  try{
    for(let i=0;i<3;i++){
      const pair={}
      for(const full of (i%2?[false,true]:[true,false])){
        await page.evaluate(()=>walk.timetableQA.dispose())
        await cdp.send('HeapProfiler.collectGarbage')
        const base=await sample()
        const readings=await page.evaluate(async({input,mc,expected,full})=>{
          const q=walk.timetableQA,{at}=expected
          const owner='uw-course-timetable',trace=q.recordCosts(()=>({}),realNow)
          const replay=full?null:q.control(owner,Array(120).fill(expected))
          const t=full?q.create(input):null
          const times=[],work=[],draws=[]
          try{
            for(let tick=0;tick<=120;tick++){
              await new Promise(requestAnimationFrame)
              times.push(realNow())
              if(tick===120)break
              let value
              const mark=realNow()
              if(full)value={room:t.roomAt(mc,at).status,next:t.next(mc,at).group}
              else{replay.advance(tick);value=expected}
              work.push(realNow()-mark)
              if(value.room!=='free'||value.next!=='B')throw Error('Inconsistent boundary')
              walk.render()
              const {calls,triangles}=walk.info()
              draws.push([calls,triangles])
            }
            // Stage a refresh with the prior service still readable. Retain
            // the old snapshot and its input through the peak heap sample.
            if(full){
              window.refreshBuffers={input,prior:q.isolated(input,at),retained:t.bookings(mc,at-6000000,at+6000000)}
              q.install({...input,revision:'refresh'})
            }
            return {at,times,work,draws}
          }finally{trace.disconnect();replay?.finish()}
        },{input:fixture(),mc,expected:recorded,full})
        const heap=await sample()-base
        await page.evaluate(()=>{window.refreshBuffers?.prior.dispose();delete window.refreshBuffers;walk.timetableQA.dispose()})
        const {times,work,draws,at}=readings
        const sorted=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
        pair[full?'full':'control']={at,p95:sorted[113],worst:sorted.at(-1),heap,
          exclusive:work.sort((a,b)=>a-b)[113],calls:Math.max(...draws.map(d=>d[0])),
          triangles:Math.max(...draws.map(d=>d[1])),draws,times}
      }
      assert.deepEqual(pair.full.draws,pair.control.draws)
      pairs.push(pair)
    }
  }finally{await cdp.detach()}
  const median=xs=>xs.sort((a,b)=>a-b)[1]
  const delta=median(pairs.map(({full,control})=>Math.max(0,full.p95-control.p95)))
  const heap=Math.max(0,...pairs.map(({full,control})=>full.heap-control.heap))
  const p95=median(pairs.map(p=>p.full.p95)),worst=Math.max(...pairs.map(p=>p.full.worst))
  const exclusive=median(pairs.map(p=>p.full.exclusive))
  const withinOwner=Math.max(exclusive,delta)<=(phone?2:1)&&heap<=(phone?16:32)*1048576
  const withinFrame=p95<=(phone?35:20)&&worst<=(phone?70:50)&&
    pairs.every(p=>p.full.calls<=(phone?1200:1500)&&p.full.triangles<=(phone?4000000:5000000))
  return {summary:{delta,exclusive,heap,p95,worst,withinOwner,withinFrame},pairs}
}
