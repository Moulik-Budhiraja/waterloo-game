import {Vector3 as V} from 'three'
import {sampleBody,subscribeBody} from '../character-animation/rig.ts'
import {recover} from '../character-animation/transfer.ts'
import type {Context} from '../feature-modules/index.ts'
import {Anatomy,localPose} from './anatomy.ts'
import {Body} from './body.ts'
import {Space} from './space.ts'
import {Solver} from './solver.ts'
import type {Body as Binding} from '../character-animation/rig.ts'
import {ground,prone} from './rise.ts'
import {check} from './shapes.ts'
import type {PhysicsService} from './service.ts'

// Pre-roll on a detached copy of the plate so the fixture is at rest
// before the measured clock starts. No scripted support or owner events.
export function settledPose(h:Binding,up:boolean,p:V){
  const site={p,heading:up?Math.PI:0,feet:[0,0] as [number,number],
    support:{owner:'lab',id:'plate',generation:0},normal:new V(0,1,0),velocity:new V()}
  const local=prone(h,localPose(h,sampleBody(h,0)),site,up)
  h.root!.position.copy(p);h.root!.quaternion.copy(local.Actor.q)
  const apply=(l:typeof local)=>{
    for(const [name,b] of Object.entries(h.bones)){
      b.position.copy(l[name].p);b.quaternion.copy(l[name].q);b.scale.copy(l[name].s)
    }
  }
  apply(local)
  const pose=sampleBody(h,0),rig=new Anatomy(h,'test',pose)
  const space=new Space(()=>[]),solver=new Solver(space)
  const slab=new Body({owner:'lab',id:'plate',mode:'static',position:[p.x,p.y-.05,p.z],
    parts:[{id:'plate',shape:{kind:'box',half:[5,.05,9]}}]},1)
  space.bodies.set(slab.key,slab)
  rig.release(pose,Object.fromEntries(Object.keys(pose).map(n=>[n,{linear:[0,0,0],angular:[0,0,0]}])))
  for(const b of rig.list)space.bodies.set(b.key,b)
  for(const j of rig.joints)space.joints.set(j.def.id,j)
  for(let i=0;i<180;i++){
    solver.step();solver.events.length=0;rig.align()
    if(rig.list.every(b=>b.mode==='sleeping'))break
  }
  const settled=localPose(h,rig.solved())
  // Centre the settled pelvis over the prescribed spot.
  const hips=rig.root('Hips')
  h.root!.position.copy(settled.Actor.p).add(new V(p.x-hips.x,0,p.z-hips.z))
  apply(settled)
  h.history.length=0;sampleBody(h,0)
}
export function fallLab(ctx:Context,s:PhysicsService,origin:V){
  const {player:p,avatar,physics,city,controls}=ctx,cam=city.cam,h=avatar.body!
  let active=false,oldToken:NonNullable<NonNullable<typeof s.falls>['player']>['token']|undefined
  const markers:{type:string,time:number,token?:string}[]=[]
  const off=subscribeBody(h,({type,time,token})=>markers.push({type,time,token}))
  const riding=physics.riding
  return {
    markers,
    get active(){return active},
    // A bound locomotion replay resumes the production input path on
    // recovery. Detached physics replays retain their standalone Walker.
    handback(){check(!s.falls?.player,'still physical');active=false;cam.tick(0,p,physics,true)},
    stand(){
      active=true
      controls.clear()
      avatar.pose(p,()=>p.y)
      sampleBody(h,p.elapsed)
      check(s.bindRig(avatar),'missing player')
    },
    hit(amount:number){
      active=true
      const b=s.bindRig(avatar)
      check(b,'missing player')
      return s.knockDown(b,[amount,0,0])
    },
    pose(){return s.pose(h)},
    settle(up:boolean){
      active=true
      const floor=ground(s,origin.clone().add(new V(0,.4,-3)))
      check(floor,'missing plate')
      const {x,y,z}=floor.p
      p.teleport(x,y,z,up?Math.PI:0)
      avatar.pose(p,()=>y)
      settledPose(h,up,floor.p)
      check(s.bindRig(avatar)&&s.knockDown(h,undefined,true),'missing rig')
      oldToken=s.falls!.player!.token
      cam.tick(0,p,physics,true)
    },
    stale(){return !!oldToken&&recover(oldToken,5)===1},
    drop(height:number,exact=false,ride=false){
      active=true
      physics.riding=ride
      p.teleport(origin.x,origin.y+height,origin.z,0)
      p.grounded=false
      if(exact){p.vy=-7+15.8/120;p.y=origin.y+7/120-1e-8}
      avatar.pose(p,()=>origin.y)
      sampleBody(h,0)
    },
    move(seconds:number){
      if(!active)return
      const input=controls.tick(seconds,cam)
      if(s.falls!.input(input,cam.yaw))return
      const now=p.elapsed
      p.elapsed-=seconds
      const n=Math.ceil(seconds*120)
      for(let i=0;i<n&&!s.falls!.player;i++)p.tick(seconds/n,input,cam.yaw,physics)
      p.elapsed=now
      if(!s.falls!.player){avatar.pose(p,(x,z)=>physics.height(x,z));sampleBody(h,now)}
    },
    finish(seconds:number){if(active)cam.tick(seconds,p,physics)},
    clear(){off();physics.riding=riding}
  }
}
