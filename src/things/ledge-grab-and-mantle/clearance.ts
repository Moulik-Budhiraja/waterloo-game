import {Box3,Bone,Group,Object3D,Vector3} from 'three'
import type {Person} from '../../people.ts'
import {Walker} from '../../physics.ts'
import type {PhysicsService,Vec} from '../physics-and-ragdoll/service.ts'
import {advanceStroke,poseStroke,type Stroke} from './stroke.ts'

// A transform-only copy of the joint chains. Never write a speculative
// pose to the visible student or advance the animation owner's history.
export function clearance(actor:Person,service:PhysicsService){
  const group=new Group(),bones:Person['bones']={}
  const nodes=new Map<Object3D,Object3D>([[actor.group,group]])
  function joint(o:Object3D):Object3D{
    const existing=nodes.get(o)
    if(existing)return existing
    const copy=o instanceof Bone?new Bone():new Object3D()
    copy.position.copy(o.position);copy.scale.copy(o.scale);copy.quaternion.copy(o.quaternion)
    nodes.set(o,copy)
    joint(o.parent!).add(copy)
    return copy
  }
  for(const [name,b] of Object.entries(actor.bones))bones[name]=joint(b) as Bone
  const rig={group,bones} as Person
  const filter={actors:true,sensors:false,test:(b:{id:string,owner:string})=>b.id!=='player'||!b.owner.startsWith('rig/')}
  return (s:Stroke)=>{
    const {feet:[x,y,z]}=s.request!,[tx,ty,tz]=s.face.stand!
    const p=new Walker()
    p.mantle={start:0,x,y,z,tx,ty,tz,stroke:s}
    const poses=[] as {t:number,points:Vec[]}[]
    for(const t of [.1,.15,.2,.235,.26,.31,.39,.47,.519]){
      p.elapsed=t
      advanceStroke(p,t)
      group.position.set(p.x,p.y,p.z);group.rotation.y=p.heading
      poseStroke(rig,p,s)
      group.updateMatrixWorld(true)
      if(t<=.2)for(const [i,name] of ['HandL','HandR'].entries()){
        const wrist=bones[name].getWorldPosition(new Vector3())
        const target=new Vector3(...s.face.hands![i]).add(new Vector3(i?-.002:.002,.04,.084).applyQuaternion(group.quaternion))
        if(wrist.distanceTo(target)>.009)return
      }
      poses.push({t,points:['Head','ForeL','ForeR','Chest'].map((name,i)=>
        bones[name].localToWorld(new Vector3(0,i===0?.075:0,i===3?.16:0)).toArray())})
    }
    // Each linear sphere sweep lies inside the union bound of its
    // endpoints. Keep ascent and crossing separate so the empty corner
    // between them does not include the lip. A broad hit still runs all
    // remaining narrow sweeps, including the interval across the split.
    const radii=[.115,.06,.06,.15]
    function envelope(start:number,end:number){
      const box=new Box3()
      for(let i=Math.max(0,start-1);i<end;i++){
        poses[i].points.forEach((p,k)=>{
          const v=new Vector3(...p)
          box.expandByPoint(v.clone().addScalar(radii[k]))
          box.expandByPoint(v.addScalar(-radii[k]))
        })
      }
      return {start,end,shape:{kind:'box' as const,half:box.getSize(new Vector3()).multiplyScalar(.5).toArray()},
        pose:{position:box.getCenter(new Vector3()).toArray()}}
    }
    const groups=[envelope(0,6),envelope(6,poses.length)]
    return (elapsed:number)=>{
      for(const {start,end,shape,pose} of groups){
        if(poses[end-1].t<elapsed||!service.overlap(shape,pose,filter).length)continue
        for(let i=start;i<end;i++){
          const {t,points}=poses[i]
          if(t<elapsed)continue
          for(const [k,position] of points.entries()){
            const sphere={kind:'sphere' as const,radius:radii[k]}
            const hit=i?service.sweep(sphere,{position:poses[i-1].points[k]},{position},filter):
              service.overlap(sphere,{position},filter)
            if(hit.length)return false
          }
        }
      }
      return true
    }
  }
}
