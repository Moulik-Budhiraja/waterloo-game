import test from 'node:test'
import assert from 'node:assert/strict'
import {marking} from '../src/streets.ts'
import {data,phys,ground} from './world.mjs'
import {Traffic} from '../src/traffic.ts'
import {Walker} from '../src/physics.ts'
import {leftArrows,universityCurb,universityPaint,southBox} from '../src/albert-university.ts'
import {nearLine} from '../src/geo.ts'

const plan=data.streetPlan
const paint=plan.paint.map(universityPaint).filter(Boolean)
const distance=([x,z],[a,b])=>Math.hypot(x-a,z-b)
test('University and Albert zebra footprints clear the curb returns',()=>{
  const corners=plan.curbs.map(q=>universityCurb(q)??q).filter(q=>q.some(p=>distance(p,[835,-417])<25))
  const bars=paint.filter(q=>q.kind==='cross'&&q.w>.4&&distance(q.p[0],[835,-417])<25)
  assert.equal(bars.length,66)
  for(const {p:[a,b],w} of bars){
    const dx=b[0]-a[0],dz=b[1]-a[1],k=w/2/Math.hypot(dx,dz)
    for(let i=0;i<=24;i++)for(const side of [-1,0,1]){
      const x=a[0]+dx*i/24-side*k*dz,z=a[1]+dz*i/24+side*k*dx
      for(const curve of corners)assert.ok(!nearLine(x,z,curve,.22),JSON.stringify({a,x,z}))
    }
  }
})
test('Queued cars on all six through lanes wait behind the paint then clear University and Albert',()=>{
  const t=new Traffic(phys),p=new Walker()
  for(const l of t.lanes)l.entering=999
  for(const index of [30,31,8,9,10,11]){
    t.cars.length=0;t.cells.cells.clear()
    const lane=t.lanes[index]
    const [s,g]=lane.line.stops.find(q=>q[2]===31)
    const [x,z]=lane.at(s)
    assert.ok(paint.some(q=>q.kind==='white'&&q.w===.457&&nearLine(x,z,q.p,.24)),JSON.stringify({index,x,z}))
    if(index===30)assert.ok(nearLine(x,z,southBox[0].p,2.5))
    const lead=t.spawn(lane,s-35),next=t.spawn(lane,s-52)
    let time=g===1?40:7
    function run(seconds){
      for(let i=0;i<seconds*30;i++){
        p.elapsed=time+=1/30
        t.advance(1/30,time,p,{closed:()=>false})
        assert.ok(lead.s-lead.half>next.s+next.half)
      }
    }
    run(15)
    assert.equal(lead.velocity,0)
    assert.equal(next.velocity,0)
    assert.ok(lead.s+lead.half<s&&s-lead.s-lead.half<2)
    run(29)
    assert.ok(next.s>s+36)
  }
})

test('The northbound turn pocket separates the arrows from both through paths',()=>{
  const yellow=paint.find(q=>q.kind==='yellow'&&distance(q.p[0],[851.09,-393.14])<.1)
  const dividers=paint.filter(q=>q.kind==='white'&&(q.w===.12||q.w===.121))
  for(const [x,z] of leftArrows){
    assert.ok(nearLine(x,z,yellow.p,2)&&!nearLine(x,z,yellow.p,1.4))
    assert.ok(dividers.some(q=>nearLine(x,z,q.p,1.9)))
    assert.ok(!dividers.some(q=>nearLine(x,z,q.p,1.25)))
  }
  for(const lane of data.drives.slice(30,32))for(const [x,z] of lane.p){
    if(z>=-396&&z<=-332)assert.ok(!nearLine(x,z,yellow.p,1.25))
  }
})

test('University centreline stays above asphalt and below the shoe tread approaching Albert',()=>{
  const line=paint.find(q=>q.kind==='yellow'&&nearLine(815.79,-405.11,q.p,.1))
  assert.ok(line)
  let contact=false
  const batch={quad(a,b,c,d){
    for(const [u,v,w] of [[a,b,c],[a,c,d]]){
      for(let i=0;i<=8;i++)for(let j=0;j<=8-i;j++){
        const [x,y,z]=u.map((n,k)=>n+(v[k]-n)*i/8+(w[k]-n)*j/8)
        const gap=y-ground.at(x,z)
        assert.ok(gap>.00005&&gap<.0005,JSON.stringify({x,z,gap}))
        // The lowest planted vertex at frame 46 clears the road by 0.33 mm.
        if(distance([x,z],[815.79,-405.195])<.08){
          assert.ok(gap<.00033)
          contact=true
        }
      }
    }
  }}
  marking({plan:{terrain:ground},add(x,z,draw){draw(batch)}},line)
  assert.ok(contact)
})
