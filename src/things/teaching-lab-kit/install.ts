import {Group,Mesh,Quaternion,Vector3} from 'three'
import type {Room} from '../../room.ts'
import type {Barrier} from '../../physics.ts'
import type {DamageModel} from '../damage-model/thing.ts'
import type {Handle,Part,PhysicsService,Vec} from '../physics-and-ragdoll/service.ts'
import {local} from '../../geo.ts'
import {owner,type prepareLab} from './render.ts'
import {material,removable,type stations} from './stations.ts'
import {painter} from './paint.ts'
import {opening} from './opening.ts'

type Ticket=Awaited<ReturnType<typeof prepareLab>>
export const key=(id:string,k:string)=>owner+'/'+id+'/fixed/'+k
export function publishLab(room:Room,ticket:Ticket,damage:DamageModel,solver:PhysicsService,
 service:ReturnType<typeof stations>,lost:Set<string>,checkpoint:VoidFunction,aliases:Map<Handle,Map<string,string>>){
 const free:VoidFunction[]=[ticket.release]
 const dispose=()=>{for(const fn of free.splice(0).reverse())fn()}
 try{
  const fallback=room.l.b.ref==='QNC'?opening(room,damage,solver,free):undefined
  const panes=ticket.stations.filter(p=>p.model==='pane')
  const refresh:VoidFunction[]=[]
  let sealed=true,loading=true
  function seal(){
   const next=!fallback?.()&&panes.every(p=>service.rows.get(p.id)?.condition.pane!==0)
   if(next===sealed)return
   sealed=next
   for(const p of ticket.stations){
    const row=service.rows.get(p.id)!
    row.flags.seal=sealed;row.update('seal',loading)
   }
   if(!loading)service.rows.get(panes[0].id)!.emit(next?'restored':'failed','seal')
  }
  for(const [i,p] of ticket.stations.entries()){
   const group=ticket.group.children[i] as Group
   const paint=painter(group,free),gone=new Set<string>()
   const [x,z]=room.world(p.x,p.z),angle=room.yaw+p.yaw
   const q=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),angle)
   const origin=new Vector3(x,room.y+p.y,z)
   const row=service.add(p.id,p.model,p.parts,()=>{
    const {fault,power}=row.read()
    paint(row.condition,fault,power,gone)
   })
   free.push(row.dispose)
   row.flags.power=p.power
   const shapes:Part[]=[],names=new Map<string,string>()
   const walls=new Map<string,Barrier[]>()
   free.push(()=>{
    const all=new Set([...walls.values()].flat())
    for(const [cell,list] of room.sight.grid.cells)if(list.some(w=>all.has(w))){
     const kept=list.filter(w=>!all.has(w))
     if(kept.length)room.sight.grid.cells.set(cell,kept)
     else room.sight.grid.cells.delete(cell)
    }
   })
   for(const s of p.shapes){
    if(s.type!=='box')continue
    const k=s.part,id=walls.has(k)?k+'/'+s.id:k
    names.set(id,key(p.id,k))
    shapes.push({id,shape:{kind:'box',half:s.size.map(n=>n/2) as Vec},offset:s.center,orientation:s.rotation})
    const [u,v,w]=s.center,[width,h,d]=s.size
    const sides=walls.get(k)??[]
    sides.push(...room.sight.box(...room.world(...local(p.x,p.z,p.yaw,u,w)),width,d,angle,origin.y+v-h/2,h))
    walls.set(k,sides)
   }
   let remove:VoidFunction|undefined,handle:Handle|undefined,prior=''
   function collision(){
    group.visible=p.model!=='pane'||!fallback?.()
    const solid=(k:string)=>group.visible&&!gone.has(k)&&(!removable(k)||row.condition[k]>0)&&!(k==='grip'&&row.condition.sash===0)
    const parts=shapes.filter(s=>solid(s.id.split('/')[0]))
    const current=parts.map(s=>s.id).join(',')
    if(current===prior)return
    for(const [k,list] of walls)for(const wall of list)wall.breached=!solid(k)
    remove?.();remove=undefined;handle=undefined
    if(parts.length){
     const body=solver.registerBody({owner,id:p.id,level:room.level,mode:'static',position:origin.toArray(),orientation:q.toArray(),
      parts,massProperties:{centre:[0,0,0],inertia:[1,1,1]},accepts:['actor','car','solid','thrown','home','player']})
     if(!body.ok)throw Error(p.id+' '+body.reason)
     handle=body.handle;aliases.set(body.handle,names)
     remove=()=>{aliases.delete(body.handle);body.remove()}
    }
    prior=current
   }
   free.push(()=>remove?.())
   refresh.push(collision)
   for(const k of p.parts){
    row.condition[k]=damage.readPart(key(p.id,k))?.cp??100
    if(lost.has(key(p.id,k)))gone.add(k)
   }
   collision()
   function releaseVessels(){
    for(const k of p.parts.filter(k=>k.startsWith('bottle')&&row.condition[k]&&!gone.has(k))){
     const parts=shapes.filter(s=>s.id.split('/')[0]===k)
     const centre=new Vector3(...parts[0].offset!).applyQuaternion(q).add(origin)
     const loose=new Group(),pivot=new Vector3(...parts[0].offset!)
     for(const batch of group.children){
      if(!(batch instanceof Mesh))continue
      for(const range of batch.userData.parts)if(range.part===k){
       const g=batch.geometry.clone()
       g.setDrawRange(range.start,range.count)
       const piece=new Mesh(g,batch.material)
       piece.position.copy(pivot).negate();piece.userData.parts=[range]
       loose.add(piece);free.push(()=>g.dispose())
      }
     }
     loose.position.copy(pivot);group.add(loose)
     free.push(()=>loose.removeFromParent())
     const inverse=q.clone().invert()
     const body=solver.registerBody({owner,id:key(p.id,k),mode:'awake',mass:.25,level:room.level,
      position:centre.toArray(),orientation:q.toArray(),parts:parts.map(s=>({...s,offset:new Vector3(...s.offset!).sub(new Vector3(...parts[0].offset!)).toArray()})),
      group:'thrown',accepts:['world','actor','thrown','car'],
      massProperties:{centre:[0,0,0],inertia:[.001,.0002,.001]},
      writePose:pose=>{
       loose.position.fromArray(pose.position).sub(origin).applyQuaternion(inverse)
       if(pose.orientation)loose.quaternion.fromArray(pose.orientation).premultiply(inverse)
      }})
     if(!body.ok)throw Error(body.reason)
     aliases.set(body.handle,names)
     free.push(()=>{aliases.delete(body.handle);body.remove()})
     gone.add(k);lost.add(key(p.id,k))
    }
    checkpoint()
   }
   for(const k of p.parts){
    const target=key(p.id,k)
    const off=damage.registerPart({key:target,owner,source:'lab/2',kind:'fixture',profile:material(k),removable:removable(k)},{
     ...(handle&&names.has(k)?{handle,part:k}:{}),
     local:point=>new Vector3(...point).sub(origin).applyQuaternion(q.clone().invert()).toArray(),
     clear:()=>!row.flags.occupied&&row.flags.clear&&shapes.filter(s=>s.id.split('/')[0]===k).every(s=>
      !solver.overlap(s.shape,{position:new Vector3(...s.offset!).applyQuaternion(q).add(origin).toArray(),
       orientation:q.clone().multiply(new Quaternion(...s.orientation!)).toArray()},{accepts:['actor','car','thrown'],sensors:false}).length),
     project:part=>{
      const before=row.condition[k]
      row.condition[k]=part.cp
      if(loading||before===part.cp)return
      if(!part.cp&&/^(rack|shelf\d)$/.test(k))releaseVessels()
      collision();row.update(k)
      if(k==='pane')seal()
      if(before>=25&&part.cp<25&&row.read().fault)row.emit('failed',k)
      if(before<25&&part.cp>=25&&!row.read().fault)row.emit('restored',k)
     }
    })
    free.push(off)
   }
   row.update('load',true)
  }
  if(fallback){
   seal()
   free.push(damage.subscribe(events=>{
    if(events.some(e=>e.kind==='partChanged'&&e.target.startsWith('room:'+room.l.b.id+'/'))){
     refresh.forEach(f=>f());seal()
    }
   }))
  }
  room.group.add(ticket.group)
  loading=false
  for(const p of ticket.stations)service.rows.get(p.id)!.emit('ready','load')
  return dispose
 }catch(e){dispose();throw e}
}
