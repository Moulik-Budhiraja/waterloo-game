import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {local} from '../src/geo.ts'
import {pride} from '../src/arts-quad.ts'
import {porterPoint,porterLocal} from '../src/porter-plan.ts'
import {drawCommons} from '../src/commons-paving.ts'
import {streetFurniture} from '../tools/street-furniture.mjs'
import {approaches,seats,outside} from '../tools/survey/seat-check.mjs'
import {phys} from './world.mjs'

test('every outdoor seat has a usable position to sit down and stand up with the action key',()=>{
  const rows=approaches()
  assert.ok(rows.length>=2700)
  assert.deepEqual(rows.filter(r=>!r.approach),[])
})
test('short rows use small tables with paired stools, and a duplicate pin is one bench',()=>{
  const p=[[0,0,'table',0],[0,1.084,'table',1],[0,2.062,'table',-.113],
    [2.2,0,'bench',.23],[2.201,.001,'bench',.64],[5,8,'table',1.43]]
  streetFurniture(p)
  assert.equal(p.length,5)
  assert.equal(p[3][2],'bench')
  assert.deepEqual(p[4],[5,8,'table',1.43])
  for(const [,,kind,yaw] of p.slice(0,3)){
    assert.equal(kind,'table-cafe')
    assert.ok(Math.abs(Math.sin(yaw))<1e-6)
  }
})
test('the entire length of the six colour bands is clear between the two rows of tables',()=>{
  const sheet=createCanvas(1872,1296).getContext('2d')
  drawCommons(sheet)
  const read=(u,v)=>{
    const [x,z]=local(...pride.p,pride.a,u,v)
    const b=sheet.getTransform().transformPoint({x,y:z})
    return [...sheet.getImageData(Math.round(b.x),Math.round(b.y),1,1).data]
  }
  for(const v of [4.2,11.4,22.1]){
    const swatches=Array.from({length:6},(_,i)=>read((i-2.5)*pride.w/6,v))
    assert.equal(new Set(swatches.map(s=>s.join())).size,6)
    assert.ok(swatches.every(s=>s[3]===255))
    assert.ok(swatches[0][2]>swatches[0][0]&&swatches[5][0]>swatches[5][2])
  }
  for(let u=-1;u<=1;u+=.25)for(let v=.05;v<pride.d;v+=.126){
    const [x,z]=porterPoint(...local(...pride.p,pride.a,u,v))
    assert.ok(!phys.blocked(x,phys.height(x,z)+.116,z)&&!phys.wet(x,z),'Passage at '+[u,v])
  }
  const tables=seats.filter(seat=>{
    const [x,z]=porterLocal(seat.x,seat.z)
    const [u,v]=local(0,0,-pride.a,x-pride.p[0],z-pride.p[1])
    return Math.abs(u)<3.2&&v>=0&&v<22
  })
  assert.equal(tables.length,60)
  assert.equal(outside.filter(q=>q.volley).length,4)
})
