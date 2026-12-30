import test from 'node:test'
import assert from 'node:assert/strict'
import {home,catalogue,close} from '../../../tools/things/exterior-door-family/audit.mjs'
import {fit,point} from './fit.ts'
import {accepts,Mechanism} from './mechanism.ts'
import {axes,height,run,section,slat} from './tracks.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {Bodies} from './bodies.ts'
import {samples} from './sound.ts'

const assets=catalogue(),frame={x:0,y:0,z:0,yaw:0}
const dimensions={sectional:[2.7432,height],rolling:[2.7432,height],service:[1,2.144],shop:[1.261,2.284],sensor:[2,2.284],lobby:[1.896,2.284]}
function make(stock,patch={},saved=[]){
  const [width,h]=dimensions[stock]
  const a=fit(home({stock,width,height:h,frame,depth:2.7436,overhead:.48,trim:1.02,...patch}),assets)
  const b=new Mechanism(a,1,saved),op=b.operator,p=op.main,log=[],cues=[]
  b.listener=e=>log.push(e);b.cue=(_,c)=>cues.push(c)
  let i=0
  const command=(part='switch',side=-1,leaf=p,actor='user',phase='contact',origin)=>
    b.request(leaf.m.key,leaf.revision,actor,++i,{part,side,phase,generation:1,origin})
  const at=t=>b.advance(t-b.time)
  return {b,op,p,log,cues,command,at}
}
const cube={id:'car',x:0,y:0,z:0,r:.9,h:1.8}
for(const stock of ['sectional','rolling']){
  const roll=stock==='rolling'
  test(stock+' rigid chords, depth, overhead reserve and cost',()=>{
    const {b,op}=make(stock)
    assert.equal(op.moving.reduce((n,p)=>n+p.m.mass,0),roll?84:72)
    assert(b.leaves.reduce((n,p)=>n+p.m.triangles,0)<=4000)
    for(let i=0;i<=500;i++){
      const q=i/500,a=axes(roll,q)
      assert.equal(a.length,roll?29:5)
      for(let j=1;j<a.length;j++){
        const [y,d]=a[j],[h,z]=a[j-1]
        close(Math.hypot(y-h,d-z),roll?slat:section)
        assert(y<=height+(roll?.48:.225))
        assert(d<=2.4336+1e-8)
        const edge=point(frame,op.moving[j-1].m,q,[0,roll?slat:section,0])
        close(edge.y,y);close(edge.z,(roll?-.148:-.122)-d)
      }
      if(roll)close(a[0][0],height*q)
    }
    close(axes(roll,.5)[0][0],(roll?height:run)/2)
    if(!roll)close(axes(false,1)[4][1],2.4336)
    assert.throws(()=>make(stock,{trim:.151}))
    assert.throws(()=>make(stock,{overhead:.449}))
    assert.throws(()=>make(stock,{depth:.5}))
  })
  test(stock+' brake, reverse, safety, clearance, loss and restoration',()=>{
    const {b,op,p,command,at,cues}=make(stock)
    command();at(4);command();close(p.q,.5)
    assert.equal(b.aperture(p.m.key,cube),false)
    at(5);command();at(9);close(p.q,0)
    command();at(17);close(p.q,1)
    assert(b.aperture(p.m.key,cube))
    b.occupants=()=>[cube]
    assert.equal(command().reason,'protected');at(18);close(p.q,1)
    b.occupants=()=>[];command();at(20);op.setPower(false);close(p.q,.75)
    assert.equal(command().reason,'power');at(21);op.setPower(true);at(22);close(p.q,.75)
    command();at(24);close(p.q,1);command();at(24.5)
    b.occupants=()=>[cube];at(26);close(p.q,1)
    assert.equal(cues.filter(c=>c==='motion').length,cues.filter(c=>c==='stop').length)
    assert(cues.includes('joint'))
  })
  test(stock+' release, stroke by hand, restart, portable opener',()=>{
    const {b,op,command,p,at}=make(stock,{paired:id=>id==='user'})
    const lift=op.moving.find(q=>q.m.sockets.some(s=>s.part==='grip'))
    op.setPower(false);command('release');assert(!op.coupled)
    assert.equal(command().reason,'disengaged')
    assert.equal(command('grip',-1,lift).status,'committed');at(8);close(p.q,.5)
    assert.equal(command('release').reason,'moving');at(16);close(p.q,1)
    close(op.cord().drop.y,1.60)
    assert(accepts(b.save()))
    assert(!make(stock,{},b.save()).op.coupled)
    command('handle');at(32);close(p.q,0)
    op.setPower(true);command('release')
    const remote=(z,actor='user')=>command('receiver',1,p,actor,'motor',{x:1.7216,y:2.04,z:z-.095,approach:true,inside:false})
    assert.equal(remote(12.001).status,'refused')
    assert.equal(remote(12,'stranger').status,'refused')
    assert.equal(remote(12).status,'committed')
  })
}
test('powered pair, second press, one-use permission and re-entry',()=>{
  const {b,p,op,command,at}=make('lobby',{locked:true,credential:actor=>actor==='member'})
  const press=()=>command('plate-out',1)
  assert.equal(press().reason,'locked')
  op.allow('other',1,2);assert.equal(press().reason,'locked')
  op.allow('user',1,1);at(1);assert.equal(press().reason,'locked')
  op.allow('user',1,2);assert.equal(press().status,'committed')
  at(4);close(p.q,1);at(7);press();at(12);close(p.q,1)
  at(15.4);close(p.q,0);assert(p.locked)
  assert.equal(press().reason,'locked')
  assert.equal(command('reader-out',1).reason,'credential');assert.equal(op.indicator,'#c43128')
  at(15.9);assert.equal(op.indicator,'')
  assert.equal(command('reader-out',1,p,'member').status,'committed');assert.equal(op.indicator,'#43a561')
  at(17.4);close(p.q,.5)
  op.setPower(false);at(18.4);op.setPower(true);at(19.4);close(p.q,.5)
  press();at(20.9);close(p.q,1)
  assert(b.leaves.filter(p=>p.m.mass).every(q=>q.q===p.q))
})
test('sensor boundary on either face, blocked approach and unpermitted occupancy',()=>{
  for(const s of [1,-1]){
    const {op,p,b,at}=make('sensor')
    const a={...cube,z:2*s,r:.3,h:1.7,connected:true,visible:true,velocity:-s*2}
    for(const patch of [{z:2.001*s},{x:1.001},{y:.301},{velocity:0},{eligible:false},{connected:false},{visible:false}])
      assert.equal(op.sense({...a,...patch}),false)
    assert(op.sense(a));at(.8);close(p.q,1)
    b.occupants=()=>[{...a,z:0,eligible:false}];at(5);close(p.q,1)
    b.occupants=()=>[];at(7);close(p.q,1);at(8.2);close(p.q,0)
    op.setPower(false);assert(!op.sense(a))
  }
})
test('service egress does not transfer permission, both door hands and both infills',()=>{
  for(const hand of [1,-1])for(const glazed of [true,false]){
    const {b,p,command,at}=make('service',{locked:true,exitOnly:true,glazed,hand})
    assert.deepEqual(p.m.sockets.map(s=>s.id),['grip-in'])
    assert.equal(command('lever',1).status,'refused')
    assert.equal(command('bar').status,'committed')
    at(.48);close(p.q,1);at(2.48);close(p.q,1);at(4.08);close(p.q,0)
    assert.equal(p.locked,true);assert.equal(b.parts(p.m.key).includes('pane'),glazed)
  }
})
test('shop sweep takes the hardware along, service waits for the obstructing body',()=>{
  const {b,p,command,at}=make('shop')
  assert.equal(p.m.arc,-1.531)
  for(const part of ['bar','pane'])assert.equal(b.parts(p.m.key).filter(k=>k===part).length,1)
  command('pull',1);at(.48);close(p.q,1)
  b.occupants=()=>[{...cube,z:.95,r:.3}];at(5)
  assert(p.q>0&&p.q<1&&p.blocked)
  b.occupants=()=>[];at(7);assert(p.q>0);at(8.6);close(p.q,0)
})
test('all six new effects are finite and distinct',()=>{
  const loops=new Set()
  for(const model of Object.keys(dimensions)){
    const s=samples(model,'motion',8000)
    assert(s.every(Number.isFinite));loops.add(s.slice(0,240).join(','))
  }
  assert.equal(loops.size,6)
})

for(const stock of ['sectional','rolling','sensor','lobby','service','shop']){
  test(stock+' physics stepping aligns with the visible solids and releases all drives',()=>{
    const {b,op,command,p}=make(stock)
    const solver=new PhysicsService(),bodies=new Bodies(b,solver,true)
    const stop=solver.beforeStep((_,tick)=>bodies.step(tick))
    try{
      if(op.sensor)op.sense({...cube,z:2,velocity:-2,connected:true,visible:true})
      else command(op.garage?'switch':op.auto?'plate-in':'bar')
      solver.advance(.25)
      assert(p.q>0&&!p.blocked,p.blocked)
      for(const leaf of op.moving){
        const actual=solver.read(bodies.handle(leaf))
        const expected=point(frame,leaf.m,leaf.q,actual.center).toArray()
        actual.position.forEach((value,i)=>close(value,expected[i]))
      }
    }finally{
      stop();bodies.dispose();bodies.dispose();assert.equal(solver.states().length,0)
      solver.dispose()
    }
  })
}
test('District yields the real shop key and gets its original moving group back',async()=>{
  const {fixture}=await import('../door-handling/district-fixture.mjs')
  const {storefrontCut}=await import('./storefront.ts')
  const host=fixture({single:true,width:1.261,height:2.284})
  const {world,panel,item,layout}=host
  item.near=true;layout.b.shop=true
  const original=panel.parts[0],trace=[]
  const kit={
    bind(owner,revision,records){trace.push(['bind',records.length]);return {ready:Promise.resolve(),release(){trace.push(['release'])}}},
    subscribe(){return ()=>{}},
    apply(key,revision,{q}){trace.push(['apply',q])}
  }
  const cut=storefrontCut(layout,item,panel,{source:'test',confidence:'fixture',floor:'ground',ready:true,route:'door',storefront:kit})
  const b=new Mechanism(fit(cut,assets),1),p=b.named('main'),key=p.m.key
  b.changed=()=>cut.legacy.setFraction(p.q)
  try{
    host.enter()
    assert.equal(world.read(key).owner,'door-handling')
    const lease=world.bind('shop',1,[{key,exterior:b,storefront:kit}])
    await lease.ready
    assert.equal(world.read(key).owner,'exterior-door-family')
    assert.equal(host.solver.states().filter(s=>s.owner==='door-handling').length,0)
    for(const q of [.5,1,0]){
      b.pin(p,q);host.enter()
      assert.equal(panel.parts.length,1);assert.equal(panel.parts[0],original)
      close(original.rotation.y,-1.531*q);close(panel.open,q)
      assert.deepEqual(trace.at(-1),['apply',q])
    }
    lease.release();lease.release();host.enter()
    assert.equal(world.read(key).owner,'door-handling')
    assert.deepEqual(trace.map(e=>e[0]),['bind','apply','apply','apply','apply','release'])
  }finally{host.close()}
})
test('overhead track caught by a high obstacle stops without a beam hit or unsafe resume',()=>{
  const {b,p,command,at}=make('sectional')
  b.occupants=()=>[{x:.3,y:2.295,z:-1,r:.12,h:.2,id:'ceiling load'}]
  command();at(8);assert(p.q>0&&p.q<1);assert.equal(p.blocked,'ceiling load')
  const q=p.q
  b.occupants=()=>[];at(16);close(p.q,q)
  command();at(24);close(p.q,0)
})
test('a denied reader and blocked receiver cannot grant passage',()=>{
  const {op,p,command}=make('sectional',{paired:()=>true})
  op.visible=()=>false
  const attempt=command('receiver',1,p,'user','motor',{x:0,y:1,z:3,approach:true,inside:false})
  assert.equal(attempt.status,'refused');assert.equal(p.target,null)
})
test('retracted curtain clears core, hood and adjacent turns including the folded edges',()=>{
  // Cross-section of the Blender profile. The convex bounds include the
  // recessed field. Check both face normals at every sampled position.
  const profile=[[-.001,-.0366],[-.006,-.0316],[-.006,.0316],[-.001,.0366],
    [.001,.0366],[.006,.0316],[.006,-.0316],[.001,-.0366]]
  function separate(a,b){
    return a.some(([x,y],i)=>{
      const [u,v]=a[(i+1)%a.length]
      const project=([p,q])=>p*(v-y)-q*(u-x)
      return Math.min(...a.map(project))>Math.max(...b.map(project))||
        Math.max(...a.map(project))<Math.min(...b.map(project))
    })
  }
  for(let i=0;i<=240;i++){
    const axesAt=axes(true,i/240),parts=[]
    for(let j=0;j<28;j++){
      const [y,d]=axesAt[j],[u,v]=axesAt[j+1]
      const a=(u-y)/slat,b=(v-d)/slat
      const part=profile.map(([r,t])=>[(y+u)/2+t*a-r*b,(v+d)/2+t*b+r*a])
      for(const [h,z] of part){
        assert(h<height+.48&&z<.41&&z>-.07)
        assert(Math.hypot(h-height-.22,z-.17)>.12)
      }
      for(let k=0;k<j;k++){
        if(Math.abs(axesAt[k][0]-y)>.16||Math.abs(axesAt[k][1]-d)>.16)continue
        assert(separate(part,parts[k])||separate(parts[k],part),'slats '+k+' and '+j+' at '+i)
      }
      parts.push(part)
    }
  }
})

test('a schedule change arms the next seating without moving or duplicating a request',()=>{
  const {op,b,p,at,command,log}=make('service',{locked:false})
  const key=p.m.key,revision=p.revision
  const push={generation:b.generation,side:-1,part:'bar',phase:'contact'}
  const accepted=b.request(key,revision,'visitor',59,push)
  assert.equal(accepted.status,'committed')
  assert.equal(b.request(key,revision,'visitor',59,push),accepted)
  assert.equal(b.request(key,revision,'visitor',59,{...push,target:0}).reason,'serial conflict')
  assert.equal(b.request(key,revision,'visitor',60,push).status,'refused')
  assert.equal(log.filter(e=>e.event==='commit').length,1)
  at(.24);close(p.q,.5)
  op.schedule(true);close(p.q,.5);assert(!p.locked&&p.pendingLock)
  at(.48);close(p.q,1);assert(accepts(b.save()))
  at(4.08);close(p.q,0);assert(p.locked&&!p.pendingLock)
  assert.equal(command('lever',1).reason,'locked')
  assert.equal(command('bar').status,'committed')
})

test('power restoration does not restart a sensor drive before a fresh approach',()=>{
  const {op,p,at}=make('sensor')
  const walker={...cube,z:2,r:.3,h:1.7,connected:true,visible:true,velocity:-2}
  assert(op.sense(walker));at(.4);close(p.q,.5)
  op.setPower(false);at(.9);op.setPower(true);at(1.7);close(p.q,.5)
  assert.equal(op.sense({...walker,velocity:0}),false)
  assert(op.sense(walker));at(2.1);close(p.q,1)
})
