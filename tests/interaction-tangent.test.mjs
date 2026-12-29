import test from 'node:test'
import assert from 'node:assert/strict'
import {intersects} from '../src/things/interaction-arbitration/geometry.ts'

for(const [x,z] of [[0,0],[400,900]])test(`parallel sight lines at wall radius near ${x},${z}`,()=>{
  const wall={a:[x,z],b:[x+2,z],r:.105,base:0,top:2,camera:true}
  function blocked(offset){
    const p={x:x+.25,y:1,z:z+offset},q={...p,x:x+1.75}
    return [intersects(p,q,wall),intersects(q,p,wall)]
  }
  assert.deepEqual(blocked(wall.r-.001),[true,true])
  assert.deepEqual(blocked(wall.r+.001),[false,false])
  assert.deepEqual(blocked(wall.r+1e-10),[false,false])
  assert.deepEqual(blocked(wall.r),[true,true])
})
