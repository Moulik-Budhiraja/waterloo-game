import test from 'node:test'
import assert from 'node:assert/strict'
import {Batch} from '../src/mesh.ts'
import {local,segments,distSq} from '../src/geo.ts'
import {stripe} from '../src/streets-paint.ts'
import {waterloop,arrays} from '../src/waterloop.ts'
import {data,phys,plan} from './world.mjs'

test('Waterloop paint follows the pavement and the four evolv1 roofs clear parking',()=>{
  const mesh=new Batch()
  waterloop({plan,physics:{outdoor:{box(){},circle(){}}},add(x,z,draw){draw(mesh)}})
  const line=data.streets.find(s=>s.name==='Waterloop').p
  const paint=[]
  for(let i=0;i<mesh.kinds.length;i++)if(mesh.kinds[i]===stripe){
    const [x,y,z]=mesh.positions.slice(i*3,i*3+3)
    assert.ok(Math.abs(y-plan.terrain.at(x,z)-.018)<1e-6)
    paint.push([x,z])
  }
  assert.ok(paint.length>500)
  for(const [a,b,d] of segments(line)){
    for(let i=0;i<=d;i++){
      const x=a[0]+(b[0]-a[0])*i/d,z=a[1]+(b[1]-a[1])*i/d
      assert.ok(paint.some(([u,v])=>Math.hypot(x-u,z-v)<1.5))
    }
  }
  assert.deepEqual(arrays.map(a=>a[2]*2),[40,36,80,80])
  for(const [x,z,n] of arrays){
    const y=plan.terrain.at(x,z)+4.15
    for(const u of [-n,n])for(const v of [-6,6]){
      const [a,b]=local(x,z,.46,u,v)
      assert.ok(y-.52-.095*v-plan.floor(a,b)>2.5)
      for(const rail of data.streets.filter(s=>s.type==='rail'))
        for(const [p,q] of segments(rail.p))assert.ok(distSq(a,b,p,q)>30**2)
    }
    const [a,b]=local(x,z,.46,n*(1/Math.round(n/4)-1),0)
    assert.ok(phys.outdoor.blocked(a,plan.floor(a,b)+.2,b,.05,1.7))
    assert.ok(mesh.positions.some((p,i)=>i%3===0&&Math.abs(p-x)<1&&Math.abs(mesh.positions[i+2]-z)<1&&mesh.positions[i+1]>y-.2))
  }
})

test('cleared verge has no invisible trunks and keeps isolated crowns',()=>{
  for(const [x,z] of [[-250,-1140],[-256,-1166],[-258,-1180],[-268,-1232],[-262,-1196],[-266,-1224]])
    assert.equal(phys.outdoor.blocked(x,plan.floor(x,z)+.1,z,.05,1.7),z===-1196||z===-1224)
})

test('walk from the southern junction past the pond to the north bend and back',()=>{
  const route=data.streets.find(s=>s.name==='Waterloop').p.slice(0,7)
  route.push([-276.05,-1244])
  for(const path of [route,route.slice().reverse()]){
    let [x,z]=path[0]
    for(const [a,b,d] of segments(path)){
      const steps=Math.ceil(d/.2)
      for(let i=1;i<=steps;i++){
        const u=a[0]+(b[0]-a[0])*i/steps,v=a[1]+(b[1]-a[1])*i/steps
        ;[x,z]=phys.move(x,z,plan.floor(x,z),u-x,v-z)
        assert.ok(Math.hypot(x-u,z-v)<.005&&!phys.wet(x,z))
      }
    }
  }
})
