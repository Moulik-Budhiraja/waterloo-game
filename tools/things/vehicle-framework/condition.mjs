import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export async function checks(page,shot,tap,advance,out,phase){
  const run=async(name,...actions)=>{
    await page.evaluate(actions=>{
      const l=walk.vehicleLab
      for(const a of actions)l.at(l.snapshot().time,a)
      walk.update(0,true)
    },actions)
    const s=await shot(name)
    console.log(name,s.unit.condition.engine,s.unit.condition.lamps,s.probe)
    return s
  }
  const trace=async name=>{
    const t=await page.evaluate(()=>walk.vehicleLab.trace())
    writeFileSync(resolve(out,name+'.json'),JSON.stringify(t))
    return t
  }
  if(phase==='winter'){
    await page.evaluate(()=>walk.vehicleLab.reset('A','Snow'))
    const start=await shot('winter')
    assert(Math.abs(start.y-7.439004)<.01)
    const lit=await run('lit','lamps')
    assert.deepEqual(lit.unit.condition.lamps,[true,true])
    assert.deepEqual(lit.probe.pane,['glass-front-left'])
    await advance(.1)
    const broken=await run('broken','break')
    await advance(.1)
    const replay=await run('replay','repeat')
    assert.deepEqual(replay.unit.condition,broken.unit.condition)
    assert.equal(replay.unit.condition.breaks,1)
    assert.deepEqual(replay.unit.condition.lamps,[false,true])
    await advance(.1);await run('removed','remove')
    await advance(.1)
    const hole=await run('hole','probe')
    assert.deepEqual(hole.probe.pane,[])
    assert.deepEqual(hole.probe.frame,['upright-left'])
    assert.equal(hole.lock,start.lock);assert.equal(hole.grants,0)
    await advance(.1)
    const repaired=await run('repaired','lens')
    assert.deepEqual(repaired.unit.condition.lamps,[true,true])
    assert.deepEqual(repaired.probe.pane,[])
    await trace('utility')
    await tap('e');await tap('1')
    const paid=await shot('paid')
    assert(paid.cash===33&&paid.driving&&paid.unit.condition.engine==='running')
    await tap('e');await advance(.3)
    assert(Math.abs((await shot('open')).angle)>1.13)
    await advance(1.1)
    const parked=await shot('parked')
    assert(!parked.driving&&parked.bodies===1&&parked.unit.condition.engine==='off'&&!parked.probe.pane.length)
    return
  }
  await page.evaluate(()=>walk.vehicleLab.reset('C'))
  const sedan=await shot('sedan')
  assert(Math.abs(sedan.y-7.380902)<.01)
  assert.equal(sedan.unit.condition.breaks,0)
  const tank=await run('tank','tank')
  assert.equal(tank.unit.condition.stores[0].amount,1)
  assert.equal(tank.unit.condition.engine,'running')
  const empty=await run('empty','drain')
  assert.equal(empty.unit.condition.stores[0].amount,0)
  assert.equal(empty.unit.condition.engine,'stalled')
  assert.equal(empty.unit.condition.torque,0)
  for(const [a,engine] of [['fill','stalled'],['ignite','running'],['fail','disabled'],['ignite','disabled'],['engine','off']]){
    await advance(.1)
    const s=await run(a+engine,a)
    assert.equal(s.unit.condition.engine,engine)
    assert.equal(s.unit.condition.stores[0].amount,2)
  }
  await run('pedal','pedal')
  await advance(.1)
  const loose=await run('loose','bumper')
  const again=await run('again','repeat')
  assert.deepEqual(again.unit.condition,loose.unit.condition)
  const {free,attachedMass}=loose.unit.condition
  assert.equal(free.length,1)
  assert.equal(free[0].mass+attachedMass,tank.unit.condition.attachedMass)
  assert.deepEqual(free[0].velocity,[0,0,0])
  assert.deepEqual(tank.probe.bumper,['bumper-front'])
  assert.deepEqual(loose.probe.bumper,[])
  const t=await trace('sedan')
  assert.equal(t.find(r=>r.input==='pedal').result.meter,null)
  assert(t.find(r=>r.input==='pedal').result.pedals)
  assert.equal(t.filter(r=>r.input==='ignite')[1].result.status,'refused')
}
