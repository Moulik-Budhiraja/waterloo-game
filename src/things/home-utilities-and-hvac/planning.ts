import type {BuildingRecord} from '../building-classification/index.ts'
import type {Definition,Furniture,Pose,Room,Shape} from '../furniture-asset-contract/index.ts'
import {solid,overlaps} from '../furniture-asset-contract/geometry.ts'
import type {Model} from './equipment.ts'

const encoder=new TextEncoder()
export function draw(key:string){
  let h=2166136261
  for(const b of encoder.encode(key))h=Math.imul(h^b,16777619)>>>0
  return h%100
}
export function heat(apartment:boolean,year:number,n:number){
  if(apartment&&n<70)return 'strip'
  return n<(apartment?90:year<=1945?45:year>=1981?3:15)?'boiler':'furnace'
}
type Programme={heat?:'strip'|'boiler'|'furnace',tank?:'electric-tank'|'gas-tank'|'external',window?:boolean,pit?:boolean}
type Service={gas?:boolean,electric?:boolean,vent?:boolean,centralCooling?:boolean,plant?:string,main?:string,water?:string,
  rooms?:{id:string,kind:'bedroom'|'living'|'other',area:number}[],programme?:Programme,evidence?:Programme&{date:string,source:string}}
type Candidate={id:string,key:string,model:Model|'panel',definition:Definition,pose:Pose,room:Room,
  location:'basement'|'closet'|'shared',routeMm:number,terminalIds:string[],approved:boolean,
  zone?:string,reservations:Shape[]}
const rank={basement:0,closet:1,shared:2}
export function plan(building:BuildingRecord,units:string[],rooms:Candidate[],services:Record<string,Service>,
  seed=draw,fit?:Furniture['fit']){
  const {id,attributes:a}=building,apt=a.type==='apartment',year=Number(a.year??parseInt(a.era))
  const requests=new Map<string,{key:string,model:string,units:string[],pending:boolean,zones:string[]}>()
  function add(key:string,model:string,unit:string,pending=false,zones:string[]=[]){
    const prior=requests.get(key)
    if(prior){
      prior.pending||=pending||prior.model!==model
      prior.units.push(unit)
    }else requests.set(key,{key,model,units:[unit],pending,zones})
  }
  if(new Set(units).size!==units.length)throw Error('Duplicate housing key')
  const proposals=units.slice().sort().map(unit=>{
    const key=id+'/'+unit,s=services[unit]??{},p={...s.programme,...s.evidence}
    const draws={heat:seed(key+'/heat'),tank:seed(key+'/tank'),window:seed(key+'/window'),pit:seed(id+'/pit')}
    const system=p.heat??(s.gas===false?'strip':heat(apt,year,draws.heat))
    const tank=p.tank??(draws.tank<65&&s.gas&&s.vent?'gas-tank':'electric-tank')
    const window=!s.centralCooling&&(p.window??draws.window<(apt?35:20))
    const pit=p.pit??(!apt&&draws.pit<40)
    const plant=id+'/heat/'+(s.plant??unit)
    add(id+'/main/'+(s.main??unit),'panel',unit,!s.electric)
    if(tank!=='external')add(id+'/water/'+(s.water??unit),tank,unit,!s.electric||tank==='gas-tank'&&(!s.gas||!s.vent))
    const zones=(s.rooms??[]).slice().sort((a,b)=>a.id.localeCompare(b.id))
    if(new Set(zones.map(z=>z.id)).size!==zones.length)throw Error('Duplicate room')
    if(system!=='strip'||!zones.length){
      add(plant,system,unit,!s.electric||system!=='strip'&&!s.gas)
      add(key+'/control','thermostat',unit,!s.electric)
    }
    if(system==='furnace')for(const path of ['supply','return'])add(plant+'/'+path,'duct',unit,!s.electric||!s.gas)
    if(system==='boiler'&&!zones.length)add(key+'/emitter','radiator',unit)
    for(const z of zones){
      const prefix=key+'/room/'+z.id+'/'
      if(system==='strip'){
        add(prefix+'strip','strip',unit,!s.electric)
        add(prefix+'control','thermostat',unit,!s.electric)
      }else if(system==='boiler')add(prefix+'emitter','radiator',unit)
      else for(const side of ['supply','return']){
        add(prefix+side,'grille',unit)
        add(prefix+side+'/branch','branch',unit)
      }
    }
    if(window){
      const order=zones.filter(z=>z.kind!=='other').sort((a,b)=>
        Number(a.kind==='living')-Number(b.kind==='living')||b.area-a.area||a.id.localeCompare(b.id))
      add(key+'/window','cooler',unit,!s.electric||!!zones.length&&!order.length,order.map(z=>z.id))
    }
    if(pit)add(id+'/pit','sump',unit,!s.electric)
    return {key,system,tank,window,pit,draws,source:s.evidence?.source??(s.programme?'programme':'inferred'),
      date:s.evidence?.date??'2026-12-25',overrides:Object.keys(p)}
  })
  const reservations:Shape[]=[]
  const slots=[...requests.values()].sort((a,b)=>a.key.localeCompare(b.key)).map(request=>{
    const blocking=new Set<string>()
    const options=rooms.filter(c=>c.key===request.key&&c.model===request.model&&
      (!request.zones.length||request.zones.includes(c.zone??'')))
      .sort((a,b)=>request.zones.indexOf(a.zone??'')-request.zones.indexOf(b.zone??'')||
        rank[a.location]-rank[b.location]||a.routeMm-b.routeMm||a.id.localeCompare(b.id))
    if(!request.pending&&fit)for(const c of options){
      if(!c.approved||!c.reservations.length||!Number.isFinite(c.routeMm)||c.routeMm<0||
        c.definition.asset.model!==c.model||!c.terminalIds.length||
        c.model==='furnace'&&new Set(c.terminalIds).size<2){blocking.add(c.id);continue}
      const check=fit(c.definition,c.pose,c.room)
      const conflicts=[...reservations,...c.room.obstacles].filter(o=>c.reservations.some(r=>overlaps(solid(o),solid(r))))
      if(check.ok&&!conflicts.length){
        reservations.push(...c.reservations)
        return {...request,selected:c.id,terminals:c.terminalIds,blocking:[]}
      }
      for(const k of [...check.blocking,...conflicts.map(x=>x.id),c.id])blocking.add(k)
    }
    return {...request,selected:null,terminals:[],blocking:request.pending?['service']:blocking.size?[...blocking].sort():['mount']}
  })
  return {host:id,city:building.city,proposals,slots,reservations}
}
export function cohort(rows:Iterable<BuildingRecord>){
  const hosts=new Map<string,BuildingRecord>()
  for(const r of rows)if(r.attributes.condition==='standing'&&r.attributes.unitCount>0)hosts.set(r.id,r)
  return [...hosts.values()].sort((a,b)=>a.id.localeCompare(b.id)).map(r=>
    plan(r,Array.from({length:r.attributes.unitCount},(_,i)=>String(i+1)),[],{}))
}

// Hosts prepare their Inventory issues and service endpoints off scene. An old
// load may resolve after cancellation, but cannot publish into a newer room.
export function reservations(lifetime:AbortSignal){
  const owners=new Map<string,AbortController>()
  const active=new Map<string,()=>void>()
  type Prepared={publish:()=>void,release:()=>void}
  async function prepare(p:ReturnType<typeof plan>,signal:AbortSignal,
    load:(slot:typeof p.slots[number],signal:AbortSignal)=>Promise<Prepared>){
    const slots=p.slots.filter(s=>s.selected!==null),scope=new AbortController()
    const stop=AbortSignal.any([lifetime,signal,scope.signal])
    stop.throwIfAborted()
    if(slots.some(s=>owners.has(s.key)))throw Error('Occupied utility slot')
    const staged:Prepared[]=[]
    let published=false,released=false
    function release(){
      if(released)return
      released=true;scope.abort()
      for(const s of slots)if(owners.get(s.key)===scope){owners.delete(s.key);active.delete(s.key)}
      while(staged.length)staged.pop()!.release()
    }
    for(const s of slots)owners.set(s.key,scope)
    stop.addEventListener('abort',release,{once:true})
    try{
      for(const slot of slots){
        const lease=await load(slot,stop)
        if(stop.aborted){lease.release();stop.throwIfAborted()}
        staged.push(lease)
      }
      return {release,publish(){
        stop.throwIfAborted()
        if(published)return
        published=true
        try{
          for(const lease of staged){lease.publish();stop.throwIfAborted()}
          for(const s of slots)active.set(s.key,release)
        }catch(e){release();throw e}
      }}
    }catch(e){release();throw e}
  }
  return {prepare,active:()=>[...active.keys()].sort(),release:()=>new Set(owners.values()).forEach(scope=>scope.abort())}
}
