import {runtime,type Owners} from './runtime.ts'
export type * from './runtime.ts'
import {Matrix4,Vector3,Quaternion} from 'three'
import {shapesFor,socketsFor} from '../asset-pipeline/index.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'
import {matrix,solid,outline,overlaps,type Shape,type Pose,type Vec} from './geometry.ts'
import {define,catalogue,type Definition,type Filter} from './definition.ts'
export * from './definition.ts'
export type {Shape,Pose,Vec}

export type Room={
  instance:string,support:{id:string,pose:Pose,ancestors:string[],gap:(world:Vec)=>number|undefined},
  parts?:Record<string,Pose>,obstacles:(Shape&{kind:'solid'|'path'|'door'|'installation'|'approach'|'transient'})[],
  required:string[],connected:boolean,route:(point:string,socket:string,side:'entry'|'exit')=>boolean|undefined
}
const sorted=(a:Set<string>)=>[...a].sort()
export function fit({asset,data:d}:Definition,pose:Pose,room:Room){
  const reasons=new Set<string>(),blocks=new Set<string>(),state={instance:room.instance}
  const fail=(reason:string,id?:string)=>{reasons.add(reason);if(id)blocks.add(id)}
  const missing=()=>freeze({ok:false,reasons:['unavailable'],blocking:[],footprint:[],clearances:[],points:[],sockets:[]})
  if(!room?.instance||!room.support||!room.obstacles||!room.route||!room.support.gap||!room.required||room.connected===undefined)return missing()
  try{
    const s=room.support,root=matrix(s.pose).multiply(matrix(pose))
    if(!d.supports.includes(s.id)||s.ancestors.includes(s.id)||s.ancestors.includes(room.instance)||s.id===room.instance||new Set(s.ancestors).size!==s.ancestors.length)fail('unsupported',s.id)
    if(!room.connected)fail('disconnected')
    if(Object.keys(room.parts??{}).some(id=>!asset.parts.some(p=>p.id===id)))return missing()
    const transforms=new Map<string,Matrix4>()
    function part(id:string):Matrix4{
      if(!transforms.has(id)){
        const p=asset.parts.find(x=>x.id===id)!,offset=room.parts?.[id]
        const base=(p.parent?part(p.parent):root).clone()
        transforms.set(id,offset?base.multiply(matrix(offset)):base)
      }
      return transforms.get(id)!
    }
    const obstacles=room.obstacles.filter(o=>o.kind!=='transient').map(o=>({...o,body:solid(o)}))
    function collisions(b:ReturnType<typeof solid>,access=false){
      return obstacles.filter(o=>(!access||o.kind!=='approach')&&overlaps(b,o.body)).map(o=>o.id)
    }
    const footprint=shapesFor(asset,state).filter(p=>p.status==='solid').map(p=>{
      const b=solid(p,part(p.part))
      for(const id of collisions(b))fail('blocked',id)
      return {part:p.part,id:p.id,...outline(b)}
    }).sort((a,b)=>a.part.localeCompare(b.part)||a.id.localeCompare(b.id))
    const sockets=socketsFor(asset,state).map(p=>{
      const m=part(p.part).clone().multiply(matrix(p))
      return {id:p.id,part:p.part,size:[...p.size] as Vec,center:new Vector3().setFromMatrixPosition(m).toArray(),
        rotation:new Quaternion().setFromRotationMatrix(m).toArray(),forward:new Vector3(0,0,1).transformDirection(m).toArray()}
    }).sort((a,b)=>a.id.localeCompare(b.id))
    const lookup=(id:string)=>sockets.find(x=>x.id===id)!
    for(const bearing of d.bearings){
      const gap=s.gap([...lookup(bearing).center])
      if(gap===undefined||!Number.isFinite(gap))fail('unavailable',s.id)
      else if(Math.abs(gap)>.0010000001)fail('unsupported',s.id)
    }
    const spaces=new Set<string>()
    function hit(id:string,access=false){
      spaces.add(id)
      return collisions(solid({...lookup(id),type:'box'}),access)
    }
    for(const k of d.installation)for(const id of hit(k))fail('blocked',id)
    for(const k of room.required)if(!d.points.some(p=>p.id===k))fail('missing',k)
    const points=d.points.map(p=>{
      const blocked=new Set(hit(p.body)),required=room.required.includes(p.id)
      if(p.motion)for(const id of hit(p.motion.sweep))blocked.add(id)
      const unavailable=new Set<string>()
      function clear(side:'entry'|'exit'){
        return p[side].filter(k=>{
          const ids=hit(k,true),route=room.route(p.id,k,side)
          ids.forEach(id=>blocked.add(id))
          if(route!==true)unavailable.add(k)
          return !ids.length&&route===true
        })
      }
      const workFree=!blocked.size,entry=clear('entry'),exit=clear('exit')
      const usable=workFree&&entry.length>0&&exit.length>0
      if(required&&!usable){
        for(const id of blocked)fail('blocked',id)
        if(unavailable.size)fail('unavailable')
      }
      return {id:p.id,usable,entry,exit,blocking:sorted(blocked),unreachable:sorted(unavailable),
        targets:Object.fromEntries(Object.entries(p.targets).map(([k,v])=>[k,lookup(v)]))}
    }).sort((a,b)=>a.id.localeCompare(b.id))
    return freeze({ok:!reasons.size,reasons:sorted(reasons),blocking:sorted(blocks),footprint,clearances:sorted(spaces).map(lookup),points,sockets})
  }catch{return missing()}
}

export function furniture(signal:AbortSignal,owners?:Owners){
  const service=runtime(signal,owners,fit)
  const entries=new Map<string,Definition>()
  function live(){if(signal.aborted)throw new DOMException('Stopped','AbortError')}
  return {
    define(a:unknown,d:unknown){
      live()
      const result=define(a,d)
      if(result.ok){
        const {definition}=result,previous=entries.get(definition.key)
        if(previous&&JSON.stringify(previous)!==JSON.stringify(definition))
          return freeze({ok:false as const,errors:[{key:definition.key,path:'revision',reason:'conflicting definition'}]})
        entries.set(definition.key,previous??definition)
      }
      return result
    },
    catalogue(filter?:Filter){live();return catalogue([...entries.values()],filter)},
    fit(...args:Parameters<typeof fit>){live();return fit(...args)},
    ...service,clear(){service.stop();entries.clear()}
  }
}
export type Furniture=ReturnType<typeof furniture>
