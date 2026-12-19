export type Point=[number,number]
export type Pose={x:number,z:number,support:string}
export type Profile={mode:'walk',role?:string,pace?:number,radius?:number,height?:number,stepFree?:boolean,grants?:string[]}
export type Request={actor:string,trip:string,start:Pose,goal:Pose,alternatives?:Pose[],via?:Pose[],departure:number,profile:Profile}
export type Edge={id:string,row:number,start:number,end:number,a:Point,b:Point,width:number,kind:string,surface:string,support:string,
 name?:string,gate?:string,signal?:[number,number],oneWay?:boolean,limit?:number,closed?:boolean,access?:string}
export type Section=Edge&{metres:number,seconds:number,reverse:boolean,wait:number}
export type Itinerary={sections:Section[],goal:Pose,metres:number,seconds:number,unknownWait:boolean}
export const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const point=(p:Pose):Point=>[p.x,p.z]
export const mix=(a:Point,b:Point,t:number):Point=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
export function fits(width:number,p:Profile){
 const r=p.radius??.3,h=p.height??1.74,v=p.pace??1.33
 return p.mode==='walk'&&[width,r,h,v].every(x=>Number.isFinite(x)&&x>0)&&width>2*r
}
function allowed(e:Edge,p:Profile){
 return !e.closed&&fits(e.width,p)&&(!e.access||p.grants?.includes(e.access))&&!(p.stepFree&&e.kind==='steps')&&(e.limit??1)>0
}
export function project(edges:Edge[],p:Pose,profile:Profile){
 let best:{edge:Edge,t:number,at:Point,distance:number}|undefined
 for(const edge of edges){
  if(edge.support!==p.support||!allowed(edge,profile))continue
  const {a,b}=edge,dx=b[0]-a[0],dz=b[1]-a[1]
  const t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[1])*dz)/(dx*dx+dz*dz)))
  const at=t===0?a:t===1?b:mix(a,b,t),d=distance(at,point(p))
  if(d+(profile.radius??.3)<edge.width/2&&(!best||d<best.distance||d===best.distance&&edge.id<best.edge.id))best={edge,t,at,distance:d}
 }
 return best
}
type State={node:string,seconds:number,metres:number,key:string,prev?:State,edge?:Section}
const order=(a:State,b:State)=>a.seconds-b.seconds||a.metres-b.metres||(a.key<b.key?-1:a.key>b.key?1:0)
function node(p:Point){return p.map(x=>x.toFixed(8)).join(',')}
function leg(edges:Edge[],from:Pose,to:Pose,p:Profile,time:number,overrides:string[]){
 const start=project(edges,from,p),end=project(edges,to,p)
 if(!start||!end||from.support!==to.support)return
 if(!distance(point(from),point(to)))return {sections:[],metres:0,seconds:0}
 const graph=new Map<string,Section[]>()
 function add(e:Edge,a:Point,b:Point,reverse:boolean){
  const metres=distance(a,b),seconds=metres/Math.min(p.pace??1.33,e.limit??Infinity)
  if(!Number.isFinite(seconds)||node(a)===node(b))return
  const k=node(a),list=graph.get(k)??[]
  list.push({...e,a,b,reverse,metres,seconds,wait:0});graph.set(k,list)
 }
 for(const e of edges){
  if(e.support!==from.support||!allowed(e,p))continue
  const cuts=[{t:0,at:e.a},...[start,end].filter(c=>c.edge===e).sort((a,b)=>a.t-b.t),{t:1,at:e.b}]
  for(let i=1;i<cuts.length;i++){
   const {at:a,t}=cuts[i-1],{at:b,t:u}=cuts[i]
   const part={...e,start:e.start+(e.end-e.start)*t,end:e.start+(e.end-e.start)*u}
   add(part,a,b,false)
   if(!e.oneWay)add(part,b,a,true)
  }
 }
 add(start.edge,point(from),start.at,false);add(end.edge,end.at,point(to),false)
 const first:State={node:node(point(from)),seconds:0,metres:0,key:''}
 const queue=[first],best=new Map<string,State>()
 while(queue.length){
  const s=queue.pop()!
  if(s.node===node(point(to))){
   const sections:Section[]=[]
   for(let q:State|undefined=s;q?.edge;q=q.prev)sections.push(q.edge)
   return {metres:s.metres,seconds:s.seconds,sections:sections.reverse()}
  }
  const id=s.node+'/'+(s.edge?.gate??'')
  if(best.has(id))continue
  best.set(id,s)
  for(const e of graph.get(s.node)??[]){
   let wait=0
   if(e.signal&&e.gate&&s.edge?.gate!==e.gate&&!overrides.includes(e.gate)){
    const phase=((time+s.seconds+e.signal[0]*33+e.signal[1])%66+66)%66
    if(phase>=27.5)wait=66-phase
   }
   const seconds=s.seconds+e.seconds+wait
   if(!Number.isFinite(seconds))continue
   const next={node:node(e.b),prev:s,key:s.key+'/'+e.id,metres:s.metres+e.metres,seconds,edge:{...e,wait}}
   let lo=0,hi=queue.length
   while(lo<hi){const m=(lo+hi)>>1;if(order(queue[m],next)>0)lo=m+1;else hi=m}
   queue.splice(lo,0,next)
  }
 }
}
export function search(edges:Edge[],r:Request,overrides:string[]=[]){
 if(!Number.isFinite(r.departure))throw Error('Invalid departure')
 let result:Itinerary|undefined
 for(const goal of r.alternatives??[r.goal]){
  let from=r.start,seconds=0,metres=0,valid=true
  const sections:Section[]=[]
  for(const to of [...r.via??[],goal]){
   const part=leg(edges,from,to,r.profile,r.departure+seconds,overrides)
   if(!part){valid=false;break}
   seconds+=part.seconds;metres+=part.metres;sections.push(...part.sections);from=to
  }
  if(valid&&(!result||seconds<result.seconds||seconds===result.seconds&&metres<result.metres))
   result={sections,seconds,metres,goal,unknownWait:sections.some(e=>!!e.gate)}
 }
 return result
}
