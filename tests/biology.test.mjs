import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4,MeshBasicMaterial,Vector3} from 'three'
import {where,interior} from './world.mjs'
import {floor,walk} from './routes.mjs'
import {actions} from './activity.mjs'
import {chairPlaces} from '../tools/survey/room-scans.mjs'
import {roomAxes} from '../tools/survey/tabletops.mjs'
import {geometry} from '../tools/survey/sight.mjs'
import {WHITEBOARD,CHALKBOARD} from '../src/mesh.ts'

test('Both overhead views of Biology 271 fix the stage seats, rising rows and upper landing',()=>{
  const r=floor(where('B1'),1)
  const seats=chairPlaces(r,'B1 271')
  assert.equal(seats.length,207)
  // Full-resolution B1B2 room views, read in a 426 × 361 crop at
  // (1480,659). Vertical bands of orange are the rows, left to right.
  for(const [from,to,lo,hi,marks] of [
    [[-154.212,99.384,-144.84,99.384],[65.1,179.65,225.26,179.65],1.4,2.60,[144,160,176,191,206,221]],
    [[-154.212,99.384,-136.25,99.384],[79.45,176.82,402.15,176.82],2.61,4.25,[260,277,293,309,325,342,359,376,393]]
  ]){
    const pixel=roomAxes(from,to)
    const bands=seats.filter(([,y,z])=>y>=lo&&y<=hi&&Math.abs(z-99.384)<2.95)
    const rows=marks.map(()=>[])
    for(const [x,,z] of bands){
      const [u]=pixel(x,z)
      const dist=marks.map(c=>Math.abs(c-u))
      const d=Math.min(...dist)
      assert.ok(d<7.23,'Centre seat outside the measured row at '+[x,z])
      rows[dist.indexOf(d)].push(u)
    }
    for(const [i,b] of rows.entries()){
      assert.ok(b.length>=6&&b.length<=11)
      const centre=b.reduce((a,q)=>a+q,0)/b.length
      assert.ok(Math.abs(centre-marks[i])<4.43,'Projected row centre '+centre+' px vs '+marks[i])
    }
  }
  assert.equal(seats.filter(([,y,z])=>y<1.45&&Math.abs(z-99.384)<2.05).length,6)
  for(const sign of [-1,1]){
    const wing=seats.filter(([,y,z])=>sign*(z-99.384)>4.52)
    assert.equal(wing.length,31)
    assert.equal(new Set(wing.map(([,y])=>y)).size,12)
  }
})

test('The two ramp cheeks close the void under the bank and face the descending passages',()=>{
  const r=floor(where('B1'),1)
  const hit=geometry([r])
  for(const s of [-1,1])for(let i=0;i<32;i++){
    const x=-149.398+i*.172
    const y=r.y+1.412*(-143.456-x)/6.299+.322
    const p=hit(new Vector3(x,y,99.384+s*6.289),new Vector3(x,y,99.384+s*5.41))
    assert.ok(p,'Visible opening at '+x)
    // The masonry of ground-floor room 168 returns just outside the
    // cheek on the final section, below the upper seats.
    const offset=x<-145.4?5.639:5.787
    assert.ok(Math.abs(p.p.z-99.384-s*offset)<.104)
    const {a,b,c}=p.triangle
    const normal=b.clone().sub(a).cross(c.clone().sub(a))
    assert.ok(normal.z*s>0,'Back face exposed at '+x)
  }
})

test('Every vacant cushion opens on entry and rises after standing. Occupied places stay down on both floors',()=>{
  const l=where('B1'),layers=[interior(l,1),interior(l,2)]
  const r=layers[0],material=new MeshBasicMaterial()
  for(const q of layers)q.layers=layers
  r.items.populate(r.group,material)
  const mesh=r.group.getObjectByName('biology-cushion')
  assert.equal(mesh.count,207)
  const matrix=new Matrix4()
  const tilt=i=>{mesh.getMatrixAt(i,matrix);return matrix.elements[5]}
  const rest={x:0,y:0,z:0,heading:0,elapsed:0}
  const enter=(p,dt)=>r.activity.tick(dt,{...rest,...p})
  enter(rest,0)
  const free=layers.flatMap(actions).filter(q=>q.seat!==undefined)
  const patrons=layers.flatMap(q=>q.patrons.filter(v=>v.type==='seated').map(v=>({x:v.p[0],y:v.base,z:v.p[1]})))
  let occupied=0,open=0
  for(const [i,[a,b,c]]of chairPlaces(r,'B1 271').entries()){
    const [x,z]=r.world(a,c),y=r.y+b
    const match=q=>Math.hypot(x-q.x,y-q.y,z-q.z)<.028
    const visitor=patrons.some(match)
    const q=free.find(match)
    assert.notEqual(visitor,!!q)
    if(visitor){
      assert.ok(tilt(i)>.97)
      occupied++
    }else{
      assert.ok(tilt(i)<.31)
      enter(q,.041)
      assert.ok(tilt(i)>.53&&tilt(i)<.96)
      enter(q,.046)
      assert.ok(tilt(i)>.97)
      enter(rest,.375)
      assert.ok(tilt(i)<.31)
      open++
    }
  }
  assert.equal(open+occupied,207)
  assert.ok(occupied>0&&open>0)
  material.dispose()
})

test('B2 350 has eight islands under the scanned tabletops and projects between two working doors',()=>{
  const r=floor(where('B2'),3)
  const model=geometry([r])
  const at=(x,y,z)=>new Vector3(x,y+r.y,z)
  // B1B2-f3, 253 × 243 crop beginning at (390,530).
  const world=roomAxes([1.9,240.63,197.56,240.63],[-220.212,95.709,-209.372,95.709])
  const scans=[[37,93,8,13],[84,92,9,13],[84,132,8,13],[129,119,8,17],
    [172,104,8,13],[166,159,8,17],[100,172,8,8],[48,167,13,8]]
  const table=(u,v)=>{
    const [x,z]=world(u,v)
    const hit=model(at(x,.87,z),at(x,.68,z))
    return !!hit&&Math.abs(hit.p.y-r.y-.747)<.021
  }
  for(const [u,v,a,b]of scans){
    for(const s of [-1,1])for(const t of [-1,1]){
      assert.ok(table(u+s*a,v+t*b),'Missing tabletop near '+[u,v])
    }
  }
  for(const [u,v]of [[58,86],[84,112],[109,119],[46,143],[140,165],[68,209],[134,200]])assert.ok(!table(u,v))
  const [screen]=r.screens
  assert.ok(Math.abs(screen.z-95.35)<.12&&Math.cos(screen.a)<-.99)
  assert.equal(chairPlaces(r,'B2 350').length,48)
  assert.equal(model(at(-214,1.455,91),at(-221,1.455,91)).triangle.kind,WHITEBOARD)
  assert.equal(model(at(-214,1.455,91),at(-208,1.455,91)).triangle.kind,CHALKBOARD)
  const route=[[-217.72,97.616],[-217.72,95.131],[-215.182,95.003],[-211.13,94.582],[-211.13,97.69]]
    .map(([x,z])=>[x,z,'B2',3])
  walk(route)
  walk(route.toReversed())
  const leaves=r.group.children.filter(q=>q.name.startsWith('B2 350'))
  assert.equal(leaves.length,2)
  for(const leaf of leaves){
    const [x,z]=r.world(leaf.position.x+.413,95.341)
    r.activity.tick(.4,{x,y:r.y,z,heading:0})
    assert.ok(Math.abs(leaf.rotation.y)>1.5)
    r.activity.tick(.4,{x:0,y:0,z:0,heading:0})
    assert.ok(Math.abs(leaf.rotation.y)<.01)
  }
})

test('Both halves of the Biology 2 connection to STC stay clear on each level',async()=>{
  const {doorSteps}=await import('../tools/survey/door-steps.mjs')
  for(const n of [1,2,3]){
    const scan=doorSteps(floor(where('B2'),n))
    assert.deepEqual(scan.blockedPortals,[])
    for(const offset of [-.423,0,.423]){
      const path=[108.7,109.9,110.56,110.962,112.38,114.15].map(z=>[-156.36+offset,z,z<110.753?'B2':'STC',n])
      walk(path)
      walk(path.toReversed())
    }
  }
})
