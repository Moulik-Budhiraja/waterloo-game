import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Bone,Group,Vector3} from 'three'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {Walker} from '../src/physics.ts'
import {clinicDoor as d,clinicLocal,clinicWorld,clinicRows,clinicYaw as a,lobbyX as X,lobbyZ as Z,clinicShop as s} from '../src/eye-clinic-plan.ts'
import {mirrorFrame as mirror} from '../src/eye-clinic-shop.ts'
import {tryFrames,wearingFrames,spectacleModel} from '../src/optical-frames.ts'
import {PlayerController} from '../src/things/player-controller/controller.ts'
import {patientPads,mobileTower} from '../src/eye-clinic-site.ts'
import {publicUse} from '../tools/survey/public-use.mjs'
import {neighbouringSeats} from '../tools/survey/seat-spacing.mjs'
import {align,intersect} from '../tools/survey/bundle.mjs'
import {project} from '../tools/survey/pose.mjs'
import {exposure,witnesses} from '../tools/survey/occlusion.mjs'
import {archive,pixels} from '../tools/survey/registration-3d.mjs'
import {eyePark,eyeVest,eyeDesk} from '../tools/survey/photos/eye-clinic.mjs'
import {actions} from './activity.mjs'
import {floor,walk,SimulatedRooms} from './routes.mjs'
import {where,phys,labels,site,plan} from './world.mjs'

const l=where('WEI')
const rigs=JSON.parse(readFileSync(archive))
const ext=(u,v)=>[u,v]
const room=(u,v)=>[u,v,'WEI',1]
const entry=[ext(d.u,-2.457),room(d.u,.875),room(d.u,3.989),room(d.u,5.657)]
const counter=room(X-8.837,5.95),start=room(X-5.18,6.269)
const shop=[start,room(s.u-.577,6.251),room(s.u+.677,6.275),room(s.u+1.482,7.426),
  room(mirror.u-1.117,mirror.v)]
test('both directions between Phillip sidewalk, Unit C, reception, waiting aisle and fitting mirror',()=>{
  const routes=[
    [ext(109.18,-17.24),ext(60.144,-17.23),ext(15.771,-17.171),ext(15.769,-2.489),...entry,counter],
    [ext(16.293,-5.257),...entry,counter,...shop],
    [start,room(X-1.339,5.931),room(X-1.334,2.943),room(X-1.334,.726),room(X-4.372,.733)],
    [room(s.u+.677,6.257),room(s.u+1.196,5.046),room(s.u+1.375,4.669),room(mirror.u-1.338,4.676),room(mirror.u-1.13,mirror.v)]
  ]
  for(const q of routes)for(const path of [q,q.slice().reverse()])walk(path,1,w=>w.outdoor=phys.outdoor)
})

test('Unit C has two separate working thresholds and a clear path past the swing arcs',()=>{
  assert.equal(l.doors.length,1)
  assert.ok(Math.abs(l.doors[0].w-1.918)<.008)
  assert.ok(Math.abs(Math.cos(l.doors[0].yaw-a)+1)<1e-6)
  const r=floor(l,1),p=new Walker(),leaves=r.group.children.filter(q=>q.name==='Clinic vestibule')
  assert.equal(leaves.length,2)
  const open=(v,n)=>{
    const [x,z]=r.world(d.u,v)
    p.teleport(x,r.y,z,a)
    for(let i=0;i<n;i++)r.activity.tick(.05,p)
    return leaves[1].position.x-leaves[0].position.x-Math.abs(Math.cos(leaves[1].rotation.y))
  }
  assert.ok(open(-4,38)<.047)
  assert.ok(open(.31,8)>1.768)
  assert.ok(open(2.916,160)>1.817)
  assert.ok(open(6.973,40)<.047)
  assert.ok(open(4.474,6)>1.436)
  assert.ok(open(-5,56)<.047)
  assert.ok(open(2.915,1)>1.712)
})

test('all visitor seats and the working mirror are accessible from the vestibule',()=>{
  const r=floor(l,1)
  const result=publicUse(r)
  assert.deepEqual(result.misses,[])
  assert.equal(result.seats,29)
  assert.equal(result.actions,1)
  assert.equal(neighbouringSeats(r).count,31)
  assert.deepEqual(neighbouringSeats(r).close,[])
  assert.ok(!r.inside(42.71,18.63))
  assert.equal(r.at(...r.world(mirror.u-.791,mirror.v)),'Optical Dispensary')
})

test('try all three pairs face-on and obliquely, and remove them from anywhere',()=>{
  const r=floor(l,1),point=actions(r).find(q=>q.inspect)
  assert.ok(r.group.getObjectByName('Optical fitting mirror'))
  assert.ok(r.group.children.filter(q=>q.name==='Display frames').reduce((s,q)=>s+q.count,0)>700)
  for(const ratio of [399/852,1127/660])for(const dz of [-.346,0,.359]){
    const physics=Object.create(phys),rooms=new SimulatedRooms(physics,labels),cam=new Chase()
    rooms.live.set(l,r)
    rooms.enter(r)
    const life=new Life(),p=new Walker(),crowd={selected:[]},model=new Group(),head=new Bone()
    const [x,z]=r.world(mirror.u-.946,mirror.v+dz)
    cam.camera.aspect=ratio;cam.camera.updateProjectionMatrix()
    const yaw=a-Math.PI/2
    p.teleport(x,r.y,z,yaw)
    cam.place(yaw,.098);cam.tick(0,p,physics,true)
    model.add(head)
    const present=()=>{
      const pose=PlayerController.prototype.presentation.call({active:true,service:{},p,interpolatedFeet:()=>[p.x,p.y,p.z]})
      assert.notEqual(pose,p)
      tryFrames(model,head,pose)
      assert.equal(model.getObjectByName('Optical frames')?.visible,wearingFrames(p))
    }
    r.activity.tick(.035,p)
    for(const [i,label] of ['Try round frames','Try blue frames','Try sunglasses','Take off glasses','Try round frames'].entries()){
      const offer=life.offer(p,cam,rooms,site,crowd)
      assert.equal(offer?.point,point)
      assert.equal(offer.label,label)
      life.act(p,cam,rooms,site,crowd,{})
      for(let j=0;j<29;j++){r.activity.tick(1/60,p);cam.tick(1/60,p,physics)}
      present()
      tryFrames(model,head,p)
      assert.equal(cam.detail.blend,1)
      assert.equal(wearingFrames(p),i!==3)
      const pair=model.getObjectByName('Optical frames')
      assert.equal(pair.visible,wearingFrames(p))
      if(i!==3)assert.equal(pair.geometry,spectacleModel(i%4))
      // A ray through the centre of the mirror must reflect back to
      // the player's eyes, including off-centre approaches.
      const {x:mx,z:mz,y}=point.inspect
      const image=[x,y,z],normal=[Math.sin(yaw),Math.cos(yaw)]
      const dx=x-mx,dz0=z-mz,t=2*(dx*normal[0]+dz0*normal[1])
      const projected=new Vector3(image[0]-t*normal[0],y,image[2]-t*normal[1]).project(cam.camera)
      assert.ok(Math.hypot(projected.x,projected.y)<.036)
      assert.ok(projected.z<1)
    }
    const other=new Group(),visitor=new Bone()
    other.add(visitor);tryFrames(other,visitor,{})
    assert.ok(!other.getObjectByName('Optical frames'))
    rooms.reset();cam.place(0,.11)
    const [u,v]=clinicWorld(d.u,-5.11)
    p.teleport(u,physics.height(u,v),v,0)
    assert.equal(life.offer(p,cam,rooms,site,crowd)?.label,'Take off glasses')
    life.act(p,cam,rooms,site,crowd,{})
    present()
    tryFrames(model,head,p)
    assert.ok(!wearingFrames(p))
    assert.ok(!model.getObjectByName('Optical frames').visible)
  }
})

test('419 parking marks serve the surveyed banks, without parking in accessible bays',()=>{
  const cars=site.cars.map(c=>[...clinicLocal(c.x,c.z),c.a])
  let n=0,count=0
  for(const row of clinicRows){
    const {x,z,w,v,pitch,dx,dz,paired}=row
    for(let i=0;i<row.n*(paired?2:1);i++){
      const r=(i%row.n+.5)*pitch,f=paired?(i<row.n?.25:.75):.5
      const u=x+dx*r+w*f,q=z+dz*r+v*f
      const at=cars.filter(([X,Z])=>Math.hypot(u-X,q-Z)<.239)
      if(row.accessible?.includes(i)){
        n++
        assert.equal(at.length,0)
      }
      if(at.length){
        count++
        assert.equal(at.length,1)
        assert.ok(Math.abs(Math.sin(at[0][2]-a-Math.atan2(w,v)))<.024)
      }
      assert.equal(plan.terrain.surface(...clinicWorld(u,q)),5,'parking '+u+' '+q)
    }
  }
  assert.equal(n,4)
  assert.ok(count>=42)
})

test('exterior, entrance and waiting-area geometry transfer across independent walkthrough frames',()=>{
  const fit=(r)=>align(rigs[r.tag],r).poses
  const park=fit(eyePark),door=fit(eyeVest),desk=fit(eyeDesk)
  for(const [record,poses,targets] of [
    [eyePark,park,[['c',d.u,.011,0,.556],['ct',d.u,2.996,0,.633],['flag',17.718,3.955,-1.592,.476]]],
    [eyeVest,door,[['inner',.079,.009,2.872,.241],['innerCtl',-.922,1.076,.998,.12]]],
    [eyeDesk,desk,[['se',0,2.924,2.41,.172],['s',0,0,2.41,.213],
      ['w3bl',-3.161,.813,-2.491,.155],['w3br',-1.708,.813,-2.491,.16],['w2l',-5.439,3.015,-2.491,.143]]]
  ])for(const [key,x,y,z,tolerance] of targets){
    const q=intersect(poses,pixels(record,key,true))
    assert.ok(Math.hypot(q.xyz[0]-x,q.xyz[1]-y,q.xyz[2]-z)<tolerance,key+' at '+q.xyz)
  }
  for(const [id,image] of Object.entries(eyePark.obs)){
    const [x,y]=project(park[id],[mobileTower.u,mobileTower.y-l.b.base-.025,mobileTower.v])
    assert.ok(Math.hypot(x-image.tower[0],y-image.tower[1])<28)
  }
  for(const [i,name] of ['p','q'].entries()){
    const p=patientPads[i],q=intersect(park,pixels(eyePark,name,true))
    assert.ok(Math.hypot(p[0]-q.xyz[0],p[1]-q.xyz[2])<.216)
  }
})

test('the entrance header and pavement leave every measured clinic sightline clear',()=>{
  // The first frames see the top of the inner doors under the outer
  // sign. The long views over the forecourt skim the patient arrows.
  const marks=witnesses([eyePark,eyeVest,eyeDesk],rigs)
  assert.ok(marks.length>=106&&marks.filter(p=>p.test).length>=36)
  assert.ok(marks.some(p=>p.tag==='eyeVest'&&p.id===52333&&p.key==='irt'))
  for(const near of [true,false]){
    const blocked=exposure(plan,marks,near).filter(p=>p.hit)
    assert.deepEqual(blocked.map(p=>[p.tag,p.id,p.key,p.hit.who]),[])
  }
})
