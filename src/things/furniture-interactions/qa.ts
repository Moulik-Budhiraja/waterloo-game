import {Mesh,Vector3} from 'three'
import {Life} from '../../life.ts'
import {Walker} from '../../physics.ts'
import {chases} from '../../camera.ts'
import {Person} from '../../people.ts'
import type {Context} from '../feature-modules/index.ts'
import type {setup} from './thing.ts'
import type {ActionPoint} from '../../actions.ts'
import {install} from './kit.ts'
import {reserve} from './support.ts'

export function fixture(ctx:Context,w:ReturnType<typeof setup>){
  const {player:p,physics,city,rooms,controls,scene,camera,avatar}=ctx
  const cam=chases.get(camera)!,life=city.life
  const trace:unknown[]=[]
  let baseTime=0,now=0,kit:Awaited<ReturnType<typeof install>>|undefined,point:ActionPoint|undefined
  let undo=()=>{},remove=()=>{},release=()=>{},resident=false
  let npc:Person|undefined,owner:ReturnType<typeof w.actor>|undefined
  const other=new Walker(),routine=new Life()
  const off=w.subscribe(e=>{if(!trace.length)baseTime=e.time-now;trace.push({...e,time:Math.round(e.time-baseTime)})})
  const current=()=>resident?other:p
  const action=()=>resident?owner!:w.player
  function reset(){
    w.player.cancel();owner?.cancel();life.reset();routine.reset()
    controls.clear();controls.reconcile?.()
    if(npc)npc.group.visible=false
    avatar.group.visible=true;resident=false
    release();remove();undo();kit?.dispose()
    kit=undefined;point=undefined;trace.length=now=0
  }
  async function stage(kind:'chair'|'sofa'|'bed'){
    const r=rooms.active!
    const q=kind==='chair'?life.offer(p,cam,rooms,physics.streetActivity!,ctx.people)?.point:
      r.activity.points.at(p.x,p.z)?.find(t=>t.repeat&&Math.hypot(t.x-p.x,t.z-p.z)<2.357)
    if(!q)throw Error('No host target')
    if(kind==='chair'){point=q;return}
    const a=p.heading,dx=kind==='bed'?0:.48
    cam.place(a,.53)
    kit=await install(w,scene,r,kind,p.x-.71*Math.sin(a)-dx*Math.cos(a),p.z-.71*Math.cos(a)+dx*Math.sin(a),a,ctx.signal)
    point=kit.parts[0]
    // Work on a disposable copy of the room batch. West TV uses one
    // interaction 414 mm in front of the wall set, shelf and receiver.
    const radius=q.radius,original=r.body!
    const mesh=r.group.children.find(m=>m instanceof Mesh&&m.geometry===original) as Mesh
    const copy=original.clone(),idx=copy.index!,positions=copy.getAttribute('position')
    const local=new Vector3(),c=Math.cos(a),s=Math.sin(a)
    mesh.updateWorldMatrix(true,false)
    const inBay=(x:number,z:number)=>Math.abs((x-q.x)*c-(z-q.z)*s)<1.05&&Math.abs((x-q.x)*s+(z-q.z)*c+.414)<.18
    const mask=new Set<number>()
    for(let i=0;i<positions.count;i++){
      local.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld)
      if(local.y>r.y+.62&&local.y<r.y+2.35&&inBay(local.x,local.z))mask.add(i)
    }
    for(let i=0;i<idx.count;i+=3){
      const first=idx.getX(i)
      if(mask.has(first)&&mask.has(idx.getX(i+1))&&mask.has(idx.getX(i+2))){
        idx.setX(i+1,first);idx.setX(i+2,first)
      }
    }
    mesh.geometry=copy
    const restore:(()=>void)[]=[]
    for(const list of r.barriers.grid.cells.values())for(let i=list.length-1;i>=0;i--){
      const b=list[i]
      if(b.partition?.d===.15&&inBay(...b.a)&&inBay(...b.b)){
        list.splice(i,1);restore.unshift(()=>{list.splice(i,0,b)})
      }
    }
    q.radius=-1
    undo=()=>{q.radius=radius;mesh.geometry=original;copy.dispose();for(const fn of restore)fn()}
  }
  function actor(){
    resident=true
    npc??=new Person(ctx.people.models[0],0).identify('resident','furniture-court')
    scene.add(npc.group);npc.group.visible=true;avatar.group.visible=false
    other.teleport(p.x,p.y,p.z,p.heading)
    owner=w.actor('resident',other,routine,npc,cam)
    p.teleport(p.x-3,p.y,p.z,p.heading)
  }
  function obstacle(where:string){
    remove()
    if(where==='open')return
    const q=point!,a=q.seat!,dx=.5*Math.cos(a),dz=-.5*Math.sin(a)
    const x=where==='return'?q.x+.932*Math.sin(a):q.x+.466*Math.sin(a)
    const z=where==='return'?q.z+.932*Math.cos(a):q.z+.466*Math.cos(a)
    const bounds=(where==='pane'?physics.sight:where==='slab'?physics.headers:
      where==='door'?physics.closure:physics.walls)??physics.walls
    const slab=where==='slab'
    const b=bounds.line([x-dx,z-dz],[x+dx,z+dz],slab?.12:.005,
      q.y+(slab?1.12:0),q.y+(slab?1.24:2))
    remove=()=>{for(const list of bounds.grid.cells.values()){
      const i=list.indexOf(b)
      if(i>=0)list.splice(i,1)
    }}
  }
  function fault(kind:string){
    if(kind==='busy'){
      const b=w.binding(w.places.get(point!)!)
      const t=reserve(w.api,b.id,'lie','resident','neighbour-'+performance.now(),{profile:'adult',minute:720,clear:true,level:true,reach:true,stance:true})
      if(!t)throw Error('Neighbour failed')
      release=()=>w.api.release(t,'done')
    }else{
      const t=action().read()!
      w.invalid.add(t.operation)
      kit?.dispose()
    }
  }
  function aim(){
    const q=point!,v=new Vector3(q.x,q.y+.616,q.z).project(camera)
    return [v.x,v.y]
  }
  function advanceTo(ms:number){
    while(now<ms){
      const dt=Math.min(ms-now,10)/1000
      now+=dt*1000
      const input=controls.tick(dt,cam)
      w.tick(dt)
      if(!action().step(dt,input))current().elapsed+=dt
      controls.reconcile?.()
    }
  }
  function record(){
    if(resident){
      npc!.pose(other,()=>other.y,true,routine.seat?'seated':'walk')
      avatar.group.visible=false
      cam.tick(0,other,physics,true,!!routine.seat)
    }else{
      cam.tick(0,p,physics,true,!!life.seat)
      life.pose(p,avatar,physics,cam)
    }
    action().draw()
    camera.updateMatrixWorld()
    const refresh=controls.arbitration?.present
    refresh?.(cam.yaw,true)
  }
  function snapshot(){
    const {x,y,z,grounded}=current()
    return {now,x,y,z,grounded,trace:[...trace],quilt:kit?.quilt&&kit.quilt.position.y+.282*kit.quilt.scale.y,seat:!!(resident?routine:life).seat,
      target:action().read()?.target,winner:w.arbitration.current().interact?.label,activity:controls.activity?.read().action}
  }
  function dispose(){reset();off();npc?.group.removeFromParent();npc?.releaseRig()}
  return {reset,actor,stage,aim,obstacle,fault,advanceTo,snapshot,record,dispose,supply:()=>false,
    request:()=>routine.seat?owner!.stand():owner!.begin(point!),
    measure:()=>life.offer(p,cam,rooms,physics.streetActivity!,ctx.people)?.label}
}
