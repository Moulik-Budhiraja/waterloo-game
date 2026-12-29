import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {frozenSteps} from './frozen-steps.mjs'

function page({load=0,exit=Infinity}={}){
  const train={run:{shift:{now:0}},state:{at:1,open:0}}
  const steps=[],turns=[],draws=[]
  let time=0,attempts=0
  const walk={
    phys:{riding:true},transit:{trains:[train]},
    update(dt){
      time+=11
      if(++attempts<=load)return
      steps.push(dt)
      if(steps.length===exit)this.phys.riding=false
      if(++train.run.shift.now===271)train.state.open=1
    },
    render(){draws.push(steps.length)},
    info(){return steps.length}
  }
  // As in Playwright, the page only sees the serialized function.
  const run=runInNewContext('('+frozenSteps+')',{
    walk,performance:{now:()=>time},
    requestAnimationFrame(done){time+=16;done(time)},
    setTimeout(done,ms){assert.equal(ms,0);turns.push(steps.length);done()}
  })
  return {run,steps,turns,draws,attempts:()=>attempts}
}

test('fast-forward gives queued replies a turn without changing the ticks or draws',async()=>{
  const {run,steps,turns,draws}=page()
  assert.equal(await run({ticks:1300}),1300)
  assert.deepEqual(steps,new Array(1300).fill(1/60))
  assert.deepEqual(draws,[1300])
  assert.ok(turns.length>1)
  assert.ok(turns.every((at,i)=>at<1300&&at-(turns[i-1]??0)<=10))
})

test('a ride counts only completed ticks and still requires the doors to open',async()=>{
  const {run,steps,draws,attempts}=page({load:4})
  assert.equal(await run({ticks:270,ride:true}),false)
  assert.equal(await run({ticks:1,ride:true}),true)
  assert.deepEqual(steps,new Array(271).fill(1/24))
  assert.equal(attempts(),275)
  assert.deepEqual(draws,[270,271])
})

test('a stalled or interrupted ride still fails',async()=>{
  await assert.rejects(page({load:Infinity}).run({ticks:1,ride:true}),/ION stalled at 0/)
  await assert.rejects(page({exit:15}).run({ticks:30,ride:true}),/Ride interrupted at 14/)
})
