import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3,Matrix4,Box3,Ray,Mesh,MeshBasicMaterial} from 'three'
import {CycleParking,poseBike,rackU,rackC,ride,bikeDetail,physicsRow,physicsGlass,hoopPath,lockPose,settle} from '../src/cycle-parking.ts'
import {cycleHoops} from '../src/eng-court.ts'
import {engWorld,engYaw} from '../src/eng-plan.ts'
import {earthLocal} from '../src/eng-east-plan.ts'
import {porchPiers} from '../src/eng-physics-plan.ts'
import {Ground} from '../src/height.ts'
import {block,onGlassPavers,onPhysicsBlocks,onRackPavers,rackPaving,rackCourses} from '../src/rack-paving.ts'
import {rackSites} from '../src/rack-sites.ts'
import {rackPlace} from '../src/rack-layout.ts'
import {campusGrades} from '../src/rack-pads.ts'
import {Plan} from '../src/layout.ts'
import {Terrain} from '../src/terrain.ts'
import {southPier} from '../src/eng-physics-plan.ts'
import {mlLocal,mlPoint} from '../src/languages-plan.ts'
import {onPatio,onWalkBlocks,onWorn,patio,patioPaving,patioRow,patioTurned,patioWalk,walkLevel} from '../src/languages-patio.ts'
import {canopy,canopyBases,lockNotice} from '../src/eng-physics-canopy.ts'
import {local} from '../src/geo.ts'
import {data,phys,plan,site,where} from './world.mjs'
import {earthWorld} from '../src/eng-east-plan.ts'
import {Batch,ZINC} from '../src/mesh.ts'

globalThis.self??=globalThis
const bytes=await readFile(new URL('../public/assets/racks.glb',import.meta.url))
const load=async()=>(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene
const world=(slope=()=>0)=>{
  const lines=[]
  return {lines,plan:{terrain:{at:slope}},outdoor:{line(a,b,r,base,top){const w={a,b,r,base,top};lines.push(w);return w}}}
}
const parking=async slope=>{
  const phys=world(slope),p=new CycleParking(phys,new MeshBasicMaterial())
  p.adopt(await load());return {p,phys}
}
const at=(root,name)=>root.getObjectByName(name).getWorldPosition(new Vector3())
const same=(v,q,e=1e-4)=>v.toArray().forEach((n,i)=>assert.ok(Math.abs(n-q[i])<e,v.toArray()+' '+q))
function vertices(root,skip=()=>false){
  const out=[];root.updateMatrixWorld(true)
  root.traverse(o=>{
    if(!(o instanceof Mesh)||skip(o))return
    const a=o.geometry.attributes.position
    for(let i=0;i<a.count;i++)out.push(new Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld))
  });return out
}
const count=root=>{let n=0;root.traverse(o=>{if(o instanceof Mesh)n+=o.geometry.index.count/3});return n}
// Distance to a polyline of hoop centres, less the tube.
const hoopDistance=(v,pts,r)=>{
  let best=Infinity
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],d=pts[i].clone().sub(a),t=Math.max(0,Math.min(1,v.clone().sub(a).dot(d)/d.lengthSq()))
    best=Math.min(best,v.distanceTo(a.clone().addScaledVector(d,t)))
  }
  return best-r
}
const {U:uHoop,C:cHoop,hoop:generic}=hoopPath
const halfL=rackU.length/2,halfW=(rackU.width+rackU.rail[0])/2

test('the bicycle keeps the riding coordinates and turns on its own pivots',async()=>{
  const root=(await load()).getObjectByName('bike');root.updateMatrixWorld(true)
  same(at(root,'bikeFront'),ride.front);same(at(root,'bikeRear'),ride.rear);same(at(root,'bikeCrank'),ride.crank)
  same(at(root,'Seat'),ride.seat);same(at(root,'HandRight'),ride.hand)
  same(at(root,'HandLeft'),[-ride.hand[0],ride.hand[1],ride.hand[2]])
  // Pedal positions used by the rider's leg solver, at eight crank angles.
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;poseBike(root,{crank:a});root.updateMatrixWorld(true)
    for(const [k,s] of [['Right',1],['Left',-1]]){
      same(at(root,'bikePedal'+k),[s*.145,.31+s*.15*Math.cos(a),.1-s*.15*Math.sin(a)])
      const up=new Vector3(0,1,0).transformDirection(root.getObjectByName('bikePedal'+k).matrixWorld);same(up,[0,1,0])
      assert.ok(at(root,'bikePedal'+k).distanceTo(new Vector3(s*.102,.964,.22))<.828,'leg reaches the pedal')
    }
  }
  poseBike(root,{})
  // Wheels stay on the ground and clear the frame at both steering stops.
  const tube=[new Vector3(0,.31,.1),new Vector3(0,.772,-.3767)]
  for(const steer of [-.52,-.2,0,.2,.52]){
    poseBike(root,{steer});root.updateMatrixWorld(true)
    const wheel=vertices(root.getObjectByName('bikeFront'))
    assert.ok(Math.abs(Math.min(...wheel.map(v=>v.y)))<.008)
    assert.ok(Math.min(...wheel.map(v=>hoopDistance(v,tube,.0178)))>.02,'tire clears the down tube')
  }
  const grip=at(root,'HandRight');poseBike(root,{steer:0});assert.ok(grip)
  // The hub spins without moving the contact patch, the stand folds clear.
  poseBike(root,{spin:1.3});same(at(root,'bikeFront'),ride.front)
  const down=vertices(root.getObjectByName('bikeStand')).map(v=>v.y)
  poseBike(root,{stand:true});const foot=Math.min(...vertices(root.getObjectByName('bikeStand')).map(v=>v.y))
  assert.ok(Math.abs(foot)<.003,'stand touches the pavement '+foot);assert.ok(Math.min(...down)>.24,'stand folds above the ground')
})

test('racks match the measured modules and rest on the pavement',async()=>{
  const root=await load(),size=n=>new Box3().setFromObject(root.getObjectByName(n))
  for(const n of ['RackU','RackUFar']){
    const b=size(n),s=b.getSize(new Vector3())
    assert.ok(Math.abs(b.min.y)<1e-4&&Math.abs(s.x-rackU.length)<.002&&Math.abs(s.y-rackU.height)<.003)
  }
  const c=size('RackC');// The slanted tube ends are hidden inside the plates, just below the surface.
  assert.ok(c.min.y<=0&&c.min.y>-.026&&Math.abs(c.max.y-rackC.height)<.01)
  assert.ok(count(root.getObjectByName('bike'))<10500);assert.ok(count(root.getObjectByName('BikeFarKit'))+count(root.getObjectByName('BikeFarPaint'))<900)
  assert.ok(bytes.length<420000)
  root.traverse(o=>{if(o instanceof Mesh)for(const v of o.geometry.attributes.position.array)assert.ok(Number.isFinite(v))})
})

test('parked bicycles clear the steel in every rack and their locks close around it',async()=>{
  const root=await load(),bike=root.getObjectByName('bike'),lock=root.getObjectByName('Lock')
  for(const [fit,shift,hoop,r,upright,[u,v,w]] of [['U',-.017,uHoop,rackU.tube,0,[-.057,.6605,-.2697]],['C',-.04,cHoop,rackC.tube,0,[-.057,.689,-.291]],['hoop',.1,generic,.024,1,[-.057,.7,-.304]],['wall',-.4767,uHoop,rackU.tube,0,[-.057,.578,.177]]]){
    const rack=hoop.map(p=>new Vector3(-.12,p.y,p.z-shift))
    for(const steer of [.04,.14,.24]){
      poseBike(bike,{steer,stand:true})
      const points=vertices(bike),gap=Math.min(...points.map(p=>hoopDistance(p,rack,r)))
      assert.ok(gap>.004,`${fit} clearance ${gap}`)
      if(fit==='U'||fit==='wall')for(const p of points)for(const s of [-1,1])
        assert.ok(p.y>rackU.rail[1]||Math.abs(p.z+shift-s*rackU.width/2)>rackU.rail[0]/2,'wheel or foot cuts the rail')
    }
    // The shackle encloses both tubes: no contact, and both pass between its legs.
    const m=new Matrix4().makeRotationX(upright?Math.PI/2:0).setPosition(u,v,w)
    const pts=vertices(lock).map(p=>p.applyMatrix4(m)),down=fit==='wall'?[new Vector3(0,.31,.1),new Vector3(0,.89,.266)]:[new Vector3(0,.31,.1),new Vector3(0,.772,-.3767)]
    assert.ok(Math.min(...pts.map(p=>hoopDistance(p,rack,r)))>.001,fit+' lock clears the hoop')
    assert.ok(Math.min(...pts.map(p=>hoopDistance(p,down,.0178)))>.002,fit+' lock clears the frame')
    for(const [line,tube] of [[rack,r],[down,.0178]]){
      const near=hoopDistance(new Vector3(line===rack?-.12:0,v,w),line,tube)
      assert.ok(near<.012,fit+' lock centre lies on the tube '+near)
    }
  }
})

test('supported sites use their own model and the rest stay generic',async()=>{
  const {p,phys}=await parking()
  assert.equal(rackSites.length,32)
  assert.equal(p.site(-12.38,-46.99,1.97),false);assert.equal(p.site(-9.9,-58.95,-1.14),false)
  assert.equal(p.site(37.31,-41.68,2.15),true);assert.equal(p.racks.U.length,6,'48 places at Physics')
  for(const [x,z] of physicsRow)assert.ok(Math.hypot(x-38,z+46)>1.15,'the row clears the tree')
  assert.equal(p.site(-76.13,19.18,1.96),true);assert.equal(p.racks.U.length,7)
  assert.equal(p.site(198.42,-291.47,0),true);assert.equal(p.racks.C.length,5)
  assert.equal(p.site(170.10000000000002,-382.4,0),true)
  p.fill()
  const used=[...p.bikes.values()].filter(b=>b.fit==='U').length
  assert.ok(used>0&&used<7*8,'both vacant and locked places')
  assert.equal(phys.lines.length,4*7+10+[...p.bikes.values()].length)
  // Rebuilding a cell does not duplicate its bicycles.
  const before=p.bikes.size;for(let i=0;i<3;i++){p.generic(new Batch(),7123);p.fill()}
  const after=p.bikes.size;assert.ok(after>before);p.generic(new Batch(),7123);p.fill();assert.equal(p.bikes.size,after)
})

test('a lock holds the bicycle, a wheel can go, and removal frees the place',async()=>{
  const {p}=await parking(x=>x*.04);p.site(37.31,-41.68,2.15);p.fill()
  const bike=[...p.bikes.values()][0],{x,z,id}=bike
  const shown=name=>p.group.children.find(m=>m.name==='Cycle '+name).count
  p.update(x,z);const full=shown('paint'),locks=shown('lock');assert.ok(full>0&&locks===full&&shown('wheel')===full)
  assert.equal(p.set(id,{present:false}),false,'still locked');assert.equal(p.take(id),undefined)
  p.set(id,{locked:false,wheel:false});p.update(x,z)
  assert.equal(shown('lock'),locks-1);assert.equal(shown('wheel'),full-1);assert.equal(shown('paint'),full)
  const copy=p.take(id);assert.ok(copy);copy.updateMatrixWorld(true)
  same(copy.position,[bike.x,bike.y,bike.z]);assert.equal(copy.getObjectByName('bikeFront').visible,false)
  const finishes=new Set();copy.traverse(o=>{
    if(!(o instanceof Mesh))return
    finishes.add(o.userData.finish);assert.equal(o.material,p.group.children[0].material)
    if(o.userData.finish==='Paint')assert.ok(Math.abs(o.geometry.attributes.color.getX(0)-bike.colour.r)<1e-5)
  })
  for(const k of ['Paint','Rubber','Alloy','Chain'])assert.ok(finishes.has(k))
  p.update(x,z);assert.equal(shown('paint'),full-1);assert.equal(bike.barrier.top,-Infinity)
  p.set(id,{present:true,locked:true,wheel:true});p.update(x,z)
  assert.equal(shown('paint'),full);assert.equal(shown('lock'),locks);assert.ok(bike.barrier.top>1)
  // On the slope, both tires still meet the terrain plane.
  for(const r of p.racks.U){const n=new Vector3(0,1,0).transformDirection(r.matrix);assert.ok(n.y>.998&&n.x<0)}
  // Distance swaps detail, then drops the model.
  p.update(x+60,z);assert.equal(shown('paint'),0);assert.ok(shown('farPaint')>=full)
  p.update(x+400,z);assert.equal(shown('farPaint')+shown('rackUFar'),0)
  for(let i=0;i<9;i++)p.generic(Object.assign(new Batch(),{ox:x+i*.4,oz:z}),900+i)
  p.update(x,z);assert.ok(shown('paint')<=bikeDetail)
})

// Exact test on the rendered triangles: an edge of one mesh through a face of
// another. Parts that only touch do not count.
function soup(root,matrix){
  const parts=[],box=new Box3(),v=new Vector3();root.updateMatrixWorld(true)
  root.traverse(o=>{
    if(!(o instanceof Mesh))return
    const a=o.geometry.attributes.position,m=matrix?matrix.clone().multiply(o.matrixWorld):o.matrixWorld,p=new Float64Array(a.count*3)
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m).toArray(p,i*3);box.expandByPoint(v)}
    parts.push({p,ix:o.geometry.index.array})
  })
  return {parts,box,points(){return parts.flatMap(({p})=>Array.from({length:p.length/3},(_,i)=>new Vector3().fromArray(p,i*3)))}}
}
// Triangles that reach into a small box, with their own bounds.
function within({parts},box){
  const out=[],lo=box.min.toArray(),hi=box.max.toArray()
  for(const {p,ix} of parts)for(let i=0;i<ix.length;i+=3){
    const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3
    if([0,1,2].some(k=>Math.max(p[a+k],p[b+k],p[c+k])<lo[k]||Math.min(p[a+k],p[b+k],p[c+k])>hi[k]))continue
    const t=[a,b,c].map(n=>new Vector3().fromArray(p,n));out.push({t,box:new Box3().setFromPoints(t)})
  }
  return out
}
function crosses(one,two){
  const both=one.box.clone().intersect(two.box)
  if(both.isEmpty())return false
  const a=within(one,both),b=within(two,both),ray=new Ray(),hit=new Vector3()
  const pierce=(s,f)=>[0,1,2].some(i=>{
    const u=s.t[i],v=s.t[(i+1)%3],d=u.distanceTo(v)
    if(d<1e-7)return false
    ray.origin.copy(u);ray.direction.subVectors(v,u).divideScalar(d)
    return ray.intersectTriangle(...f.t,false,hit)&&hit.distanceTo(u)<d
  })
  return a.some(p=>b.some(q=>p.box.intersectsBox(q.box)&&(pierce(p,q)||pierce(q,p))))
}
const buffer=async n=>{const b=await readFile(new URL('../public/assets/'+n,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}

test('no parked bicycle or lock cuts its neighbours anywhere on campus',async()=>{
  const ground=new Ground(await buffer('ground.bin')),data=JSON.parse(await readFile(new URL('../public/assets/campus.json',import.meta.url),'utf8'))
  ground.grade(campusGrades(ground,data.props))
  const {p}=await parking((x,z)=>ground.at(x,z)),scene=await load(),bike=scene.getObjectByName('bike')
  for(const [x,z,type,yaw] of data.props)if(type==='rack'&&!p.site(x,z,yaw)&&Math.hypot(x-40,z+46)<60)
    p.generic(Object.assign(new Batch(),{ox:x,oy:ground.at(x,z),oz:z,co:Math.cos(yaw),si:Math.sin(yaw)}),Math.floor(x*z))
  for(const q of cycleHoops)p.hoop(...engWorld(...q),engYaw+Math.PI/2,1.2,.6)
  const asked=p.waiting.length;p.fill()
  const bikes=[...p.bikes.values()]
  assert.ok(bikes.length>45&&bikes.length<asked,`${bikes.length} of ${asked} slots`)
  const racks=[...p.racks.U.map(r=>({...r,mesh:soup(scene.getObjectByName('RackU'),r.matrix)})),...p.racks.C.map(r=>({...r,mesh:soup(scene.getObjectByName('RackC'),r.matrix)}))]
  const meshes=bikes.map(b=>{
    poseBike(bike,{steer:b.steer,stand:true});bike.position.set(0,0,0);bike.quaternion.identity()
    return {b,body:soup(bike,b.matrix),lock:soup(scene.getObjectByName('Lock'),b.lock)}
  })
  let pairs=0
  for(const [i,m] of meshes.entries()){
    assert.ok(!crosses(m.body,m.lock),m.b.id+' lock cuts its own frame')
    for(const r of racks)if(Math.hypot(r.x-m.b.x,r.z-m.b.z)<3.6){
      assert.ok(!crosses(m.body,r.mesh),m.b.id+' bicycle cuts the rack');assert.ok(!crosses(m.lock,r.mesh),m.b.id+' lock cuts the rack')
    }
    for(const n of meshes.slice(i+1))if(Math.hypot(n.b.x-m.b.x,n.b.z-m.b.z)<2.2){
      pairs++
      for(const a of ['body','lock'])for(const c of ['body','lock'])assert.ok(!crosses(m[a],n[c]),`${m.b.id} ${a} cuts ${n.b.id} ${c}`)
    }
    // Both tyres rest on the surface under them.
    const level=cycleHoops.some(q=>Math.hypot(...engWorld(...q).map((v,k)=>v-[m.b.x,m.b.z][k]))<.3)?()=>1.2:(x,z)=>ground.at(x,z)
    const points=m.body.points()
    for(const s of [-1,1]){
      const back=m.b.matrix.clone().invert(),low=points.filter(v=>s*v.clone().applyMatrix4(back).z>.4).reduce((g,v)=>Math.min(g,v.y-level(v.x,v.z)),9)
      assert.ok(Math.abs(low)<.004,`${m.b.id} ${s>0?'rear':'front'} tyre ${low.toFixed(4)} from the ground`)
    }
  }
  assert.ok(pairs>8,'adjacent bicycles were compared: '+pairs)
})

test('a full row skips the slots that the failed layout filled',async()=>{
  // Two modules end to end leave only 21.5 cm between their last hoops.
  const {p}=await parking();p.module(0,0,0);p.module(3*rackU.spacing+.215,0,0)
  const rnd=()=>.5,ground=()=>0
  p.waiting=p.racks.U.flatMap((r,m)=>[0,1,2,3].flatMap(i=>[1,-1].map(s=>({id:`${m}:${i}:${s}`,rack:r.matrix,u:(i-1.5)*rackU.spacing,sides:[s],fit:'U',rnd,ground}))))
  p.fill()
  const ids=[...p.bikes.keys()]
  assert.ok(ids.length>=10&&ids.length<16,'kept '+ids.join(' '))
  const joint=ids.filter(i=>i.startsWith('0:3')||i.startsWith('1:0'));assert.ok(joint.length>=1&&joint.length<4,'joint '+joint)
})

test('the zinc finish has its own shader number',async()=>{
  const source=await readFile(new URL('../src/graphics.ts',import.meta.url),'utf8')
  assert.equal(source.split(`m==${ZINC}.`).length,2)
})

test('the Engineering shelter has the counted C hoops inside its posts',async()=>{
  assert.equal(cycleHoops.length,42)
  for(const [u,v] of cycleHoops){
    for(const x of [-67.673,-62.153])for(const z of [-6.227,-.118,5.986,12.066,18.155,24.211,30.784])
      assert.ok(Math.hypot(u-x,v-z)>.6,'post clear of '+u+','+v)
    for(const [a,b] of cycleHoops)if(a!==u||b!==v)assert.ok(Math.abs(b-v)>.6||Math.abs(a-u)>rackC.width+.15)
  }
})

test('the Needles Hall rack stands on its pavers',()=>{
  for(const u of [-1.4,0,1.4])for(const w of [-.33,.33])
    assert.ok(onRackPavers(-76.13+Math.cos(1.96)*u+Math.sin(1.96)*w,19.18-Math.sin(1.96)*u+Math.cos(1.96)*w))
  assert.equal(onRackPavers(-82,16),false);assert.equal(onRackPavers(-72,20),false)
  // Negative survey values must not turn into a decrement in the shader.
  assert.doesNotMatch(rackPaving+rackCourses,/--|\+\+|NaN|undefined/)
})

test('every mapped rack and its bicycles rest on the slope under them',async()=>{
  const ground=new Ground(await buffer('ground.bin')),data=JSON.parse(await readFile(new URL('../public/assets/campus.json',import.meta.url),'utf8'))
  ground.grade(campusGrades(ground,data.props))
  const {p}=await parking((x,z)=>ground.at(x,z)),bike=(await load()).getObjectByName('bike'),hoops=[]
  for(const [x,z,type,yaw] of data.props)if(type==='rack'&&!p.site(x,z,yaw)){
    const m=Object.assign(new Batch(),{ox:x,oy:ground.at(x,z),oz:z,co:Math.cos(yaw),si:Math.sin(yaw)})
    p.generic(m,Math.floor(x*z));hoops.push({x,z,m})
  }
  assert.ok(hoops.length>140)
  // Ten legs a stand, as drawn: each ends on the ground, not over or below it.
  for(const {x,z,m} of hoops){
    const feet=[]
    for(let i=0;i<m.positions.length;i+=3){
      const [a,y,b]=m.positions.slice(i,i+3),d=y-ground.at(a,b)
      if(Math.abs(d)>.2)continue
      const foot=feet.find(f=>Math.hypot(f.a-a,f.b-b)<.06)
      if(foot)foot.d.push(d);else feet.push({a,b,d:[d]})
    }
    assert.equal(feet.length,10,`${feet.length} legs at ${x}, ${z}`)
    // The flat end of a leg crosses the slope, so its edges may differ by the
    // fall across 48 mm. Its centre meets the ground.
    for(const {d} of feet){
      const mid=d.reduce((a,b)=>a+b)/d.length
      assert.ok(Math.abs(mid)<.004,`leg ${mid} at ${x}, ${z}`)
    }
  }
  p.fill();const back=new Matrix4()
  let rows=0
  for(const b of p.bikes.values()){
    poseBike(bike,{steer:b.steer,stand:true});bike.updateMatrixWorld(true);back.copy(bike.matrixWorld).invert()
    const low=[['front','bikeFront'],['rear','bikeRear'],['stand','bikeStand']].map(([k,n])=>[k,Math.min(...vertices(bike.getObjectByName(n)).map(v=>{
      v.applyMatrix4(back).applyMatrix4(b.matrix);return v.y-ground.at(v.x,v.z)
    }))])
    for(const [k,d] of low)assert.ok(Math.abs(d)<.004,`${b.id} ${k} ${d.toFixed(4)} from the ground`)
    if(b.fit==='hoop')rows++
  }
  assert.ok(rows>350,'most generic places stay usable: '+rows)
})

test('the racks under the Physics overhang stand between the doors and the corner',async()=>{
  const {p}=await parking();p.site(37.31,-41.68,2.15);p.fill()
  const bikes=[...p.bikes.values()].filter(b=>b.fit==='wall');assert.equal(bikes.length,3)
  const root=(await load()).getObjectByName('bike')
  const points=physicsGlass.flatMap(([x,z,yaw])=>[-1,1].flatMap(s=>[-1,1].map(q=>[x+s*halfL*Math.cos(yaw)+q*halfW*Math.sin(yaw),z-s*halfL*Math.sin(yaw)+q*halfW*Math.cos(yaw)])))
  for(const b of bikes){
    poseBike(root,{steer:b.steer,stand:true});points.push(...vertices(root).map(v=>{v.applyMatrix4(b.matrix);return [v.x,v.z]}))
  }
  for(const q of points){
    const [u,v]=earthLocal(...q)
    assert.ok(onGlassPavers(...q),'on the pavers')
    assert.ok(v>southPier.z+southPier.d/2+.02,'clear of the glass and piers '+v);assert.ok(u>-49.631+3.267/2&&u<-38.56-1.2,'clear of the doors and the corner '+u)
    for(const [a,c] of porchPiers)assert.ok(Math.abs(u-a)>.163||Math.abs(v-c)>.155,'clear of the pier at '+a)
  }
})

// The welded channels of every placed module, 601 points along each bottom edge.
const channels=(at,matrix)=>{
  let low=9,high=-9
  for(const s of [-1,1])for(const q of [-1,1])for(let i=0;i<601;i++){
    const v=new Vector3(rackU.length*(i/600-.5),0,(s*rackU.width+q*rackU.rail[0])/2).applyMatrix4(matrix),d=v.y-at(v.x,v.z)
    low=Math.min(low,d);high=Math.max(high,d)
  }
  return [low,high]
}
test('both channels of every U rack bear on the finished ground along their length',async()=>{
  const ground=new Ground(await buffer('ground.bin')),data=JSON.parse(await readFile(new URL('../public/assets/campus.json',import.meta.url),'utf8'))
  const place=async at=>{
    const {p}=await parking(at)
    for(const [x,z,type,yaw] of data.props)if(type==='rack')p.site(x,z,yaw)
    return p.racks.U
  }
  // Without the landings the survey grid fails at the two reported places.
  const {p:bare}=await parking((x,z)=>ground.raw(x,z))
  bare.module(-38.35,146.19,.46);bare.module(92.44,-48.33,data.props.find(p=>p[2]==='rack'&&p[0]===92.44)[3])
  const [ml,rch]=bare.racks.U.map(r=>channels((x,z)=>ground.raw(x,z),r.matrix))
  assert.ok(ml[0]<-.06&&ml[1]>.035,'the reported Modern Languages fault '+ml);assert.ok(rch[0]<-.045&&rch[1]>.04,'the reported Coutts fault '+rch)
  const plan=new Plan(data,ground),racks=await place((x,z)=>ground.at(x,z))
  assert.equal(racks.length,38)
  for(const {x,z,matrix} of racks){
    const [low,high]=channels((x,z)=>ground.at(x,z),matrix)
    assert.ok(low>-.004&&high<.004,`${(low*1000).toFixed(1)} to ${(high*1000).toFixed(1)} mm at ${x}, ${z}`)
    assert.ok(matrix.elements[5]>.998,'stands on a landing, not a bank')
  }
  // The drawn triangles give the same height as the walking surface.
  const draw=new Terrain({tiles:[]},ground,{}),tiles=new Map()
  // The site leaves out two Davis Centre pins, whose hall is dug out below them.
  const placed=racks.filter(r=>![10.25,11.12].includes(r.x));assert.equal(placed.length,36)
  for(const {x,z,matrix} of placed){
    const a=Math.floor(x/256),b=Math.floor(z/256),key=a+'_'+b
    if(!tiles.has(key))tiles.set(key,draw.shape(a*256,b*256))
    const g=tiles.get(key),pos=g.attributes.position,ix=g.index.array,tris=[]
    for(let i=0;i<ix.length;i+=3){
      const k=ix[i],X=pos.getX(k),Z=pos.getZ(k)
      if(Math.hypot(X-x,Z-z)<4)tris.push([0,1,2].map(j=>new Vector3().fromBufferAttribute(pos,ix[i+j])))
    }
    const drawn=(u,v)=>{
      for(const [p,q,r] of tris){
        const d=(q.z-r.z)*(p.x-r.x)+(r.x-q.x)*(p.z-r.z),s=((q.z-r.z)*(u-r.x)+(r.x-q.x)*(v-r.z))/d,t=((r.z-p.z)*(u-r.x)+(p.x-r.x)*(v-r.z))/d
        if(s>-1e-6&&t>-1e-6&&s+t<1+1e-6)return p.y*s+q.y*t+r.y*(1-s-t)
      }
      assert.fail('hole in the ground at '+u+', '+v)
    }
    for(const s of [-1,1])for(const q of [-1,1])for(let i=0;i<=40;i++){
      const v=new Vector3(rackU.length*(i/40-.5),0,(s*rackU.width+q*rackU.rail[0])/2).applyMatrix4(matrix)
      assert.ok(Math.abs(drawn(v.x,v.z)-v.y)<.004,`drawn ground ${((v.y-drawn(v.x,v.z))*1000).toFixed(1)} mm from the steel at ${x}, ${z}`)
    }
  }
  for(const [x,z] of [[-739.33,-75.13],[-510.4,-617.42],[210.17,-17.99]]){
    const [a,b]=rackPlace(x,z),yaw=data.props.find(p=>p[2]==='rack'&&Math.hypot(p[0]-x,p[1]-z)<.01)[3]
    for(const u of [-1.41,0,1.41])for(const v of [-.37,.37])
      assert.equal(plan.at(a+u*Math.cos(yaw)+v*Math.sin(yaw),b-u*Math.sin(yaw)+v*Math.cos(yaw)),undefined,'clear of the wall')
  }
  const p=new CycleParking({plan,outdoor:{line:()=>({})}},new MeshBasicMaterial()),bike=(await load()).getObjectByName('bike')
  for(const [x,z,type,yaw] of data.props)if(type==='rack')p.site(x,z,yaw)
  p.fill();assert.ok(p.bikes.size>25)
  for(const b of p.bikes.values()){
    poseBike(bike,{steer:b.steer,stand:true})
    for(const v of vertices(bike)){v.applyMatrix4(b.matrix);assert.equal(plan.at(v.x,v.z),undefined,b.id+' reaches into a building')}
  }
})

// Height of the drawn terrain from its own triangles near one place.
function drawnAt(draw,x,z,reach=5){
  const a=Math.floor(x/256),b=Math.floor(z/256),g=draw.shape(a*256,b*256),pos=g.attributes.position,ix=g.index.array,tris=[]
  for(let i=0;i<ix.length;i+=3){
    const t=[0,1,2].map(j=>new Vector3().fromBufferAttribute(pos,ix[i+j]))
    if(Math.hypot(t[0].x-x,t[0].z-z)<reach)tris.push(t)
  }
  return (u,v)=>{
    let best=-Infinity
    for(const [p,q,r] of tris){
      const d=(q.z-r.z)*(p.x-r.x)+(r.x-q.x)*(p.z-r.z),s=((q.z-r.z)*(u-r.x)+(r.x-q.x)*(v-r.z))/d,t=((r.z-p.z)*(u-r.x)+(p.x-r.x)*(v-r.z))/d
      if(s>-1e-6&&t>-1e-6&&s+t<1+1e-6)best=Math.max(best,p.y*s+q.y*t+r.y*(1-s-t))
    }
    assert.ok(best>-Infinity,'hole in the ground at '+u+', '+v);return best
  }
}
const campus=async()=>{
  const ground=new Ground(await buffer('ground.bin')),data=JSON.parse(await readFile(new URL('../public/assets/campus.json',import.meta.url),'utf8'))
  return {ground,data,plan:new Plan(data,ground),draw:new Terrain({tiles:[]},ground,{})}
}
// Corners of a module's rails in the patio frame, and its axis there.
const footprint=([x,z,yaw])=>[-halfL,halfL].flatMap(a=>[-halfW,halfW].map(b=>mlLocal(x+a*Math.cos(yaw)+b*Math.sin(yaw),z-a*Math.sin(yaw)+b*Math.cos(yaw))))
const axisOf=([x,z,yaw])=>{const [a,b]=mlLocal(x,z),[c,d]=mlLocal(x+Math.cos(yaw),z-Math.sin(yaw));return [c-a,d-b]}
const ends=(pair,k)=>{const n=pair.flatMap(footprint).map(p=>p[k]);return [Math.min(...n),Math.max(...n)]}
// Each rule returns the reason a pair of modules breaks it.
const rules={
  walkSurface:p=>p.flatMap(footprint).every(q=>onPatio(...mlPoint(...q)))||'off the pavers',
  turnedSurface:p=>p.flatMap(footprint).every(q=>!onPatio(...mlPoint(...q)))||'on the pavers',
  walkAxis:p=>p.every(m=>Math.abs(axisOf(m)[1])>.995)||'not along the walk',
  turnedAxis:p=>p.every(m=>Math.abs(axisOf(m)[0])>.995)||'not along the east wall',
  // Rail ends on the 2026 aerial, carried over by the two walls: .15 m.
  walkEnds:p=>ends(p,1).every((n,i)=>Math.abs(n-[17.2,22.35][i])<.15)||'ends '+ends(p,1),
  turnedEnds:p=>ends(p,0).every((n,i)=>Math.abs(n-[-40.85,-35.93][i])<.15)||'ends '+ends(p,0),
  walkWall:p=>p.flatMap(footprint).every(([u,v])=>u<patio.wall-patio.thick/2-.3&&v>patio.west+.5&&v<patio.east)||'too near the long wall',
  turnedWall:p=>p.flatMap(footprint).every(([,v])=>v>patio.east+patio.thick/2+.3&&v<patio.east+1.6)||'too near the east wall'
}
test('two racks run along the Modern Languages walk and two turn outside the east wall',async()=>{
  assert.equal(patioRow.length,4);assert.equal(patioWalk.length,2);assert.equal(patioTurned.length,2)
  for(const [k,rule] of Object.entries(rules))assert.equal(rule(k.startsWith('walk')?patioWalk:patioTurned),true,k)
  // Rail to rail, as both pairs butt in the aerial.
  for(const [a,b] of [patioWalk,patioTurned]){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);assert.ok(d>=rackU.length&&d<rackU.length+.03,'joint '+d)}
  // The straight row of the 2023 aerial, which stood here before, fails.
  const old=[0,1,2,3].map(i=>[...mlPoint(-41.79,22.53+(i-1.5)*3.22),patioWalk[0][2]])
  for(const k of ['turnedSurface','turnedAxis','turnedEnds','turnedWall'])assert.notEqual(rules[k](old.slice(2)),true,'the straight row should fail '+k)
  assert.notEqual(rules.walkEnds(old.slice(0,2)),true)
  // The near end of the turned pair stands on worn earth, the far end on lawn.
  const near=patioTurned.flatMap(footprint).sort((a,b)=>a[0]-b[0])
  assert.ok(near.slice(0,2).some(q=>onWorn(...mlPoint(...q))));assert.ok(near.slice(-2).every(q=>!onWorn(...mlPoint(...q))))
})

test('every Modern Languages rail bears on the drawn triangles and the corner walks level',async()=>{
  const {ground,plan,draw}=await campus(),{p}=await parking((x,z)=>ground.at(x,z))
  p.site(-38.35,146.19,.46);p.fill();assert.equal(p.racks.U.length,4)
  for(const r of p.racks.U){
    const drawn=drawnAt(draw,r.x,r.z)
    for(const s of [-1,1])for(const q of [-1,1])for(let i=0;i<=100;i++){
      const v=new Vector3(rackU.length*(i/100-.5),0,(s*rackU.width+q*rackU.rail[0])/2).applyMatrix4(r.matrix)
      assert.ok(Math.abs(drawn(v.x,v.z)-v.y)<.004,`rail ${((v.y-drawn(v.x,v.z))*1000).toFixed(1)} mm from the ground at ${mlLocal(v.x,v.z)}`)
    }
  }
  // Both bicycles stand on the walk pair, clear of wall, stairs and each other.
  const root=(await load()).getObjectByName('bike');assert.equal(p.bikes.size,2)
  for(const b of p.bikes.values()){
    poseBike(root,{steer:b.steer,stand:true})
    for(const q of vertices(root)){
      const [u,v]=mlLocal(...(w=>[w.x,w.z])(q.applyMatrix4(b.matrix)))
      assert.ok(u<patio.wall-patio.thick/2-.03&&u>-44,'clear of the wall '+u);assert.ok(v>patio.west+.5&&v<19.8,'at the west end '+v)
    }
  }
  // A bicycle envelope fits both ways beside every turned hoop.
  for(const [x,z,yaw] of patioTurned)for(const u of [-1.5,-.5,.5,1.5].map(i=>i*rackU.spacing))for(const s of [-1,1])for(const w of [-.95,.95]){
    const [,v]=mlLocal(x+(u+s*.12)*Math.cos(yaw)+w*Math.sin(yaw),z-(u+s*.12)*Math.sin(yaw)+w*Math.cos(yaw))
    if(w<0===v<patio.east+1)assert.ok(v>patio.east-patio.thick/2-.35,'a wheel would pass the wall by more than its overhang '+v)
  }
  // Round the corner from the walk to the lawn, every 5 cm, no step or ripple.
  let last
  const route=[[-43.6,24],[-43.2,29],[-42.4,31.6],[-41,32.8],[-37,33],[-34,32.6]]
  for(let k=1;k<route.length;k++){const [a,b]=route[k-1],[c,d]=route[k],n=Math.ceil(Math.hypot(c-a,d-b)/.05)
    for(let i=0;i<n;i++){
      const [x,z]=mlPoint(a+(c-a)*i/n,b+(d-b)*i/n),y=plan.floor(x,z)
      assert.equal(y,ground.at(x,z));if(last!==undefined)assert.ok(Math.abs(y-last)<.012,`step of ${((y-last)*1000).toFixed(1)} mm at ${k}:${i}`);last=y
    }}
  // The paving beside the corner has no seam along it either.
  for(let u=-43.4;u<-41.1;u+=.1)for(let v=28;v<30.4;v+=.05)
    assert.ok(Math.abs(ground.at(...mlPoint(u,v+.05))-ground.at(...mlPoint(u,v)))<.006,`seam at ${u.toFixed(1)}, ${v.toFixed(2)}`)
  // Path, walk, wall and court meet without a ledge on the walking side.
  for(let v=16;v<30;v+=.5){
    let last
    for(let u=-50;u<patio.wall-.15;u+=.1){
      const y=ground.at(...mlPoint(u,v))
      if(last!==undefined)assert.ok(Math.abs(y-last)<.035,`step of ${y-last} at ${u}, ${v}`);last=y
    }
    assert.ok(last-patio.level>1.6&&Math.abs(last-walkLevel(patio.wall-.2,v))<.02)
  }
})

test('the Physics approach is drawn at the height it is walked, from court to doors',async()=>{
  const {plan,draw}=await campus(),drawn=drawnAt(draw,...earthWorld(-49.631,206.5),9),worst={}
  for(const u of [-49.631,-50.9,-48.4,-52.2,-47,-45,-42.5]){
    let last
    for(let i=0;i<=120;i++){
      const v=203.45+i*.05,[x,z]=earthWorld(u,v),walk=plan.floor(x,z),d=walk-drawn(x,z)
      if(Math.abs(d)>Math.abs(worst.d??0))Object.assign(worst,{d,u,v})
      assert.ok(Math.abs(d)<.004,`${(d*1000).toFixed(1)} mm off the paving at ${u}, ${v.toFixed(2)}`)
      if(last!==undefined)assert.ok(Math.abs(walk-last)<.004,'slope '+(walk-last)/.05);last=walk
    }
  }
  assert.ok(Math.abs(plan.floor(...earthWorld(-49.631,203.45))-3.46)<.002,'level with the floor inside')
})

test('the canopy posts stand clear of the doors, the racks and their bicycles',async()=>{
  const {p}=await parking();p.site(37.31,-41.68,2.15);p.fill();assert.equal(p.racks.U.length,6)
  assert.equal(canopyBases.length,2)
  const root=(await load()).getObjectByName('bike'),solid=[...physicsGlass,...physicsRow].flatMap(([x,z,yaw])=>[-1,0,1].flatMap(s=>[-1,1].map(q=>[x+s*halfL*Math.cos(yaw)+q*halfW*Math.sin(yaw),z-s*halfL*Math.sin(yaw)+q*halfW*Math.cos(yaw)])))
  for(const b of p.bikes.values()){poseBike(root,{steer:b.steer,stand:true});solid.push(...vertices(root).map(v=>{v.applyMatrix4(b.matrix);return [v.x,v.z]}))}
  for(const c of canopyBases){
    const gap=Math.min(...solid.map(q=>{const [u,v]=earthLocal(...q);return Math.hypot(u-c[0],v-c[1])}))-canopy.foot
    assert.ok(gap>.9,'a person passes between base and bicycle '+gap)
    assert.ok(Math.abs(c[0]+49.631)-canopy.foot>1.6,'clear of the doorway')
    assert.ok(c[1]-canopy.foot-203.365>2.5,'clear of the front of the building')
  }
  assert.ok(canopy.low>2.3&&3.435+canopy.low+canopy.depth<southPier.top,'between the doors and the pier heads')
})

test('the south piers at Physics stand in the glass line beside the doors',()=>{
  const row=porchPiers.filter(p=>p[1]>200);assert.equal(row.length,12)
  for(const [,z] of row)assert.equal(z,203.21)
  const clear=row.map(([x])=>Math.abs(x+49.631)-southPier.w/2);assert.ok(Math.min(...clear)>1.6,'doorway stays open')
})

// Bike rack inventory 30, attachment 375, and the orthophotos of 2023, 2025 and
// 2026 put the pier 1.2 to 2.1 m in from the near hoop and 2.0 to 2.4 m out.
const pole=mlPoint(-39.65,33.45)
test('one lamp stands beyond the turned racks at Modern Languages, on the ground and clear of the bicycles',()=>{
  const near=site.lamps.filter(q=>Math.hypot(q.x-pole[0],q.z-pole[1])<19)
  assert.deepEqual(near.map(q=>q.kind),['Saucer'],'one lamp, and no gap filler beside it')
  assert.ok(!site.lamps.some(q=>Math.hypot(q.x+11.08,q.z-130.22)<8),'no gap filler where the aerial shows none')
  const [q]=near,[u,v]=mlLocal(q.x,q.z),[x,z,yaw]=patioTurned.toSorted((a,b)=>mlLocal(...a)[0]-mlLocal(...b)[0])[0]
  assert.ok(Math.hypot(q.x-pole[0],q.z-pole[1])<.1);assert.ok(u>-40.1&&u<-39.2&&v>33.2&&v<33.8,'pier at '+[u,v])
  assert.ok(Math.abs(q.y-plan.terrain.at(q.x,q.z))<.001);assert.ok(onWorn(q.x,q.z),'on the worn earth')
  for(let i=0;i<16;i++)assert.ok(Math.abs(plan.terrain.at(q.x+.27*Math.cos(i*Math.PI/8),q.z+.27*Math.sin(i*Math.PI/8))-q.y)<.1,'pier shows its underside')
  assert.ok(phys.outdoor.blocked(q.x,q.y+.1,q.z,.05,1.7))
  // Room for a bicycle in every turned place and a walker between it and the pier.
  const outer=.95+rackU.width/2,du=q.x-x,dz=q.z-z,away=Math.abs(du*Math.sin(yaw)+dz*Math.cos(yaw))
  assert.ok(away-outer-.267>.6,'gap to a parked bicycle '+(away-outer-.267))
})
test('the ways round the Modern Languages lamp are open in both directions',()=>{
  const legs=[[[-43.6,26],[-42.6,31.6]],[[-42.6,31.6],[-41.3,34.4]],[[-41.3,34.4],[-34,34.6]],[[-41.6,32.45],[-34,32.5]],[[-43.6,10],[-43.6,36]]]
  for(const [a,b] of legs)for(const [p,q] of [[a,b],[b,a]])for(let i=0;i<=120;i++){
    const [x,z]=mlPoint(p[0]+(q[0]-p[0])*i/120,p[1]+(q[1]-p[1])*i/120)
    assert.ok(!phys.outdoor.blocked(x,plan.terrain.at(x,z)+.1,z,.3,1.7),'blocked at '+mlLocal(x,z))
  }
})
test('the pavers at both racks are the six inch squares of the photographs',()=>{
  // Courses in photo 544 are .150 to .155 m and units .146 to .150 m, scaled on the hoops.
  assert.ok(block>.145&&block<.158,'block '+block)
  assert.match(rackCourses,new RegExp('vec2 unit=squareAt/'+block.toFixed(4)))
  assert.match(rackPaving,/squareAt=physics/);assert.match(patioPaving,/squareAt=languages/)
  assert.doesNotMatch(rackPaving+rackCourses+patioPaving,/--|\+\+|NaN|undefined/)
  const foot=([x,z,yaw])=>[-1,1].flatMap(s=>[-1,1].map(q=>[x+s*halfL*Math.cos(yaw)+q*halfW*Math.sin(yaw),z-s*halfL*Math.sin(yaw)+q*halfW*Math.cos(yaw)]))
  for(const p of [...physicsGlass,...physicsRow].flatMap(foot))assert.ok(onPhysicsBlocks(...p),'rack off the blocks at '+earthLocal(...p))
  for(const p of patioWalk.flatMap(foot))assert.ok(onWalkBlocks(...p))
  // The approach, the court and its west arm, then the walks outside it.
  for(const p of [[-49.6,203.5],[-49.6,212],[-46,224],[-63,222.5],[-80,205]])assert.ok(onPhysicsBlocks(...earthWorld(...p)),p)
  for(const p of [[-66.5,226],[-46,235],[-88.5,205],[-54,235.5],[-72,230]])assert.equal(onPhysicsBlocks(...earthWorld(...p)),false,p)
  for(const p of [[-46,51],[-46,-5.5],[-38,14]])assert.equal(onWalkBlocks(...mlPoint(...p)),false,p)
  // No other mapped rack or surveyed site falls on either patch.
  for(const [x,z,kind] of data.props)if(kind==='rack'&&Math.hypot(x-37.31,z+41.68)>25&&Math.hypot(x+38.35,z-146.19)>25)assert.ok(!onPhysicsBlocks(x,z)&&!onWalkBlocks(x,z),'other rack '+[x,z])
})
test('the bicycle notice lies flat on the pier between the two glass racks',()=>{
  const {pier,w,h,y,z}=lockNotice
  assert.ok(porchPiers.some(([u,v])=>u===pier&&v===southPier.z));assert.ok(w<southPier.w);assert.equal(z,southPier.z+southPier.d/2)
  const [a,b]=physicsGlass.map(([x,q])=>earthLocal(x,q)[0]);assert.ok(pier>a&&pier<b);assert.ok(y-h/2>3.435+rackU.height,'above the hoops')
})

test('EIT keeps the original bearing plane through the door return and rack ends',async()=>{
  const {ground,draw}=await campus(),[x,z,,yaw]=data.props.find(p=>p[2]==='rack'&&p[0]===-10.19&&p[1]===-203.91)
  const pad=new Ground(await buffer('ground.bin'))
  pad.grade(campusGrades(pad,data.props))
  const {p}=await parking((x,z)=>pad.at(x,z))
  p.site(x,z,yaw)
  const drawn=drawnAt(draw,x,z),{matrix}=p.racks.U[0]
  // Hold the steel in its pre-approach pose so refitting cannot hide a tilt.
  for(const at of [(x,z)=>ground.at(x,z),drawn]){
    const [low,high]=channels(at,matrix)
    assert.ok(low>-.004&&high<.004,'EIT channel range '+[low,high])
  }
  for(const u of [-halfL,0,halfL])for(const v of [-halfW,0,halfW]){
    const q=new Vector3(u,0,v).applyMatrix4(matrix)
    assert.equal(ground.at(q.x,q.z),pad.at(q.x,q.z))
  }
  assert.equal(ground.at(-10.822,-203.251),pad.at(-10.822,-203.251))
  const d=where('EIT').doors[0]
  // Sample across both sides of the landing, past the near end and down the door walk.
  for(const [u,v,a,b] of [[-4,.8,0,.8],[-4,1.1,0,1.1],[-4,3,0,3],...[-.85,-.3,0,.3].map(u=>[u,.1,u,4])]){
    let last
    for(let i=0;i<=80;i++){
      const [px,pz]=local(d.x,d.z,d.yaw,u+(a-u)*i/80,v+(b-v)*i/80)
      const y=ground.at(px,pz),h=drawn(px,pz)
      assert.ok(Math.abs(phys.height(px,pz)-h)<.004,'EIT walker above paving at '+[px,pz])
      assert.ok(Math.abs(y-h)<.004,'EIT drawn seam at '+[px,pz])
      if(last)assert.ok(Math.max(Math.abs(y-last.y),Math.abs(h-last.h))<.006,'EIT ledge at '+[px,pz])
      last={y,h}
    }
  }
})

test('the Physics west walk meets the sill on the rendered triangles',async()=>{
  const {plan,draw}=await campus(),drawn=drawnAt(draw,...earthWorld(-85.7,201.73))
  for(const v of [201.57,201.73,201.89])for(let i=5;i<=55;i++){
    const [x,z]=earthWorld(-84.51-i*.05,v)
    const gap=plan.floor(x,z)-drawn(x,z)
    assert.ok(Math.abs(gap)<.003,'west walk off the mesh by '+gap*1000+' mm at '+i+', '+v)
  }
})
