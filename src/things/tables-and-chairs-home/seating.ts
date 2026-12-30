import {itemId} from '../inventory-and-ownership/index.ts'
import type {Saved} from './operations.ts'
import {cushion,unload} from './cushion.ts'
import {action as caption} from '../localized-text-system/controls.ts'
import {Bone,Matrix4,PerspectiveCamera,Quaternion,Vector3 as V} from 'three'
import {Walker,Bounds} from '../../physics.ts'
import {Life} from '../../life.ts'
import type {Person} from '../../people.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {createResolver,type Handle,type Offer,type View} from '../interaction-arbitration/index.ts'
import {approach,fitSeat,pose,smooth} from '../furniture-interactions/motion.ts'
import type {Furniture,Definition} from '../furniture-asset-contract/index.ts'
import {room,type Group} from './layout.ts'
import {sides,sole} from '../character-animation/rig.ts'
import {family} from './catalogue.ts'

type Seat=Group['seats'][number]
const world=(b:Bone)=>b.getWorldPosition(new V())
function aim(b:Bone,axis:V,dir:V){
 const inverse=b.parent!.getWorldQuaternion(new Quaternion()).invert()
 b.quaternion.setFromUnitVectors(axis.clone().normalize(),dir.normalize().applyQuaternion(inverse))
 b.updateWorldMatrix(true,false)
}
// Solve the ankle from the centre of the sole. Keep the foot horizontal for
// all three rig markers, with the knee on the forward side of the leg.
export function contact(body:Person,p:Walker,stool:boolean,miss=false){
 const scale=body.group.scale.y,h=stool?.630:.461,rail=stool?.19:0
 body.pose(p,()=>p.y,true,'seated')
 pose(body,450,false)
 const hips=body.bones.Hips
 hips.position.y+=(h-.461)/scale
 hips.rotation.set(0,0,0);hips.position.x=0;hips.position.z=-.03
 const hip=fitSeat(body,p.y+h)
 const forward=new V(0,0,-1).applyQuaternion(body.group.quaternion)
 const feet:number[]=[],knees:number[][]=[]
 for(const side of sides){
  const sign=side==='L'?-1:1
  const t=body.bones['Thigh'+side],s=body.bones['Shin'+side],f=body.bones['Foot'+side]
  const target=new V(sign*(stool?.09:.1),rail,stool?-.195:-.48).applyQuaternion(body.group.quaternion).add(body.group.position)
  const q=body.group.quaternion.clone(),pad=new V(.004*sign,-.094,-.065)
  const ankle=target.clone().sub(pad.clone().multiplyScalar(scale).applyQuaternion(q))
  const start=world(t),axis=ankle.clone().sub(start),d=axis.length(),a=s.position.length()*scale,b=f.position.length()*scale
  const x=(a*a-b*b+d*d)/(2*d)
  axis.normalize()
  const knee=forward.clone().projectOnPlane(axis).normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-x*x))).addScaledVector(axis,x)
  aim(t,s.position,knee.clone());aim(s,f.position,axis.multiplyScalar(d).sub(knee))
  f.quaternion.copy(s.getWorldQuaternion(new Quaternion()).invert().multiply(q))
  knees.push(world(s).sub(body.group.position).toArray())
  feet.push(f.localToWorld(pad).distanceTo(target),...sole.map(z=>Math.abs(f.localToWorld(new V(sign*.004,-.094,z)).y-target.y)))
 }
 body.bones.Spine.rotation.x-=.14
 body.group.updateMatrixWorld(true)
 const {gaps,penetration}=cushion(body,stool)
 const thighs=miss?[.01,.01]:gaps
 return {hip,feet,thighs,knees,penetration,height:h,ok:hip&&penetration<=.002&&Math.max(...feet)<.001&&Math.max(...thighs)<.005}
}
export function session(api:Furniture,g:Group,defs:Map<string,Definition>,floor:number,city:string,roomId:string,saved:Saved={}){
 const handles=new Map<string,ReturnType<Furniture['bind']>>()
 let obstructed=false,barrier=new Bounds(),failure=false,serial=0
 const trace:{event:string,time:number,actor:string}[]=[]
 const legs=new Bounds()
 for(const b of g.blocks)legs.box(b.x/1000,b.z/1000,b.w/1000,b.d/1000,0,floor,1.6)
 const lost=new Set<string>()
 try{
  for(const piece of g.pieces){
   const seat=g.seats.find(s=>s.id===piece.id)
   if(!seat&&!defs.has(piece.id))continue
   const s=seat??{...piece,paths:[]}

   const def=defs.get(s.id)!,q:[number,number,number,number]=s.dir<0?[0,1,0,0]:s.dir?[0,0,0,1]:[0,Math.SQRT1_2,0,Math.SQRT1_2]
   const xyz:[number,number,number]=[s.x/1000,floor,s.z/1000]
   const env=()=>({...room(g,s,floor),required:seat?['sit']:[]})
   const fit=api.fit(def,{center:xyz,rotation:q},env())
   if(!fit.ok){if(s.paths.length)throw Error(JSON.stringify([s.id,fit.blocking]));continue}
   const key=roomId+'/'+s.id
   const packed=piece.name==='folding'&&saved[itemId(family+'/'+key,key)]?.joint.progress===400
   const mounted:Definition=packed?{...def,data:{...def.data,size:[800,57,800]}}:def
   handles.set(s.id,api.bind(mounted,{provider:family+'/'+key,key,revision:1,owner:'household',permitted:['player','resident'],
    place:{city,level:0,room:roomId,anchor:'floor',support:'floor',xyz,q}},
    {room:env,dismount:id=>lost.add(id),ready:()=>!lost.size,clear:()=>!lost.size&&!obstructed}))
  }
 }catch(e){for(const h of handles.values())h.release();throw e}
 function actor(s:Seat,body:Person,id:string){
  const binding=handles.get(s.id),path=s.paths[0]?.path
  if(!binding||!path)throw Error('No accessible route')
  const p=new Walker(),life=new Life(),activity=createActivity(),resolver=createResolver(activity)
  activity.register('life',{sit:0,stand:0})
  const stool=s.name==='stool',x=s.x/1000,z=s.z/1000,heading=s.dir<0?0:Math.PI
  const last=path.at(-1)!,sx=last[0]/1000,sz=last[1]/1000
  const original={x:sx,y:floor,z:sz,heading:Math.atan2(sx-x,sz-z)}
  const base={x,y:floor,z},aim={x,y:floor+(stool?.63:.461),z}
  const point={...base,seat:heading-Math.PI,...caption('interaction.action.sit'),radius:1.77}
  p.teleport(sx,floor,sz,original.heading)
  let now=0,start=0,action:string|undefined,handle:Handle|undefined,phase='idle',proof:ReturnType<typeof contact>|undefined
  let ticket:ReturnType<Furniture['reserve']>['token']
  const emit=(event:string)=>trace.push({event,time:Math.round(now),actor:id})
  function clear(){
   if(lost.has(id))return false
   for(let i=0;i<=32;i++){
    const u=i/32
    if(barrier.blocked(sx+(x-sx)*u,floor,sz+(z-sz)*u,.246,1.99))return false
   }
   return true
  }
  const evidence=()=>({profile:'adult',minute:720,stance:p.grounded,level:Math.abs(p.y-floor)<.001,clear:clear(),reach:Math.hypot(p.x-x,p.z-z)<=1.77})
  function offer():Offer[]{
   if(!clear()||!['idle','seated'].includes(phase))return []
   const seated=phase==='seated',intent=seated?'stand':'sit'
   if(!seated&&!api.points(binding!.id,id,'sit',evidence()).some(t=>t.reason==='ready'))return []
   return [{id:s.id,verb:intent,slot:'interact',intent,context:{owner:'life',target:s.id,hands:0},generation:binding!.generation,revision:1,
    priority:seated?240:120,...(seated?caption('interaction.action.stand'):caption('interaction.action.sit')),kind:family,continuation:seated,space:{base,aim,radius:.317,allowance:.79,reach:1.77}}]
  }
  function begin(h?:Handle){
   const o=offer()[0]
   if(!o)return false
   const token=id==='player'?activity.begin(o.intent,o.context):undefined
   if(id==='player'&&!token)return false
   if(phase==='idle'){
    const t=api.points(binding!.id,id,'sit',evidence())[0]
    ticket=api.reserve({id:binding!.id,actor:id,producer:family,operation:roomId+'/'+ ++serial,target:'sit',expected:t.expected},evidence()).token
    if(!ticket){if(token)activity.cancel(token,'occupied');return false}
    phase='enter'
   }else phase='leave'
   action=token;handle=h;start=now;emit('begin')
   return 'pending' as const
  }
  resolver.register({id:family,query:offer,begin})
  function finish(){
   if(action)activity.finish(action)
   action=undefined;handle?.report('finish');handle=undefined;emit('finish')
  }
  function cancel(){
   if(ticket)api.release(ticket,'interrupted')
   ticket=undefined
   if(action)activity.cancel(action,'interrupted')
   action=undefined;handle?.report('cancel');handle=undefined
   phase='idle';p.teleport(sx,floor,sz,original.heading);emit('cancel')
  }
  function commit(effect:()=>boolean){
   const perform=()=>{if(!effect())return false;handle?.report('commit');return true}
   return action?activity.commit(action,{seat:phase==='leave'?null:s.id,effect:perform}):perform()
  }
  function tick(){
   const t=now-start,A=approach(0)
   if(phase==='enter'){
    if(!clear()){cancel();return}
    const u=smooth(t-A,250)
    p.x=sx+(x-sx)*u;p.z=sz+(z-sz)*u;p.heading=original.heading+(heading-original.heading)*smooth(t,A)
    if(t>=A+250-1e-6){
     proof=contact(body,p,stool,failure)
     if(!api.contact(ticket!,{...evidence(),actor:id,target:'sit',confirmed:proof.ok}).ok){
      ticket=undefined;phase='miss';handle?.report('miss');emit('miss');return
     }
     handle?.report('contact');emit('contact')
     if(!commit(()=>{life.seat={...original,point};return true})){api.release(ticket!,'exit');cancel();return}
     phase='settle';emit('occupied');emit('commit')
    }
   }
   if(phase==='settle'&&t>=A+450-1e-6){phase='seated';finish()}
   if(phase==='miss'&&t>=A+350-1e-6){phase='idle';p.teleport(sx,floor,sz,original.heading);finish()}
   if(phase==='leave'){
    if(!clear()){p.teleport(x,floor,z,heading);phase='seated';handle?.report('miss');finish();return}
    const u=smooth(t,350)
    p.x=x+(sx-x)*u;p.z=z+(sz-z)*u
    if(t>=350-1e-6&&commit(()=>{life.stand(p);return !life.seat})){
     api.release(ticket!,'exit');ticket=undefined;phase='idle';emit('vacated');emit('commit');finish()
    }
   }
  }
  function draw(){
   if(life.seat&&phase!=='leave')contact(body,p,stool)
   else{
    unload(body)
    body.pose(p,()=>floor,true,'walk')
    if(phase==='enter'||phase==='leave'){
     const t=phase==='enter'?now-start-300:250*(1-smooth(now-start,350))
     pose(body,t,false)
     if(stool)body.bones.Hips.position.y+=.169*smooth(t,250)/body.group.scale.y
    }
   }
  }
  function view(touch=false):View{
   const c=new PerspectiveCamera(68,16/9,.02,20)
   c.position.set(sx+(sx-x),floor+1.42,sz+(sz-z));c.lookAt(x,aim.y,z);c.updateMatrixWorld()
   const matrix=new Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
   const target=new V(x,aim.y,z).project(c)
   return {serial,time:now,actor:id,item:'fists',revision:1,feet:{x:p.x,y:p.y,z:p.z},lens:c.position,ray:c.getWorldDirection(new V()),
    matrix:matrix.toArray(),yaw:p.heading,fov:68,width:960,height:540,device:touch?'finger':'keyboard',clear,
    touch:touch?{x:target.x,y:target.y}:undefined}
  }
  function traverse(reverse=false){
   let distance=0
   const nodes=reverse?[...path!].reverse():path!
   for(let i=1;i<nodes.length;i++){
    const [ax,az]=nodes[i-1],[bx,bz]=nodes[i],length=Math.hypot(bx-ax,bz-az)
    distance+=length
    for(let j=0;j<=Math.ceil(length*.06);j++){
     const u=Math.min(1,j*1000/60/(length||1))
     p.x=(ax+(bx-ax)*u)/1000;p.z=(az+(bz-az)*u)/1000
     if(legs.blocked(p.x,floor,p.z,.33999,2))throw Error('Obstructed approach '+s.id)
     p.heading=Math.atan2(ax-bx,az-bz)
    }
   }
   p.heading=reverse?0:original.heading;draw()
   return {path:nodes,distance,actor:id,position:[p.x,p.z]}
  }
  return {draw,traverse,p,body,compete:(other:string)=>api.points(binding!.id,other,'sit',evidence())[0].reason,advance(ms:number){
    while(now<ms){now=Math.min(ms,now+1000/60);resolver.advance(now);tick()}
    draw()
   },input(key:string,down=true){
    if(key==='W'||key==='jump'){if(down&&phase==='enter')cancel();else if(down&&phase==='seated')begin();return}
    if(id==='resident'){if(down)begin();return}
    const v=view(key==='touch');const {present:projectOffers}=resolver;projectOffers(v);resolver.input({slot:'interact',device:v.device,control:key,down},v)
   },obstacle(kind:string){
    barrier=new Bounds();failure=kind==='thigh'
    if(!failure&&kind!=='open'){
     const u=kind==='return'?0:.5
     barrier.box(sx+(x-sx)*u,sz+(z-sz)*u,.02,.58,0,floor+(kind==='above'?3.1:kind==='floor'?1.1:0),kind==='floor'?.1:2)
    }
   },inspect:()=>({id,phase,now,proof,trace:[...trace],occupied:!!life.seat,position:[p.x,p.z],original:[sx,sz],offer:offer()[0]?.verb}),
   dispose(){unload(body);if(ticket)api.release(ticket,life.seat?'exit':'cancel');resolver.dispose();activity.dispose();body.group.removeFromParent()}}
 }
 return {actor,handles,lost,obstruct(v:boolean){obstructed=v},dispose(){for(const h of handles.values())h.release();handles.clear()}}
}

// Fit the student's palm to the recessed bar. The hips move back while
// the knees plant outside the panel and the forearms reach between them.
export function kneel(body:Person,floor:number,weight:number){
 const p=new Walker()
 p.teleport(4,floor,4.75,0)
 body.pose(p,()=>floor,true,'walk')
 const b=body.bones,scale=body.group.scale.y
 b.Hips.rotation.set(0,0,0)
 b.Hips.position.set(0,.395/scale,.12/scale)
 b.Spine.rotation.set(-1.31,0,0);b.Chest.rotation.set(0,0,0);b.Head.rotation.set(.5,0,0)
 body.group.updateMatrixWorld(true)
 for(const side of sides){
  const sign=side==='L'?-1:1
  const thigh=b['Thigh'+side],shin=b['Shin'+side],foot=b['Foot'+side]
  const drop=(world(thigh).y-floor-.08)/(shin.position.length()*scale)
  aim(thigh,shin.position,new V(.14,-drop,-Math.sqrt(Math.max(0,1-drop*drop-.14**2))))
  aim(shin,foot.position,new V(0,.35,1))
  foot.quaternion.copy(shin.getWorldQuaternion(new Quaternion()).invert().multiply(new Quaternion().setFromAxisAngle(new V(1,0,0),-1.22)))
  const arm=b['Arm'+side],fore=b['Fore'+side],hand=b['Hand'+side]
  const palm=new V(-sign*.03,-.057,-.012)
  const point=new V(side==='R'?4+.15*(1-weight):3.72,floor+(side==='R'?.04+.15*(1-weight):.06),4.39+.12*(1-weight))
  const wrist=point.clone().sub(palm.clone().multiplyScalar(scale)),start=world(arm)
  const axis=wrist.clone().sub(start),length=axis.length(),a=fore.position.length()*scale,c=hand.position.length()*scale
  const x=(a*a-c*c+length*length)/(2*length)
  axis.normalize()
  const elbow=new V(sign,0,.8).projectOnPlane(axis).normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-x*x))).addScaledVector(axis,x)
  aim(arm,fore.position,elbow.clone());aim(fore,hand.position,axis.multiplyScalar(length).sub(elbow))
  hand.quaternion.copy(fore.getWorldQuaternion(new Quaternion()).invert())
 }
 body.group.updateMatrixWorld(true)
 return b.HandR.localToWorld(new V(-.03,-.057,-.012)).distanceTo(new V(4,floor+.04,4.39))
}
