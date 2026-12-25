import {Grid} from '../../geo.ts'
import {immutable} from './models.ts'
import {layout,vehicleId,type Layout} from './carrier.ts'
import type {RoadService} from './index.ts'
import type {providers} from './providers.ts'
import {byId} from './parking.ts'

const stalls=new Grid<string>(64)
for(const [id,p] of byId)stalls.add(id,p.x,p.z)
type Load={id:string,kg:number,secured:boolean}
type Pose={x:number,y?:number,z:number,yaw?:number}
type Registration={provider:string,key:string,layout:Layout,read:()=>Pose&{controller:string,driver?:string,owner?:string}}
type Adapter={access?:(id:string,actor:string,operation:string)=>boolean,loads?:(id:string)=>Load[]}
type Bounds={minX:number,maxX:number,minZ:number,maxZ:number}

// A service view never retains an owner's scene object or grants rights from
// a plate, display name, route or adjacent vehicle. Read only on demand.
export function bindings(road:RoadService,fleet:ReturnType<typeof providers>,grant:(alias:string)=>boolean){
  const owners=new Map<string,Adapter>(),extra=new Map<string,Registration>()
  let closed=false
  function register<T>(map:Map<string,T>,key:string,value:T){
    if(closed||!key||map.has(key))throw Error('Duplicate or unavailable vehicle binding '+key)
    map.set(key,value)
    return ()=>{if(map.get(key)===value)map.delete(key)}
  }
  function registerSource(input:Registration){
    const id=vehicleId(input.provider,input.key)
    if(!input.key||!input.provider||byId.has(id)||fleet.inventory().has(id))throw Error('Invalid source '+id)
    return register(extra,id,{...input,layout:layout(input.layout)})
  }
  function bindOwner(kind:'access'|'loads',adapter:Adapter){
    if(!adapter[kind])throw Error('Missing adapter '+kind)
    return register(owners,kind,{[kind]:adapter[kind]})
  }
  function loads(id:string){
    const rows=closed?[]:owners.get('loads')?.loads?.(id)??[]
    if(new Set(rows.map(r=>r.id)).size!==rows.length||rows.some(r=>!r.id||!Number.isFinite(r.kg)||r.kg<0))throw Error('Invalid load')
    return immutable(structuredClone(rows))
  }
  function unit(id:string,live?:ReturnType<typeof fleet.inventory>){
    if(closed)return null
    const p=byId.get(id),other=extra.get(id)
    if(p){
      const state=road.read(id)
      if(!state)return null
      const m=state.matrix??road.parkedAt(id)?.matrix
      const pose=m?{x:m[12],y:m[13],z:m[14],yaw:Math.atan2(m[8],m[10])}:{x:p.x,y:p.y,z:p.z}
      return immutable({...state,...pose,provider:'parked',layout:fleet.layout(p.model)!,loads:loads(id)})
    }
    const r=other?{...structuredClone(other.read()),provider:other.provider,model:other.layout.model}:(live??fleet.inventory()).get(id)
    if(!r)return null
    if(!r.controller||![r.x,r.y??0,r.z,r.yaw??0].every(Number.isFinite))throw Error('Invalid pose '+id)
    return immutable({...r,id,layout:other?.layout??fleet.layout(r.model)!,loads:loads(id),...road.manifest(id)})
  }
  function access(id:string,actor:string,operation:string){
    const row=unit(id)
    if(!row||!actor||!operation)return false
    const policy=owners.get('access')?.access
    if(policy)return policy(id,actor,operation)
    const p=byId.get(id)
    return actor==='player'&&!!p?.alias&&['enter','drive'].includes(operation)&&grant(p.alias)
  }
  function near(b:Bounds,level?:[number,number]){
    if(closed)return []
    const live=fleet.inventory(),found:string[]=[]
    const candidates=new Set([...road.changed(),...live.keys(),...extra.keys()])
    const x=(b.minX+b.maxX)/2,z=(b.minZ+b.maxZ)/2,r=Math.max(b.maxX-x,b.maxZ-z)+.1
    if(![x,z,r].every(Number.isFinite)||r>4096){
      for(const id of byId.keys())candidates.add(id)
    }else for(const id of stalls.around(x,z,r))candidates.add(id)
    for(const id of candidates){
      const r=unit(id,live)
      if(r&&r.x>=b.minX&&r.x<=b.maxX&&r.z>=b.minZ&&r.z<=b.maxZ&&
        (!level||r.y!==undefined&&r.y>=level[0]&&r.y<=level[1]))found.push(id)
    }
    return found.sort()
  }
  return {registerSource,bindOwner,loads,access,unit,near,passages:(id:string)=>unit(id)?.layout.passages??[],
    closeBindings(){closed=true;extra.clear();owners.clear()}}
}
