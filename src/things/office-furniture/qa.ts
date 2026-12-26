import {caption,original} from '../localized-text-system/controls.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {graphics} from '../material-library/bridge.ts'
import {Walker} from '../../physics.ts'
import {deskPose,deskSeats,clearDeskPose} from '../desks-and-office-chairs-home/pose.ts'
import {hands} from '../desks-and-office-chairs-home/motion.ts'
import {fitSeat,pose,smooth} from '../furniture-interactions/motion.ts'
import type {Context} from '../feature-modules/index.ts'
import type {office} from './thing.ts'
import type {Block,Plan} from './index.ts'
import {operate} from './use.ts'
export function laboratory(ctx:Context,service:ReturnType<typeof office>){
 const scene=new T.Scene(),actor=new Walker(),body=ctx.avatar,renderer=graphics.get(ctx.gfx)!.renderer
 const sun=new T.DirectionalLight(0xffecd2,1.9)
 sun.position.set(-3,5,-4);scene.background=new T.Color(0xeeeae2)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.003;sun.shadow.bias=-.00015
 scene.add(sun,new T.HemisphereLight(0xf5f8ff,0xd6cbbc,1.75))
 const q={x:0,y:0,z:-.34,seat:0,...caption(original('Sit')),radius:1.77}
 deskSeats.set(q,'task')
 let unit:ReturnType<typeof operate>|undefined,t:ReturnType<typeof service.publish>|undefined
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
  const {height,stage,elapsed,A,side,occupant}=unit!.inspect(),lift=t!.plan.kind==='lift'
  const drive=t!.group.getObjectByName('part__drive__graphite__l0')
  if(drive)drive.position.y=(height-740)/1000
  if(lead)lead.scale.y=(height-30)/620
  if(monitor)monitor.position.set(0,height/1000,.475)
  const loading=stage==='sitting',leaving=stage==='standing'
  const weight=loading?smooth(elapsed-A,250):leaving?1-smooth(elapsed-150,200):occupant?1:0
  const x=lift?.55:side*.69*(1-weight),z=-.35+.01*weight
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
  unit=service.controls(t,draw,sound);unit.pose();draw()
  return inspect()
 }
 function inspect(){
  const s=unit!.inspect()
  return {...s,contacts,error,display:monitor?.position.y,plug:plug?.position.toArray(),
   pieces:t!.pieces.map(p=>({id:p.id,kind:p.kind,bounds:new T.Box3().setFromObject(p.root,true)})),
   physical:service.audit().map(a=>a&&'occupants' in a.physical?a.physical.occupants:[])}
 }
 function record(view='N'){
  draw()
  const cam=ctx.camera.clone(),parent=body.group.parent,visible=body.model.visible,shown=body.group.visible
  cam.fov=55;cam.updateProjectionMatrix()
  const show=view!=='detail'&&view!=='run'&&view!=='reference'
  if(view==='W')cam.position.set(-4.5,2.7,-4.5)
  else if(view==='run')cam.position.set(-2,2.65,-5.7)
  else if(view==='reference')cam.position.set(-2.4,1.8,-3.6)
  else if(view==='detail')cam.position.set(1.55,1.47,-2.2)
  else{
   const s=unit!.inspect(),angle=t!.plan.kind==='lift'?Math.PI:s.occupant?Math.PI:s.side*2.27
   cam.position.set(actor.x+Math.sin(angle)*2.45,1.87,actor.z+Math.cos(angle)*2.45)
   if(t!.plan.reference)cam.position.set(1,1.85,-3.1)
   else if(t!.plan.kind==='cubicle')cam.position.set(.57,1.8,-2.55)
  }
  cam.lookAt(view==='reference'?-1:0,view==='W'?.8:view==='detail'?.52:.72,0)
  cam.updateMatrixWorld()
  if(show){scene.add(body.group);body.group.visible=body.model.visible=true}
  const shadows=renderer.shadowMap.enabled
  try{
   renderer.shadowMap.enabled=true;renderer.shadowMap.needsUpdate=true
   renderer.render(scene,cam)
   return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
  }finally{
   renderer.shadowMap.enabled=shadows
   if(show){body.group.removeFromParent();parent?.add(body.group)}
   body.group.visible=shown;body.model.visible=visible
  }
 }
 return {fixture,reset,inspect,record,pose:()=>unit!.pose(),input:(key:string,who:string)=>unit!.input(key,who),
  obstacle:(list:Block[])=>unit!.obstacle(list),grant:(ok:boolean)=>unit!.grant(ok),force:(o:Parameters<ReturnType<typeof operate>['force']>[0])=>unit!.force(o),
  advanceTo(ms:number){unit!.advanceTo(ms);draw()},
  dispose(){reset();sun.shadow.dispose();for(const root of [extras,reference,scene.getObjectByName('Platform')])root?.traverse(o=>{
   if(o instanceof T.Mesh){o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}
  });extras=reference=undefined}}
}
