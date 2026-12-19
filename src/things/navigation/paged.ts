import {graphOf,node,point,type Edge,type Request,type Itinerary,type Section,type Pose} from './search.ts'
import {key,type AreaKey} from '../world-streaming/index.ts'
export type Slice={edges:Edge[],ports:Record<string,AreaKey[]>,costs?:Record<string,[number,number,number[]][]>}
const size=262144
export class Blocks {
 private pages=new Map<string,{blocks:Uint8Array[],length:number}>()
 count=0
 peak=0
 evictions=0
 put(k:string,bytes:Uint8Array){
  const n=Math.ceil(bytes.length/size)
  if(n>8)return
  this.drop(k)
  while(this.count+n>8){this.drop(this.pages.keys().next().value!);this.evictions++}
  const blocks=Array.from({length:n},(_,i)=>{
   const b=new Uint8Array(size);b.set(bytes.subarray(i*size,(i+1)*size));return b
  })
  this.count+=n;this.peak=Math.max(this.peak,this.count*size)
  this.pages.set(k,{blocks,length:bytes.length})
 }
 private drop(k:string){this.count-=this.pages.get(k)?.blocks.length??0;this.pages.delete(k)}
 get(k:string){
  const p=this.pages.get(k)
  if(!p)return
  this.pages.delete(k);this.pages.set(k,p)
  const b=new Uint8Array(p.length)
  p.blocks.forEach((v,i)=>b.set(v.subarray(0,p.length-i*size),i*size))
  return b
 }
 clear(){this.pages.clear();this.count=0}
}
type Label={depth:number,head?:Label,unknown?:boolean,area:AreaKey,id:string,seconds:number,metres:number,exposed:number,transfers:number,prev?:Label,edge?:Section,path:string}
const compare=(a:Label,b:Label)=>a.exposed-b.exposed||a.seconds-b.seconds||a.metres-b.metres||a.transfers-b.transfers||(a.path<b.path?-1:a.path>b.path?1:0)
type Read=(k:AreaKey)=>Promise<Slice>
async function between(r:Request,from:Pose,goal:Pose,depart:number,read:Read,gates:string[]){
 const first:Label={depth:1,area:key(from.x,from.z),id:node(point(from),from.support),seconds:0,metres:0,exposed:0,transfers:0,path:''}
 const queue=[first],seen=new Map<string,Label>(),target=node(point(goal),goal.support)
 let winner:Label|undefined
 while(queue.length){
  const entry=queue.sort(compare).shift()!
  if(winner&&compare(entry,winner)>0)break
  const prior=seen.get(entry.area+'/'+entry.id+'/'+(entry.edge?.gate??''))
  if(prior&&compare(prior,entry)<=0)continue
  const {edges,ports,costs}=await read(entry.area)
  // A directed cut with no outgoing witness cannot lead to another area.
  // Re-expand all other paths at current speeds and departure time.
  if(entry!==first&&costs?.[entry.id]?.length===0&&entry.area!==key(goal.x,goal.z)&&!ports[target])continue
  const {graph,start,end}=graphOf(edges.filter(e=>!e.private||r.knowledge?.includes(e.private)),from,goal,r.profile)
  if(entry===first&&!start)return
  const pending=[entry],local=new Map<string,Label>()
  while(pending.length){
   const s=pending.pop()!,id=s.area+'/'+s.id+'/'+(s.edge?.gate??'')
   const visited=ports[s.id]?seen:local
   const old=visited.get(id)
   if(old&&compare(old,s)<=0)continue
   visited.set(id,s)
   if(s.id===target&&end&&(!winner||compare(s,winner)<0))winner=s
   for(const area of ports[s.id]??[]){
    const previous=seen.get(area+'/'+s.id+'/'+(s.edge?.gate??''))
    if(previous&&compare(previous,s)<=0)continue
    // Carry only the first working window into a long search. From the
    // cursor boundary the owner requests a fresh window at its actual time.
    const head=s.head??(s.depth>=8&&!r.via?.length&&!s.edge?.gate?s:undefined)
    queue.push({...s,area,depth:s.depth+1,head,prev:head?undefined:s.prev})
   }
   for(const e of graph.get(s.id)??[]){
    let wait=Math.max(0,(e.opens??depart)-depart-s.seconds)
    if(e.signal&&e.signal[0]>=0&&e.gate&&s.edge?.gate!==e.gate&&!gates.includes(e.gate)){
     const phase=((depart+s.seconds+wait+e.signal[0]*33+e.signal[1])%66+66)%66
     if(phase>=27.5)wait+=66-phase
    }
    const seconds=s.seconds+wait+e.seconds
    if(!Number.isFinite(seconds)||winner&&!r.profile.preferShelter&&seconds>winner.seconds)continue
    const next:Label={area:s.area,id:node(e.b,e.to??e.support),prev:s.head?undefined:s,depth:s.depth,head:s.head,
     unknown:s.unknown||!!e.gate,path:s.path+'/'+e.id,seconds,metres:s.metres+e.metres,
     exposed:s.exposed+(r.profile.preferShelter&&!e.shelter?e.seconds:0),transfers:s.transfers+Number(e.kind==='lift'),edge:{...e,wait}}
    let lo=0,hi=pending.length
    while(lo<hi){const m=(lo+hi)>>1;if(compare(pending[m],next)>0)lo=m+1;else hi=m}
    pending.splice(lo,0,next)
   }
  }
 }
 if(!winner)return
 const sections:Section[]=[]
 for(let q:Label|undefined=winner.head??winner;q?.edge;q=q.prev)sections.push(q.edge)
 return {more:!!winner.head,unknown:winner.unknown,seconds:winner.seconds,metres:winner.metres,sections:sections.reverse()}
}
export async function paged(r:Request,read:Read,gates:string[]=[]){
 if(!Number.isFinite(r.departure))throw Error('Invalid departure')
 let best:Itinerary|undefined
 outer:for(const goal of r.alternatives??[r.goal]){
  let from=r.start,metres=0,seconds=0,more=false,unknownWait=false
  const sections:Section[]=[]
  for(const stop of [...r.via??[],goal]){
   const part=await between(r,from,stop,r.departure+seconds,read,gates)
   if(!part)continue outer
   more||=part.more;unknownWait||=!!part.unknown;seconds+=part.seconds;metres+=part.metres;sections.push(...part.sections);from=stop
  }
  if(!best||seconds<best.seconds||seconds===best.seconds&&metres<best.metres)best={goal,sections,metres,seconds,unknownWait,...more?{more:true}:{}}
 }
 return best
}
