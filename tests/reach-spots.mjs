import {readFileSync} from 'node:fs'
import {Group,Matrix4,MeshBasicMaterial,Object3D} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {ground,interior,labels,plan,site,venues} from './world.mjs'
import {Chase} from '../src/camera.ts'
import {Interiors} from '../src/interiors.ts'
import {Physics,Walker} from '../src/physics.ts'
import {liftCallAvailable,storeys} from '../src/room.ts'
import {local} from '../src/geo.ts'
import {Bindings,sampleBody} from '../src/things/character-animation/rig.ts'
import {clear} from '../src/things/interaction-arbitration/geometry.ts'
import {project} from '../src/things/interaction-arbitration/index.ts'
import {space} from '../src/things/interaction-arbitration/live.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {liveWorld} from '../src/things/physics-and-ragdoll/world.ts'
import {PlayerController} from '../src/things/player-controller/controller.ts'
import {controllers} from '../src/things/player-controller/thing.ts'
import {parts} from '../src/things/reach-and-press/fit.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {evaluate} from '../src/things/character-animation/base.ts'
import {Feet} from '../src/things/character-animation/feet.ts'
import {calls} from '../src/things/reach-and-press/surfaces.ts'
import {reader} from '../src/things/reach-and-press/reader.ts'
import {createReach} from '../src/things/reach-and-press/service.ts'

async function model(name){
  const b=readFileSync(new URL('../public/assets/'+name+'.glb',import.meta.url))
  return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')).scene
}
const student=await model('student'),card=await model('watcard')
const material=new MeshBasicMaterial()
// Give the arm the same solid room the game draws. Without the mesh only the
// walking rails are solid, and a machine cannot get in the way of its button.
class SolidRooms extends Interiors{
  load(l,n){
    const old=this.live.get(l)
    if(old?.level===n)return old
    const r=interior(l,n)
    if(r.m.indices.length)r.body=r.m.mesh(material,false).geometry
    if(r.glass.indices.length)r.glazing=r.glass.mesh(material,false).geometry
    this.live.set(l,r)
    return r
  }
  unload(r){this.live.delete(r.l)}
}
export const floors=venues.flatMap(l=>storeys(l).map(level=>({l,level})))
const physics=new Physics(plan)
const points=a=>[...new Set([...a.points.cells.values()].flat())]

// Every surface the player can press on one floor, or outdoors without one.
export function station(floor){
  const rooms=new SolidRooms(physics,labels),p=new Walker()
  const room=floor&&rooms.load(floor.l,floor.level)
  rooms.enter(room)
  const solver=physics.bodies=new PhysicsService(liveWorld({physics,ground,plan,rooms,sound:{}}))
  const controller=new PlayerController(p,physics,solver,()=>{})
  controllers.set(p,controller)
  const body=new Bindings().attach('student',1,clone(student),37),group=new Group()
  group.add(body.model);body.root=group
  const life={watcard:card,receiveProduct:()=>true},activity=createActivity()
  for(const owner of ['life','lift'])activity.register(owner,{use:1})
  // The parts of the player's figure that its pose is worked out from.
  const avatar={body,bones:body.bones,group,feet:new Feet(),poseTime:0,airWeight:0,footShade:new Object3D(),shadow:[new Object3D(),new Object3D()]}
  function pose(){
    evaluate.call(avatar,p,()=>p.y,true,'walk',false)
    sampleBody(body,p.elapsed)
  }
  const ctx={player:p,rooms,physics,avatar,controls:{activity},city:{life},sound:{},get:()=>({held:()=>[]})}
  const reach=createReach(ctx),list=[],events=[]
  reach.subscribe(e=>events.push(e.type))
  const add=(point,part,guard=()=>true,kind=part.owner??'part')=>{
    const key=String(list.length)
    // Owners guard against repeats. Measure the surface at rest.
    part={...part,guard:()=>true,effect:()=>true}
    parts.set(point,part)
    list.push({key,kind,point,part,guard,label:point.label,
      where:room?(room.l.b.ref??room.l.b.shop??room.l.b.id)+'/'+room.level:'outdoors'})
  }
  for(const q of points((room??site).activity??site)){
    const part=q.validator?reader(ctx,q):parts.get(q)
    if(part)add(q,part,undefined,q.validator?'reader':q.product??(q.refill?'refill':'part'))
  }
  for(const lift of room?.elevators??[]){
    const row=calls.get(lift)??[]
    row.forEach((q,i)=>{
      if(liftCallAvailable(room,lift,i,row.length))add(q,parts.get(q),()=>rooms.liftAt(p,lift)===lift)
    })
  }
  // Stand facing the surface, or say why a player could not.
  function stand({point,part,guard},u,v){
    const [x,z]=local(part.center.x,part.center.z,part.yaw,u,v)
    if(Math.hypot(x-point.x,z-point.z)>point.radius)return
    const y=p.standY(x,point.y,z)
    if(y===undefined||Math.abs(y-point.y)>.79)return
    p.teleport(x,y,z,part.yaw)
    // Give the last gesture time to fade.
    p.elapsed+=.5
    avatar.feet.reset()
    pose()
    return guard()
  }
  function offer({key,point}){
    const o={id:key,revision:'',space:space(point,point.radius,.79,1)}
    reach.decorate(o,point)
    return o
  }
  // The prompt also needs the surface on screen and in front of the player.
  const chase=new Chase(),{camera}=chase
  camera.aspect=16/9
  function prompted(item){
    const o=offer(item)
    return [.18,.35,.6,.9,1.2].some(pitch=>{
      chase.distance=2.7;chase.place(p.heading,pitch);chase.tick(0,p,physics,true)
      camera.updateProjectionMatrix();camera.updateMatrixWorld()
      const matrix=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray()
      return project({feet:p,lens:camera.position,matrix,yaw:p.heading,fov:camera.fov,width:960,height:540,device:'keyboard',
        clear:(a,b,end)=>clear(physics,a,b,end)},o)
    })
  }
  // Press the key and play the gesture, in the same short steps as the game.
  // A quick one takes longer steps and stops at contact.
  function press(item,quick=false){
    const abort=new AbortController()
    offer(item)
    events.length=0
    const {align}=quick&&reach.preview('player',item.key)||{align:0}
    const start=p.elapsed,edges=[0,...item.part.card?[.35]:[.1,.3]].map(t=>start+align+t)
    reach.begin({signal:abort.signal,serial:1,report:()=>true},item.key)
    while(reach.active&&p.elapsed<start+1.5&&!(quick&&events.includes('commit'))){
      const edge=edges.find(t=>t>p.elapsed+1e-9)??Infinity
      reach.step(quick?Math.min(.1,edge-p.elapsed):reach.slice(1/60),{forward:0,right:0,jump:false})
      pose();reach.after()
    }
    abort.abort()
    return events.includes('commit')
  }
  return {room,rooms,events,prompted,press,physics,solver,controller,body,reach,player:p,list,stand,
    fit:item=>{offer(item);return reach.preview('player',item.key)},
    close(){reach.stop();controllers.delete(p);controller.dispose();solver.dispose();rooms.enter(undefined)}}
}
// Metres to the right of the surface and out from it, likeliest first. The last
// few serve a narrow aisle and the lifts whose buttons sit beside the door.
export const spots=[]
for(const v of [.45,.6,.3,.75,.9])for(const u of [-.2,0,.2,-.4,.4,-.6,.6])spots.push([u,v])
for(const u of [-.2,0,.2,-.4])spots.push([u,.36])
for(const u of [-.45,.45])spots.push([u,.205])

