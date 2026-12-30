// A calibration block on a plane, using the existing solver. No sled assets.
import assert from 'node:assert/strict'
import {PhysicsService} from '../../../../src/things/physics-and-ragdoll/service.ts'

function sample(friction,grade,speed){
  const solver=new PhysicsService()
  try{
    assert.ok(solver.material('base',{friction:.6,restitution:.2}).ok)
    assert.ok(solver.surface('base','hard',{friction,restitution:.03}).ok)
    const angle=Math.atan(grade),sin=Math.sin(angle),cos=Math.cos(angle)
    function add(id,mode,y,half,options={}){
      const body=solver.registerBody({owner:'test',id,mode,position:[0,y*cos,y*sin],
        orientation:[Math.sin(angle/2),0,0,Math.cos(angle/2)],
        parts:[{id:'foot',shape:{kind:'box',half}}],...options})
      assert.ok(body.ok,body.reason)
      return body.handle
    }
    add('track','static',-.1,[5,.1,10])
    const tray=add('tray','awake',.03,[.2,.03,.4],
      {velocity:[0,0,-speed],mass:1,gravity:true,material:'base'})
    for(let i=0;i<120;i++)solver.advance(1/120)
    const {velocity,position}=solver.read(tray)
    return {speed:Math.hypot(...velocity),travel:Math.hypot(position[0],position[1]-.03*cos,position[2]-.03*sin)}
  }finally{solver.dispose()}
}

for(const friction of [.18,.065,.15,.055,.2,.08,.24,.045]){
  const {speed,travel}=sample(friction,0,4)
  assert.ok(Math.abs(speed-(4-9.81*friction))<.001)
  assert.ok(Math.abs(travel-(4-4.905*friction))<.010)
  console.log({friction,speed,travel})
}
for(const friction of [.15,.10,.055]){
  const {speed,travel}=sample(friction,.10,0)
  const expected=9.81*Math.max(0,.10-friction)/Math.sqrt(1.01)
  assert.ok(Math.abs(speed-expected)<.001)
  assert.ok(Math.abs(travel-expected/2)<.005)
  console.log({grade:.10,friction,speed,travel})
}
