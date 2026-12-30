import {compare} from './stress.ts'
import {caption,original} from '../localized-text-system/controls.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {graphics} from '../material-library/bridge.ts'
import {Walker} from '../../physics.ts'
import {deskPose,deskSeats,clearDeskPose} from '../desks-and-office-chairs-home/pose.ts'
import {chain} from '../sitting-leaning-lying-poses/solve.ts'
import {hands} from '../desks-and-office-chairs-home/motion.ts'
import {fitSeat,pose,smooth} from '../furniture-interactions/motion.ts'
import type {Context} from '../feature-modules/index.ts'
import type {office} from './thing.ts'
import {layout,transferGap,type Block,type Plan} from './index.ts'
import {operate} from './use.ts'
export function laboratory(ctx:Context,service:ReturnType<typeof office>){
 const scene=new T.Scene(),actor=new Walker(),body=ctx.avatar,renderer=graphics.get(ctx.gfx)!.renderer
 const sun=new T.DirectionalLight(0xffecd2,1.9)
 sun.position.set(-3,5,-4);scene.background=new T.Color(0xeeeae2)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.003;sun.shadow.bias=-.00015
 scene.add(sun,new T.HemisphereLight(0xf5f8ff,0xd6cbbc,1.75))
 const q={x:0,y:0,z:-.34,seat:0,...caption(original('Sit')),radius:1.77}
 deskSeats.set(q,'task')
 let meeting:ReturnType<typeof service.meeting>|undefined
 let wall:T.Object3D|undefined,parcel:T.Object3D|undefined
 let unit:ReturnType<typeof operate>|ReturnType<typeof service.filing>|undefined,t:ReturnType<typeof service.publish>|undefined
 let extras:T.Group|undefined,reference:T.Group|undefined,monitor:T.Object3D|undefined,plug:T.Object3D|undefined,lead:T.Object3D|undefined
 let contacts:ReturnType<typeof deskPose>,error:number|undefined,stop:(()=>void)|undefined
 function sound(name:string){
  const engine=ctx.sound.engine,point={x:381.062732,y:.3,z:1010.252694}
  if(name==='stop'){stop?.();stop=undefined;return}
  if(!engine?.active)return
  if(name!=='motor'){engine.tone(name==='seat'?156:680,.07,.084,0,.45,point);return}
  stop=engine.shot('office-drive',point,'effects',0,(input,time)=>{
   const c=engine.ctx,o=c.createOscillator(),g=c.createGain()
   g.gain.value=.018;o.type='triangle';o.frequency.value=92;o.connect(g).connect(input);o.start(time);return [o]
  })
 }
 function draw(){
  const state=unit!.inspect()
  const {height,stage,elapsed,A,side,occupant}=state,lift=t!.plan.kind==='lift'
  const drive=t!.group.getObjectByName('part__drive__graphite__l0')
  if(drive)drive.position.y=(height-740)/1000
  if(lead)lead.scale.y=(height-30)/620
  if(monitor)monitor.position.set(0,height/1000,.475)
  const loading=stage==='sitting',leaving=stage==='standing'
  const weight=loading?smooth(elapsed-A,250):leaving?1-smooth(elapsed-150,200):occupant?1:0
  const plan=t!.plan
  if('drawer' in state){
   const {drawer,travel,count}=state
   for(const name of ['upper','lower'])t!.group.getObjectByName('part__'+name+'__graphite__l0')!.position.z=name===drawer?-travel/1000:0
   if(parcel){parcel.visible=count>0;parcel.position.z=-travel/1000}
   clearDeskPose(body);actor.teleport(0,0,-.65,Math.PI);body.pose(actor,()=>0,true,'walk')
   if(stage==='approach'||stage==='moving'||stage==='recovery'){
    const reach=Math.min(1,Math.max(0,(elapsed-300)/150),Math.max(0,(1150-elapsed)/300))
    const b=body.bones
    b.Hips.position.y-=(drawer==='upper'?.38:.67)*reach
    b.Spine.rotation.x-=.84*reach
    for(const [s,sign] of [['L',-1],['R',1]] as const){
     const shin=b['Shin'+s],foot=b['Foot'+s],root=body.group
     const target=root.localToWorld(new T.Vector3(sign*.116,0,-.05))
     target.y=.094*root.scale.y
     chain(b['Thigh'+s],shin,foot,target,new T.Vector3(.035*sign,.25,-1))
     foot.quaternion.copy(shin.getWorldQuaternion(new T.Quaternion()).invert().multiply(root.getWorldQuaternion(new T.Quaternion())))
    }
    const distance=hands(body,t!.group,0,drawer==='upper'?620:300,-travel,reach,'R',false)
    if(elapsed===450)error=distance
    return distance<=5
   }
   return true
  }
  if(plan.kind==='table'||plan.visitor){
   clearDeskPose(body)
   if(plan.visitor)actor.teleport(plan.visitor==='high'?-.55:1.05,0,1.2,0)
   else actor.teleport(0,0,-3,Math.PI)
   body.pose(actor,()=>0,true,'walk');return true
  }
  q.x=plan.kind==='reception'?-.8:0
  const x=lift?.55:q.x+side*.69*(1-weight),z=-.35+.01*weight
  clearDeskPose(body)
  actor.teleport(x,0,z,lift?Math.PI:side*(Math.PI/2+weight*Math.PI/2))
  body.pose(actor,()=>0,true,weight===1?'seated':'walk')
  if(weight>0)pose(body,loading?elapsed-A:leaving?weight*250:450,false)
  if(weight===1){
   if(!fitSeat(body,.461))return false
   contacts=deskPose(body,q)
   return !!contacts&&contacts.sole.every(x=>Math.abs(x)<=.001)&&contacts.gaps.length===3&&contacts.gaps.every(x=>x!==null&&x>=-.002&&x<=.005)
  }
  if(lift&&(stage==='press'||stage==='motor')&&elapsed>=A&&elapsed<=A+300){
   const reach=1-Math.abs(elapsed-A-150)/150
   body.bones.Spine.rotation.x-=.36*reach*Math.max(0,(940-height)/200)
   const distance=hands(body,t!.group,550,height-15,0,reach,'R',false)
   if(reach===1)error=distance
   return distance<=5
  }
  return true
 }
 function reset(){
  meeting?.dispose();meeting=undefined;wall?.removeFromParent();parcel?.removeFromParent()
  unit?.dispose();unit=undefined
  if(t)service.release(t)
  t=undefined;contacts=undefined;error=undefined
  clearDeskPose(body)
  monitor?.removeFromParent();plug?.removeFromParent();lead?.removeFromParent();reference?.removeFromParent()
  monitor=plug=lead=undefined
 }
 async function fixture(p:Plan={}){
  reset()
  const loader=new GLTFLoader()
  extras??=(await loader.loadAsync('/assets/things/office-furniture/stations.glb')).scene
  const floor=extras.getObjectByName('Platform')??scene.getObjectByName('Platform')!
  floor.traverse(o=>{o.receiveShadow=true});scene.add(floor)
  if(p.reference){
   reference??=(await loader.loadAsync('/assets/campus-bench.glb')).scene
   reference.position.set(-2,0,0);scene.add(reference)
  }
  t=service.publish(await service.prepare(p,ctx.signal));scene.add(t.group)
  if(p.display){monitor=extras.getObjectByName('Monitor')!.clone();scene.add(monitor)}
  if(p.kind==='lift'){plug=extras.getObjectByName('Plug')!.clone();lead=extras.getObjectByName('Lead')!.clone();scene.add(plug,lead)}
  if(p.kind==='table'){
   meeting=service.meeting(t);wall=extras.getObjectByName('Wall')!.clone();scene.add(wall)
   if(reference&&p.reference)reference.position.set(-3.4,0,0)
  }
  if(p.kind==='file'){parcel=extras.getObjectByName('Parcel')!.clone();scene.add(parcel)}
  unit=p.kind==='file'?service.filing(t,sound,draw):service.controls(t,draw,sound);unit.pose();draw()
  return inspect()
 }
 function inspect(){
  const s=unit!.inspect()
  const plan=t!.plan,front=t!.pieces[0]
  const low=plan.kind==='reception'?service.preview(front.id,t!.blocks)?.points.find(p=>p.id==='accessible'):undefined
  return {...s,contacts,error,pairs:meeting?.read(),screen:front.screen?.owner,
   approach:low?.usable?front.def.asset.sockets.find(s=>s.id==='accessible-stance')?.size:undefined,
   visitor:plan.kind==='reception'?service.station(front.id,'visitor')?.physical:undefined,display:monitor?.position.y,plug:plug?.position.toArray(),
   pieces:t!.pieces.map(p=>({id:p.id,kind:p.kind,bounds:new T.Box3().setFromObject(p.root,true)})),
   physical:service.audit().map(a=>a&&'occupants' in a.physical?a.physical.occupants:[])}
 }
 function record(view='N'){
  draw()
  const cam=ctx.camera.clone(),parent=body.group.parent,visible=body.model.visible,shown=body.group.visible
  cam.fov=55;cam.updateProjectionMatrix()
  const show=view!=='detail'&&view!=='run'&&view!=='reference'
  if(view==='W'||view==='glass')cam.position.set(-4.5,2.7,t!.plan.visitor?4.5:-4.5)
  else if(t!.plan.kind==='table')cam.position.set(view==='detail'?2.9:1.4,view==='detail'?1.66:2.08,view==='detail'?-2.5:-4.3)
  else if(t!.plan.visitor)cam.position.set(1.9,1.73,3.6)
  else if(t!.plan.kind==='file')cam.position.set(-1.66,1.35,-1.7)
  else if(view==='run')cam.position.set(-2,2.65,-5.7)
  else if(view==='reference')cam.position.set(-2.4,1.8,-3.6)
  else if(view==='detail')cam.position.set(1.55,1.47,-2.2)
  else{
   const s=unit!.inspect(),angle=t!.plan.kind==='lift'?Math.PI:s.occupant?Math.PI:s.side*2.27
   cam.position.set(actor.x+Math.sin(angle)*2.45,1.87,actor.z+Math.cos(angle)*2.45)
   if(t!.plan.reference)cam.position.set(1,1.85,-3.1)
   else if(t!.plan.kind==='cubicle')cam.position.set(.57,1.8,-2.55)
  }
  cam.lookAt(view==='reference'?-1:0,view==='W'||view==='glass'?.8:view==='detail'?.52:t!.plan.kind==='file'?.55:.72,0)
  cam.updateMatrixWorld()
  if(show){scene.add(body.group);body.group.visible=body.model.visible=true}
  const pane=view==='glass'?new T.Mesh(new T.PlaneGeometry(6,4),new T.MeshPhysicalMaterial({transparent:true,opacity:.18,color:0xd6ebe9,roughness:.08})):undefined
  if(pane){
   pane.position.copy(cam.position).lerp(new T.Vector3(0,.8,0),.5)
   pane.quaternion.copy(cam.quaternion);scene.add(pane)
  }
  const shadows=renderer.shadowMap.enabled
  try{
   renderer.shadowMap.enabled=true;renderer.shadowMap.needsUpdate=true
   renderer.render(scene,cam)
   return renderer.domElement.toDataURL(view==='glass'||t!.plan.finish===4?'image/png':'image/jpeg',.94).split(',')[1]
  }finally{
   if(pane){pane.removeFromParent();pane.geometry.dispose();pane.material.dispose()}
   renderer.shadowMap.enabled=shadows
   if(show){body.group.removeFromParent();parent?.add(body.group)}
   body.group.visible=shown;body.model.visible=visible
  }
 }
 return {compare:compare.bind(null,renderer,service.api,ctx.signal),fixture,reset,inspect,record,pose:()=>unit!.pose(),input:(key:string,who:string,drawer?:'upper'|'lower')=>unit!.input(key,who,drawer),
  reserve:(i:number)=>meeting!.reserve(i),release:(i:number)=>meeting!.release(i),
  probe(p:Plan){try{return layout(p)}catch{return null}},transferGap,
  transfer:(p:import('./rooms.ts').Parcel)=>unit&&'transfer' in unit&&unit.transfer(p),
  checkpoint:()=>unit&&'checkpoint' in unit&&unit.checkpoint(),
  stop:()=>unit&&'stop' in unit&&unit.stop(),
  restore:(s:ReturnType<ReturnType<typeof service.filing>['checkpoint']>)=>unit&&'restore' in unit&&unit.restore(s),
  ride:(who:string,clear:boolean,stable:boolean,stop=false)=>unit&&'ride' in unit&&unit.ride(who,clear,stable,stop),
  damage(){if(unit&&'invalidate' in unit&&service.caster(t!)){unit.invalidate();return true}return false},
  obstacle:(list:Block[])=>unit!.obstacle(list),grant:(ok:boolean)=>unit!.grant(ok),force:(o:Parameters<ReturnType<typeof operate>['force']>[0])=>unit!.force(o),
  advanceTo(ms:number){unit!.advanceTo(ms);draw()},
  dispose(){reset();sun.shadow.dispose();for(const root of [extras,reference,scene.getObjectByName('Platform')])root?.traverse(o=>{
   if(o instanceof T.Mesh){o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}
  });extras=reference=undefined}}
}
