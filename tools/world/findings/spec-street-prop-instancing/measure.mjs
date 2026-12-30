// Diagnostics for the unmodified game. This is not a device certification run.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {writeFileSync} from 'node:fs'
import {game} from '../../../things/performance-budget/session.mjs'
import {cases} from '../../../things/performance-budget/cases.mjs'
import {destination} from '../../../things/performance-budget/probe.mjs'
import {frames,percentile,heapBytes} from '../../../things/performance-budget/passes.mjs'

const poses={U:[1391,588,2.42,.23],S:[-180.8,-19.2,.334,.06],
  H:[1390.8,588,Math.PI,.23],X:[1349.6,640.77,-2.14,.2]}
const out=destination(process.argv[2])
const max=(list,k)=>Math.max(...list.map(r=>r[k]))
const elapsed=t=>t.slice(1).map((n,i)=>n-t[i])
const write=(name,v)=>writeFileSync(join(out,name+'.json'),JSON.stringify(v,null,2)+'\n')

async function views({page},id,name){
  const report=await page.evaluate(async id=>{
    await walk.materialQA.settled()
    await __take.drain()
    const {x,y,z}=walk.p
    const wide=id==='H'?[1386.8,-3.5,590.1]:id==='S'?[-176,y+9,-11]:[1387,y+26,601]
    const target=id==='H'?[1390.8,-5.6,591.6]:id==='S'?[-182,y+1,-24]:[1357.2,y+1,633.1]
    const [u,v,w]=wide.map((a,i)=>a-target[i])
    const views=[{id:'close',type:'player'},
      {id:'wide',type:'fixed',at:wide,angles:[Math.atan2(u,w),Math.atan2(v,Math.hypot(u,w))]}]
    const row=await sampleBoundary({tick:0,views})
    const images={}
    budgetMeter.begin()
    for(const view of views){
      const {png}=sampleView({view,tick:0})
      const {calls,triangles}=budgetMeter.finish()
      images[view.id]={calls,triangles,png:png||walk.renderer.domElement.toDataURL().split(',')[1]}
    }
    return {x,y,z,images,environment:row.environment,cameras:row.cameras,blocked:walk.info().blocked,
      wet:walk.info().wet,keys:walk.streaming.stats().keys,traffic:row.actors.traffic.length,people:row.actors.people.length}
  },id)
  for(const [key,img] of Object.entries(report.images)){
    writeFileSync(join(out,name+'-'+key+'.png'),Buffer.from(img.png,'base64'))
    delete img.png
  }
  return report
}

async function walkTest({page},id,name){
  const result=await page.evaluate(async id=>{
    await sampleBoundary({tick:0,views:[]})
    const {p,phys}=walk
    const hit=phys.outdoor.grid.at(1390.8,591.97).filter(w=>w.a[0]===1390.8&&w.a[1]===591.97)
    const points=[],images=[]
    const side={id:'side',type:'fixed',at:[1386.8,-3.5,590.1],angles:[Math.atan2(-4,-1.5),Math.atan2(2.1,Math.hypot(4,1.5))]}
    for(let i=0;i<=(id==='H'?210:150);i++){
      if(i===151||i===181)dispatchEvent(new KeyboardEvent(i===151?'keydown':'keyup',{code:'KeyS'}))
      if(i===1||i===121)dispatchEvent(new KeyboardEvent(i===1?'keydown':'keyup',{code:'KeyW'}))
      if(i)__take.advance(i)
      points.push([i,p.x,p.y,p.z,Math.hypot(p.x-1390.8,p.z-591.97)])
      if([0,110,120,150].includes(i))walk.render()
      if(id==='H'&&[113,114,120,210].includes(i))images.push([i,sampleView({view:side,tick:i}).png])
    }
    return {images,hit,first:points.find(r=>r[4]<.475001)??null,min:Math.min(...points.map(r=>r[4])),points}
  },id)
  for(const [t,png] of result.images)writeFileSync(join(out,name+'-'+t+'.png'),Buffer.from(png,'base64'))
  delete result.images
  return result
}

async function sample({page,cdp}){
  return [heapBytes(await cdp.send('Runtime.getHeapUsage')),await page.evaluate(()=>budgetMeter.storage.peak)]
}

async function costs(s,id,mode,name){
  const {page}=s
  if(id==='S'){
    const samples=mode==='memory'?[await sample(s)]:[]
    const {rows,landing}=await page.evaluate(async({pose,mode})=>{
      const [x,z,yaw,pitch]=pose
      await sampleBoundary({tick:0,views:[]})
      const meter=mode==='draw'?budgetMeter:null
      const rows=[],cam=walk.chase.camera
      let flying=true,tick=0
      meter?.begin()
      const flight=walk.travel(0,{x,z,yaw,pitch}).finally(()=>{flying=false})
      while(flying){
        await new Promise(requestAnimationFrame)
        const {calls,triangles}=meter?.finish()??{}
        rows.push({now:realNow(),at:cam.position.toArray(),calls,triangles})
        // Keep capture-harness timers moving through the hold, without ticking a landed player.
        if(flying)__take.advance(++tick)
      }
      await flight
      return {rows,landing:walk.info()}
    },{pose:poses.U,mode})
    if(mode==='memory')samples.push(await sample(s))
    assert.equal(landing.x,poses.U[0])
    assert.equal(landing.z,poses.U[1])
    assert.equal(Math.max(...rows.map(r=>r.at[1])),545)
    write(name+'-trace',rows)
    const intervals=elapsed(rows.map(r=>r.now))
    if(mode==='time')return {intervals:intervals.length,p95:percentile(intervals),max:Math.max(...intervals)}
    if(mode==='memory')return {endpoints:samples}
    return {calls:max(rows,'calls'),triangles:max(rows,'triangles')}
  }
  if(mode==='memory'){
    const samples=[await sample(s)]
    await page.evaluate(()=>sampleBoundary({tick:0,views:[]}))
    for(let t=0;t<=s.c.ticks;t++){
      await page.evaluate(({t,inputs})=>{
        for(const [at,op,code] of inputs)if(at===t-1)dispatchEvent(new KeyboardEvent('key'+op,{code}))
        if(t)__take.advance(t)
        const seed=__take.seed
        walk.render()
        __take.seed=seed
      },{t,inputs:s.c.inputs})
      samples.push(await sample(s))
    }
    write(name+'-samples',samples)
    return {heap:max(samples,0),graphics:max(samples,1)}
  }
  const {rows,entries,renderer}=await frames(s,mode)
  write(name+'-trace',{rows,entries})
  const intervals=elapsed(entries)
  if(mode==='time')return {renderer,p95:percentile(intervals),max:Math.max(...intervals)}
  const draws=rows.map(r=>r.raw)
  return {calls:max(draws,'calls'),triangles:max(draws,'triangles')}
}

await game(out,async open=>{
  for(const profile of cases.slice(0,2)){
    const jobs=['U-images','S-images','H-images','X-images']
    if(profile.device==='desktop')jobs.push('H-walk','U-walk')
    if(process.argv.includes('--costs')){
      const places=profile.device==='desktop'?['U','S','H']:['U','S']
      for(const id of places)for(const pass of ['time','draw','memory'])jobs.push(id+'-'+pass)
    }
    for(const job of jobs){
      if(process.argv.includes('--contact')&&!job.startsWith('H-'))continue
      const [id,mode]=job.split('-'),name=profile.device+'-'+job
      const contact=id==='H'&&['time','draw','memory'].includes(mode)
      const inputs=contact?[[0,'down','KeyW'],[120,'up','KeyW'],[150,'down','KeyS'],[180,'up','KeyS']]:[]
      const c={...profile,id:'prop-'+id.toLowerCase(),pose:poses[id],inputs,ticks:contact?210:120}
      await open(c,mode==='walk'?'time':mode,async s=>{
        const r=mode==='images'?await views(s,id,name):mode==='walk'?await walkTest(s,id,name):await costs(s,id,mode,name)
        write(name,r)
        console.log(name,r.images??r.first??r.min??r)
      })
    }
  }
})
