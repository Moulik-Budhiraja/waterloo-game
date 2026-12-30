import {Matrix4,Quaternion,Vector3,type Bone} from 'three'
import {stepTop,stepWalk} from '../../arts-steps.ts'
import type {Physics,Walker} from '../../physics.ts'
import type {Person} from '../../people.ts'
import type {PhysicsService,Pose} from '../physics-and-ragdoll/service.ts'
import type {Support} from '../character-animation/feet.ts'
import {sides,sole,type Side} from '../character-animation/rig.ts'
import {reach} from '../character-animation/feet.ts'
import {cast,solid} from './cast.ts'
import {artsSide,steep,walkable,type Floor} from './support.ts'

const identity=new Matrix4()
export function stoneAt(x:number,z:number){
  const side=artsSide(x,z)
  if(side&&side.d<=0)return side.top
  return stepTop(x,z)??stepWalk(x,z)
}

// The gait owns the bones. Supply independent, level-aware heel, ball
// and toe samples in place of the chase ramp while crossing a riser.
export class SoleSupport {
  private support?:Support
  private actor:Person
  constructor(actor:Person){this.actor=actor}
  clear(){
    const feet=this.actor.feet
    if(this.support&&feet.support===this.support){
      feet.support=undefined;feet.reset()
    }
    this.support=undefined
  }
  prepare(p:Walker&{fitSoles?:()=>void},phys:Physics,service:PhysicsService,q?:Floor,shown?:Pose){
    p.fitSoles=undefined
    const feet=this.actor.feet
    if(!p.grounded||!q||feet.support&&feet.support!==this.support){this.clear();return}
    const stone=q.stone!==undefined||q.flight&&stepWalk(p.x,p.z)!==undefined
    const {x,y,z}=p
    let ceiling=Math.min(phys.roof?.(x,z,y)??Infinity,phys.soffit?.(x,z,y)??Infinity)
    if(q.hit||q.edge){
      const crown=cast(service,[x,y+1.4,z],[x,y+1.68,z],solid,{kind:'sphere',radius:.29})
        .find(h=>h.normal[1]<-.01)
      if(crown)ceiling=Math.min(ceiling,crown.point[1])
    }
    if(!stone&&!q.hit&&!q.edge&&q.normal[1]>.9999&&ceiling-y>1.94){this.clear();return}
    const sliding=steep(q)
    if(sliding||!this.support||!feet.gait&&!p.moving&&feet.moving)feet.reset()
    const level=String(phys.upper??q.hit?.level??0)
    const body=q.hit&&service.read(q.hit.body)
    const revision=body?.revision??phys.plan.terrain.surfaces?.revision??0
    // Foot locks live in the same local frame as the rider. Reusing
    // world space here plants both shoes on the street under a bus.
    const display=shown??body
    const deck=display&&body&&body.mode!=='static'?new Matrix4().makeRotationFromQuaternion(
      new Quaternion().fromArray(display.orientation!)).setPosition(...display.position):undefined
    const toSolved=shown&&body&&deck?new Matrix4().makeRotationFromQuaternion(
      new Quaternion().fromArray(body.orientation!)).setPosition(...body.position).multiply(deck.clone().invert()):undefined
    const toDisplay=toSolved?.clone().invert()
    p.fitSoles=()=>{
      if(ceiling-y<1.94)this.fitCrown(ceiling)
      this.finish(!p.moving&&stone)
    }
    this.support=feet.support={probe:(x,z)=>{
      let height=stone?stoneAt(x,z):undefined,normal:Vector3|undefined,part='steps',frame=identity
      if(height!==undefined)normal=new Vector3(0,1,0)
      else{
        const ray=(h:number)=>new Vector3(x,p.y+h,z).applyMatrix4(toSolved??identity).toArray()
        const carried=toSolved&&service.ray(ray(.25),ray(-.25),{...solid,test:b=>b===q.hit?.body})[0]
        const face=carried??service.ray([x,p.y+.25,z],[x,p.y-.25,z],{...solid,
          test:(b,id)=>b.owner!=='world'||id==='room'||q.terrain&&b.id.startsWith('terrain/')})[0]
        if(face){
          normal=new Vector3().fromArray(face.normal)
          if(carried&&toDisplay)normal.transformDirection(toDisplay)
          if(!walkable(normal.y)&&!sliding)return
          if(deck&&face.body===q.hit?.body)frame=deck
          height=carried&&toDisplay?new Vector3(...face.point).applyMatrix4(toDisplay).y:face.point[1];part=face.part
        }else{
          height=phys.height(x,z);part='plan'
        }
      }
      if(Math.abs(height-p.y)>.25)return
      return {height,normal,part,revision,level,frame}
    }}
  }

  // The stand-alone hair reaches 0.324 m above Head. Reserve room
  // for the additional 35 mm seen in the live animated pose.
  // Bend under a low passing header and refit to the original ankles.
  // Keep the collision root, gaze camera and support locks unchanged.
  private fitCrown(ceiling:number){
    const actor=this.actor,{bones:b}=actor,scale=actor.group.scale.y
    const excess=()=>b.Head.getWorldPosition(new Vector3()).y+.37*scale-ceiling
    const amount=Math.min(1,excess()/.12)
    if(amount<=0)return
    const anchors=sides.map(side=>{
      const foot=b['Foot'+side]
      return {side,at:foot.getWorldPosition(new Vector3()),pose:foot.getWorldQuaternion(new Quaternion())}
    })
    b.Spine.rotation.x-=.38*amount
    b.Head.rotation.x-=.08*amount
    const drop=Math.min(Math.max(0,b.Hips.position.y-(.948-.13)),Math.max(0,excess()/scale))
    b.Hips.position.y-=drop
    for(const {side,at,pose} of anchors)place(actor,side,at,pose)
  }

  // The standard gait may cross a second nosing while rolling heel to
  // ball or during a swing. Validate the final bone transforms, after IK,
  // without changing the capsule, advancing phase or sampling twice.
  private finish(rest:boolean){
    if(!this.support)return
    const {actor}=this,{feet,bones}=actor
    const scale=actor.group.scale.y
    for(const [i,side] of sides.entries()){
      const foot=bones['Foot'+side],pose=foot.getWorldQuaternion(new Quaternion())
      const offsets=sole.map(z=>new Vector3(i?.004:-.004,-.094,z).multiplyScalar(scale).applyQuaternion(pose))
      const ankle=foot.getWorldPosition(new Vector3()),lock=feet.locks[side]
      const gaps=(at:Vector3)=>{
        let min=Infinity,max=-Infinity
        for(const v of offsets){
          const point=v.clone().add(at),hit=this.support!.probe(point.x,point.z,side)
          if(hit){
            min=Math.min(min,point.y-hit.height)
            max=Math.max(max,point.y-hit.height)
          }
        }
        return {min,max}
      }
      const {min:clearance,max}=gaps(ankle)
      if(lock){
        const pivot=offsets[lock.pivot],point=ankle.clone().add(pivot)
        const frame=this.support.probe(point.x,point.z,side)?.frame??identity
        const target=lock.point.clone().applyMatrix4(frame)
        if(point.distanceTo(target)<=.005&&clearance>=-.002&&(!rest||max<=.002))continue
        // A step under the other end of the shoe made the old pivot
        // unreachable. Seek the closest clear plant on the same stone.
        // At rest fit the whole shoe to the closest reachable tread.
        const preferred=target.sub(pivot)
        let planted=false
        for(let j=0;j<=30&&!planted;j++)for(const sign of [-1,1]){
          const at=preferred.clone().addScaledVector(lock.heading,sign*j*.01)
          const next=at.clone().add(pivot),hit=this.support.probe(next.x,next.z,side)
          if(!hit||!rest&&Math.abs(hit.height-next.y)>.002)continue
          if(rest){at.y+=hit.height-next.y;next.y=hit.height}
          const span=gaps(at)
          if(span.min<-.002||rest&&span.max>.002)continue
          if(!place(actor,side,at,pose))continue
          feet.locks[side]={...lock,point:next.applyMatrix4(hit.frame.clone().invert())}
          planted=true;break
        }
        if(planted)continue
        feet.locks[side]=undefined
      }
      if(clearance<.015)place(actor,side,ankle.clone().add(new Vector3(0,.015-clearance,0)),pose)
    }
  }
}

function place(actor:Person,side:Side,target:Vector3,pose:Quaternion){
  const bones=actor.bones,thigh=bones['Thigh'+side],shin=bones['Shin'+side],foot=bones['Foot'+side]
  const hip=thigh.getWorldPosition(new Vector3()),axis=target.clone().sub(hip)
  const scale=actor.group.scale.y,a=shin.position.length()*scale,b=foot.position.length()*scale
  const d=axis.length()
  if(Math.abs(reach(a,b,d).distance-d)>1e-6)return false
  axis.normalize()
  const pole=shin.getWorldPosition(new Vector3()).sub(hip).projectOnPlane(axis)
  if(pole.lengthSq()<1e-10)pole.set(0,0,-1).applyQuaternion(actor.group.quaternion).projectOnPlane(axis)
  const along=(a*a+d*d-b*b)/(2*d)
  const knee=pole.normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-along*along))).addScaledVector(axis,along)
  function align(bone:Bone,end:Bone,direction:Vector3){
    const local=bone.parent!.getWorldQuaternion(new Quaternion()).invert()
    bone.quaternion.setFromUnitVectors(end.position.clone().normalize(),direction.normalize().applyQuaternion(local))
  }
  align(thigh,shin,knee.clone())
  align(shin,foot,axis.multiplyScalar(d).sub(knee))
  foot.quaternion.copy(shin.getWorldQuaternion(new Quaternion()).invert().multiply(pose))
  return true
}
