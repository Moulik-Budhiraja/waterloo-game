export type Point=[number,number]
export type Pose={x:number,z:number,y?:number,support:string}
export type Profile={mode:'walk'|'drive',avoid?:{edge:string,at:Point},width?:number,length?:number,turnRadius?:number,preferShelter?:boolean,role?:string,pace?:number,radius?:number,height?:number,stepFree?:boolean,maxGrade?:number,minWidth?:number,maxBoardingGap?:number,grants?:string[]}
export type Request={actor:string,trip:string,standing?:boolean,knowledge?:string[],vehicle?:string,start:Pose,goal:Pose,alternatives?:Pose[],via?:Pose[],entrances?:string[],bank?:string,departure:number,profile:Profile}
export type Edge={id:string,row:number,start:number,end:number,a:Point,b:Point,width:number,kind:string,surface:string,support:string,
 municipal?:number[],sourceRow?:number,direction?:number,line?:number,entry?:number,private?:string,shelter?:boolean,opens?:number,roles?:string[],ceiling?:number,bend?:number,to?:string,y0?:number,y1?:number,grade?:number,gap?:number,duration?:number,room?:string,deck?:number,
 name?:string,gate?:string,signal?:[number,number],oneWay?:boolean,limit?:number,closed?:boolean,access?:string}
// A controller publishes a periodic entry window in elapsed seconds. This is
// search data only. An owner must still read the live gate at first contact.
export type Window={start:number,duration:number,period:number,unknownWait:boolean,notBefore?:number}
export type Windows=Record<string,Window>
export function windowWait(w:Window,arrival:number){
 const start=Math.max(arrival,w.notBefore??arrival),t=start-w.start
 if(w.duration>=w.period)return start-arrival
 const cycle=Math.floor(t/w.period)
 const close=w.start+cycle*w.period+w.duration,next=w.start+(cycle+1)*w.period
 // Compare absolute boundaries: subtracting the origin can round a cutoff
 // back into the open interval, or put an opening in the previous cycle.
 // Allow for rounded time inputs, the cycle product and both additions.
 // Include the product's scale even when an earlier cycle cancels the origin.
 const roundoff=4*Number.EPSILON*Math.max(Math.abs(start),Math.abs(w.start),Math.abs(cycle*w.period))
 return close-start>roundoff||next-start<=roundoff?start-arrival:next-arrival
}
export function gateCost(e:Edge,previous:string|undefined,arrival:number,overrides:string[],windows:Windows){
 let wait=Math.max(0,(e.opens??arrival)-arrival)
 if(e.gate&&previous!==e.gate){
  const w=windows[e.gate]
  if(w){
   wait+=windowWait(w,arrival+wait)
  }else if(e.signal&&e.signal[0]>=0&&!overrides.includes(e.gate)){
   const phase=((arrival+wait+e.signal[0]*33+e.signal[1])%66+66)%66
   if(phase>=27.5)wait+=66-phase
  }
 }
 return wait
}
export type Section=Edge&{metres:number,seconds:number,reverse:boolean,wait:number}
export type Itinerary={more?:boolean,sections:Section[],goal:Pose,metres:number,seconds:number,unknownWait:boolean}
export const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const point=(p:Pick<Pose,'x'|'z'>):Point=>[p.x,p.z]
export const mix=(a:Point,b:Point,t:number):Point=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
export function fits(width:number,p:Profile){
 const r=p.radius??.3,h=p.height??1.74,v=p.pace??1.33
 if(p.mode==='drive')return [width,p.width??1.814,p.length??4.736,h,v].every(x=>Number.isFinite(x)&&x>0)&&width>(p.width??1.814)
 return p.mode==='walk'&&[width,r,h,v].every(x=>Number.isFinite(x)&&x>0)&&width>2*r
}
export function allowed(e:Edge,p:Profile){
 if((p.mode==='drive')!==(e.kind==='drive'||e.kind==='turn'))return false
 if(e.roles&&!e.roles.includes(p.role??'')||e.ceiling!==undefined&&e.ceiling<(p.height??1.74)||e.bend!==undefined&&e.bend<(p.turnRadius??0))return false
 return !e.closed&&fits(e.width,p)&&(!e.access||p.grants?.includes(e.access))&&(!p.stepFree||e.kind!=='steps'&&e.kind!=='curb'&&e.width>=(p.minWidth??0)&&
  (e.kind==='lift'?(p.maxBoardingGap===undefined||e.gap!==undefined&&e.gap<=p.maxBoardingGap):
  p.maxGrade===undefined||e.grade!==undefined&&e.grade<=p.maxGrade))&&(e.limit??1)>0
}
export function project(edges:Edge[],p:Pose,profile:Profile){
 let best:{edge:Edge,t:number,at:Point,distance:number}|undefined
 for(const edge of edges){
  if(!allowed(edge,profile)||edge.kind==='turn')continue
  if(edge.to||edge.room){
   for(const [t,at,support] of [[0,edge.a,edge.support],[1,edge.b,edge.to??edge.support]] as const)
    if(support===p.support&&distance(at,point(p))<1e-8)return {edge,t,at,distance:0}
   continue
  }
  if(edge.support!==p.support)continue
  const {a,b}=edge,dx=b[0]-a[0],dz=b[1]-a[1]
  const t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[1])*dz)/(dx*dx+dz*dz)))
  const at=t===0?a:t===1?b:mix(a,b,t),d=distance(at,point(p))
  if(profile.mode==='drive'&&d>1e-6)continue
  if(d+(profile.radius??.3)<edge.width/2&&(!best||d<best.distance||d===best.distance&&edge.id<best.edge.id))best={edge,t,at,distance:d}
 }
 return best
}
type State={exposed:number,transfers:number,node:string,seconds:number,metres:number,key:string,prev?:State,edge?:Section}
const order=(a:State,b:State)=>a.exposed-b.exposed||a.seconds-b.seconds||a.metres-b.metres||a.transfers-b.transfers||(a.key<b.key?-1:a.key>b.key?1:0)
export function node(p:Point,support:string){return support+"@"+p.map(x=>x.toFixed(8)).join(',')}
export function graphOf(edges:Edge[],from:Pose,to:Pose,p:Profile){
 const graph=new Map<string,Section[]>()
 const start=project(edges,from,p),end=project(edges,to,p)

 function add(e:Edge,a:Point,b:Point,reverse:boolean){
  // After splitting at the walker, exclude only the obstructed part. The
  // rest of this same pavement is often the way back to a side street.
  if(p.avoid?.edge===e.id&&distance(a,p.avoid.at)+distance(p.avoid.at,b)<=distance(a,b)+1e-8)return
  const support=reverse?e.to??e.support:e.support,to=reverse?e.support:e.to??e.support
  const metres=e.kind==='lift'?0:distance(a,b),seconds=e.duration??metres/Math.min(p.pace??(p.mode==="drive"?Infinity:1.33),e.limit??Infinity)
  if(!Number.isFinite(seconds)||seconds<0||node(a,support)===node(b,to))return
  const k=node(a,support),list=graph.get(k)??[]
  list.push({...e,a,b,support,to,y0:reverse?e.y1:e.y0,y1:reverse?e.y0:e.y1,reverse,metres,seconds,wait:0});graph.set(k,list)
 }
 for(const e of edges){
  if(!allowed(e,p))continue
  if(e.to||e.room){
   add(e,e.a,e.b,false)
   if(!e.oneWay)add(e,e.b,e.a,true)
   continue
  }
  const cuts=[{t:0,at:e.a},...[start,end].filter((c):c is NonNullable<typeof c>=>c?.edge===e).sort((a,b)=>a.t-b.t),{t:1,at:e.b}]
  for(let i=1;i<cuts.length;i++){
   const {at:a,t}=cuts[i-1]!,{at:b,t:u}=cuts[i]!
   const part={...e,start:e.start+(e.end-e.start)*t,end:e.start+(e.end-e.start)*u}
   add(part,a,b,false)
   if(!e.oneWay)add(part,b,a,true)
  }
 }
 if(start?.distance)add(start.edge,point(from),start.at,false)
 if(end?.distance)add(end.edge,end.at,point(to),false)
 return {graph,start,end}
}
function leg(edges:Edge[],from:Pose,to:Pose,p:Profile,time:number,overrides:string[],windows:Windows,prior?:string){
 const {graph,start,end}=graphOf(edges,from,to,p)
 if(!start||!end)return
 const first:State={exposed:0,transfers:0,node:node(point(from),from.support),seconds:0,metres:0,key:''}
 const queue=[first],best=new Map<string,State>()
 while(queue.length){
  const s=queue.pop()!
  if(s.node===node(point(to),to.support)){
   const sections:Section[]=[]
   for(let q:State|undefined=s;q?.edge;q=q.prev)sections.push(q.edge)
   return {metres:s.metres,seconds:s.seconds,sections:sections.reverse()}
  }
  const id=s.node+'/'+(s.edge?.gate??'')
  if(best.has(id))continue
  best.set(id,s)
  for(const e of graph.get(s.node)??[]){
   const wait=gateCost(e,s===first?prior:s.edge?.gate,time+s.seconds,overrides,windows)
   const seconds=s.seconds+e.seconds+wait
   if(!Number.isFinite(seconds))continue
   const next={exposed:s.exposed+(p.preferShelter&&!e.shelter?e.seconds:0),transfers:s.transfers+Number(e.kind==="lift"),node:node(e.b,e.to??e.support),prev:s,key:s.key+'/'+e.id,metres:s.metres+e.metres,seconds,edge:{...e,wait}}
   let lo=0,hi=queue.length
   while(lo<hi){const m=(lo+hi)>>1;if(order(queue[m],next)>0)lo=m+1;else hi=m}
   queue.splice(lo,0,next)
  }
 }
}
export function search(edges:Edge[],r:Request,overrides:string[]=[],windows:Windows={}){
 if(!Number.isFinite(r.departure))throw Error('Invalid departure')
 edges=edges.filter(e=>!e.private||r.knowledge?.includes(e.private))
 let result:Itinerary|undefined
 for(const goal of r.alternatives??[r.goal]){
  let from=r.start,seconds=0,metres=0,valid=true
  const sections:Section[]=[]
  for(const to of [...r.via??[],goal]){
   const part=leg(edges,from,to,r.profile,r.departure+seconds,overrides,windows,sections.at(-1)?.gate)
   if(!part){valid=false;break}
   seconds+=part.seconds;metres+=part.metres;sections.push(...part.sections);from=to
  }
  if(valid&&(!result||seconds<result.seconds||seconds===result.seconds&&metres<result.metres))
   result={sections,seconds,metres,goal,unknownWait:sections.some(e=>!!e.gate&&(windows[e.gate]?.unknownWait??true))}
 }
 return result
}
