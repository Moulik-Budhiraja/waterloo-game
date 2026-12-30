import type {Vec} from '../perception/senses.ts'
import {lamp} from '../wet-reflections-at-night/kernel.ts'
import {name,point,requireLight,resolve,source,unit,type Fixture,type Point,type Source,type Trace} from './photometry.ts'
export type {Fixture,Point,Source,RGB} from './photometry.ts'

type Row=Map<string,Source>
type Change=Readonly<{revision:number,added:readonly string[],changed:readonly string[],removed:readonly string[]}>
type Snapshot=Readonly<{revision:number,instant:number,twilight:number,sources:readonly Source[]}>
type Bounds={min:Vec,max:Vec}
const same=(a:Vec,b:Vec)=>a.x===b.x&&a.y===b.y&&a.z===b.z
type Listener=(change:Change)=>void
type Handle={
  replace(revision:number,records:readonly Fixture[]):void
  patch(revision:number,upserts:readonly Fixture[],removedIds:readonly string[]):void
  dispose():void
}
export type NightLights=Readonly<{
  register(owner:string):Handle
  current():Snapshot
  streetLamps():Readonly<Omit<Snapshot,'sources'>&{sources:number}>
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
  const rr=s.rangeM*s.rangeM
  for(let i=0;i<s.samples.length;i++){
    const p=s.samples[i],x=Math.max(min.x-p.x,0,p.x-max.x)
    if(x*x>rr)continue
    const z=Math.max(min.z-p.z,0,p.z-max.z)
    if(z*z>rr)continue
    const y=Math.max(min.y-p.y,0,p.y-max.y)
    if(x*x+y*y+z*z<=rr)return true
  }
  return false
}

// CPU probes use the same physical footprints as the shader. Broad lights
// stay in an overflow list so a finite but enormous reach cannot hang setup.
const cell=(n:number)=>Math.floor(n/16)
const reach=(s:Source)=>s.rangeM+(s.width||s.height?Math.hypot(s.width??0,s.height??0)/4:0)
const overflow=(p:Vec,r:number)=>r>256||Math.max(Math.abs(p.x),Math.abs(p.z))>1e12
function index(sources:readonly Source[]){
  // Keep the ordered east-west columns, but store the north-south span
  // only once per source. Most occupied cells never receive a CPU probe.
  type Column={ids:number[],hits?:Map<number,Source[]>}
  const columns=new Map<number,Column>(),broad:Source[]=[]
  const spans=new Float64Array(2*sources.length)
  for(let i=0;i<sources.length;i++){
    const s=sources[i],r=reach(s),p=s.position
    if(overflow(p,r)){broad.push(s);continue}
    spans[2*i]=cell(p.z-r)
    spans[2*i+1]=cell(p.z+r)
    for(let x=cell(p.x-r),end=cell(p.x+r);x<=end;x++){
      const column=columns.get(x)
      if(column)column.ids.push(i)
      else columns.set(x,{ids:[i]})
    }
  }
  let x=NaN,z=NaN,last:Sources=[]
  return (p:Point)=>{
    const i=cell(p.x),j=cell(p.z)
    if(x===i&&z===j)return last
    x=i;z=j
    const column=columns.get(i)
    if(!column)return last=broad
    let nearby=column.hits?.get(j)
    if(!nearby){
      nearby=[]
      for(let k=0;k<column.ids.length;k++){
        const n=column.ids[k]
        if(spans[2*n]<=j&&j<=spans[2*n+1])nearby.push(sources[n])
      }
      if(nearby.length)(column.hits??=new Map()).set(j,nearby)
    }
    return last=merge(nearby,broad)
  }
}
const compare=(a:Source,b:Source)=>cmp(a.owner,b.owner)||cmp(a.id,b.id)
type Sources=readonly Source[]

// Both stages publish in owner/id order. Stable ties keep the fixed source
// first, as in the original concatenation followed by a stable sort.
function merge(fixed:Sources,moving:Sources):Sources{
  if(!moving.length)return fixed
  if(!fixed.length)return moving
  const result=new Array<Source>(fixed.length+moving.length)
  let i=0,j=0,k=0
  while(i<fixed.length&&j<moving.length)
    result[k++]=compare(fixed[i],moving[j])<=0?fixed[i++]:moving[j++]
  while(i<fixed.length)result[k++]=fixed[i++]
  while(j<moving.length)result[k++]=moving[j++]
  return result
}
function effective(s:Source,twilight:number):Source{
  if(s.gate!=='automatic'||twilight===1)return s
  return Object.freeze({...s,effectiveCandela:s.effectiveCandela*twilight})
}
function projected(rows:Sources,twilight:number):Sources{
  if(twilight===1)return rows
  let scaled:Source[]|undefined
  for(let i=0;i<rows.length;i++)if(rows[i].gate==='automatic'){
    scaled??=[...rows]
    scaled[i]=effective(rows[i],twilight)
  }
  return scaled??rows
}

// Page revision reads do not need a city-wide light list. Capture the
// committed arrays and gate here, so even an unread snapshot can outlive
// the registry. Moving lights share the same fixed projection until dusk,
// dawn or a new survey actually changes its values.
type Layer={rows:Sources,values?:Sources,split?:[Sources,Sources],lamps?:number}
type View={fixed:Layer,moving:Layer,twilight:number,all?:Sources}
// The reflection status only needs a count. The owner's light classification
// is independent of the twilight projection and of the merged display order.
function lampCount(layer:Layer){
  if(layer.lamps===undefined){
    let count=0
    for(const s of layer.rows)if(lamp(s))count++
    layer.lamps=count
  }
  return layer.lamps
}
function values(layer:Layer,twilight:number){
  return layer.values??=projected(layer.rows,twilight)
}
function assemble({fixed,moving,twilight}:View):Sources{
  const a=values(fixed,twilight),b=values(moving,twilight)
  if(!a.length||!b.length)return a.length?a:b
  // Vehicle and signal ids normally occupy a single owner interval.
  // Reuse the two spans so subsequent poses only copy references.
  const parts=fixed.split
  if(parts&&(!parts[0].length||compare(parts[0].at(-1)!,b[0])<=0)&&
    (!parts[1].length||compare(b[b.length-1],parts[1][0])<0))return parts[0].concat(b,parts[1])
  let lo=0,hi=a.length
  while(lo<hi){
    const mid=Math.floor((lo+hi)/2)
    if(compare(a[mid],b[0])<=0)lo=mid+1
    else hi=mid
  }
  if(lo<a.length&&compare(b[b.length-1],a[lo])>=0)return merge(a,b)
  const before=a.slice(0,lo),after=a.slice(lo)
  fixed.split=[before,after]
  return before.concat(b,after)
}
function reading(revision:number,instant:number,view:View):Snapshot{
  const {twilight}=view
  if(view.all)return Object.freeze({revision,instant,twilight,sources:view.all})
  let pending:View|undefined=view,rows:Sources
  return Object.freeze({revision,instant,twilight,
    get sources(){
      if(pending){
        rows=pending.all??=Object.freeze(assemble(pending))
        // A retained snapshot only needs its final array, not the staging
        // lists or the old projection cache as well.
        pending=undefined
      }
      return rows
    }
  })
}

// A few CPU readers can cross several city blocks in one update. Building
// thousands of short-lived buckets for those queries costs more than a scan
// through the ordered cell extents. Project lazily, only on the first query
// of the committed pose. Failed staging leaves the previous lookup intact.
function mobileIndex(){
  let rows:Sources|undefined,ranges=new Float64Array(0)
  let last:Source[]=[],x=NaN,z=NaN
  return (list:Sources,p:Point)=>{
    const i=cell(p.x),j=cell(p.z)
    if(rows!==list){
      if(ranges.length<4*list.length)ranges=new Float64Array(4*list.length)
      for(let n=0,k=0;n<list.length;n++,k+=4){
        const s=list[n],q=s.position,r=reach(s)
        if(overflow(q,r)){
          ranges[k]=ranges[k+2]=-Infinity
          ranges[k+1]=ranges[k+3]=Infinity
        }else{
          ranges[k]=cell(q.x-r);ranges[k+1]=cell(q.x+r)
          ranges[k+2]=cell(q.z-r);ranges[k+3]=cell(q.z+r)
        }
      }
      rows=list
    }else if(x===i&&z===j)return last
    x=i;z=j
    last=[]
    for(let n=0,k=0;n<list.length;n++,k+=4)
      if(ranges[k]<=i&&ranges[k+1]>=i&&ranges[k+2]<=j&&ranges[k+3]>=j)last.push(list[n])
    return last
  }
}

export function registry(options:Inputs={}){
  const suppressed=new Map<string,Set<string>>()
  const owners=new Map<string,Row>(),listeners=new Map<string,Listener>()
  let stopped=false,committing=false,revision=0,instant=0,twilight=0
  let rows:Sources=Object.freeze([]),near:ReturnType<typeof index>|undefined,snapshot:Snapshot|undefined
  let moving:Sources=Object.freeze([]),view:View|undefined,stationary:Layer|undefined
  let projectedFaces:WeakMap<Source,Source>|undefined
  let lastProbe:{fixed:Sources,moving:Sources,lights:Sources}|undefined
  const regions:(Bounds & {world:string,lights:Sources})[]=[]
  let cachedLights=0
  function reset(){
    view=undefined;stationary=undefined;lastProbe=undefined;projectedFaces=undefined
    regions.length=0;cachedLights=0
  }
  function local(s:Source):Source{
    if(twilight===1||s.gate!=='automatic')return s
    const cache=projectedFaces??=new WeakMap<Source,Source>()
    const prior=cache.get(s)
    if(prior)return prior
    const value=effective(s,twilight)
    cache.set(s,value)
    return value
  }
  let automatic:readonly string[]=[]
  function check(){
    if(stopped)throw new DOMException('Night lights stopped','AbortError')
  }
  function publish(added:readonly string[],changed:readonly string[],removed:readonly string[]){
    revision++
    snapshot=undefined
    if(view&&view.moving.rows!==moving)view=undefined
    const change=Object.freeze({revision,added:Object.freeze(added),changed:Object.freeze(changed),removed:Object.freeze(removed)})
    if(added.length||changed.length||removed.length)options.invalidate?.()
    for(const [owner,fn] of [...listeners]){
      if(stopped||revision!==change.revision)break
      if(listeners.get(owner)===fn)try{fn(change)}catch(error){console.warn('Night light subscriber',owner,error)}
    }
  }
  // Moving inference has its own small spatial index and GPU batch. Rebuilding
  // the street survey on every wheel turn would dominate the presentation.
  type Maps={motion:Row,active:Row}
  // A layout can replace both maps when all submissions are visible and frozen.
  type Layout={order:Int32Array,byKey?:Map<string,number>}
  let batch:Maps|Layout={motion:new Map(),active:new Map()},movingNear=mobileIndex()
  let overrides=new Set<string>(),fixed:Row=new Map()
  // Keep the sorted survivors when a car or indicator enters or leaves.
  // Reordered or equal identities need the original stable submission order.
  function priorOrder(next:Row){
    if(!moving.length||!next.size)return
    const list=new Array<Source>(Math.min(next.size,moving.length))
    let n=0
    for(let i=0;i<moving.length;i++){
      const value=next.get(moving[i].key)
      if(!value)continue
      if(n&&compare(list[n-1],value)>=0)return
      list[n++]=value
    }
    list.length=n
    return list
  }
  // Live keys usually follow the same order as owner/id. Otherwise retain
  // the key index built while mapping submission order to draw order.
  function movingFace(key:string){
    if('active' in batch)return batch.active.get(key)
    if(batch.byKey){
      const i=batch.byKey.get(key)
      return i===undefined?undefined:moving[i]
    }
    if(typeof key!=='string')return
    let lo=0,hi=moving.length
    while(lo<hi){
      const mid=(lo+hi)>>>1,s=moving[mid]
      if(s.key===key)return s
      if(s.key<key)lo=mid+1
      else hi=mid
    }
  }
  // Rebuild the submission-order map only for a full transaction.
  function motionMaps(state=batch,list=moving):Maps{
    if('active' in state)return state
    const row:Row=new Map()
    for(const i of state.order){const s=list[i];row.set(s.key,s)}
    return {motion:row,active:row}
  }
  // After two identical key sequences, remember each submitted row's
  // position in the sorted list. Keep the original key order for notices.
  function remap(list:Sources,visible:Row,active:Row){
    if(visible.size!==active.size)return
    const keys=visible.keys()
    for(const key of active.keys())if(keys.next().value!==key)return
    let keyed=true
    const byKey=new Map<string,number>(),order=new Int32Array(list.length)
    for(let i=0;i<list.length;i++){
      if(!Object.isFrozen(list[i]))return
      const key=list[i].key
      if(keyed&&(typeof key!=='string'||i&&list[i-1].key>=key))keyed=false
      byKey.set(key,i)
    }
    let i=0
    for(const key of visible.keys())order[i++]=byKey.get(key)!
    return {order,byKey:keyed?undefined:byKey}
  }
  // During recovery the last published pose wins. A submission made by
  // preparation already reached the screen. One made during the write
  // may have been overwritten, so present its current list again.
  function restoreMotion(){
    let pose:Sources
    do{
      pose=moving
      const upload=options.stageMotion?.(pose)
      if(pose!==moving)return
      upload?.()
    }while(pose!==moving)
  }
  // Only a new survey that changes which submitted keys are visible
  // invalidates the staged draw. Recheck before and after an upload.
  function reconcile(next:Layout|Maps,list:Source[],uploaded:boolean){
    const {motion,active}=motionMaps(next,list)
    for(const key of motion.keys()){
      const visible=!overrides.has(key)
      if(active.has(key)===visible)continue
      const previous=motionMaps().active
      committing=true
      try{
        return stageMotion(motion,previous,overrides,[],[],[])()??previous
      }catch(error){
        // The interrupted upload can have overwritten a nested commit.
        // Roll back to the last published pose, never the rejected one.
        if(uploaded)restoreMotion()
        throw error
      }finally{committing=false}
    }
  }
  function stageList(list:Source[],next:Layout|Maps,excluded:Set<string>):()=>Row|undefined{
    const prior=batch,initial=moving,survey=overrides,commit=options.stageMotion?.(list)
    return ()=>{
      if(excluded===survey&&survey!==overrides){
        const displaced=reconcile(next,list,false)
        if(displaced)return displaced
      }
      const prepared=overrides
      commit?.()
      if(excluded===survey&&prepared!==overrides){
        const displaced=reconcile(next,list,true)
        if(displaced)return displaced
      }
      // A nested pose can change submission order without moving any
      // lamps. Keep its order for removals before replacing the batch.
      const displaced=initial===moving&&prior===batch?undefined:motionMaps().active
      batch=next
      if(excluded!==survey)overrides=excluded
      if(moving.length!==list.length||list.some((s,i)=>s!==moving[i])){
        moving=list;lastProbe=undefined;view=undefined;snapshot=undefined
      }
      return displaced
    }
  }
  function publishMotion(displaced:Row|undefined,added:string[],changed:string[],removed:string[],
    fixedAdded=0,fixedChanged=0,fixedRemoved=0){
    if(displaced){
      // Only the motion suffix is relative to the superseded pose.
      added.length=fixedAdded;changed.length=fixedChanged;removed.length=fixedRemoved
      const {active}=motionMaps()
      for(const s of active.values()){
        const prior=displaced.get(s.key)
        if(!prior)added.push(identity(s))
        else if(prior!==s)changed.push(identity(s))
      }
      for(const s of displaced.values())if(!active.has(s.key))removed.push(identity(s))
    }
    if(added.length||changed.length||removed.length)publish(added,changed,removed)
  }
  // Indicators can appear between two retained lights. Match the surviving
  // keys in submission order, then put new keys into the sorted draw order.
  // Reorders, ties and suppressed keys use the full motion transaction.
  function editPose(records:Sources,prior:Int32Array,first:number,changed:string[]){
    // Each old draw slot holds the new submission index + 1, or zero for a removal.
    const ranks=new Int32Array(prior.length),incoming:number[]=[],added:string[]=[],removed:string[]=[]
    for(let i=0;i<first;i++)ranks[prior[i]]=i+1
    let cursor=first
    for(let i=first;i<records.length;i++){
      const s=records[i]
      if(!s.inferred||!Object.isFrozen(s))return false
      if(cursor===prior.length||s.key!==moving[prior[cursor]].key){
        if(!movingFace(s.key)){
          // Large additions are cheaper to sort together than to splice one at a time.
          if(typeof s.key!=='string'||overrides.has(s.key)||incoming.length>=64)return false
          added.push(identity(s));incoming.push(i)
          continue
        }
        while(cursor<prior.length&&s.key!==moving[prior[cursor]].key)
          removed.push(identity(moving[prior[cursor++]]))
        if(cursor===prior.length)return false
      }
      const rank=prior[cursor++],before=moving[rank]
      if(before!==s){
        if(before.owner!==s.owner||before.id!==s.id)return false
        changed.push(identity(s))
      }
      ranks[rank]=i+1
    }
    while(cursor<prior.length)removed.push(identity(moving[prior[cursor++]]))
    const sorted:number[]=[]
    for(let i=0;i<ranks.length;i++)if(ranks[i])sorted.push(ranks[i]-1)
    for(const i of incoming){
      let lo=0,hi=sorted.length
      while(lo<hi){
        const mid=(lo+hi)>>>1,c=compare(records[i],records[sorted[mid]])
        if(!c)return false
        if(c<0)hi=mid
        else lo=mid+1
      }
      // Preserve strict key order too, including between newly added lamps.
      const key=records[i].key
      if(lo&&records[sorted[lo-1]].key>=key)return false
      if(lo<sorted.length&&records[sorted[lo]].key<=key)return false
      sorted.splice(lo,0,i)
    }
    const list=new Array<Source>(records.length),order=new Int32Array(records.length)
    for(let i=0;i<sorted.length;i++){
      list[i]=records[sorted[i]]
      order[sorted[i]]=i
    }
    publishMotion(stageList(list,{order},overrides)(),added,changed,removed)
    return true
  }
  function pose(records:Sources){
    if('active' in batch)return false
    const {order,byKey}=batch
    const list=new Array<Source>(records.length),changed:string[]=[]
    for(let i=0;i<records.length;i++){
      const rank=order[i],s=records[i],prior=moving[rank]
      if(!prior||prior!==s){
        if(!s.inferred)return false
        if(!prior||s.key!==prior.key)return !byKey&&editPose(records,order,i,changed)
        if(s.owner!==prior.owner||s.id!==prior.id||!Object.isFrozen(s))return false
        changed.push(identity(s))
      }
      list[rank]=s
    }
    if(records.length<order.length)return !byKey&&editPose(records,order,records.length,changed)
    const displaced=stageList(list,batch,overrides)()
    if(displaced||changed.length)publishMotion(displaced,[],changed,[])
    return true
  }
  function stageMotion(next:Row,active:Row,excluded:Set<string>,added:string[],changed:string[],removed:string[]){
    // Only a suppressed moving inference needs a separate visible map.
    let visible=next
    let ordered=excluded===overrides?priorOrder(next):undefined
    const retained=ordered?.length
    for(const s of next.values()){
      const key=s.key
      if(retained!==next.size&&excluded.has(key)){
        if(visible===next)visible=new Map(next)
        visible.delete(key)
        continue
      }
      const prior=active.get(key)
      if(!prior){added.push(identity(s));ordered?.push(s)}
      else if(prior!==s)changed.push(identity(s))
    }
    if(retained!==moving.length)for(const s of active.values())if(!visible.has(s.key))removed.push(identity(s))
    if(ordered&&retained!==ordered.length){
      ordered.sort(compare)
      for(let i=1;i<ordered.length;i++)if(!compare(ordered[i-1],ordered[i])){ordered=undefined;break}
    }
    const list=ordered??[...visible.values()].sort(compare)
    const layout=ordered&&visible===next?remap(list,visible,active):undefined
    return stageList(list,layout??{motion:next,active:visible},excluded)
  }
  // Newly streamed panes can change light paths without changing socket
  // ownership. In that case every key and every winner keeps its rank.
  // Submit fresh sources to the renderer and subscribers even on this path.
  function remount(owner:string,next?:Row){
    const prior=owners.get(owner)
    if(!next||!prior||prior.size!==next.size)return
    for(const s of next.values()){
      const old=prior.get(s.id)
      if(!old||old.key!==s.key||old.inferred!==s.inferred)return
    }
    const sorted=new Array<Source>(rows.length)
    for(let i=0;i<rows.length;i++){
      const s=rows[i]
      sorted[i]=s.owner===owner?next.get(s.id)!:s
    }
    return {sorted:Object.freeze(sorted),winners:undefined,retired:new Set(suppressed.get(owner)),excluded:new Set(overrides)}
  }
  function resolveWinners(owner:string,next?:Row){
    // An authoritative removal must not uncover a still-loaded inference.
    // Releasing that explicit owner relinquishes its keys, including removals.
    const retired=new Set(suppressed.get(owner))
    if(next){
      for(const s of owners.get(owner)!.values())if(!s.inferred&&!next.has(s.id))retired.add(s.key)
      for(const s of next.values())if(!s.inferred)retired.delete(s.key)
    }
    const hidden=new Set(next?retired:[])
    for(const [name,keys] of suppressed)if(name!==owner)for(const key of keys)hidden.add(key)
    const winners=new Map<string,Source>(),inferred=new Set<string>(),explicit=new Set<string>()
    function take(s:Source){
      const keys=s.inferred?inferred:explicit
      requireLight(!keys.has(s.key))
      keys.add(s.key)
      if(!s.inferred||!hidden.has(s.key)&&!winners.has(s.key))winners.set(s.key,s)
    }
    for(const [key,row] of owners)(key===owner?next:row)?.forEach(take)
    // Keep the two uniqueness checks separate until every owner passes.
    // Their union and the retired keys hide exactly the same moving lamps.
    const excluded=inferred
    explicit.forEach(key=>excluded.add(key))
    hidden.forEach(key=>excluded.add(key))
    const sorted=Object.freeze([...winners.values()].sort(compare))
    return {sorted,winners,retired,excluded}
  }
  function swap(owner:string,next?:Row){
    requireLight(!committing)
    const {sorted,winners,retired,excluded}=remount(owner,next)??resolveWinners(owner,next)
    // A survey replacement can touch thousands of lamps. Both snapshots
    // are already sorted and each owner publishes at most one row per id.
    const added:string[]=[],changed:string[]=[],removed:string[]=[],switched:string[]=[]
    let i=0
    for(let j=0;j<sorted.length;j++){
      const s=sorted[j]
      if(winners)while(i<rows.length&&compare(rows[i],s)<0)removed.push(identity(rows[i++]))
      const key=identity(s)
      if(winners&&(i===rows.length||compare(rows[i],s)>0))added.push(key)
      else if(rows[i++]!==s)changed.push(key)
      if(s.gate==='automatic'&&s.effectiveCandela>0)switched.push(key)
    }
    while(i<rows.length)removed.push(identity(rows[i++]))
    // Keep this batch across survey callbacks. A nested pose replaces the
    // batch without mutating a map held by an earlier transaction.
    const {motion,active}=motionMaps()
    const fixedAdded=added.length,fixedChanged=changed.length,fixedRemoved=removed.length
    let displaced:Row|undefined
    committing=true
    try{
      const prior=batch,initial=moving
      let update=stageMotion(motion,active,excluded,added,changed,removed)
      if(!added.length&&!changed.length&&!removed.length&&(initial!==moving||prior!==batch)){
        // Releasing a retired key may have no visible effect until the
        // staging callback submits a new vehicle that uses it.
        const current=motionMaps()
        update=stageMotion(current.motion,current.active,excluded,added,changed,removed)
      }
      if(added.length||changed.length||removed.length){
        const commit=options.stage?.(sorted)
        commit?.()
        try{
          displaced=update()
        }catch(error){
          // The moving upload failed after the fixed page was installed.
          // Mount the still-published survey before returning the error.
          if(commit)options.stage?.(rows)?.()
          throw error
        }
        rows=sorted
        // Update face lookups only after both uploads succeed.
        if(winners)fixed=winners
        else for(const lamp of rows)if(lamp.owner===owner)fixed.set(lamp.key,lamp)
        reset()
        near=undefined
        automatic=switched
      }else overrides=excluded
    }finally{committing=false}
    if(next){
      owners.set(owner,next)
      suppressed.set(owner,retired)
    }else{
      owners.delete(owner)
      suppressed.delete(owner)
    }
    publishMotion(displaced,added,changed,removed,fixedAdded,fixedChanged,fixedRemoved)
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
  function selection(){
    return view??={fixed:stationary??={rows},moving:{rows:moving},twilight}
  }
  function current():Snapshot{
    check()
    return snapshot??=reading(revision,instant,selection())
  }
  const service:NightLights=Object.freeze({
    register,current,
    streetLamps(){
      check()
      const v=selection()
      return Object.freeze({revision,instant,twilight,sources:lampCount(v.fixed)+lampCount(v.moving)})
    },
    at(p:Point,normal?:Vec){
      check()
      point(p)
      requireLight((p.world===undefined||name(p.world))&&(p.level===undefined||Number.isSafeInteger(p.level)))
      // Only point probes need this index. A survey can be replaced several
      // times while the renderer and area queries use their own lookups.
      const fixed=(near??=index(rows))(p),localRows=movingNear(moving,p)
      if(lastProbe?.fixed!==fixed||lastProbe.moving!==localRows){
        const lights:Source[]=[]
        for(const s of merge(fixed,localRows))if(s.effectiveCandela&&(twilight||s.gate!=='automatic'))lights.push(local(s))
        lastProbe={fixed,moving:localRows,lights}
      }
      // Only the candidate set is reusable. A point, normal, projector or
      // occluder can change even between two reads of the same cell.
      return resolve(lastProbe.lights,p,normal,options.trace)
    },
    query(box:Bounds,world:string){
      check()
      requireLight(box&&name(world))
      const min=point(box.min),max=point(box.max)
      requireLight(min.x<=max.x&&min.y<=max.y&&min.z<=max.z)
      const {fixed,moving}=selection()
      const bounds={min,max}
      // In daylight an automatic source cannot appear in this query. A
      // page lease need not instantiate thousands of zero-power copies.
      const hit=(s:Source)=>s.world===world&&s.effectiveCandela>0&&(twilight!==0||s.gate!=='automatic')&&intersects(s,bounds)
      const select=(layer:Layer)=>(twilight?values(layer,twilight):layer.rows).filter(hit)
      let region=regions.find(r=>world===r.world&&same(min,r.min)&&same(max,r.max))
      if(!region){
        region={world,min,max,lights:select(fixed)}
        // Overlapping queries can cover the whole world. Cache at most
        // one survey's worth of references, including repeated entries.
        cachedLights+=region.lights.length
        while(regions.length>=32||cachedLights>rows.length)cachedLights-=regions.shift()!.lights.length
        regions.push(region)
      }
      return Object.freeze(merge(region.lights,select(moving)))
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
      const light=movingFace(key)??fixed.get(key)
      return light&&local(light)
    },
    motion(records:readonly Source[]){
      check()
      if(pose(records))return
      const next:Row=new Map()
      for(const s of records){
        requireLight(s.inferred&&!next.has(s.key))
        next.set(s.key,s)
      }
      const added:string[]=[],changed:string[]=[],removed:string[]=[]
      const displaced=stageMotion(next,motionMaps().active,overrides,added,changed,removed)()
      publishMotion(displaced,added,changed,removed)
    },
    project(sample:{instant:number,twilight:number}){
      check()
      requireLight(Number.isSafeInteger(sample.instant)&&unit(sample.twilight))
      if(sample.instant===instant&&sample.twilight===twilight)return
      const changed=sample.twilight!==twilight
      if(!Object.is(sample.twilight,twilight))reset()
      instant=sample.instant
      twilight=sample.twilight
      options.apply?.(twilight)
      const notices=changed?[...automatic]:[]
      if(changed){
        const add=(s:Source)=>{if(s.gate==='automatic'&&s.effectiveCandela>0)notices.push(identity(s))}
        if('order' in batch)for(const i of batch.order)add(moving[i])
        else batch.active.forEach(add)
      }
      publish([],notices,[])
    },
    refresh(){
      check()
      options.stage?.(rows)()
      options.invalidate?.()
    },
    stop(){
      if(stopped)return
      stopped=true
      rows=[];moving=[];near=undefined;snapshot=undefined;reset();automatic=[]
      batch={motion:new Map(),active:new Map()}
      fixed.clear();movingNear=mobileIndex();overrides.clear()
      owners.clear();suppressed.clear();listeners.clear()
    }
  }
}
