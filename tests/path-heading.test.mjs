import test from 'node:test'
import assert from 'node:assert/strict'
import {sample} from '../src/paths.ts'

for(const returning of [false,true])test(`${returning?'returning':'outbound'} walker turns smoothly across the ±π path joint`,()=>{
  // The two segment headings are just below +π and just above -π.
  const leg=Math.hypot(1,5),bend=Math.atan2(1,5)
  const m={path:[[1,0],[0,5],[1,10]],times:[0,leg,2*leg],points:3,span:2*leg,speed:1,time:0}
  const joint=leg+(returning?m.span/m.speed+2.7:0)
  const centre=returning?0:Math.PI
  let previous
  for(let i=-100;i<=100;i++){
    sample(m,joint+i/100)
    const angle=m.a-centre
    const offset=Math.atan2(Math.sin(angle),Math.cos(angle))
    const progress=returning?-offset:offset
    if(i===-100)assert.ok(Math.abs(progress+bend)<1e-8)
    if(i===100)assert.ok(Math.abs(progress-bend)<1e-8)
    if(previous!==undefined){
      const step=progress-previous
      assert.ok(step>=-1e-8&&step<bend/4,`unexpected turn of ${step} radians at sample ${i}`)
    }
    previous=progress
  }
})
