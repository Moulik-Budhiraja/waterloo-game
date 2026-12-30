import {Mesh,SkinnedMesh,Triangle,Vector3,type Object3D} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {createInventory,itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import {Grips} from '../held-props-and-grips/index.ts'
import {sampleBody,type Body,type Side} from '../character-animation/rig.ts'
import {profile} from './grip.ts'
import {FoodItems,physical,recipes,type Recipe} from './index.ts'
import {serving,type Fault,type Serving} from './model.ts'
import type {Materials} from '../material-library/resources.ts'
import type {Notice} from './generation.ts'

type HeldStock={inventory:Inventory,id:string}
type Camera='chase'|'wide'|'detail'|'flight'|'close'|'context'
const frames={
 wide:[2.64,2.32,9.2,5.398,1.1,7.148,64],
 detail:[4.52,1.095,7.911,5.398,1.095,7.911,55],
 flight:[5.398,96,7.149,5.398,1.095,7.148,55]
}
const source='food-lab',actor='player'
type Walk={render():void,freeze():void,info():{calls:number,triangles:number}}
// Clone only the draw index for the single old painted facing in this room.
// Keep the actual shelf, frame, glass and all other bottles.
function facing(ctx:Context){
 const r=ctx.rooms.active!
 const undo:(()=>void)[]=[]
 for(const o of r.group.children){
  if(!(o instanceof Mesh)||o.geometry!==r.body)continue
  const g=o.geometry,index=g.index,p=g.getAttribute('position')
  if(!index)continue
  const keep:number[]=[]
  for(let i=0;i<index.count;i+=3){
   const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)]
   if(!ids.every(j=>Math.abs(p.getX(j)-5.166)<.044&&Math.abs(p.getZ(j)-7.88667)<.043&&
    p.getY(j)>.957&&p.getY(j)<1.213))keep.push(...ids)
  }
  if(keep.length===index.count)continue
  const copy=g.clone();copy.setIndex(keep);o.geometry=copy
  undo.push(()=>{o.geometry=g;copy.dispose()})
 }
 if(!undo.length)throw Error('Cooler facing not found')
 return ()=>undo.reverse().forEach(fn=>fn())
}
// In addition to M4's signed collision residual, measure the nearest posed
// hand vertex against the actual visible triangles. A conservative cylinder
// can otherwise hide a hovering tapered cup or a missing corner of a tray.
function contact(body:Body,side:Side,root:Object3D){
 const skin:Vector3[]=[],inverse=root.matrixWorld.clone().invert()
 body.model.traverse(mesh=>{
  if(!(mesh instanceof SkinnedMesh))return
  const hand=mesh.skeleton.bones.indexOf(body.bones['Hand'+side]),a=mesh.geometry.attributes.skinIndex
  const local=inverse.clone().multiply(mesh.matrixWorld)
  for(let i=0;i<a.count;i++)if(a.getX(i)===hand)
   skin.push(mesh.getVertexPosition(i,new Vector3()).applyMatrix4(local))
 })
 const tri=new Triangle(),v=new Vector3()
 let distance=Infinity
 for(const mesh of root.children){
  if(!(mesh instanceof Mesh)||!mesh.visible)continue
  const g=mesh.geometry,p=g.attributes.position,idx=g.index
  for(let i=0;i<g.drawRange.count;i+=3){
   tri.a.fromBufferAttribute(p,idx.getX(i))
   tri.b.fromBufferAttribute(p,idx.getX(i+1))
   tri.c.fromBufferAttribute(p,idx.getX(i+2))
   for(const point of skin){
    const d=tri.closestPointToPoint(point,v).distanceToSquared(point)
    if(d<distance)distance=d
   }
  }
 }
 if(!Number.isFinite(distance))throw Error('Missing student hand')
 return Math.sqrt(distance)
}
export function lab(ctx:Context,materials:Materials){
 const {avatar,player:p,camera,scene}=ctx
 const walk=()=>(window as unknown as {walk:Walk}).walk
 const events:Notice[]=[],late:(()=>void)[]=[]
 let fault:Fault='',offset=0,blocked=false,side:Side='R',key='',time=0,epoch=0,shelf=false
 let clear:(()=>void)|undefined,grips:Grips|undefined,unit='',generation=0
 const undo:(()=>void)[]=[]
 function create(){
  const service=new FoodItems(async(r,signal)=>{
   if(fault==='stall'||fault==='late'){
    // An uncooperative transport can complete even after both deadlines.
    const value=await serving(r,materials,ctx.signal)
    if(signal.aborted){value.release();signal.throwIfAborted()}
    return new Promise<Serving>(resolve=>late.push(()=>resolve(value)))
   }
   return serving(r,materials,signal,fault,offset)
  })
  service.subscribe({},e=>events.push(e))
  return service
 }
 let service=create()
 const active=()=>service.current(key)?.value
 function detach(){grips?.dispose();grips=undefined;unit='';clear?.();clear=undefined}
 function release(){
  detach();service.release(key);generation=0;epoch+=time;time=0
 }
 function dispose(){
  release();service.dispose()
  for(const complete of late.splice(0))complete()
  while(undo.length)undo.pop()!()
 }
 function hide(o:Object3D){
  const was=o.visible;o.visible=false
  undo.push(()=>{o.visible=was})
 }
 function reset(){
  dispose();events.length=0
  walk().freeze()
  hide(ctx.people.group)
  avatar.group.updateMatrixWorld(true);walk().render()
  service=create();fault='';side='R';offset=time=epoch=0;shelf=blocked=false;key=''
  return recipes.map(r=>({key:r.key,count:r.count,size:r.size}))
 }
 function clock(t:number){service.advance(epoch+t);time=t}
 async function stage(next:string,place:'hand'|'cooler'='hand'){
  if(!service.definition(next))throw Error('Unknown serving')
  if((active()||generation)&&(next!==key||shelf!==(place==='cooler')))release()
  key=next;shelf=place==='cooler'
  const g=await service.ready(next,1)
  ctx.signal.throwIfAborted()
  if(service.current(next)?.generation!==g)throw new DOMException('stale','AbortError')
  detach();generation=g
  return g
 }
 function student(t:number){
  avatar.pose({x:p.x,y:p.y,z:p.z,heading:p.heading,elapsed:t,phase:0,
    grounded:true,land:0,vy:0,moving:0,running:0},()=>p.y)
  ctx.city.life.hands.pose(avatar,undefined,t)
  avatar.group.updateMatrixWorld(true)
  sampleBody(avatar.body!,t)
 }
 async function held(r:Recipe,s:Serving,left:number,stock?:HeldStock){
  const inv=stock?.inventory??createInventory(),state=physical(r,left),body=avatar.body!
  unit=stock?.id??itemId(source,r.key)
  if(!stock)inv.register(source,1,{units:[{key:r.key,owner:actor,place:{actor,slot:side==='R'?'right':'left'},
    def:{kind:r.key,size:state.size,mass:state.gross,hands:r.hands as 1|2,...left?{portions:left}:{}}}]})
  const g=grips=new Grips(inv)
  g.register(source,1,[profile(r,left)])
  await g.ready(unit,1)
  ctx.signal.throwIfAborted()
  if(g!==grips||s!==active())throw new DOMException('stale','AbortError')
  const token='serve-'+generation
  student(0)
  const result=g.begin({actor,owner:source,unit,body,side,token,level:'1',time:0,stance:'walk',mode:'held',
   revision:inv.get(unit)!.revision,partRevision:1,profileRevision:1,generation:body.generation,
   sweep:(_a,_b,_radius,part)=>blocked?{part,fraction:0}:undefined,
   project:m=>{m.decompose(s.root.position,s.root.quaternion,s.root.scale);s.root.updateMatrixWorld(true)}})
  if(!result.ok)throw Error(result.reason)
  for(let i=0;i<=12;i++){
   const t=i/60
   if(i)g.advance(1/60)
   g.targets(token,{time:t,partRevision:1})
   student(t);g.finish(t)
   if(g.read(unit)?.phase==='fitted')g.confirm(token,'support')
  }
  const fit=g.read(unit)
  if(!fit?.available)throw Error('Unfitted '+key+' '+left)
  return {position:fit.position,angle:fit.angle,gap:fit.gap,hands:fit.residuals.length}
 }
 async function pose(left:number,stock?:HeldStock){
  const s=active(),r=service.definition(key)
  if(!s||!r)throw Error('Not ready')
  physical(r,left)
  detach();s.root.removeFromParent()
  try{
   let fit
   if(shelf){
    if(blocked)throw Error('blocked')
    const room=ctx.rooms.active!
    student(0)
    clear=facing(ctx)
    const [x,z]=room.world(5.118,7.911)
    s.root.position.set(x,room.y+.950,z)
    s.root.rotation.set(0,room.yaw-Math.PI/2,0)
   }else fit=await held(r,s,left,stock)
   if(s!==active())throw new DOMException('stale','AbortError')
   const state=s.pose(left)
   scene.add(s.root)
   const contactGap=shelf?[]:(r.hands===2?['L','R'] as const:[side]).map(hand=>contact(avatar.body!,hand,s.root))
   return {key,generation,time,unit,fit,contactGap,...state,origin:s.root.position.toArray()}
  }catch(e){if(s===active())detach();throw e}
 }
 function observe(){
  return {key,generation,time,draws:Number(active()?.root.parent===scene),targets:grips?.audit().reservations??0,
   shelf,room:ctx.rooms.active?.l.b.id??null,events:events.slice()}
 }
 function draw(view:Camera='chase'){
  const save=camera.clone(),room=ctx.rooms.active!,s=active()
  try{
   if(view==='close'||view==='context'){
    if(!s)throw Error('No target')
    const r=service.definition(key)!
    const top=Math.max(...s.parts.map(a=>a.centre[1]+a.size[1]/2))
    const folded=r.fold&&s.parts.length===1,open=top>r.size[1]/1000+.02
    const under=r.under||folded||open
    const span=folded?.065:Math.max(...r.size)/1000
    const centre=s.root.position.clone();centre.y+=top/2
    // Frame each shape from outside the hand, even with a peeled lid.
    const [dx,dy,dz,fov,near]=open?[-.35,1.64,1.92,53,1.27]:
     !folded&&r.form==='slice'?[-.3,1.08,1.24,48,1]:
     r.form==='plate'?[-.1,1.48,1.65,35,1.52]:
     under?[-.35,1.64,1.92,31,1.78]:
     r.size[1]>=185?[-.18,.23,1,63,.28]:[-.16,.35,1.43,50,.53]
    const from=view==='close'?new Vector3(side==='R'?dx:-dx,dy,dz).multiplyScalar(span):
     new Vector3(1.47,.54,.47)
    camera.position.copy(centre).add(from.applyQuaternion(s.root.quaternion))
    if(view==='context')centre.lerp(avatar.group.position.clone().add(new Vector3(0,1,0)),.6)
    camera.lookAt(centre);camera.fov=view==='close'?fov:62
    // Keep the near plane just ahead of the student's chest in tight inspections.
    if(view==='close')camera.near=span*near
   }else if(view!=='chase'){
    const [u,y,v,a,h,b,fov]=frames[view],[x,z]=room.world(u,v),[xx,zz]=room.world(a,b)
    camera.position.set(x,room.y+y,z);camera.lookAt(xx,room.y+h,zz);camera.fov=fov
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
   walk().render()
   const {calls,triangles}=walk().info()
   return {view,calls,triangles,eye:camera.position.toArray(),fov:camera.fov}
  }finally{camera.copy(save);camera.updateMatrixWorld(true)}
 }
 return {reset,stage,pose,clock,draw,release,dispose,actor:(s:Side)=>{side=s},block:(value:boolean)=>{blocked=value},
  fail:(name:Fault,mm=0)=>{fault=name;offset=mm},trace:observe,deliver:()=>late.splice(0).forEach(fn=>fn()),
  pending:()=>late.length,keys:()=>recipes.map(r=>r.key),target:()=>active()?.root.position.toArray(),
  capturePair:()=>[{at:0,...draw()},{at:.25,...draw('wide')},{at:.5,...draw()}]}
}
