import {readFile} from 'node:fs/promises'
import {createCanvas} from '@napi-rs/canvas'
import {PerspectiveCamera,Scene,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {labels,phys,plan,where} from '../../../tests/world.mjs'
import {SimulatedRooms} from '../../../tests/routes.mjs'
import {Person} from '../../people.ts'
import {Walker} from '../../physics.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {createResolver} from '../interaction-arbitration/index.ts'
import {createInventory,itemId,profiles} from '../inventory-and-ownership/index.ts'
import {Pickup} from '../pick-up-and-hold/index.ts'
import {Chase} from '../../camera.ts'
import {Look} from '../third-person-camera/look.ts'
import {recordBody} from '../character-animation/rig.ts'
import {bounds} from '../held-props-and-grips/profiles.ts'
import {goods} from './goods.ts'
import {english} from '../localized-text-system/screen.ts'
import {stock} from './supply.ts'

const buffer=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
const asset=async p=>buffer(await readFile('public/'+p))
async function student(){
  const {document}=globalThis
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{
    const actor=new Person((await new GLTFLoader().parseAsync(await asset('assets/student.glb'),'')).scene)
    actor.body=await actor.bindings.bindBody('student',1,actor.model,37,new AbortController().signal)
    return actor
  }finally{globalThis.document=document}
}
export const pack=itemId('city-property','pack'),hand={actor:'player',slot:'right'}
export const unit=(kind,who='p0005')=>itemId(`classifieds/${who}/${kind}`,kind)
/** The real map, rooms, student, inventory, hands and prompts, with the player's Classifieds goods. */
export async function street({saved,at=[36.56,41],ref,level=1}={}){
  const fetched=globalThis.fetch
  globalThis.fetch=async p=>({arrayBuffer:()=>asset(p.slice(1))})
  const ctrl=new AbortController(),cleanup=[],notices=[],scene=new Scene(),rooms=new SimulatedRooms(phys,labels)
  const activity=createActivity(),inv=createInventory(saved),p=new Walker(),avatar=await student(),camera=new PerspectiveCamera(55,16/9,.02,60)
  const resolver=createResolver(activity),services={'player-activity-state':activity,'interaction-arbitration':resolver,'inventory-and-ownership':inv,
    perception:{prepare:()=>({commit:()=>false,facts:new Map()})},'resident-model':{minute:()=>720,resolve(){}}}
  const city={satchels:{},life:{},drive:{},notify:v=>notices.push(typeof v==='string'?v:english(v)),close(){}}
  if(!saved)inv.register('city-property',1,{units:[{key:'pack',owner:'player',def:profiles.pack,place:{actor:'player',slot:'back'}}]})
  rooms.reset()
  const walk=(x,z,heading=0)=>p.teleport(x,phys.height(x,z),z,heading)
  if(ref){
    const room=rooms.load(where(ref),level)
    rooms.enter(room);walk(...room.world(...at))
  }else walk(...at)
  p.grounded=true
  const ctx={id:'test',signal:ctrl.signal,scene,physics:phys,plan,rooms,player:p,avatar,camera,city,controls:{activity},people:{encounters:{}},
    get:id=>services[id],onCleanup:fn=>cleanup.push(fn)}
  const pickup=new Pickup(ctx),own=goods(ctx,inv,pickup,()=>720)
  const view=()=>({serial:1,time:p.elapsed,actor:'player',item:'fists',revision:0,feet:{x:p.x,y:p.y,z:p.z},yaw:p.heading,width:960,height:540,fov:55,device:'keyboard',
    lens:camera.position,ray:camera.getWorldDirection(new Vector3()),matrix:camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse).elements,clear:()=>true})
  const worst={gap:Infinity,position:0,angle:0,lost:0}
  function frame(dt=1/60){
    p.elapsed+=dt
    resolver.present(view());resolver.advance(p.elapsed)
    avatar.pose(p,(x,z)=>phys.height(x,z));avatar.group.updateWorldMatrix(true,true)
    own.update();pickup.draw();recordBody(avatar.body,p.elapsed)
    if(pickup.held('player'))for(const f of pickup.fits){
      worst.gap=Math.min(worst.gap,f.gap);worst.position=Math.max(worst.position,f.position);worst.angle=Math.max(worst.angle,f.angle)
      if(f.status!=='fit')worst.lost++
    }
  }
  const run=(seconds,each)=>{for(let i=0;i<Math.round(seconds*60);i++){frame();each?.(i)}}
  const root=id=>own.rows.get(id)?.item.root
  /** Something bought from a resident, before any of it was drawn. */
  function buy(kind,place=hand,who){
    const source=JSON.parse(unit(kind,who))[0]
    inv.register(source,1,{units:[{key:kind,owner:'player',def:stock[kind],place}]})
    own.sync([unit(kind,who)])
    return unit(kind,who)
  }
  function aim(id,point=bounds(own.rows.get(id).item.profile,root(id).matrixWorld).getCenter(new Vector3())){
    const back=new Vector3(p.x-point.x,0,p.z-point.z).normalize()
    camera.position.set(p.x+back.x*1.2,p.y+2.1,p.z+back.z*1.2);camera.lookAt(point);camera.updateMatrixWorld();camera.updateProjectionMatrix()
    resolver.present(view())
    return resolver.current().interact
  }
  /** What E would do with the ordinary follow camera turned this way. */
  function look(yaw,pitch){
    const cam=new Chase()
    cam.camera.aspect=16/9;cam.follow={look:new Look(),emit(){},present(){}};cam.place(yaw,pitch);cam.tick(0,p,phys,true)
    cam.camera.updateMatrixWorld();cam.camera.updateProjectionMatrix()
    camera.copy(cam.camera);camera.updateMatrixWorld();resolver.present({...view(),yaw,fov:camera.fov})
    return resolver.current().interact
  }
  function press(){for(const down of [true,false])resolver.input({slot:'interact',device:'keyboard',control:'KeyE',down})}
  return {ctx,inv,pickup,own,p,rooms,city,notices,activity,resolver,avatar,walk,run,frame,root,buy,aim,look,press,worst,
    place:id=>inv.get(id).place,load:async()=>{for(let i=0;i<4;i++){frame();await new Promise(r=>setTimeout(r,20))}},
    close(){ctrl.abort();cleanup.reverse().forEach(fn=>fn());rooms.reset();globalThis.fetch=fetched}}
}
