import test from 'node:test'
import assert from 'node:assert/strict'
import {demand,pad} from '../src/things/locomotion-gaits/drive.ts'

for(const source of ['touch','pad'])test(`${source} gait tiers and running credit are independent of stick direction`,()=>{
  const failures=[]
  for(const [radius,speed,full] of [[0,0,1.4],[.25,1.4,1.4],[.5,3,3],[.91,5.8,5.8],[1,7,7]]){
    let tier=0,sprint=0,running=0
    for(let degree=0;degree<360;degree++){
      const angle=degree*Math.PI/180,x=Math.cos(angle),y=Math.sin(angle)
      const raw=.1+.9*radius
      const [right,forward]=source==='pad'?pad(raw*x,-raw*y):[radius*x,radius*y]
      const q=demand({source,right,forward,run:Math.hypot(right,forward)>.91,explicit:false,runAllowed:true})
      assert.equal(q.speed,speed,`${source} radius ${radius} at ${degree} degrees`)
      if(q.full!==full)tier++
      if(q.sprint!==(speed>5.8))sprint++
      // With no speed limit the controller's goal equals the requested speed.
      if((q.speed>=5.8)!==(speed>=5.8))running++
    }
    if(tier||sprint||running)failures.push({radius,tier,sprint,running})
  }
  assert.deepEqual(failures,[])
})

test('real changes either side of the running rim still interpolate',()=>{
  for(const source of ['touch','pad'])for(const delta of [-1e-10,1e-10]){
    const radius=.91+delta
    const [right,forward]=source==='pad'?pad(0,-(.1+.9*radius)):[0,radius]
    const q=demand({source,right,forward,run:delta>0,explicit:false,runAllowed:true})
    const slope=delta<0?(5.8-3)/(.91-.5):(7-5.8)/(1-.91)
    assert.ok(Math.abs(q.speed-(5.8+delta*slope))<1e-14)
    assert.equal(q.full,delta<0?5.8:7)
    assert.equal(q.sprint,delta>0)
  }
})
