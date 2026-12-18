import {Ray,Vector3} from 'three'
import test from 'node:test'
import assert from 'node:assert/strict'
import {data,ground,phys,plan} from './world.mjs'
import {albertPoint,albertSeparator,separatorPaint} from '../src/albert-separator.ts'

test('Albert separator has a narrow tail and raised flared nose inside the paint',()=>{
  const tops=[]
  albertSeparator({plan,physics:{outdoor:{circle(){}}},add(x,z,draw){
    draw({post(){},quad(...points){
      if(points.slice(0,4).every(([x,y,z])=>Math.abs(y-ground.at(x,z)-.145)<.001))tops.push(points.slice(0,4))
    }})
  }})
  const width=([a,,,b])=>Math.hypot(a[0]-b[0],a[2]-b[2])
  assert.ok(width(tops[2])<.36)
  assert.ok(width(tops[10])>1.34)
  const [x,,z]=tops[0][0],[u,,v]=tops.at(-1)[1]
  assert.ok(Math.abs(Math.hypot(x-u,z-v)-8.9)<.1)
  const paint=data.streetPlan.paint.map(separatorPaint).filter(Boolean)
  assert.equal(data.streetPlan.paint.length-paint.length,2)
  assert.ok(paint.some(line=>line.p.some(([x,z])=>Math.hypot(x-461.9,z+1132.58)<.2)))
})

function walk(a,b,n){
  let [x,z]=a,max=0
  for(let i=1;i<n;i++){
    const [u,v]=a.map((k,j)=>k+(b[j]-k)*i/(n-1))
    const y=plan.floor(x,z)
    const [r,s]=phys.move(x,z,y,u-x,v-z)
    assert.ok(Math.hypot(r-u,s-v)<.005&&!phys.wet(r,s)&&!phys.blocked(r,y+.14,s),[u,v].join(','))
    max=Math.max(max,Math.abs(plan.floor(r,s)-y))
    x=r;z=s
  }
  return Math.ceil(max*1000)
}
test('Albert approach, bicycle lane past both tips and parallel sidewalk stay open',t=>{
  for(const [a,b,n,limit] of [
    [[510.714,-1040.815],[467.481,-1122.873],372,9],
    [albertPoint(2.68,16),albertPoint(2.68,-17),133,100],
    [albertPoint(7.35,16),albertPoint(7.35,-17),133,100]
  ]){
    const steps=[walk(a,b,n),walk(b,a,n)]
    t.diagnostic(n+' points each way, maximum step in mm '+steps.join(', '))
    assert.ok(Math.max(...steps)<=limit)
  }
})

test('marker is solid and the island stays clear of Albert vehicle paths',()=>{
  const [x,z]=albertPoint(1.11,3.31)
  assert.ok(phys.blocked(x,plan.floor(x,z)+.14,z))
  const offsets=data.drives.filter(d=>d.name==='Albert Street').flatMap(d=>d.p)
    .filter(([a,b])=>Math.hypot(a-458,b+1136)<9)
    .map(([a,b])=>.881*(a-457.95)-.473*(b+1135.68))
  assert.ok(offsets.length>0&&Math.max(...offsets)<-1.39)
})


test('Albert walking height follows both triangles of every concrete top panel',t=>{
  const faces=[]
  albertSeparator({plan,physics:{outdoor:{circle(){}}},add(x,z,draw){
    draw({post(){},quad(...points){
      const [a,b,c,d]=points.slice(0,4).map(p=>new Vector3(...p))
      faces.push([a,b,c],[a,c,d])
    }})
  }})
  const ray=new Ray(new Vector3(),new Vector3(0,-1,0)),hit=new Vector3()
  function gap(x,z){
    ray.origin.set(x,100,z)
    let top=-Infinity
    for(const face of faces)if(ray.intersectTriangle(...face,false,hit))top=Math.max(top,hit.y)
    return top-phys.height(x,z)
  }
  const errors=[]
  // Check each sloping shoulder too, including the transition to asphalt.
  for(const [a,b,c] of faces){
    if(Math.abs((b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z))<1e-10)continue
    const p=a.clone().add(b).add(c).divideScalar(3)
    if(p.y>ground.at(p.x,p.z)+.001&&!phys.blocked(p.x,p.y+.14,p.z))
      errors.push(gap(p.x,p.z))
  }
  for(const face of faces){
    if(!face.every(p=>Math.abs(p.y-ground.at(p.x,p.z)-.145)<.001))continue
    const [a,b,c]=face
    for(let i=1;i<21;i++)for(let j=1;j<21-i;j++){
      const {x,y,z}=a.clone().multiplyScalar(1-(i+j)/21).addScaledVector(b,i/21).addScaledVector(c,j/21)
      if(!phys.blocked(x,y+.14,z))errors.push(gap(x,z))
    }
  }
  const nose=gap(459.95,-1134.20),tail=gap(457.60,-1137.76)
  t.diagnostic(JSON.stringify({nose,tail,samples:errors.length,min:Math.min(...errors),max:Math.max(...errors)}))
  assert.ok(errors.length>5000)
  assert.ok([nose,tail,...errors].every(e=>Math.abs(e)<.001))
})

test('step onto and off both Albert tips from traffic and cycle sides',()=>{
  for(const [s,u] of [[-4.32,.74],[4.09,1.07]]){
    const top=albertPoint(u,s)
    assert.ok(phys.height(...top)>ground.at(...top)+.13)
    for(const outside of [albertPoint(-.8,s),albertPoint(2.68,s),albertPoint(u,Math.sign(s)*5)]){
      assert.equal(phys.height(...outside),ground.at(...outside))
      assert.ok(walk(outside,top,61)<=160&&walk(top,outside,61)<=160)
    }
  }
  const road=[albertPoint(-1.8,-8),albertPoint(-1.8,8)]
  assert.ok(walk(...road,81)<50&&walk(...road.reverse(),81)<50)
})
