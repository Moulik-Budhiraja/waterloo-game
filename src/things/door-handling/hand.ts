import type {Inventory} from '../inventory-and-ownership/index.ts'
import {hand} from '../held-props-and-grips/index.ts'
import {Matrix4,Quaternion,Vector3 as V} from 'three'
import {clamp,lerp,wrap,local,type Pt} from '../../geo.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Visitor} from './card.ts'
import type {View} from '../interaction-arbitration/index.ts'
import {describeBody,readSocket,type Body,type Side} from '../character-animation/rig.ts'
import {fitContact,type Target} from '../character-animation/hands.ts'
import {masks,owns,playLayer,setTargets,smoothWeight,stopLayer,type Layer} from '../character-animation/layers.ts'
import {reach} from '../character-animation/feet.ts'
import {control,domtarDoors,landing} from '../../eng-earth-door.ts'
import {Leaf,owner} from './hinge.ts'
import type {Handle} from '../physics-and-ragdoll/service.ts'

export type Choice={side:number,arm:Side,pull:boolean,closing:boolean,height:number,stance:number[],part:string,offset?:number,lean?:number}
export function platePoint(l:Leaf,depth=0){
  const {x,y,z,yaw}=l.at
  const [u,v]=local(x,z,yaw,control.x-domtarDoors.x,control.z-domtarDoors.z+control.projection-depth)
  return new V(u,y+control.y-landing,v)
}
export function frame(l:Leaf,c:Choice,depth=0){
  if(c.part==='plate')return new Matrix4().makeRotationY(l.at.yaw)
    .multiply(new Matrix4().makeRotationX(-.12))
    .multiply(new Matrix4().makeRotationY(c.arm==='R'?-Math.PI/2:Math.PI/2)).setPosition(platePoint(l,depth))
  const {side,arm,pull}=c,normal=l.normal()
  const p=l.grip(side,l.q,c.offset).addScaledVector(normal,side*(pull?.002:l.hardware(side).radius))
  p.y=l.at.y+c.height
  // -Y points along the fingers. Lay them down the bar for a push.
  // On a pull, turn the grip across the bar with the thumb up, leaving
  // room for the fingertips in the 42 mm gap behind the tube.
  const mirror=arm==='R'?1:-1
  return new Matrix4().makeRotationY(l.yaw()+(side<0?Math.PI:0)+(pull?mirror*1.34:0))
    .multiply(new Matrix4().makeRotationX(pull?1.03:.11))
    .multiply(new Matrix4().makeRotationY(mirror*(pull?-.46:-1.34))).setPosition(p)
}
function wrist(body:Body,l:Leaf,c:Choice){
  const [,x,y,z]=describeBody(body).sockets[(c.pull?'grip':'palm')+c.arm]
  return new V(-x,-y,-z).applyMatrix4(frame(l,c))
}
const bent=(lean:number)=>new Quaternion().setFromAxisAngle(new V(1,0,0),-lean)
function fits(body:Body,c:Choice,point:V,slack=0){
  const b=body.bones,a=b['Arm'+c.arm],f=b['Fore'+c.arm],w=b['Hand'+c.arm]
  if(c.lean){
    // Measure from where the bend will carry the shoulder.
    const at=b.Spine.getWorldPosition(new V()),turn=b.Spine.parent!.getWorldQuaternion(new Quaternion())
    const back=turn.clone().multiply(b.Spine.quaternion).multiply(bent(c.lean).invert()).multiply(turn.invert())
    point=point.clone().sub(at).applyQuaternion(back).add(at)
  }
  const length=a.parent!.worldToLocal(point.clone()).distanceTo(a.position)+slack
  const limits=reach(f.position.length(),w.position.length(),length,describeBody(body).limits.elbow)
  return Math.abs(limits.distance-length)<1e-9
}
// Align the working shoulder with the patch. Aiming the sternum
// instead would carry the already aligned wrist past a meeting stile.
function facing(l:Leaf,c:Choice,x:number,z:number,a:number){
  const pad=c.part==='plate'?platePoint(l):l.grip(c.side,l.q,c.offset),offset=c.arm==='R'?.192:-.192
  return wrap(Math.atan2(x+offset*Math.cos(a)-pad.x,z-offset*Math.sin(a)-pad.z)-a)
}
function path(ctx:Context,l:Leaf,c:Choice,from:V,to:V,radius:number,carried=false){
  const solver=ctx.physics.bodies
  if(!solver)return 0
  if(c.part==='plate'){
    // The disc projects less than one hand radius from the backing pier.
    // Keep the centre ray solid to the very end. Only the pad can overlap
    // the backing in the last radius along the approach normal.
    const n=l.normal(0),gap=from.clone().sub(to).dot(n)
    const filter={sensors:false,test:(h:{id:string,owner:string})=>!(h.id==='player'&&h.owner.startsWith('rig/'))}
    const direct=solver.ray(from.toArray(),to.toArray(),filter)[0]
    if(direct)return direct.fraction
    const fraction=gap>radius?1-radius/gap:0
    const end=from.clone().lerp(to,fraction)
    const hit=solver.sweep({kind:'sphere',radius},{position:from.toArray()},{position:end.toArray()},
      {...filter,test:h=>filter.test(h)&&(fraction>0||h.owner!=='world')})[0]
    return hit&&hit.fraction*fraction
  }
  // Legacy rails can be flush with their backing, and the collision strip
  // of the wall ends in a round cap 105 mm inside the visible jamb. The pad
  // may overlap either at contact only. Test the centre all the way to the
  // rail and the swept wrist up to the last radius of normal separation.
  // A pad already on the moving leaf has no travel relative to it, and its
  // last position can be inside the new one. Leave that leaf out.
  const backing=(h:Handle,part:string)=>h===l.handle?part==='frame'||part==='pane':h.owner==='world'&&part==='walls'
  const legacy=l.ordinary&&!!l.handle
  if(legacy){
    const solid={sensors:false,test:(h:Handle,part:string)=>backing(h,part)&&!(carried&&h===l.handle)}
    const ray=solver.ray(from.toArray(),to.toArray(),solid)[0]
    if(ray)return ray.fraction
    const gap=from.clone().sub(to).dot(l.normal())*c.side
    const t=gap>radius?1-radius/gap:0
    if(t>0){
      const hit=solver.sweep({kind:'sphere',radius},{position:from.toArray()},{position:from.clone().lerp(to,t).toArray()},solid)[0]
      if(hit)return hit.fraction*t
    }
  }
  // Leave the far handle and the rest of the very same leaf solid.
  return solver.sweep({kind:'sphere',radius},{position:from.toArray()},{position:to.toArray()},
    {sensors:false,test:(h,part)=>!(h.id==='player'&&h.owner.startsWith('rig/'))&&
      !(h===l.handle&&part===c.part)&&!(legacy?backing(h,part):carried&&h===l.handle&&backing(h,part))})[0]?.fraction
}
export function occupied(ctx:Context,arm:Side){
  const load=ctx.controls.activity?.read().hands
  if(load?.hands===2)return true
  const held=ctx.get<Inventory>('inventory-and-ownership').held('player')
  const assigned=held.filter(item=>hand(item,'player'))
  if(assigned.length)return assigned.some(item=>item.grip===2||hand(item,'player')===arm)
  return load?.hands===1&&arm===(load.kind==='satchel'?'L':'R')
}
export function choose(ctx:Context,l:Leaf,v:Pick<View,'ray'|'lens'>,plate=false,resident?:Visitor){
  const {avatar,physics}=ctx,body=resident?.body??avatar.body,p=resident??ctx.player
  if(!body||body.released||body.controlled||!resident&&!ctx.player.grounded||!l.enabled||Math.abs(p.y-l.at.y)>.30)return
  const n=l.normal(),delta=new V(p.x-l.pivot[0],0,p.z-l.pivot[1]),d=delta.dot(n)
  const side=plate?1:Math.abs(d)<1e-7?l.face:Math.sign(d)
  if(!side)return
  if(!plate)l.face=side
  const aim=plate?platePoint(l):l.grip(side),g=l.hardware(side)
  const ray=v.ray,len=ray.x**2+ray.z**2
  const extent=Math.max(0,g.span/2-.055)
  let offset=0
  if(!plate&&g.horizontal){
    const axis=new V(Math.cos(l.yaw())*l.sign,0,-Math.sin(l.yaw())*l.sign)
    const origin=aim.clone().sub(v.lens),d=axis.dot(ray),den=1-d*d
    if(den>1e-8)offset=clamp((d*origin.dot(ray)-origin.dot(axis))/den,-extent,extent)
    aim.addScaledVector(axis,offset)
  }
  const dx=aim.x-p.x,dz=aim.z-p.z
  if(Math.hypot(dx,dz)>1.2||dx*Math.sin(p.heading)+dz*Math.cos(p.heading)>1e-8)return
  if(plate&&dx*Math.sin(l.at.yaw)+dz*Math.cos(l.at.yaw)>=0)return
  const closing=!plate&&l.motion!=='return'&&l.q>=.5
  const pull=!plate&&(closing?side*l.opening>0:side*l.opening<0)
  const along=len?((aim.x-v.lens.x)*ray.x+(aim.z-v.lens.z)*ray.z)/len:0
  const height=plate?control.y-landing:g.horizontal||!len?g.height:clamp(v.lens.y+along*ray.y-l.at.y,g.height-extent,g.height+extent)
  aim.y=l.at.y+height
  const list:{choice:Choice,cost:number}[]=[]
  for(const arm of ['R','L'] as const){
    if(owns(body,'Hand'+arm)||(resident?!resident.free(arm):occupied(ctx,arm)))continue
    const socket=readSocket(body,(pull?'grip':'palm')+arm)
    const bone=body.bones['Hand'+arm],start=socket.position??bone.getWorldPosition(new V())
    const c:Choice={side,arm,pull,closing,height,offset,stance:[p.x,p.y,p.z],part:plate?'plate':'grip/'+side}
    const goal=wrist(body,l,c),shoulder=body.bones['Arm'+arm].getWorldPosition(new V())
    if(plate){
      // Account for the same forward bend used by the reach clip. The
      // forearm still has to fit the measured bones at final contact.
      const spine=body.bones.Spine.getWorldPosition(new V())
      const height=shoulder.y-spine.y
      goal.addScaledVector(l.normal(0),height*Math.sin(.27))
      goal.y+=height*(1-Math.cos(.27))
    }
    // The turn towards the grip can carry the working shoulder 100 mm away
    // from it. The reach has to fit before and after, with a centimetre to
    // spare for breathing, or step closer.
    // A student who can bend for it may be seen mid-stride, with the shoulder
    // up to 94 mm lower than it will be when they stand and reach.
    const drop=l.bends.length>1?Math.max(0,p.y+1.46-shoulder.y):0
    const waist=body.bones.Spine.getWorldPosition(new V()).y,neck=body.bones.Head.getWorldPosition(new V()).y
    const reaches=(x:number,z:number,slack=0,clear=true)=>l.bends.some(lean=>{
      c.lean=lean
      // A bend carries the face, 0.17 m ahead of the feet, towards the glass.
      const gap=((x-l.pivot[0])*n.x+(z-l.pivot[1])*n.z)*side
      if(lean&&clear&&gap<.20+(neck-waist)*Math.sin(lean))return false
      const view=goal.clone().sub(new V(x,p.y,z)),here=new V(p.x,p.y,p.z)
      if(!fits(body,c,view.clone().add(here),slack+drop))return false
      if(!l.ordinary||resident)return true
      let a=p.heading
      for(let i=0;i<4;i++)a+=facing(l,c,x,z,a)
      return fits(body,c,view.applyAxisAngle(new V(0,1,0),p.heading-a).add(here),slack+drop)
    })
    // Still walking at the door, they cannot step back to keep it clear.
    const {input}=ctx.controls,walking=!resident&&!!(input.forward||input.right)
    if(!reaches(p.x,p.z,l.ordinary?.01:0,!walking)){
      const stand=aim.clone().addScaledVector(plate?l.normal(0):l.normal(),side*(plate?.35:.42))
      const yaw=plate?l.at.yaw:l.yaw()
      stand.addScaledVector(new V(Math.cos(yaw),0,-Math.sin(yaw)),(arm==='R'?-1:1)*side*.19)
      stand.y=p.y
      const step=stand.clone().sub(new V(p.x,p.y,p.z))
      // Too low a handle to reach with a clear face, they come as near to it as they can.
      if(step.length()>(plate?.25:.30)||!reaches(stand.x,stand.z)&&!reaches(stand.x,stand.z,0,false)||
        physics.blocked(stand.x,p.y+.14,stand.z,.299,1.56)||Math.abs(physics.height(stand.x,stand.z)-p.y)>.30){
        if(!l.ordinary||!reaches(p.x,p.z,0,false))continue
      }else c.stance=stand.toArray()
    }
    const pad=new V().setFromMatrixPosition(frame(l,c))
    if(path(ctx,l,c,shoulder,pad,.055)!==undefined||path(ctx,l,c,start,pad,.055)!==undefined)continue
    list.push({choice:c,cost:start.distanceTo(goal)})
  }
  const choice=list.sort((a,b)=>a.cost-b.cost)[0]?.choice
  return choice&&{choice,aim}
}
export function reachLayer(ctx:Context,l:Leaf,c:Choice,token:string,depth=()=>0,resident?:Visitor,age=0){
  const body=resident?.body??ctx.avatar.body!,start=ctx.player.elapsed-age
  // A previous layer can leave an old IK target in the elbow solver.
  // The first sweep of a new reach starts at the live hand.
  let first=readSocket(body,(c.pull?'grip':'palm')+c.arm).position
  let last=new V().setFromMatrixPosition(frame(l,c))
  const assisted=!resident&&Math.hypot(ctx.player.x-c.stance[0],ctx.player.z-c.stance[2])>1e-6
  const plate=c.part==='plate',bend=plate?.27:c.lean??0
  const weight=()=>{
    const age=ctx.player.elapsed-start+1e-10
    return smoothWeight(plate&&age>.15?.5+(age-.15)/.2:age/.3)
  }
  const current=()=>{
    const matrix=frame(l,c,depth()),p=ctx.player
    if(assisted&&p.elapsed-start<(c.part==='plate'?.25:.30)-1e-9){
      // During the assisted step the approach travels with the shoulder.
      // At the marker always test the actual hardware, even if blocked.
      const step=new V(p.x-c.stance[0],0,p.z-c.stance[2]),n=l.normal(plate?0:undefined)
      // Stepping back from a door, the hand does not start behind its face.
      step.addScaledVector(n,Math.max(0,-step.dot(n)*c.side)*c.side)
      matrix.elements[12]+=step.x;matrix.elements[14]+=step.z
    }
    // The arm blends from its rest pose by joint angle, so the hand swings
    // low and forward. Come in from in front of the face, or it passes
    // through the plate or the stile on the way to a high grip.
    // Until a bend is complete the shoulder is also higher than it will be.
    const remaining=plate||l.ordinary?1-weight():0
    if(remaining>0){
      const n=l.normal(plate?0:undefined).multiplyScalar((plate?.12:c.side*.20)*remaining)
      matrix.elements[12]+=n.x;matrix.elements[14]+=n.z
      matrix.elements[13]+=(plate?.055:.27*bend)*remaining
    }
    return matrix
  }
  const target:Target={side:c.arm,socket:c.pull?'grip':'palm',object:l.key,part:c.part,
    level:l.ordinary?String(l.level):'EIT/1',revision:l.revision,frame:frame(l,c),current,
    sweep:(a,b,r)=>{
      // A pad already on the moving patch has zero relative travel through
      // its own stile. Still sweep its world path against every other part.
      const origin=first??a
      first=undefined
      const carried=last.distanceToSquared(origin)<1e-8
      last=b.clone()
      return path(ctx,l,c,origin,b,r,carried)
    }}
  const mask={...masks[c.arm],...bend?{Spine:1}:{},...c.lean?{Head:1}:{}}
  // Bending to a low shop handle, the student still looks ahead.
  const lean=bend?{Spine:bent(bend),...c.lean?{Head:bent(-bend)}:{}}:undefined
  const action=playLayer(body,{token,start:resident?resident.time-age:start,rate:1,kind:'held',mask,loop:true,
    clip:{duration:1,sample:lean?()=>lean:undefined},envelope:weight})
  if(!action.accepted)return
  setTargets(action.layer,[target])
  return action.layer
}
export function follow(layer:Layer){
  if(layer.ended||!layer.targets?.length)return false
  const target=layer.targets[0]
  const sampled=layer.results[0]
  if(sampled?.status==='fit'&&sampled.target.equals(target.current?.()??target.frame))return true
  const fit=fitContact(layer.body,target,1,layer.mask)
  layer.results=[fit]
  if(fit.status!=='fit')return false
  for(const k of Object.keys(layer.displayed))layer.displayed[k].copy(layer.body.bones[k].quaternion)
  return true
}
export function retract(layer:Layer,time:number){
  if(layer.ended)return
  const {body,displayed,mask,token}=layer
  stopLayer(layer,'finished',time)
  if(body.released||body.controlled||!Object.keys(displayed).length)return
  playLayer(body,{token:token+'/return',kind:'held',mask,start:time,rate:1,
    clip:{duration:.18,sample:()=>displayed},envelope:t=>1-smoothWeight(t/.18)})
}
// Straight back from a swinging face, the free edge of a leaf over a metre
// wide catches up. Step to the middle of its opening instead, just beyond
// the arc of that edge, to stand facing the way in. The wall narrows it by
// 105 mm at the hinge, and on a single at the latch as well. Beside a closed
// leaf the middle moves half of that towards it. From the far side of a very
// wide leaf, come as near to the middle as 1.20 m allows.
export function clearing(l:Leaf,c:Choice,p:{x:number,z:number}){
  if(!l.ordinary||c.closing)return
  const clear=Math.hypot(l.width,l.depth/2)+.32
  const from=clamp((p.x-l.pivot[0])*Math.cos(l.yaw(0))*l.sign-(p.z-l.pivot[1])*Math.sin(l.yaw(0))*l.sign,0,l.width+.3)
  const middle=(l.width+(l.bankWidth>l.width+.01?.105:0))/2
  let to:Pt=[p.x,p.z]
  for(let i=0;i<=10;i++){
    const s=lerp(middle,from,i/10)
    to=l.point(s,c.side*Math.sqrt(clear**2-s*s),0)
    if(Math.hypot(to[0]-p.x,to[1]-p.z)<=1.20)break
  }
  return to
}
export function assist(ctx:Context,l:Leaf,c:Choice,dt:number,tapping:boolean,to?:Pt){
  const {player:p,physics,controls:{input}}=ctx
  if(input.forward||input.right||!p.grounded||dt<=0)return
  const delta=to?new V(to[0]-p.x,0,to[1]-p.z).clampLength(0,2.5*dt):
    tapping?l.normal().multiplyScalar(c.side*2.5*dt):
    new V(c.stance[0]-p.x,0,c.stance[2]-p.z).clampLength(0,dt)
  if(delta.lengthSq()>1e-12)p.assistedStep(physics,delta.x,delta.z,dt,(x,y,z)=>
    !ctx.people.selected.some(a=>Math.hypot(a.x-x,a.z-z)<.60&&Math.abs(a.y-y)<1.74))
  const turn=facing(l,c,p.x,p.z,p.heading)
  if(Math.abs(turn)>.001)p.heading+=clamp(turn,-6*dt,6*dt)
}
export function brace(body:Body,time:number,id:string){
  const pose={Chest:new Quaternion().setFromAxisAngle(new V(1,0,0),-.16)}
  playLayer(body,{token:owner+'/brace/'+id,kind:'recovery',start:time,rate:1,mask:{Chest:1},
    clip:{duration:.30,sample:()=>pose},envelope:t=>1-smoothWeight((t-.12)/.18)})
}
