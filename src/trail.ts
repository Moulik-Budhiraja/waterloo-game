import {Group,Object3D,Vector3 as V,Quaternion,Mesh,SkinnedMesh} from 'three'
import {Person} from './people.ts'

const start=-28.84,end=60.88, yaw=Math.atan2(-26.719,-32.237)
const smooth=(x:number)=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function schedule(day:number){
  let seed=day|0
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  return Array.from({length:12},(_,h)=>{
    const pair=Math.floor(rand()*19)
    return Array.from({length:19},(_,i)=>({
      second:(7+h)*3600+180*i+Math.floor(rand()*90),
      pair:i===pair, direction:i===pair||i%2===0?1:-1
    }))
  }).flat()
}

// Two-link solve in parent coordinates, preserving the measured bind lengths.
function reach(a:Object3D,b:Object3D,c:Object3D,target:V,pole:V,rotation:Quaternion){
  const parent=a.parent!
  const d=parent.worldToLocal(target).sub(a.position)
  const n=d.length(), l=b.position.length(), r=c.position.length()
  d.normalize()
  const along=(l*l-r*r+n*n)/(2*n)
  pole.applyQuaternion(parent.getWorldQuaternion(new Quaternion()).invert())
  pole.addScaledVector(d,-pole.dot(d)).normalize()
  const joint=pole.multiplyScalar(Math.sqrt(Math.max(0,l*l-along*along))).addScaledVector(d,along)
  a.quaternion.setFromUnitVectors(b.position.clone().normalize(),joint.clone().normalize())
  b.quaternion.setFromUnitVectors(c.position.clone().normalize(),
    d.multiplyScalar(n).sub(joint).normalize().applyQuaternion(a.quaternion.clone().invert()))
  c.quaternion.copy(b.getWorldQuaternion(new Quaternion()).invert()).multiply(rotation)
}

export class Rider {
  root=new Group()
  bike:Object3D
  person:Person
  distance=0
  constructor(model:Object3D,asset:Object3D,palette:number){
    const p=this.person=new Person(model,palette)
    p.footShade.visible=false
    p.shadow.forEach(s=>s.visible=false)
    p.model.traverse(o=>o.castShadow=true)
    this.bike=asset.clone()
    this.bike.traverse(o=>{o.castShadow=o.receiveShadow=true})
    this.root.add(p.group,this.bike)
    const helmet=this.part('Helmet')
    p.bones.Head.add(helmet)
    helmet.position.set(0,.243,.035)
    helmet.scale.set(1.04,1.06,1.1)
  }
  part(name:string){return this.bike.getObjectByName(name)!}
  pose(s:number,lane:number,angle:number,steer:number,look:number,tap:number,dir:number,
       floor:(x:number,z:number)=>number){
    const g=this.root, b=this.person.bones
    g.position.set(779.761,0,264.319)
    g.rotation.set(0,yaw,0,'YXZ')
    g.translateZ(-s).translateX(lane*dir)
    g.rotation.y+=angle+(dir<0?Math.PI:0)
    const height=(z:number)=>{
      const v=g.localToWorld(new V(0,0,z))
      return floor(v.x,v.z)
    }
    const f=height(-.53),r=height(.53)
    g.position.y=(f+r)/2
    g.rotation.x=Math.atan2(f-r,1.06)
    g.position.y+=.34;g.translateY(-.34)
    const bars=this.part('Bars'),front=this.part('Front'),crank=this.part('Crank')
    steer=Math.max(-.21,Math.min(.21,steer))
    bars.rotation.y=steer
    front.rotation.set(-this.distance/.34,steer,0,'YXZ')
    this.part('Rear').rotation.x=-this.distance/.34
    crank.rotation.x=-this.distance/.79
    b.Hips.position.set(0,1.048,.135)
    b.Spine.rotation.x=-.43
    b.Head.rotation.set(.39,look,0)
    const q=g.getWorldQuaternion(new Quaternion())
    for(const side of [-1,1]){
      const k=side<0?'L':'R'
      const ankle=crank.localToWorld(new V(.12*side,.16*side,0))
      ankle.add(new V(0,.129,.064).applyQuaternion(q))
      reach(b['Thigh'+k],b['Shin'+k],b['Foot'+k],ankle,new V(0,0,-1).applyQuaternion(q),q)
      const grip=bars.localToWorld(new V(.241*side,.724,.07))
      const hand=bars.getWorldQuaternion(new Quaternion())
      hand.multiply(new Quaternion().setFromAxisAngle(new V(1,0,0),1.15+(side>0?.24*tap:0)))
      reach(b['Arm'+k],b['Fore'+k],b['Hand'+k],
        grip.sub(new V(0,-.073,0).applyQuaternion(hand)),new V(.35*side,-1,.5).applyQuaternion(q),hand)
    }
  }
  dispose(){
    this.root.removeFromParent()
    this.person.model.traverse(o=>{
      if(o instanceof SkinnedMesh)o.skeleton.dispose()
      if(o instanceof Mesh && o.material===this.person.material)o.geometry.dispose()
    })
    for(const shade of [this.person.footShade,...this.person.shadow])shade.geometry.dispose()
    this.person.material.dispose()
  }
}

export interface Conditions {
  openDryDaylight:boolean
  yieldBoth:boolean
  clearOpposing:boolean
  clearReturn:boolean
  reserve:()=>null|(()=>void)
  ring:(position:V)=>void|(()=>void)
  floor:(x:number,z:number)=>number
}
export class Ride {
  riders:Rider[]
  s=start
  lead=start+8-start*1.7/4.5
  phase='approach'
  speed=4.5
  leadSpeed=2.8
  release?:()=>void
  silence?:()=>void
  age=0
  lane=.95
  readonly dir:number
  constructor(scene:Object3D,model:Object3D,asset:Object3D,pair:boolean,dir=1){
    this.dir=dir
    this.riders=[new Rider(model,asset,5)]
    if(pair&&dir===1)this.riders.push(new Rider(model,asset,3))
    for(const r of this.riders){r.root.visible=false;scene.add(r.root)}
  }
  unlock(){this.release?.();this.release=undefined}
  dispose(){
    this.unlock();this.silence?.();this.silence=undefined
    this.riders.forEach(r=>r.dispose());this.riders=[];this.phase='done'
  }
  update(dt:number,c:Conditions){
    if(!this.riders.length)return
    if(!c.openDryDaylight||dt>.5||dt<0){this.dispose();return}
    if(dt>1/30){
      const steps=Math.ceil(dt*30)
      for(let i=0;i<steps;i++)this.update(dt/steps,c)
      return
    }
    const [fast,slow]=this.riders
    const clear=c.clearOpposing&&c.clearReturn&&!c.yieldBoth
    if(slow&&this.phase==='approach'&&this.s>=0){
      this.release=clear&&this.lead-this.s>=7&&this.lead-this.s<=8.1?c.reserve()??undefined:undefined
      this.phase=this.release?'check':'follow'
    }
    if(this.phase==='check'&&!clear){this.unlock();this.phase='follow'}
    const stop=c.yieldBoth||(this.phase==='pass'&&!clear)
    const adjust=(v:number,target:number)=>v+Math.max(-4*dt,Math.min(2*dt,target-v))
    if(this.phase==="follow")this.leadSpeed=adjust(this.leadSpeed,stop?0:2.8)
    this.speed=adjust(this.speed,stop?0:this.phase==='follow'?this.leadSpeed:4.5)
    if(this.phase!=="follow")this.leadSpeed=this.speed*2.8/4.5
    // Hold the reserved line if braking would take us into a blocked merge.
    if(stop&&this.phase==='pass'&&this.age+this.speed*dt/4.5>=6.5){
      this.speed=this.leadSpeed=0
    }
    const ds=this.speed*dt,old=this.lane
    this.s+=ds;this.lead+=this.leadSpeed*dt
    if(this.phase==='check'||this.phase==='pass'){
      this.age+=ds/4.5
      if(this.age>=1)this.phase='pass'
      const t=this.age
      this.lane=.95-1.9*smooth((t-1)/2)+1.9*smooth((t-6.5)/1.5)
      if(t>=8){this.unlock();this.phase='exit'}
    }
    const turn=(t:number,d:number)=>t>0&&t<d?6*(t/d)*(1-t/d)/d:0
    const angle=Math.atan(1.9*(turn(this.age-1,2)-turn(this.age-6.5,1.5))/4.5)
    const steer=Math.atan((angle-this.previousAngle)*1.06/Math.max(.001,ds))
    this.previousAngle=angle
    fast.distance+=Math.hypot(ds,this.lane-old)
    const t=this.age
    fast.pose(this.dir===1?this.s:start+end-this.s,this.lane,angle,steer,
      .86*Math.sin(Math.PI*Math.min(1,t/.7)),Math.max(0,1-Math.abs(t-.8)*7),this.dir,c.floor)
    fast.root.visible=this.s<end
    if(this.phase==='check'&&t>=.7&&!this.silence){
      this.silence=c.ring(fast.part('Bars').localToWorld(new V(.182,.753,.07)))||(()=>{})
    }
    if(slow){
      slow.distance+=this.leadSpeed*dt
      slow.root.visible=this.lead<end
      if(slow.root.visible)slow.pose(this.lead,.95,0,0,0,0,1,c.floor)
    }
    if(this.s>=end&&(!slow||this.lead>=end))this.dispose()
  }
  previousAngle=0
}

// Listener and source coordinates must share the same metre-space transform.
export function bell(ctx:AudioContext,out:AudioNode,point:V){
  const pan=ctx.createPanner(),gain=ctx.createGain(),tone=ctx.createOscillator()
  pan.positionX.value=point.x;pan.positionY.value=point.y;pan.positionZ.value=point.z
  pan.maxDistance=30;pan.refDistance=2
  const now=ctx.currentTime
  tone.frequency.value=1760
  gain.gain.setValueAtTime(.0001,now)
  gain.gain.exponentialRampToValueAtTime(.11,now+.004)
  gain.gain.exponentialRampToValueAtTime(.0001,now+.43)
  tone.connect(gain).connect(pan).connect(out)
  tone.onended=()=>{tone.disconnect();gain.disconnect();pan.disconnect()}
  tone.start(now);tone.stop(now+.45)
  return ()=>{pan.disconnect();tone.stop()}
}
