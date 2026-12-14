import assert from 'node:assert/strict'
import test from 'node:test'
import {Vector3} from 'three'
import {local,segments,winding} from '../src/geo.ts'
import {Batch,SHINGLE} from '../src/mesh.ts'
import {Walker} from '../src/physics.ts'
import {homeEntries} from '../src/city-homes.ts'
import {villageYaw,vPoint as at,vLocal} from '../src/west-luther-plan.ts'
import {pavilion} from '../src/west-luther-court.ts'
import {shelters} from '../src/west-lawn-plan.ts'
import {villaRows,villaDoors} from '../src/west-villa-plan.ts'
import {villaExterior} from '../src/west-villa-facade.ts'
import {arborSurvey} from '../tools/west-luther-survey.mjs'
import {geometry} from '../tools/survey/sight.mjs'
import {approaches,seats} from '../tools/survey/seat-check.mjs'
import {data,plan,ground,phys} from './world.mjs'

test('the street photo registers both sides of Arbor Lane, from the first porch to the distant garage sills',()=>{
  const {camera,points,heldOut}=arborSurvey()
  assert.equal(points.length,7)
  assert.equal(heldOut.length,9)
  assert.ok(camera.rms<7&&camera.heldRms<14)
  const [u,v]=vLocal(camera.eye[0],camera.eye[2])
  assert.ok(Math.abs(u+89.35)<.38&&Math.abs(v-126.19)<.69)
  assert.ok(camera.heldResiduals.every(p=>Math.hypot(...p)<29))
})

// Nearest survey return to the main ridge and one front garage of each
// section. Include the larger crossing gables and two rear vent hoods.
// The dimensions and origins in the model are not used for these rays.
const returns=[
  [461.62,916.87,6.76],[464.76,902.94,4.51],[432.28,879.77,6.93],[429.66,860.33,4.66],
  [398.45,839.25,6.62],[396.48,819.13,4.45],[529.95,800.99,4.2],[532.04,814.17,3.28],
  [541.29,805.44,6.43],[499,829.04,4.15],[500.32,814.85,3.55],[477.28,841.85,4.71],
  [476.64,855.57,3.91],[480.32,853.21,6.18],[400.87,747.55,4.77],[415.14,748.68,3.85],
  [412.81,744.65,6.17],[446.12,714.58,4.33],[460.1,712.99,3.6],[533.9,871.96,6.36],
  [539.72,881.34,4.66],[506.34,888.74,6.88],[525,889.27,4.22],[516.98,931.89,6.43],
  [482.43,939.13,4.93],[443.49,789.55,5.94],[448.42,812.92,3.89],[452.55,810.19,6],
  [465.51,777.13,4.37],[460.06,753.61,3.63],[503.06,772.31,4.13],[496.06,777.88,3.3],
  [505.77,769.1,3.62],[488.57,754.52,3.98],[482.34,760.63,3.37],[491.64,752,3.55],
  [474.7,735.03,4.88],[468.85,739.95,3.32],[479.19,733.59,6.61]
]
test('all three roof detail levels retain the ridge survey across the stepped and turning rows',()=>{
  for(const detail of [0,1,2]){
    const m=new Batch()
    for(const rows of villaRows.values())villaExterior(m,rows,detail)
    const trace=geometry([{m,y:0}])
    for(const [x,z,y] of returns){
      const h=trace(new Vector3(x,11,z),new Vector3(x,-4,z),0)?.p.y
      assert.ok(Math.abs(h-y)<.196,[detail,x,z,h,y].join(' '))
    }
    if(detail>0)assert.ok(m.kinds.includes(SHINGLE))
  }
})

test('all 72 villas have separate, correctly oriented doors and level garage sills',()=>{
  const blocks=plan.layouts.filter(l=>l.b.name==='Garden Villas')
  assert.equal(blocks.length,13)
  let n=0
  for(const {b,edges} of blocks){
    assert.ok(winding(b.p)<0)
    const expected=villaDoors(villaRows.get(b.id)).slice()
    for(const e of edges)for(const door of homeEntries(b,e)){
      const p=local(e.x,e.z,e.yaw,door.x,0)
      const i=expected.findIndex(d=>d.garage===door.garage&&Math.hypot(p[0]-d.p[0],p[1]-d.p[1])<.009)
      assert.ok(i!==-1,'Unexpected entrance on '+b.id)
      const [d]=expected.splice(i,1)
      assert.ok(Math.cos(e.yaw-d.yaw)>.999)
      if(!door.garage)n++
      for(const dx of [-.33,0,.33]){
        const q=local(...p,e.yaw,door.w*dx,.43)
        assert.ok(Math.abs(ground.at(...q)-d.y)<.108,'Sill at '+vLocal(...q))
        assert.notEqual(ground.surface(...q),1)
      }
      for(const z of [.542,1.607,2.332]){
        const [x,v]=local(...p,e.yaw,0,z)
        assert.ok(!phys.blocked(x,ground.at(x,v)+.116,v,.304,1.643),'Door obstruction '+vLocal(x,v))
      }
    }
    assert.equal(expected.length,0)
  }
  assert.equal(n,72)
})

function court([x,z]){
  const [u,v]=vLocal(x,z)
  return u> -225&&u< -79&&v> -35&&v<205
}
test('Garden Court and Arbor Lane stay open across the garage aprons, visitor bays and gazebo paths',()=>{
  let travel=0
  for(const s of data.streets){
    if(!['foot','bike','service'].includes(s.type)||!s.p.some(court))continue
    for(const [a,,length,yaw] of segments(s.p))for(let i=0;i<length;i+=.19){
      const p=local(...a,yaw,i,0)
      if(!court(p))continue
      const [x,z]=p
      assert.ok(!phys.blocked(x,phys.height(x,z)+.108,z,.304,1.65),'Blocked lane '+vLocal(x,z))
      travel+=.19
    }
  }
  assert.ok(travel>1500)
  const parking=data.parking.filter(q=>q.lot===-156065012||q.lot>=255726055&&q.lot<=255726058)
  assert.equal(parking.reduce((s,q)=>s+q.n,0),23)
  const spots=seats.filter(q=>court([q.x,q.z]))
  assert.equal(spots.length,16)
  for(const q of approaches(spots))assert.ok(q.approach,'Cannot sit at '+vLocal(q.x,q.z))
})

function jumpAt([x,z],min,max){
  const base=phys.height(x,z),limit=phys.roof(x,z,base),p=new Walker()
  assert.ok(limit-base>=min&&limit-base<=max,'Headroom at '+[x,z,limit-base])
  p.teleport(x,base,z,0)
  let high=0
  for(let i=0;i<70;i++){
    p.tick(1/60,{forward:0,right:0,run:false,jump:i===0},0,phys)
    high=Math.max(high,p.y-base)
    assert.ok(p.y+1.85<limit+.002)
  }
  assert.ok(high>.12&&p.grounded)
}
test('jump clearance follows the gazebo rafters and all four outdoor game shelters',()=>{
  const p=at(...pavilion)
  jumpAt(p,3.414,3.471)
  for(const side of [-1,1]){
    jumpAt(local(...p,villageYaw+Math.PI/24,side*3.701,0),2.145,2.19)
    assert.equal(phys.roof(...local(...p,villageYaw+Math.PI/24,side*5.11,0),-.741),Infinity)
  }
  for(const [u,v,a,h,wide] of shelters){
    const centre=at(u,v),yaw=villageYaw+a
    const y=ground.at(...centre)
    const q=local(...centre,yaw,0,wide?.562:.704)
    assert.ok(!phys.blocked(q[0],phys.height(...q)+.12,q[1],.304,1.65))
    assert.ok(Math.abs(phys.roof(...q,y)-(y+h-.285))<.0001)
    jumpAt(q,2.061,2.45)
    assert.equal(phys.roof(...local(...centre,yaw,0,wide?1.583:.968),y),Infinity)
  }
})
