import {Matrix4,Quaternion,SkinnedMesh,Vector3} from 'three'
import type {Person,Pose} from '../../people.ts'
import {lerp,smooth} from '../../geo.ts'
import type {PlayerController} from '../player-controller/controller.ts'
import type {JumpFlight} from './flight.ts'
import {duration,type Response} from './landing.ts'

const deg=Math.PI/180
const bend={soft:[35,8],crouch:[80,22],hard:[100,32],injury:[100,32]}
const xAxis=new Vector3(1,0,0),zAxis=new Vector3(0,0,1)
const pitch=(a:number)=>new Quaternion().setFromAxisAngle(xAxis,a*deg)

// The reception track is local to the existing student. Keep the fitted
// ankle frames and solve both chains again from the compressed pelvis.
function compress(actor:Person,kind:keyof typeof bend,t:number,leg?:Response['leg']){
  const b=actor.bones,peak=kind==='soft'?.1:.2
  const [knee,trunk]=bend[kind]
  const load=smooth(0,peak,t),release=1-smooth(peak,duration[kind],t)
  const flex=lerp(25,knee,load)
  const hip=.108+.834*Math.cos((flex*deg+.072)/2)
  b.Hips.position.y=lerp(b.Hips.position.y,hip,release)
  b.Spine.quaternion.slerp(pitch(-lerp(6,trunk,load)),release)
  for(const side of ['L','R']){
    b['Thigh'+side].quaternion.slerp(pitch(flex/2),release)
    b['Shin'+side].quaternion.slerp(pitch(-flex),release)
    b['Foot'+side].quaternion.slerp(pitch(flex/2),release)
    if(kind==='hard'||kind==='injury'){
      b['Arm'+side].quaternion.slerp(pitch(26),load*release)
      b['Fore'+side].quaternion.slerp(pitch(39),load*release)
    }
  }
  // Shift onto the sound leg before solving the planted ankles. The
  // stance is symmetric again at the first unrestricted stride.
  if(kind==='injury')b.Hips.position.x+=(leg==='rightLeg'?-.065:.065)*load*release
  actor.feet.refit(actor)
}

// Project the skinned vertices onto just two axes. Build the two rows of
// each bone matrix once instead of allocating vectors per vertex. This
// includes flexible seams, the boot soles, hair and the pack at every key.
function outline(mesh:SkinnedMesh){
  const {position,skinIndex,skinWeight}=mesh.geometry.attributes
  const {bones,boneInverses}=mesh.skeleton
  const rows=new Float64Array(bones.length*8)
  const frame=new Matrix4(),transform=new Matrix4()
  return (origin:Vector3,normal:Vector3,forward:Vector3)=>{
    frame.multiplyMatrices(mesh.matrixWorld,mesh.bindMatrixInverse)
    for(let i=0;i<bones.length;i++){
      transform.multiplyMatrices(frame,bones[i].matrixWorld).multiply(boneInverses[i]).multiply(mesh.bindMatrix)
      const m=transform.elements
      for(let k=0;k<4;k++){
        const a=m[k*4],b=m[k*4+1],c=m[k*4+2]
        rows[i*8+k]=normal.x*a+normal.y*b+normal.z*c
        rows[i*8+k+4]=forward.x*a+forward.y*b+forward.z*c
      }
      rows[i*8+3]-=normal.dot(origin);rows[i*8+7]-=forward.dot(origin)
    }
    let low=Infinity,near=Infinity,far=-Infinity
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
      let height=0,distance=0
      for(let j=0;j<4;j++){
        const w=skinWeight.getComponent(i,j)
        if(!w)continue
        const b=8*skinIndex.getComponent(i,j)
        height+=w*(rows[b]*x+rows[b+1]*y+rows[b+2]*z+rows[b+3])
        distance+=w*(rows[b+4]*x+rows[b+5]*y+rows[b+6]*z+rows[b+7])
      }
      low=Math.min(low,height);near=Math.min(near,distance);far=Math.max(far,distance)
    }
    return {low,near,far}
  }
}

export function rollKey(t:number){
  const a=smooth(0,.2,t),b=smooth(.2,.5,t),c=smooth(.5,.8,t),d=smooth(.8,1,t)
  const key=(start:number,fold:number,shoulder:number,hip:number,end:number)=>
    start*(1-a)+fold*(a-b)+shoulder*(b-c)+hip*(c-d)+end*d
  return {angle:key(0,45,135,270,360),bank:key(0,0,25,-14,0),
    thigh:key(12.5,105,94,114,70)-57.5*smooth(.93,1,t),knee:25+95*(a-smooth(.91,1,t)),
    foot:key(12.5,60,16,0,12.5),
    spine:key(-6,-13,-56,-48,-6),chest:key(0,-18,-54,-37,0),
    arm:key(0,44,50,33,0)+84*(smooth(.24,.36,t)-smooth(.407,.515,t)),
    elbow:90*(a-d),chin:-20*(a-d),release:smooth(.94,1,t)}
}

function tuck(actor:Person,t:number,blend:number){
  const b=actor.bones,k=rollKey(t)
  // Always turn forward. A single slerp from 0 to 360 would stand still.
  const q=pitch(-k.angle).premultiply(new Quaternion().setFromAxisAngle(zAxis,k.bank*deg))
  const w=(1-k.release)*blend
  b.Hips.quaternion.slerp(q,blend)
  b.Spine.quaternion.slerp(pitch(k.spine),w)
  b.Chest.quaternion.slerp(pitch(k.chest),w)
  b.Head.quaternion.slerp(pitch(k.chin),w)
  for(const side of ['L','R']){
    b['Thigh'+side].quaternion.slerp(pitch(k.thigh),w)
    b['Shin'+side].quaternion.slerp(pitch(-k.knee),w)
    b['Foot'+side].quaternion.slerp(pitch(k.foot),w)
    b['Arm'+side].quaternion.slerp(pitch(k.arm),w)
    b['Fore'+side].quaternion.slerp(pitch(k.elbow),w)
  }
  return w
}

export function reception(actor:Person,service:JumpFlight,controller:PlayerController){
  const samples:ReturnType<typeof outline>[]=[]
  actor.model.traverse(o=>{if(o instanceof SkinnedMesh)samples.push(outline(o))})
  const up=new Vector3(),forward=new Vector3()
  function roll(p:Pose,r:Readonly<Response>){
    const age=(r.interrupted??p.elapsed)-r.start
    const stop=r.interrupted===undefined?0:p.elapsed-r.interrupted
    if(stop>0)compress(actor,'crouch',stop)
    if(stop>=.2)return
    const w=tuck(actor,age,1-smooth(0,.2,stop))
    actor.feet.reset()
    for(const shade of actor.shadow)shade.visible=false
    actor.group.updateWorldMatrix(true,true)
    actor.group.updateMatrixWorld(true)
    const normal=controller.readMotion().normal
    up.set(0,1,0)
    if(normal)up.fromArray(normal)
    let low=Infinity,near=Infinity,far=-Infinity
    forward.set(0,0,-1).applyQuaternion(actor.group.quaternion)
    for(const sample of samples){
      const box=sample(actor.group.position,up,forward)
      low=Math.min(low,box.low);near=Math.min(near,box.near);far=Math.max(far,box.far)
    }
    if(!Number.isFinite(low))return
    const shift=(near+far)*.5*smooth(0,.2,age)*w
    actor.bones.Hips.position.z+=shift/actor.group.scale.z
    actor.bones.Hips.position.y+=(.001-low+shift*forward.dot(up))/(actor.group.scale.y*up.y)
  }
  const pose=(p:Pose)=>{
    const r=service.reception
    if(!r||actor.body?.controlled)return
    if(r.outcome==='roll')roll(p,r)
    else compress(actor,r.outcome,p.elapsed-r.start,r.leg)
  }
  return ()=>service.reception?pose:undefined
}
