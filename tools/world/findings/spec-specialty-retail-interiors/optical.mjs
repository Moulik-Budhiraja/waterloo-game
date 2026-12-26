// Each pair of glasses built in these two rooms has exactly one bridge.
// Count its local box before Batch.frame transforms it to the supporting fixture.
import {Batch} from '../../../../src/mesh.ts'
import {where,interior,navigation} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import assert from 'node:assert/strict'

function readRoom(id,premier){
  const counts={},box=Batch.prototype.box
  Batch.prototype.box=function(x,y,z,w,h,d,...rest){
    let part
    if(premier&&w===.032&&h===.011&&d===.016){
      part=z===.397?'rotor':z===.179?'wall':'counter'
    }
    if(!premier&&w===.025&&h===.008&&d===.008){
      part=z===.058?'wall':z===.199?'case':'table'
    }
    if(part)counts[part]=(counts[part]??0)+1
    return box.call(this,x,y,z,w,h,d,...rest)
  }
  try{
    const room=interior(where(id))
    console.log(id,room.l.b.shop,counts)
    assert.deepEqual(counts,premier?{counter:28,wall:190,rotor:40}:{wall:144,table:6,case:30})
    return room
  }finally{Batch.prototype.box=box}
}
const room=readRoom(2100330001,true)
readRoom(39606004,false)
const nav=navigation(room,.1),point=room.toRoom([261.644562,-643.380686])
assert.equal(nav.component(point),nav.main)
const rotor=room.group.getObjectByName('Rotating eyewear stand')
const turn=actions(room).find(p=>p.label==='Turn the glasses display')
const notes=[],angles=[]
turn.run((...args)=>notes.push(args))
for(const dt of [.05,.282,.332,.083]){
  room.activity.tick(dt,{})
  angles.push(rotor.rotation.y)
  if(dt===.05)turn.run((...args)=>notes.push(args))
}
assert.equal(notes.length,2)
assert(Math.abs(angles[1]-Math.PI/4)<1e-9)
assert(Math.abs(angles[2]-Math.PI/2)<1e-9)
assert.equal(angles[2],angles[3])
console.log({point,level:room.level,y:room.y,radius:turn.radius,angles,notes})
