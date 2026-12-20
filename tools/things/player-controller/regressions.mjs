import assert from 'node:assert/strict'
import {grid} from '../physics-and-ragdoll/grid.mjs'

// Keep the owner's workload, thresholds and clock separate from the
// 120-step walking budget. The fall fixture always owns its physical rig.
export async function regressions({page,save}){
  assert(process.argv.includes('--metrics'),'Run physics comparisons without captures')
  // bodyLab.reset restores poses, but damage-model keeps the same
  // resident's fatal health state for the page lifetime. Run each
  // half in a fresh context so resident 321 starts alive both times.
  const mode=process.argv.filter(s=>s==='--bound'||s==='--legacy')
  assert.equal(mode.length,1,'Run --physics --metrics separately with --legacy and --bound')
  const bound=mode[0]==='--bound'
  const prefix=bound?'bound-':'legacy-'
  const reset=()=>page.evaluate(async bound=>{
    const {controllerTest:c,bodyLab:l,activityTest:a}=walk
    c.clear()
    await l.reset('F',138)
    l.traceSteps(false)
    a.isolate(false)
    // Keep both runs in the owner's bodyLab loop. Calling c.reset here
    // would additionally run chase, pose, and world updates only in one arm.
    // That loop already advances elapsed. Sample neutral input before
    // the controller stages, and relinquish it to the owner's fall fixture.
    if(bound){
      const idle={forward:0,right:0,jump:false,run:false}
      l.service.beforeStep(()=>{
        if(!l.falls.active&&!l.service.falls?.player)c.controller.collect(0,idle,0)
      })
      c.controller.connect(l.service)
    }
    if(!!l.service.movement!==bound)throw Error('Wrong physics comparison binding')
  },bound)
  const record=(name,data)=>save(prefix+name,data)
  let empty
  try{
    await grid({page,reset,save:(name,data)=>{
      if(name==='empty')empty=data.p95
      record(name,data)
    }})
  }catch(e){
    if(!/p95 increase .* exceeds 3 ms/.test(e.message))throw e
  }
  const steps=await page.evaluate(()=>walk.controllerTest.read().step)
  if(bound)assert.equal(steps,1260,'The bound grid must also solve every controller tick')
  const batches=[]
  for(let i=0;i<21;i++){
    await reset()
    const trial=await page.evaluate(()=>{
      const l=walk.bodyLab
      walk.activityTest.isolate(false)
      l.falls.stand()
      if(!l.falls.hit(240))throw Error('Refused fall')
      const t=wallClock()
      for(let j=0;j<30;j++)walk.update(1/60)
      return {ms:(wallClock()-t)/30,active:!!walk.avatar.body.controlled,tick:l.tick}
    })
    assert(trial.active&&trial.tick===60)
    if(i)batches.push(trial.ms)
  }
  batches.sort((a,b)=>a-b)
  record('one-fall',{p95:batches[18],increase:batches[18]-empty,pass:batches[18]-empty<=3})
  await reset()
  const fatal=await page.evaluate(()=>{
    const {bodyLab:l,crowd,city}=walk
    l.traceSteps(true,false)
    const plate=l.place({id:'plate',mode:'static',position:[0,.35,-5],
      parts:[{id:'floor',shape:{kind:'box',half:[5,.05,9]}}]})
    const car=l.place({id:'driver',car:'player',family:0,position:[0,.4,-2],yaw:0,speed:25})
    if(!plate.ok||!car.ok||!l.resident(0,-6,.4))throw Error('Invalid collision fixture')
    const incident=city.state.incident,selected=crowd.selected
    let incidents=0
    city.state.incident=function(...args){incidents++;return incident.apply(this,args)}
    crowd.selected=[]
    try{
      for(let i=0;i<100&&!incidents;i++)l.advance(1/120,120)
      l.cars.input(0,0,true)
      const h=l.handle('driver'),state=l.service.read(h)
      l.service.impulseAt(h,state.position,state.velocity.map(x=>-x*state.mass))
      l.advance(.18);l.advance(2);l.advance(30-l.time)
      const rig=l.service.states().filter(b=>b.id==='321')
      return {tick:l.tick,incidents,fatal:crowd.encounters.active.get(321)?.fatal,
        faults:l.trace().events.filter(e=>e.kind==='fault').length,
        parts:rig.length,asleep:rig.filter(b=>b.mode==='sleeping').length}
    }finally{city.state.incident=incident;crowd.selected=selected}
  })
  record('fatal',fatal)
  assert(fatal.fatal&&fatal.incidents===1&&fatal.parts===15&&fatal.tick===3600)
  for(const up of [false,true]){
    await reset()
    const plants=await page.evaluate(up=>{
      const l=walk.bodyLab
      walk.activityTest.isolate(false)
      l.traceSteps(true,false)
      for(const [id,x,y] of [['low',-1.52,.35],['high',1.48,.49]]){
        if(!l.place({id,mode:'static',position:[x,y,-3],
          parts:[{id,shape:{kind:'box',half:[1.5,.05,2.5]}}]}).ok)throw Error('Invalid tread')
      }
      l.falls.settle(up)
      while(l.tick<300&&!l.trace().events.some(e=>e.kind==='lift'))l.advance(1/120,120)
      return l.falls.pose()?.plants.map(({name,point:[x,y,z]})=>{
        const hit=l.service.ray([x,y+.2,z],[x,y-.3,z],{owner:'lab'})[0]
        return {name,part:hit?.part,gap:hit?y-hit.point[1]:null}
      })
    },up)
    record('plants-'+up,plants)
    assert.equal(plants.length,4)
  }
  // A fresh, separately timed empty pitch gives a comparable paired
  // walking measurement after both workloads, outside every solver timer.
  const repeat=await page.evaluate(async()=>{
    const c=walk.controllerTest
    await c.reset('F')
    try{return c.measure(wallClock)}finally{c.clear()}
  })
  record('walking-repeat',{...repeat,pass:repeat.paired.p95<=.25})
  assert.equal(repeat.managed.steps,2520)
}
