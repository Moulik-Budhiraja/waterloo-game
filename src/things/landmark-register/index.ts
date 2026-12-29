import type {PlacementService,Rect} from '../placement-data/index.ts'
import {freeze,key,manifest} from '../placement-data/decode.ts'

import {operations,type Zone,type Dependencies} from './operations.ts'
import type {Phase} from './history.ts'
import type {Hours} from './hours.ts'
export type {Zone,Binding} from './operations.ts'
export type {Hours} from './hours.ts'
export type {Phase,Operation} from './history.ts'
export type Entrance=Readonly<{node:number|null,inferred?:boolean,kind:string,point:readonly [number,number]}>
export type Part=Readonly<{
  id:string,kind:'grounds'|'building',way:number|null,feature?:string,version:number,block:number|null,
  url:string,edited:string|null,snapshot:string,credit:string,confidence:string,
  storeys:number,levels:readonly number[],roofLevels:number|null,basements:number|null,
  entrances:readonly Entrance[]
}>
export type Landmark=Readonly<{
  id:string,name:string,aliases:readonly string[],city:string,parent?:string,commonRoute?:string,category:string,
  phase:Phase,hours:Hours,zones:readonly Zone[],services:readonly string[],operator:string,employers:readonly string[],roles:readonly string[],
  url:string,verified:string,addressWay:number|null,sources?:string[],inferred?:string[],sharedWith?:string[],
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
  const ids=new Map<string,Landmark>(),parts=new Map<string,Landmark[]>(),mentions=new Set<string>()
  const terms=new Map<Landmark,string[]>(),words=new Map<Landmark,string[]>()
  for(const place of records){
    const {id,name,aliases,address:a,city}=place
    if(!key(id)||ids.has(id)||!name||!city||(!a.number&&!place.inferred?.includes('unverified number'))||!a.street||!place.parts.length||!place.mentions.length)
      throw Error('Invalid landmark '+id)
    ids.set(id,place)
    for(const m of place.mentions){
      if(!m.key||mentions.has(m.key)||m.place!==id)throw Error('Invalid mention '+m.key)
      mentions.add(m.key)
    }
    for(const p of place.parts){
      if(!p.id.startsWith(layer+'/')||!key(p.id.slice(layer.length+1))||!p.snapshot||
        !p.version||(!p.way&&!p.feature)||p.levels.length!==p.storeys||!p.entrances.every(e=>(e.node||e.inferred)&&e.point.length===2&&e.point.every(Number.isFinite)))
        throw Error('Invalid part '+p.id)
      const group=parts.get(p.id)??[]
      if(group.some(q=>!place.sharedWith?.includes(q.id)&&!q.sharedWith?.includes(id)))throw Error('Unlinked part '+p.id)
      group.push(place)
      parts.set(p.id,group)
    }
    const street=a.number+' '+a.street,unit=[street,a.unit].filter(Boolean).join(' ')
    terms.set(place,[name,...aliases,street,unit,unit+' '+city+' '+a.province+' '+a.postal,a.postal].map(normalize))
    words.set(place,[...new Set(terms.get(place)!.flatMap(f=>f.split(' ')))])
  }
  if(parts.size!==count)throw Error('Incomplete sites')
  for(const place of records){
    const seen=new Set<string>()
    for(let p=place;p.parent;){
      if(p.commonRoute&&p.commonRoute!==p.parent||!ids.has(p.parent)||seen.has(p.parent))throw Error('Invalid parent')
      seen.add(p.parent)
      p=ids.get(p.parent)!
    }
  }
  return {ids,parts,terms,words}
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
  return buildLandmarks(placement,structuredClone(catalogue),count,signal)
}

function buildLandmarks(placement:PlacementService,catalogue:Catalogue,count:number,signal:AbortSignal){
  const {revision,digest,records}=freeze(catalogue)
  const {ids,parts,terms,words}=index(records,count)
  const sorted=[...ids.keys()].sort().map(id=>ids.get(id)!)
  const check=()=>signal.throwIfAborted()
  const select=(test:(p:Landmark)=>boolean)=>{check();return Object.freeze(sorted.filter(test))}
  return Object.freeze({
    get(id:string){check();return ids.get(id)},
    forItem(item:string){return select(p=>p.mentions.some(m=>m.item===item))},
    children(id:string){return select(p=>p.parent===id)},
    bySource(type:string,id:number|string,part?:string){
      return select(p=>p.parts.some(s=>(!part||part===s.id)&&
        (s.feature===type+'/'+id||p.sources?.includes(type+'/'+id)||type==='way'&&s.way&&String(s.way)===String(id)||type==='node'&&s.entrances.some(e=>String(e.node)===String(id)))))
    },
    coverage(){check();return freeze({revision,places:ids.size,parts:parts.size,unresolved:sorted.filter(p=>p.inferred?.length).map(p=>p.id)})},
    search(text:string,city?:string){
      check()
      const q=normalize(text),tokens=q.split(' ')
      const exact:Landmark[]=[],prefix:Landmark[]=[]
      if(q)for(const p of sorted){
        if(city&&normalize(city)!==normalize(p.city))continue
        const fields=terms.get(p)!
        if(fields.includes(q))exact.push(p)
        else if(tokens.every(t=>words.get(p)!.some(word=>word.startsWith(t))))prefix.push(p)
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
            row.attributes.places.length!==p.length||row.attributes.places.some(id=>!p.some(q=>q.id===id)))throw Error('Unmatched site '+row.id)
          for(const q of p)found.add(q.id)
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
  return connectOwned(placement,structuredClone(data),count,signal,deps)
}

export async function loadAndConnect(placement:PlacementService,signal:AbortSignal,deps:Dependencies){
  const {data,count}=await load(signal)
  signal.throwIfAborted()
  deps.cleanup(placement.register(owner,'sites'))
  return connectOwned(placement,data,count,signal,deps)
}

// Only the private fetch or a defensive copy can be frozen and shared by both indexes.
function connectOwned(placement:PlacementService,data:Catalogue,count:number,signal:AbortSignal,deps:Dependencies){
  signal.throwIfAborted()
  const spatial=buildLandmarks(placement,data,count,signal)
  const {save,api}=operations(data.records,data.revision,()=>signal.throwIfAborted(),deps)
  return {save,service:Object.freeze({...spatial,...api})}
}
export type Landmarks=ReturnType<typeof connect>['service']
export type SiteHandle=Awaited<ReturnType<ReturnType<typeof createLandmarks>['near']>>
