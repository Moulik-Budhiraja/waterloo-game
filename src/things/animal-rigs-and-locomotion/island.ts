import {Matrix3,Quaternion as Q,Vector3 as V,type Object3D} from 'three'
import {angular,dt,type Handle} from '../physics-and-ragdoll/body.ts'
import type {PhysicsService,Shape,Vec,Rotation} from '../physics-and-ragdoll/service.ts'
import {up,type gauge} from './pose.ts'
import {rad} from './flight.ts'

type Skin=Awaited<ReturnType<typeof gauge>>
export type Frame={name:string,position:Vec,orientation:Rotation,velocity:Vec,spin:Vec}
const pos=(o:Object3D)=>o.getWorldPosition(new V())
const rot=(o:Object3D)=>o.getWorldQuaternion(new Q())
const local=(p:V,f:Frame)=>p.clone().sub(new V(...f.position)).applyQuaternion(new Q(...f.orientation).invert())
const groups=['world','solid','fixture','actor','car','thrown']
export function island(physics:PhysicsService,skin:Skin,owner:string,mass:number,level:number){
  const {bone,root,p:{H,W,B,legs,scores}}=skin
  const parts:{name:string,node:Object3D,parent:number,offset:V,shape:Shape,axis:Q,mass:number,limit:number}[]=[]
  function add(name:string,parent:number,share:number,shape:Shape,limit:number,offset=new V(),axis=new Q()){
    parts.push({name,node:bone(name),parent,offset,shape,axis,mass:mass*share,limit:limit*rad})
  }
  const box:Shape={kind:'box',half:[W/2,H*.25,B*.25]}
  add('pelvis',-1,.3,box,0,new V(0,0,scores.waddle?-B/4:B/4))
  add('chest',0,.4,box,35,new V(0,0,-B/4))
  add('head',1,.1,{kind:'sphere',radius:.25*W},65)
  function limb(chain:string[],parent:number,cone:number){
    for(let i=0;i<3;i++){
      const a=bone(chain[i]),b=bone(chain[i+1])
      const d=pos(b).sub(pos(a)).applyQuaternion(rot(a).invert()),radius=.09*H
      const length=d.length()
      add(a.name,i?parts.length-1:parent,[.025,.015,.01][i],
        {kind:'capsule',radius,halfLength:Math.max(0,length/2-radius)},[cone,145,75][i],
        d.clone().multiplyScalar(.5),new Q().setFromUnitVectors(up,d.normalize()))
    }
  }
  for(const leg of legs){
    const fore=!scores.waddle&&leg.pole<0
    limb(leg.chain,fore?1:0,fore?100:90)
  }
  if(scores.waddle)for(const side of ['l','r'])limb(['wing','forewing','wrist','fan'].map(k=>side+k),1,140)
  let handles:Handle[]=[],cleanup:(()=>void)[]=[],free=false,version=0
  let frames:Frame[]=[],rests:Q[]=[]
  function sample(){
    root.updateMatrixWorld(true)
    return parts.map(({node,name,offset},i)=>{
      const q=new Q().setFromRotationMatrix(node.matrixWorld)
      const p=new V().setFromMatrixPosition(node.matrixWorld).add(offset.clone().applyQuaternion(q))
      const last=frames[i]
      return {name,position:p.toArray(),orientation:q.toArray(),
        velocity:last?p.sub(new V(...last.position)).divideScalar(dt).toArray():new V().toArray(),
        spin:last?angular(new Q(...last.orientation),q,dt).toArray():new V().toArray()}
    })
  }
  function dispose(){for(const remove of cleanup.reverse())remove();cleanup=[];handles=[]}
  // Stage all registrations before replacing a live island. The animal collision
  // group never collides with itself, including during the generation swap.
  function install(dynamic:boolean,next=sample()){
    const staged:(()=>void)[]=[],ids:Handle[]=[],relative:Q[]=[]
    const key=owner+'/'+(++version)
    try{
      if(next.length!==parts.length)throw Error('Incomplete island')
      for(const [i,f] of next.entries()){
        const part=parts[i]
        if(f.name!==part.name||![...f.position,...f.orientation,...f.velocity,...f.spin].every(Number.isFinite)||
          Math.abs(Math.hypot(...f.orientation)-1)>1e-5)throw Error('Invalid frame')
        const r=physics.registerBody({...f,owner:key,id:f.name,level,mode:dynamic?'awake':'driven',
          material:'flesh',mass:part.mass,group:'animal',accepts:groups,resistance:15,
          parts:[{id:f.name,shape:part.shape,orientation:part.axis.toArray()}]})
        if(!r.ok)throw Error(r.reason)
        ids.push(r.handle);staged.push(r.remove)
      }
      if(dynamic)for(let i=1;i<parts.length;i++){
        const {parent,offset,limit}=parts[i],a=next[parent],b=next[i]
        const anchor=new V(...b.position).sub(offset.clone().applyQuaternion(new Q(...b.orientation)))
        if(i===1)anchor.lerp(new V(...a.position),.5)
        const hinge=i>=3&&(i-3)%3!==0
        const axis=new V(1,0,0).applyQuaternion(root.quaternion).applyQuaternion(new Q(...a.orientation).invert())
        relative[i]=new Q(...a.orientation).invert().multiply(new Q(...b.orientation))
        const j=physics.joint({id:key+'/'+i,a:ids[parent],b:ids[i],kind:hinge?'hinge':'ball',
          anchorA:local(anchor,a).toArray(),anchorB:local(anchor,b).toArray(),axis:axis.toArray(),min:-limit,max:limit,collide:false})
        if(!j.ok)throw Error(j.reason)
        staged.push(j.remove)
      }
    }catch(e){for(const remove of staged.reverse())remove();throw e}
    dispose();handles=ids;cleanup=staged;frames=next;rests=relative;free=dynamic
  }
  function drive(){
    if(free)return
    const next=sample()
    for(const [i,h] of handles.entries()){
      const drive=physics.drive(h,frames[i],next[i],(physics.tick+1)*dt)
      // Commands may be replaced at the same boundary before the next solve.
      if(!drive.ok&&drive.reason!=='invalid drive')throw Error(drive.reason)
    }
    frames=next
  }
  function fit(next:Frame[]){
    const hip=parts[0],q=new Q(...next[0].orientation)
    const at=new V(...next[0].position).sub(hip.offset.clone().applyQuaternion(q))
    root.position.copy(at).sub(hip.node.position.clone().applyQuaternion(root.quaternion))
    hip.node.position.copy(hip.node.parent!.worldToLocal(at))
    // The spine and neck are present in the skin but have no independent
    // collision bodies. Aim each chain at its solved child without stretching.
    for(const [i,{node,offset}] of parts.entries()){
      const solved=new Q(...next[i].orientation)
      if(i===1||i===2){
        const pivot=bone(i===1?'spine':'neck0'),start=pos(pivot)
        const to=new V(...next[i].position).sub(offset.clone().applyQuaternion(solved)).sub(start)
        const from=pos(node).sub(start)
        if(from.lengthSq()>1e-10&&to.lengthSq()>1e-10){
          const turn=new Q().setFromUnitVectors(from.normalize(),to.normalize())
          pivot.quaternion.copy(rot(pivot.parent!).invert().multiply(turn).multiply(rot(pivot))).normalize()
        }
      }
      node.quaternion.copy(rot(node.parent!).invert().multiply(solved)).normalize()
    }
  }
  function solve(){
    const states=handles.map(h=>physics.read(h)!)
    frames=states.map(({position,orientation,velocity,spin},i)=>({name:parts[i].name,position,orientation:orientation!,velocity,spin}))
    fit(frames)
    const ground=states.find(s=>s.support&&s.support.normal[1]>.86)?.support
    const resting=ground&&states.every(s=>new V(...s.velocity).distanceTo(new V(...ground.velocity))<.15&&Math.hypot(...s.spin)<2.5)
    for(const [i,s] of states.entries()){
      if(s.mode==='sleeping')continue
      const q=new Q(...s.orientation!),w=new V(...s.spin)
      const inertia=(v:V)=>v.applyQuaternion(q.clone().invert()).applyMatrix3(new Matrix3().fromArray(s.inertia)).applyQuaternion(q)
      // Resist residual spin most strongly after the trunk has come to rest.
      const damping=ground&&Math.hypot(...states[1].velocity)<.35?55:2
      if(resting&&w.lengthSq()>1e-8){
        // A bounded opposing impulse couple damps chatter at resting joints.
        // The two impulses have no net linear component.
        const impulse=inertia(w.clone().multiplyScalar(-.85)).clampLength(0,80*s.mass*dt)
        const axis=impulse.clone().normalize()
        const lever=new V(Math.abs(axis.x)<.9?1:0,Math.abs(axis.x)<.9?0:1,0).cross(axis).normalize().multiplyScalar(.05*H)
        const j=impulse.cross(lever).divideScalar(2*lever.lengthSq())
        for(const sign of [-1,1])physics.impulseAt(handles[i],new V(...s.position).addScaledVector(lever,sign).toArray(),j.clone().multiplyScalar(sign).toArray())
        frames[i].spin=physics.read(handles[i])!.spin
      }else physics.torque(handles[i],inertia(w.clone().multiplyScalar(-damping)).clampLength(0,80*s.mass).toArray())
      if(damping>2&&s.velocity.some(v=>Math.abs(v)>.001))physics.forceAt(handles[i],s.position,new V(...ground!.velocity).sub(new V(...s.velocity)).multiplyScalar(20*s.mass).toArray())
      if(damping>2||i===0||i>=3&&(i-3)%3!==0)continue
      const {parent,limit}=parts[i],a=states[parent]
      const delta=angular(new Q(...a.orientation!).multiply(rests[i]),q,1)
      const axis=up.clone().applyQuaternion(q),twist=axis.dot(delta)
      const excess=delta.clone().addScaledVector(axis,-twist)
      excess.sub(excess.clone().clampLength(0,limit)).addScaledVector(axis,twist-Math.max(-30*rad,Math.min(30*rad,twist)))
      if(excess.lengthSq()<1e-10)continue
      const n=excess.clone().normalize(),speed=Math.max(0,w.sub(new V(...a.spin)).dot(n))
      const torque=inertia(excess.divideScalar(dt).addScaledVector(n,speed).multiplyScalar(-.035/dt)).clampLength(0,80*Math.min(a.mass,s.mass))
      physics.torque(handles[i],torque.toArray());physics.torque(handles[parent],torque.negate().toArray())
    }
    const quiet=!!resting&&frames.every(f=>Math.hypot(...f.spin)<.4)
    return {quiet,ground}
  }
  return {install,drive,dispose,solve,fit,frames:()=>frames,handles:()=>handles,
    suspended:()=>handles.some(h=>physics.location(h)?.suspended),
    impulse(i:number,j:Vec,at=frames[i].position){return physics.impulseAt(handles[i],at,j)}}
}
