import type {PlacementService,Rect} from '../placement-data/index.ts'
import {freeze,key,manifest} from '../placement-data/decode.ts'

import {operations,type Zone,type Dependencies} from './operations.ts'
import type {Phase} from './history.ts'
import type {Hours} from './hours.ts'
export type {Zone,Binding} from './operations.ts'
export type {Hours} from './hours.ts'
export type {Phase,Operation} from './history.ts'
export type Entrance=Readonly<{node:number,kind:string,point:readonly [number,number]}>
export type Part=Readonly<{
  id:string,kind:'grounds'|'building',way:number,version:number,block:number|null,
  url:string,edited:string,snapshot:string,credit:string,confidence:string,
  storeys:number,levels:readonly number[],roofLevels:number|null,basements:number|null,
  entrances:readonly Entrance[]
}>
export type Landmark=Readonly<{
  id:string,name:string,aliases:readonly string[],city:string,parent?:string,category:string,
  phase:Phase,hours:Hours,zones:readonly Zone[],services:readonly string[],operator:string,employers:readonly string[],roles:readonly string[],
  url:string,verified:string,addressWay:number,
  address:Readonly<{number:string,street:string,unit:string|null,province:string,postal:string}>,
  mentions:readonly Readonly<{key:string,item:string,phrase:string,source:string,place:string,disposition:string}>[],
  parts:readonly Part[]
}>
export type Catalogue={revision:string,digest:string,records:Landmark[]}
const owner='landmark-register',layer=owner+'/sites',base='/assets/things/'+owner+'/'
const abbreviations:Record<string,string>={st:'street',rd:'road',ave:'avenue',dr:'drive',blvd:'boulevard',
  n:'north',s:'south',e:'east',w:'west',ne:'northeast',se:'southeast',sw:'southwest',nw:'northwest'}
function normalize(s:string){
  return s.normalize('NFKC').toLowerCase().replace(/[.,]/g,' ').trim().split(/\s+/)
    .map(t=>Object.hasOwn(abbreviations,t)?abbreviations[t]:t).join(' ')
}
function index(records:Landmark[],count:number){
  const ids=new Map<string,Landmark>(),parts=new Map<string,Landmark>(),mentions=new Set<string>()
  const terms=new Map<Landmark,string[]>()
  for(const place of records){
    const {id,name,aliases,address:a,city}=place
    if(!key(id)||ids.has(id)||!name||!city||!a.number||!a.street||!place.parts.length||!place.mentions.length)
      throw Error('Invalid landmark '+id)
    ids.set(id,place)
    for(const m of place.mentions){
      if(!m.key||mentions.has(m.key)||m.place!==id)throw Error('Invalid mention '+m.key)
      mentions.add(m.key)
    }
    for(const p of place.parts){
      if(!p.id.startsWith(layer+'/')||!key(p.id.slice(layer.length+1))||parts.has(p.id)||!p.snapshot||
        !p.version||!p.way||p.levels.length!==p.storeys||!p.entrances.every(e=>e.node&&e.point.length===2&&e.point.every(Number.isFinite)))
        throw Error('Invalid part '+p.id)
      parts.set(p.id,place)
    }
    const street=a.number+' '+a.street,unit=[street,a.unit].filter(Boolean).join(' ')
    terms.set(place,[name,...aliases,street,unit,unit+' '+city+' '+a.province+' '+a.postal,a.postal].map(normalize))
  }
  if(parts.size!==count)throw Error('Incomplete sites')
  for(const place of records){
    const seen=new Set<string>()
    for(let p=place;p.parent;){
      if(!ids.has(p.parent)||seen.has(p.parent))throw Error('Invalid parent')
      seen.add(p.parent)
      p=ids.get(p.parent)!
    }
  }
  return {ids,parts,terms}
}

export async function load(signal:AbortSignal){
  async function request(path:string){
    const response=await fetch(base+path,{signal,cache:'no-store'})
    signal.throwIfAborted()
    if(!response.ok)throw Error(path+' HTTP '+response.status)
    return response
  }
  const header=await manifest(await (await request('placements/sites/manifest.json')).arrayBuffer(),layer)
  signal.throwIfAborted()
  const data:Catalogue=await (await request(header.revision+'.json')).json()
  signal.throwIfAborted()
  if(data.revision!==header.revision||!/^[a-f0-9]{64}$/.test(data.digest))throw Error('Stale landmark catalogue')
  return {data,count:Number(header.counts.total)}
}

export function createLandmarks(placement:PlacementService,catalogue:Catalogue,count:number,signal:AbortSignal){
  const {revision,digest,records}=freeze(structuredClone(catalogue))
  const {ids,parts,terms}=index(records,count)
  const sorted=[...ids.keys()].sort().map(id=>ids.get(id)!)
  const check=()=>signal.throwIfAborted()
  const select=(test:(p:Landmark)=>boolean)=>{check();return Object.freeze(sorted.filter(test))}
  return Object.freeze({
    get(id:string){check();return ids.get(id)},
    forItem(item:string){return select(p=>p.mentions.some(m=>m.item===item))},
    children(id:string){return select(p=>p.parent===id)},
    bySource(type:string,id:number|string,part?:string){
      return select(p=>p.parts.some(s=>(!part||part===s.id)&&
        (type==='way'&&String(s.way)===String(id)||type==='node'&&s.entrances.some(e=>String(e.node)===String(id)))))
    },
    coverage(){check();return freeze({revision,places:ids.size,parts:parts.size,unresolved:['Partial survey of three controls']})},
    search(text:string,city?:string){
      check()
      const q=normalize(text),tokens=q.split(' ')
      const exact:Landmark[]=[],prefix:Landmark[]=[]
      if(q)for(const p of sorted){
        if(city&&normalize(city)!==normalize(p.city))continue
        const fields=terms.get(p)!
        if(fields.includes(q))exact.push(p)
        else if(tokens.every(t=>fields.some(f=>f.split(' ').some(word=>word.startsWith(t)))))prefix.push(p)
      }
      return Object.freeze([...exact,...prefix])
    },
    async near(rect:Rect,abort?:AbortSignal){
      check()
      const active=abort?AbortSignal.any([abort,signal]):signal
      const handle=await placement.query(layer,rect,active)
      try{
        active.throwIfAborted()
        if(handle.revision!==revision)throw Error('Stale sites')
        const found=new Set<string>()
        for(const row of handle.rows){
          const p=parts.get(row.id)
          if(!p||row.attributes.digest!==digest||!Array.isArray(row.attributes.places)||
            row.attributes.places.length!==1||row.attributes.places[0]!==p.id)throw Error('Unmatched site '+row.id)
          found.add(p.id)
        }
        const places=select(p=>found.has(p.id))
        return Object.freeze({get places(){void handle.rows;return places},get rows(){return handle.rows},
          get revision(){return handle.revision},release:handle.release,
          supportY(id:string,ready:boolean){
            const row=handle.get(id)
            return row&&placement.supportY(row,ready)
          }})
      }catch(error){handle.release();throw error}
    }
  })
}
export function connect(placement:PlacementService,data:Catalogue,count:number,signal:AbortSignal,deps:Dependencies){
  const spatial=createLandmarks(placement,data,count,signal)
  const records=data.records.map(p=>spatial.get(p.id)!)
  const {save,api}=operations(records,data.revision,()=>signal.throwIfAborted(),deps)
  return {save,service:Object.freeze({...spatial,...api})}
}
export type Landmarks=ReturnType<typeof connect>['service']
export type SiteHandle=Awaited<ReturnType<ReturnType<typeof createLandmarks>['near']>>
