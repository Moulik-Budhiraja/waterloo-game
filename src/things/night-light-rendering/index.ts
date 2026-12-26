import type {Vec} from '../perception/senses.ts'
import {name,point,requireLight,resolve,source,unit,type Fixture,type Point,type Source,type Trace} from './photometry.ts'
export type {Fixture,Point,Source,RGB} from './photometry.ts'

type Row=Map<string,Source>
type Change=Readonly<{revision:number,added:readonly string[],changed:readonly string[],removed:readonly string[]}>
type Snapshot=Readonly<{revision:number,instant:number,twilight:number,sources:readonly Source[]}>
type Bounds={min:Vec,max:Vec}
type Listener=(change:Change)=>void
type Handle={
  replace(revision:number,records:readonly Fixture[]):void
  patch(revision:number,upserts:readonly Fixture[],removedIds:readonly string[]):void
  dispose():void
}
export type NightLights=Readonly<{
  register(owner:string):Handle
  current():Snapshot
  at(p:Point,normal?:Vec):ReturnType<typeof resolve>
  query(bounds:Bounds,world:string):readonly Source[]
  subscribe(owner:string,fn:Listener):()=>void
}>
type Inputs={
  trace?:Trace
  stage?:(sources:readonly Source[])=>()=>void
  stageMotion?:(sources:readonly Source[])=>()=>void
  apply?:(twilight:number)=>void
  invalidate?:()=>void
}
const cmp=(a:string,b:string)=>a===b?0:a<b?-1:1
export const identity=(s:Source)=>s.owner+'/'+s.id
function intersects(s:Source,{min,max}:Bounds){
  const outside=(v:number,k:keyof Vec)=>Math.max(min[k]-v,0,v-max[k])
  return s.samples.some(p=>outside(p.x,'x')**2+outside(p.y,'y')**2+outside(p.z,'z')**2<=s.rangeM**2)
}

// CPU probes use the same physical footprints as the shader. Broad lights
// stay in an overflow list so a finite but enormous reach cannot hang setup.
const cell=(n:number)=>Math.floor(n/16)
const reach=(s:Source)=>s.rangeM+(s.width||s.height?Math.hypot(s.width??0,s.height??0)/4:0)
const overflow=(p:Vec,r:number)=>r>256||Math.max(Math.abs(p.x),Math.abs(p.z))>1e12
function index(sources:readonly Source[]){
  const bins=new Map<string,Source[]>(),broad:Source[]=[]
  for(const s of sources){
    const r=reach(s),p=s.position
    if(overflow(p,r)){broad.push(s);continue}
    for(let x=cell(p.x-r);x<=cell(p.x+r);x++)for(let z=cell(p.z-r);z<=cell(p.z+r);z++){
      const key=x+','+z
      if(!bins.has(key))bins.set(key,[])
      bins.get(key)!.push(s)
    }
  }
  return (p:Point)=>{
    const nearby=bins.get(cell(p.x)+','+cell(p.z))??[]
    return broad.length?[...nearby,...broad].sort(compare):nearby
  }
}
const compare=(a:Source,b:Source)=>cmp(a.owner,b.owner)||cmp(a.id,b.id)

// Most frames have no CPU probe at all. For a small number of nearby
// lookups, filter the already ordered list instead of building every bucket.
function mobileIndex(list:readonly Source[]){
  let full:ReturnType<typeof index>|undefined,queries=0
  let last:Source[]=[],x=NaN,z=NaN
  return (p:Point)=>{
    if(full)return full(p)
    const i=cell(p.x),j=cell(p.z)
    if(x===i&&z===j)return last
    if(++queries>4)return (full=index(list))(p)
    x=i;z=j
    last=[]
    for(const s of list){
      const q=s.position,r=reach(s)
      if(overflow(q,r)||cell(q.x-r)<=x&&cell(q.x+r)>=x&&cell(q.z-r)<=z&&cell(q.z+r)>=z)last.push(s)
    }
    return last
  }
}

export function registry(options:Inputs={}){
  const suppressed=new Map<string,Set<string>>()
  const owners=new Map<string,Row>(),listeners=new Map<string,Listener>()
  let stopped=false,committing=false,revision=0,instant=0,twilight=0
  let rows:readonly Source[]=Object.freeze([]),near=index(rows),snapshot:Snapshot|undefined
  let automatic:readonly string[]=[]
  function check(){
    if(stopped)throw new DOMException('Night lights stopped','AbortError')
  }
  function publish(added:readonly string[],changed:readonly string[],removed:readonly string[]){
    revision++
    snapshot=undefined
    const change=Object.freeze({revision,added:Object.freeze(added),changed:Object.freeze(changed),removed:Object.freeze(removed)})
    if(added.length||changed.length||removed.length)options.invalidate?.()
    for(const [owner,fn] of [...listeners]){
      if(stopped||revision!==change.revision)break
      if(listeners.get(owner)===fn)try{fn(change)}catch(error){console.warn('Night light subscriber',owner,error)}
    }
  }
  function effective(s:Source):Source{
    if(s.gate!=='automatic'||twilight===1)return s
    return Object.freeze({...s,effectiveCandela:s.effectiveCandela*twilight})
  }
  // Moving inference has its own small spatial index and GPU batch. Rebuilding
  // the street survey on every wheel turn would dominate the presentation.
  let motion:Row=new Map(),active:Row=new Map(),movingNear=index([])
  let overrides=new Set<string>(),fixed:Row=new Map()
  function stageMotion(next:Row,excluded:Set<string>,added:string[],changed:string[],removed:string[]){
    const visible=new Map<string,Source>()
    for(const [key,s] of next)if(!excluded.has(key)){
      visible.set(key,s)
      const prior=active.get(key)
      if(!prior)added.push(identity(s))
      else if(prior!==s)changed.push(identity(s))
    }
    for(const [key,s] of active)if(!visible.has(key))removed.push(identity(s))
    const list=[...visible.values()].sort(compare)
    const commit=options.stageMotion?.(list)
    const bins=mobileIndex(list)
    return ()=>{
      commit?.()
      motion=next;active=visible;movingNear=bins;overrides=excluded
    }
  }
  function swap(owner:string,next?:Row){
    requireLight(!committing)
    // An authoritative removal must not uncover a still-loaded inference.
    // Releasing that explicit owner relinquishes its keys, including removals.
    const retired=new Set(suppressed.get(owner))
    if(next){
      for(const s of owners.get(owner)!.values())if(!s.inferred&&!next.has(s.id))retired.add(s.key)
      for(const s of next.values())if(!s.inferred)retired.delete(s.key)
    }
    const hidden=new Set(next?retired:[])
    for(const [name,keys] of suppressed)if(name!==owner)for(const key of keys)hidden.add(key)
    const winners=new Map<string,Source>(),physical=new Set<string>()
    for(const [key,row] of owners)for(const s of (key===owner?next?.values()??[]:row.values())){
      const kind=(s.inferred?'inferred/':'explicit/')+s.key
      requireLight(!physical.has(kind))
      physical.add(kind)
      if(!s.inferred||!hidden.has(s.key)&&!winners.has(s.key))winners.set(s.key,s)
    }
    for(const key of winners.keys())hidden.add(key)
    const sorted=Object.freeze([...winners.values()].sort(compare))
    const before=new Map(rows.map(s=>[identity(s),s]))
    const added:string[]=[],changed:string[]=[]
    for(const s of sorted){
      const id=identity(s),prior=before.get(id)
      if(!prior)added.push(id)
      else if(prior!==s)changed.push(id)
      before.delete(id)
    }
    const removed=[...before.keys()]
    const update=stageMotion(motion,hidden,added,changed,removed)
    if(added.length||changed.length||removed.length){
      const bins=index(sorted)
      const commit=options.stage?.(sorted)
      committing=true
      try{
        commit?.()
        update()
        rows=sorted;fixed=winners
        near=bins
        automatic=sorted.filter(s=>s.gate==='automatic'&&s.effectiveCandela>0).map(identity)
      }finally{committing=false}
    }else overrides=hidden
    if(next){
      owners.set(owner,next)
      suppressed.set(owner,retired)
    }else{
      owners.delete(owner)
      suppressed.delete(owner)
    }
    if(added.length||changed.length||removed.length)publish(added,changed,removed)
  }
  function register(owner:string):Handle{
    check()
    requireLight(name(owner)&&!owner.includes('/')&&!owners.has(owner))
    owners.set(owner,new Map())
    let last=-1,disposed=false
    function change(rev:number,records:readonly Fixture[],removed:readonly string[],replace:boolean){
      check()
      if(disposed)throw new DOMException('Night light owner disposed','AbortError')
      requireLight(Number.isSafeInteger(rev)&&rev>last&&Array.isArray(records)&&Array.isArray(removed))
      const next:Row=replace?new Map():new Map(owners.get(owner))
      const ids=new Set<string>()
      for(const id of removed){
        requireLight(name(id)&&!ids.has(id))
        ids.add(id)
        next.delete(id)
      }
      for(const input of records){
        const s=source(owner,input,1)
        requireLight(!ids.has(s.id))
        ids.add(s.id)
        next.set(s.id,s)
      }
      const prior=last
      last=rev
      try{swap(owner,next)}catch(error){last=prior;throw error}
    }
    return {
      replace:(rev,records)=>change(rev,records,[],true),
      patch:(rev,records,removed)=>change(rev,records,removed,false),
      dispose(){
        if(disposed||stopped)return
        disposed=true
        try{swap(owner)}catch(error){disposed=false;throw error}
      }
    }
  }
  function current():Snapshot{
    check()
    if(snapshot)return snapshot
    const all=active.size?Object.freeze([...rows,...active.values()].sort(compare)):rows
    return snapshot=Object.freeze({revision,instant,twilight,sources:twilight===1?all:Object.freeze(all.map(effective))})
  }
  const service:NightLights=Object.freeze({
    register,current,
    at(p:Point,normal?:Vec){
      check()
      point(p)
      requireLight((p.world===undefined||name(p.world))&&(p.level===undefined||Number.isSafeInteger(p.level)))
      return resolve([...near(p),...movingNear(p)].sort(compare).map(effective),p,normal,options.trace)
    },
    query(box:Bounds,world:string){
      check()
      requireLight(box&&name(world))
      const a=point(box.min),b=point(box.max)
      requireLight(a.x<=b.x&&a.y<=b.y&&a.z<=b.z)
      return Object.freeze(current().sources.filter(s=>s.world===world&&s.effectiveCandela>0&&intersects(s,box)))
    },
    subscribe(owner:string,fn:Listener){
      check()
      requireLight(name(owner)&&!listeners.has(owner)&&typeof fn==='function')
      const token:Listener=c=>fn(c)
      listeners.set(owner,token)
      return ()=>{if(listeners.get(owner)===token)listeners.delete(owner)}
    }
  })
  return {service,
    face(key:string){
      const light=active.get(key)??fixed.get(key)
      return light&&effective(light)
    },
    motion(records:readonly Source[]){
      check()
      const next:Row=new Map()
      for(const s of records){
        requireLight(s.inferred&&!next.has(s.key))
        next.set(s.key,s)
      }
      const added:string[]=[],changed:string[]=[],removed:string[]=[]
      stageMotion(next,overrides,added,changed,removed)()
      if(added.length||changed.length||removed.length)publish(added,changed,removed)
    },
    project(sample:{instant:number,twilight:number}){
      check()
      requireLight(Number.isSafeInteger(sample.instant)&&unit(sample.twilight))
      if(sample.instant===instant&&sample.twilight===twilight)return
      const changed=sample.twilight!==twilight
      instant=sample.instant
      twilight=sample.twilight
      options.apply?.(twilight)
      publish([],changed?[...automatic,...[...active.values()].filter(s=>s.gate==='automatic'&&s.effectiveCandela>0).map(identity)]:[],[])
    },
    refresh(){
      check()
      options.stage?.(rows)()
      options.invalidate?.()
    },
    stop(){
      if(stopped)return
      stopped=true
      rows=[];near=index(rows);snapshot=undefined;automatic=[]
      fixed.clear();active.clear();motion.clear();movingNear=index([]);overrides.clear()
      owners.clear();suppressed.clear();listeners.clear()
    }
  }
}
