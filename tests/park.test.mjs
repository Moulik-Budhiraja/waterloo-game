import test from 'node:test'
import assert from 'node:assert/strict'
import {data,ground,labels,phys,plan,site} from './world.mjs'
import {Batch,WOOD} from '../src/mesh.ts'
import {parkBuildings,parkSkin} from '../src/park-facilities.ts'
import {meadowTables,soccer,swingSet} from '../src/park-plan.ts'
import {insideWorld,local,segments,inRing,midpoint,distSq,wrap} from '../src/geo.ts'
import {Life} from '../src/life.ts'
import {Chase} from '../src/camera.ts'
import {Walker} from '../src/physics.ts'
import {basketball,bikeRoof,bowl,bridges,choice,courtShades,diamonds,eastSwingSets,harvest,orchard,parkRise,rimRadius,walkCycle,walkFoot,tennisCourts} from '../src/park-plan.ts'
import {spinner,swingContact,swingMark} from '../src/park-play.ts'
import {splashButton} from '../src/park-splash.ts'
import {plays,shot} from '../src/park-games.ts'
import {compare,compareMarkers,juniorError} from '../tools/park-audit.mjs'

const park=data.areas.find(a=>a.name==='Waterloo Park').p
const controls=[...new Set([...site.points.cells.values()].flat())]
const floor=(x,z)=>ground.at(x,z)
const solid=(x,z)=>phys.blocked(x,phys.height(x,z)+.23,z,.292,1.48)||phys.wet(x,z)

test('park amenities agree with the city visitor map and use their own buildings',()=>{
  const result=compareMarkers(data)
  assert.equal(result.count,40)
  assert.ok(result.exact>=30)
  assert.deepEqual(result.failures,[])
  for(const id of [709513133,1499743146])assert.equal(data.blocks.some(q=>q.id===id),false)
  assert.equal(parkBuildings.length,14)
  for(const id of parkBuildings){
    const l=plan.layouts.find(l=>l.b.id===id)
    assert.ok(l&&!l.b.visit)
    for(const near of [false,true]){
      const m=new Batch()
      assert.ok(parkSkin(m,new Batch(),l,labels,near))
      assert.ok(m.indices.length>90&&m.positions.every(Number.isFinite))
      const roof=m.positions.filter((_,i)=>i%3===1)
      assert.ok(Math.abs(Math.max(...roof)-l.b.base-l.b.h)<1.56,'roof '+id)
      assert.ok(Math.min(...roof)<=l.b.base,'foundation '+id)
    }
  }
})

test('both junior pitches match the summer-painted lines and all goals receive shots',()=>{
  for(const error of juniorError(data))assert.ok(error<.3)
  const kicks=plays().filter(q=>q.kind==='football')
  assert.equal(kicks.length,6)
  for(const c of soccer)for(const side of [-1,1]){
    const p=c.at(side*c.length*.5,0)
    const reach=c.length<50?2.867:3.66
    assert.ok(!solid(...p))
    for(const s of [-1,1])assert.ok(solid(...c.at(side*c.length*.5,s*reach)))
    const goal=kicks.filter(q=>{
      const hit=shot(q,q.flight+.25,floor)
      return Math.hypot(hit.x-p[0],hit.z-p[1])<reach-.2
    })
    assert.equal(goal.length,1)
  }
})

test('marked park trails stay clear between junctions including the washroom and the splash pad',()=>{
  let metres=0
  for(const s of data.streets){
    if(!['foot','bike'].includes(s.type)||s.cross||s.sky||!inRing(...midpoint(s.p),park))continue
    for(const [a,,length,yaw] of segments(s.p))for(let u=.15;u<length;u+=.43){
      const p=local(...a,yaw,u,0)
      if(!inRing(...p,park)||!insideWorld(...p,1))continue
      metres+=.43
      assert.ok(!solid(...p),'obstruction on '+(s.name||s.type)+' at '+p)
    }
  }
  assert.ok(metres>4200)
})

test('every picnic seat in the clearings is selectable and a walker can stand up again',()=>{
  const p=new Walker(),life=new Life(),cam=new Chase(),rooms={phys},crowd={selected:[]}
  assert.equal(meadowTables.length,28)
  for(const [x,z,a] of meadowTables)for(const side of [-1,1])for(const u of [-.45,.45]){
    const [px,pz]=local(x,z,a,u,side*1.54)
    const [qx,qz]=local(x,z,a,u,side*.686)
    const yaw=side===1?a:a+Math.PI
    assert.ok(!solid(px,pz)&&insideWorld(px,pz))
    life.reset()
    p.teleport(px,floor(px,pz),pz,yaw)
    cam.place(yaw,.14)
    const q=life.offer(p,cam,rooms,site,crowd)?.point
    assert.ok(q?.seat!==undefined&&Math.hypot(q.x-qx,q.z-qz)<.01)
    life.act(p,cam,rooms,site,crowd,{})
    assert.equal(life.seat?.point,q)
    life.stand(p)
    assert.ok(!solid(p.x,p.z))
  }
})

test('the push gesture reaches each swing chain with the player outside the return arc',()=>{
  for(const c of [swingSet,...eastSwingSets]){
    const mark=swingContact(c)
    const q=controls.find(p=>p.motion==='push'&&Math.hypot(p.x-mark[0],p.z-mark[1])<.005)
    assert.ok(q&&!solid(...mark))
    const hand=local(...mark,q.yaw,-.28,.49)
    const chain=c.at(.927+.338-(.338-.244)*(2.856-1.27)/2.238,0)
    assert.ok(Math.hypot(hand[0]-chain[0],hand[1]-chain[1])<.012)
    for(let v=-1.054;v<1.54;v+=.082){
      const [x,z]=c.at(.927+.244,v)
      assert.ok(Math.hypot(x-q.x,z-q.z)>.328)
    }
  }
})

test('surveyed infields and outfields match independently classified orthophoto samples',()=>{
  for(const d of compare(ground)){
    assert.ok(d.grass>60&&d.dirt>45&&d.count>135)
    assert.ok(d.correct>.94*d.count,'Diamond '+d.diamond+' discrepancies at '+JSON.stringify(d.misses))
  }
  const fields=data.areas.filter(a=>a.type==='pitch'&&inRing(...midpoint(a.p),park))
  assert.equal(fields.filter(a=>a.sport==='baseball').length,4)
  assert.equal(fields.filter(a=>a.sport==='soccer').length,3)
  assert.equal(tennisCourts.length,6)
  for(const [x,z] of [[927,104],[601,189],[248,481],[264,515]])assert.equal(ground.surface(x,z),7)
  for(const [x,z] of [[718,453],[686,477],[698,517]])assert.equal(ground.surface(x,z),3)
  // Both east sites were rotated. The old map missed this part of D4.
  assert.equal(ground.surface(809,63),2)
  assert.equal(ground.surface(769,136),7)
})

test('each ballpark has two fence openings and real barriers elsewhere',()=>{
  for(const {line,back} of diamonds){
    for(const [p,q] of [[line.at(-1),back[0]],[line[0],back.at(-1)]]){
      const [x,z]=midpoint([p,q])
      assert.ok(!solid(x,z),'Entrance blocked at '+[x,z])
    }
    for(const [a,b] of segments(back)){
      const p=midpoint([a,b])
      assert.ok(solid(...p),'Missing backstop at '+p)
    }
  }
})

test('each creek bridge has a clear deck, side rails and a connected approach',()=>{
  for(const [a,b,w] of bridges){
    const [,,len,yaw]=[...segments([a,b])][0]
    let previous
    for(let d=-.65;d<len+.65;d+=.16){
      for(const v of [-.54,0,.54]){
        const p=local(...a,yaw,d,v)
        assert.ok(!solid(...p),'Bridge obstruction at '+p)
      }
      const h=floor(...local(...a,yaw,d,0))
      if(previous!==undefined)assert.ok(Math.abs(h-previous)<.062,'Broken deck at '+a)
      previous=h
    }
    for(const side of [-1,1])assert.ok(solid(...local(...a,yaw,len*.5,w*.5*side)))
  }
})

test('west court bridge boards clear the creek banks across their entire width',()=>{
  const [a,b,w]=bridges[2], [x,z]=midpoint([a,b])
  const mesh=new Batch()
  for(const draw of site.cells.get(Math.floor(x/56)*256+Math.floor(z/56)).work)draw(mesh)
  let boards=0
  for(let i=0;i<mesh.indices.length;i+=3){
    const ids=mesh.indices.slice(i,i+3)
    if(mesh.kinds[ids[0]]!==WOOD)continue
    const [p,q,r]=ids.map(k=>mesh.positions.slice(3*k,3*k+3))
    if(distSq(p[0],p[2],a,b)>(w/2+.001)**2||Math.abs(Math.hypot(p[0]-r[0],p[2]-r[2])-w)>.01)continue
    boards++
    // Sample both rendered triangles, including the shared diagonal and the rails.
    for(let j=0;j<=32;j++)for(let k=0;k<=32-j;k++){
      const [u,h,v]=p.map((t,d)=>t+(q[d]-t)*j/32+(r[d]-t)*k/32)
      assert.ok(h>floor(u,v)+.008,'Terrain reaches planks at '+[u,v])
    }
  }
  assert.equal(boards,2*Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.173))
})

test('the two modes of travel along the promenade remain clear',()=>{
  for(const path of [walkCycle,walkFoot]){
    let checked=0
    for(const [a,,d,yaw] of segments(path))for(let u=.12;u<d;u+=.5){
      const q=local(...a,yaw,u,0)
      if(!insideWorld(...q,2))continue
      assert.ok(!solid(...q),'Trail blocked at '+q)
      checked++
    }
    assert.ok(checked>600)
  }
})

// Independent flood fill from the actual north split, testing with the
// player's collision radius, the water mask and the world boundary.
test('walkers can reach every practice mark and play area from the park entrance',()=>{
  const size=.5,x0=175,z0=22,w=2185,h=1397
  const mask=new Int8Array(w*h),queue=new Int32Array(w*h)
  let head=0,tail=0
  const index=(x,z)=>Math.round((x-x0)/size)+Math.round((z-z0)/size)*w
  const visit=i=>{
    if(i<0||i>=mask.length||mask[i]||i%w===0||i%w===w-1)return
    const x=x0+i%w*size,z=z0+Math.floor(i/w)*size
    if(!insideWorld(x,z)||solid(x,z)){mask[i]=-1;return}
    queue[tail++]=i
    mask[i]=1
  }
  visit(index(706.8,177.6))
  while(head<tail){
    const i=queue[head++]
    visit(i-1);visit(i+1);visit(i-w);visit(i+w)
  }
  const games=plays()
  assert.equal(games.filter(p=>p.kind==='tennis').length,tennisCourts.length)
  const parkControls=controls.filter(q=>games.some(p=>p.origin[0]===q.x&&p.origin[1]===q.z)||['Start the water jets','Push the swing','Push the east swing','Spin the roundabout','Play fetch'].includes(q.label))
  assert.equal(parkControls.length,games.length+8)
  for(const {x,z,label} of parkControls){
    assert.ok(!solid(x,z)&&mask[index(x,z)]===1,label+' blocked at '+[x,z])
  }
  for(const p of [[686,477],[793,446],[539,387],[382,388],[867,330]])assert.equal(mask[index(...p)],1)
  for(const c of [...orchard.slice(0,3),...harvest])for(const side of [-1,1]){
    assert.equal(mask[index(...c.at(0,side*1.695))],1)
    assert.ok(controls.some(p=>p.seat!=null&&Math.hypot(p.x-c.x,p.z-c.z)<1.441))
  }
})

test('all four Choice sculptures have usable seats facing their openings',()=>{
  const p=new Walker(),life=new Life(),cam=new Chase(),rooms={phys},crowd={selected:[]}
  assert.equal(choice.length,4)
  for(const c of choice){
    const q=controls.find(q=>q.seat!=null&&Math.hypot(q.x-c.x,q.z-c.z)<.01)
    assert.equal(q.seat,c.yaw)
    const [x,z]=c.at(0,1.24)
    assert.equal(solid(x,z),false)
    p.teleport(x,floor(x,z),z,c.yaw)
    cam.place(c.yaw,.126)
    cam.tick(0,p,phys,true)
    assert.equal(life.offer(p,cam,rooms,site,crowd)?.point,q)
    life.act(p,cam,rooms,site,crowd,{})
    assert.equal(life.seat.point,q)
    cam.tick(.05,p,phys,true,true)
    assert.ok(cam.arm>2.19)
    life.stand(p)
    assert.ok(Math.hypot(p.x-x,p.z-z)<.01&&!solid(p.x,p.z))
  }
})

test('all six west hoops are reachable, with clear approaches and no light poles in the court',()=>{
  const shots=plays().filter(p=>p.kind==='basketball')
  assert.equal(shots.length,6)
  for(const [u,v] of [[-12.45,0],[12.45,0],[-7,-5.4],[7,-5.4],[-7,5.4],[7,5.4]]){
    const [x,z]=basketball.at(u,v)
    assert.ok(shots.some(p=>{
      const q=shot(p,p.flight+.25,floor)
      return Math.hypot(x-q.x,z-q.z)<.105
    }))
  }
  for(let u=-14;u<14;u+=.23)for(let v=-7.445;v<7.455;v+=.211){
    assert.equal(solid(...basketball.at(u,v)),false)
  }
  for(const [u,v] of courtShades){
    const [x,z]=basketball.at(u,v)
    assert.ok(solid(x,z))
    assert.equal(controls.filter(p=>p.seat!=null&&Math.hypot(p.x-x,p.z-z)<.936).length,6)
  }
  for(let i=-5;i<=5;i++)assert.ok(solid(...bikeRoof.at(i*1.061,-.574)))
  for(let i=-6;i<=6;i+=.131)assert.ok(!solid(...bikeRoof.at(i,.633)))
})

test('each playground has a working action and its motion decays to rest',()=>{
  for(const [name,mark,axis,label] of [
    ['Waterloo Park swing',swingMark,'x','Push the swing'],
    ...eastSwingSets.map((s,i)=>['East swing '+(i+1),swingContact(s),'x','Push the east swing']),
    ['Eby Farm spinner',[spinner[0],spinner[1]+1.63],'y','Spin the roundabout']
  ]){
    const [x,z]=mark
    const q=controls.find(p=>p.label===label&&Math.hypot(p.x-x,p.z-z)<.01),mesh=site.group.getObjectByName(name)
    assert.equal(q.motion,axis==='x'?'push':'wave')
    assert.ok(mesh&&Math.hypot(q.x-x,q.z-z)<.01)
    const before=mesh.rotation[axis]
    q.run()
    site.tick(.78,{x,z})
    const after=mesh.rotation[axis]
    assert.ok(mesh.visible&&Math.abs(after-before)>.42)
    site.tick(65,{x,z})
    const stop=mesh.rotation[axis]
    site.tick(.78,{x,z})
    assert.ok(Math.abs(mesh.rotation[axis]-stop)<.034)
    site.tick(.1,{x:0,z:0})
    assert.equal(mesh.visible,false)
  }
})

test('repeat pushes keep both swing seats continuous through contact in all five bays',()=>{
  const rooms={phys},crowd={selected:[]},wait={forward:0,right:0,run:false,jump:false}
  for(const [i,bay] of [swingSet,...eastSwingSets].entries()){
    const [x,z]=swingContact(bay),q=controls.find(a=>a.motion==='push'&&Math.hypot(a.x-x,a.z-z)<.005)
    const right=site.group.getObjectByName(i?`East swing ${i}`:'Waterloo Park swing')
    const left=site.group.getObjectByName(i?`East swing ${i} left`:'Waterloo Park bucket swing')
    const life=new Life(),cam=new Chase(),p=new Walker(),yaw=q.yaw+Math.PI
    p.teleport(x,q.y,z,yaw)
    cam.place(yaw,.133);cam.tick(0,p,phys,true)
    site.tick(0,p)
    function push(){
      assert.equal(life.offer(p,cam,rooms,site,crowd)?.point,q)
      life.act(p,cam,rooms,site,crowd,{})
      assert.equal(life.motion,'push')
    }
    function frame(){
      const a=right.rotation.x,b=left.rotation.x
      life.step(1/60,p,wait,cam,phys);site.tick(1/60,p);cam.tick(1/60,p,phys)
      assert.ok(Math.abs(right.rotation.x-a)<.024,'seat jumped in bay '+i)
      assert.ok(Math.abs(left.rotation.x-b)<.001,'adjacent seat restarted in bay '+i)
      assert.ok(Math.abs(right.rotation.x)<=.654)
    }
    push()
    for(let n=1;n<=156;n++){
      frame()
      if(n<=15)assert.ok(Math.abs(right.rotation.x)<.021)
    }
    assert.ok(right.rotation.x>.42)
    push()
    for(let n=0;n<15;n++)frame()
    assert.ok(right.rotation.x>.34,'still swinging at repeat contact')
    let low=0
    for(let n=0;n<90;n++){frame();low=Math.min(low,right.rotation.x)}
    assert.ok(low<-.52,'repeat push adds momentum')
    site.tick(65,p)
    assert.ok(Math.abs(right.rotation.x)<.02)
  }
})

test('ball actions launch toward the correct field, cross the target, and reset',()=>{
  for(const p of plays()){
    const {kind,origin:[x,z],flight,yaw}=p
    const control=controls.find(a=>Math.hypot(x-a.x,z-a.z)<.01&&a.motion)
    assert.ok(control?.run&&control.yaw===yaw)
    const end=shot(p,.25+flight,floor)
    const target=kind==='basketball'?3.05:kind==='football'?1.36:0
    assert.ok(Math.abs(end.y-floor(end.x,end.z)-target)<.081)
    const ball=site.group.children.find(q=>q.name===kind+' ball'&&Math.hypot(x-q.position.x,z-q.position.z)<1.4)
    assert.ok(ball)
    const before=ball.position.clone()
    control.run()
    for(let i=0;i<25;i++)site.tick((flight+.25)/25,{x,z})
    assert.ok(Math.hypot(ball.position.x-end.x,ball.position.y-end.y,ball.position.z-end.z)<.001)
    for(let time=0;time<5;time+=.033){
      const q=shot(p,time,floor)
      assert.ok(q.y>floor(q.x,q.z))
    }
    site.tick(7,{x,z})
    assert.ok(ball.position.distanceTo(before)<.00001)
  }
})

test('sports prompts, gestures and the chase camera line up from a walking approach',()=>{
  const life=new Life(),cam=new Chase(),p=new Walker()
  const rooms={phys},crowd={selected:[]},offer=()=>life.offer(p,cam,rooms,site,crowd)
  const frames=diamonds.map(d=>d.back)
  for(const {kind,origin,yaw} of plays()){
    const [x,z]=local(...origin,yaw,0,-1.61)
    life.reset()
    p.teleport(x,phys.height(x,z),z,yaw+Math.PI)
    cam.place(yaw,.128)
    cam.tick(0,p,phys,true)
    assert.equal(offer()?.point?.motion,undefined)
    cam.place(yaw+Math.PI,.128)
    cam.tick(0,p,phys,true)
    const wanted=kind==='basketball'?'throw':kind==='football'?'kick':'swing'
    assert.equal(offer()?.point?.motion,wanted)
    life.act(p,cam,rooms,site,crowd,{})
    assert.equal(life.motion,wanted)
    assert.ok(Math.abs(wrap(p.heading-yaw-Math.PI))<.001)
    assert.ok(Math.hypot(p.x-origin[0],p.z-origin[1])<.01)
    for(const ratio of [.53,1.777]){
      cam.camera.aspect=ratio
      cam.camera.updateProjectionMatrix()
      cam.tick(.08,p,phys,true)
      assert.ok(cam.arm>2.6)
      if(kind!=='baseball')continue
      // The camera may not cross a wire backstop, including while the
      // portrait framing extends the arm past the desktop distance.
      const eye=cam.camera.position
      for(const [a,b] of segments(frames[0]))for(let i=0;i<=48;i++){
        assert.ok(distSq(p.x+(eye.x-p.x)*i/48,p.z+(eye.z-p.z)*i/48,a,b)>.17**2)
      }
    }
    if(kind==='baseball')frames.shift()
    site.tick(7,p)
  }
  assert.equal(frames.length,0)
})

test('skate ramps support the player and animated water stays within the splash site',()=>{
  const angle=Math.PI,r=rimRadius(angle)
  for(let d=.1;d<6;d+=.13){
    const [x,z]=bowl.at(d-r,0)
    assert.ok(Math.abs(phys.height(x,z)-floor(x,z)-parkRise(x,z))<.002)
  }
  assert.ok(parkRise(...bowl.at(1.26-r,0))>.7)
  assert.equal(parkRise(...bowl.at(7-r,0)),0)
  const control=controls.find(q=>q.label==='Start the water jets')
  const water=site.group.children.find(q=>q.name==='Waterloo Park spray')
  control.run()
  const [x,z]=splashButton
  site.tick(.412,{x,z})
  assert.ok(water.visible&&water.count>450)
  const a=water.instanceMatrix.array.slice()
  site.tick(.1,{x,z})
  assert.notDeepEqual(a,water.instanceMatrix.array)
  assert.ok(water.instanceMatrix.array.every(Number.isFinite))
  site.tick(.1,{x:0,z:0})
  assert.equal(water.visible,false)
})
