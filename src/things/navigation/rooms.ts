import {touches} from './floor.ts'
import {local,inRing,distSq} from '../../geo.ts'
import {entranceLevel} from '../../levels.ts'
import {deckProgress} from '../../links.ts'
import {onStair,stairLength,stairProgress,type Physics} from '../../physics.ts'
import {porterPoint as P,apron,stairBottom,rampBend,rampZ,rampRadius,porterDoors} from '../../porter-plan.ts'
import type {Room} from '../../room.ts'
import type {Interiors} from '../../interiors.ts'
import {distance,mix,point,type Edge,type Point,type Profile,type Request} from './search.ts'

export const support=(r:Room)=>'room:'+r.l.b.id+':'+r.level
export const doorId=(r:Room,i:number)=>'door:'+r.l.b.id+':'+i
export const liftId=(r:Room,name:string)=>'lift:'+r.l.b.id+':'+name
export function roomsOf(rooms:Interiors){
 return new Map([...rooms.live.values()].flatMap(r=>r.layers??[r]).map(r=>[support(r),r]))
}
export function elevation(e:Edge,p:Point,phys:Physics){
 if(e.deck!==undefined)return deckProgress(phys.plan.paths[e.deck],...p).y
 if(e.y0===undefined||e.y1===undefined)return phys.plan.floor(...p)
 return e.y0+(e.y1-e.y0)*Math.min(1,distance(e.a,p)/(distance(e.a,e.b)||1))
}
export function sweep(phys:Physics,r:Room,e:Edge,a:Point,b:Point,p:Profile,live:boolean){
 const n=Math.max(1,Math.ceil(distance(a,b)/.05)),radius=(p.radius??.3)+1e-9,h=p.height??1.74
 if(!Number.isFinite(n))return false
 if(e.kind==='floor'){
  for(const bounds of [r.barriers,phys.walls,phys.outdoor,phys.closure,phys.parcels,phys.coach,phys.vehicles]){
   if(!bounds)continue
   for(const w of bounds.grid.around(...mix(a,b,.5),distance(a,b)/2+radius)){
    if(!live&&w.traffic||w.top<r.y+.08||w.base>r.y+h+.08)continue
    if(touches(a,b,w,radius))return false
   }
  }
 }
 for(let i=0;i<=n;i++){
  const at=mix(a,b,i/n),[x,z]=at,y=elevation(e,at,phys),[u,v]=r.toRoom(at)
  if(e.kind==='floor'){
   if(!r.inside(u,v,radius)||r.floorVoids.some(hole=>inRing(u,v,hole)||hole.some((q,j)=>distSq(u,v,q,hole[(j+1)%hole.length])<=radius**2)))return false
   if(r.headroom(u,v,y-r.y)+r.y<y+h)return false
  }
  if(e.deck!==undefined&&deckProgress(phys.plan.paths[e.deck],x,z).d+radius>=e.width/2)return false
  if([r.barriers,phys.walls,phys.outdoor,phys.closure,phys.parcels,phys.coach,phys.vehicles].some(w=>w?.blocked(x,y+.08,z,radius,h,false,!live)))return false
 }
 return true
}
export function buildRooms(rooms:Map<string,Room>,phys:Physics,request:Request,street:Edge[]){
 const out:Edge[]=[],anchors=new Map<string,Point[]>()
 const poses=[request.start,...request.via??[],...request.alternatives??[request.goal]]
 const wanted=new Set(poses.map(p=>p.support))
 const buildings=new Set([...rooms].filter(([k])=>wanted.has(k)).map(([,r])=>r.l))
 if(!buildings.size)return out
 const links=phys.plan.paths.filter(path=>path.ends.some(e=>buildings.has(e.owner)))
 for(const path of links)for(const end of path.ends)buildings.add(end.owner)
 const active=[...rooms.values()].filter(r=>buildings.has(r.l))
 const anchor=(key:string,p:Point)=>{
  const list=anchors.get(key)??[]
  if(!list.some(q=>distance(p,q)<1e-8))list.push(p)
  anchors.set(key,list)
 }
 for(const p of poses)if(rooms.has(p.support))anchor(p.support,point(p))
 function edge(id:string,kind:string,a:Point,b:Point,key:string,width:number,props:Partial<Edge>={}){
  const end=distance(a,b)
  if(!end&&kind!=='lift')return
  out.push({id,kind,a,b,row:-1,start:0,end,support:key,width,surface:kind,...props})
 }
 function outside(id:string,kind:string,path:Point[],width:number){
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],grade=Math.abs(phys.plan.floor(...a)-phys.plan.floor(...b))/distance(a,b)
   edge(id+':'+i,kind,a,b,'ground',width,{grade})
  }
 }
 const flights=new Set<string>()
 for(const r of active){
  const key=support(r),y=r.y
  if(r.level===entranceLevel(r.l))r.l.doors.forEach((d,i)=>{
   const gate=doorId(r,i)
   if(request.entrances&&!request.entrances.includes(gate))return
   const a=local(d.x,d.z,d.yaw,0,.85),b=local(d.x,d.z,d.yaw,0,-1),centre=point(d)
   anchor(key,b)
   edge(gate+':out','door',a,centre,'ground',d.w,{room:key,gate,y0:y-.025,y1:y,grade:0})
   edge(gate+':in','door',centre,b,'ground',d.w,{room:key,gate,to:key,y0:y,y1:y,grade:0})
   if(r.l.b.ref==='LIB'){
    const u=i===1?porterDoors[1][1]:-porterDoors[1][1],top=P(u,apron),turn=P(u,rampZ)
    outside(gate,'steps',[P(u,stairBottom),top],d.w)
    outside(gate+':apron','approach',[top,turn,a],d.w)
    outside(gate+':ramp','ramp',[P(rampBend,36),P(rampBend,rampZ),turn],2*rampRadius)
    outside(gate+':path','approach',[[27.34,63.11],[19.2,62.63],[16.68,62.6],[15.31,54.2],[7.99,57.74],P(rampBend,36)],2*rampRadius)
   }else{
    const near=street.filter(e=>!e.gate&&e.support==='ground').flatMap(e=>[e.a,e.b]).filter(q=>distance(a,q)<6)
    near.sort((u,v)=>distance(a,u)-distance(a,v))
    for(const [j,q] of near.slice(0,4).entries())outside(gate+':approach:'+j,'approach',[q,a],d.w)
   }
  })
  for(const lift of r.elevators){
   if(!lift.stops.includes(r.level)||request.bank&&request.bank!==lift.name)continue
   const a=point(lift),gate=liftId(r,lift.name)
   anchor(key,a)
   for(const dest of active){
    if(dest===r)continue
    const peer=dest.l!==r.l
    if(peer&&lift.peer?.owner!==dest.l||!(peer?lift.peer:lift)?.stops.includes(dest.level))continue
    const back=dest.elevators.find(t=>t.name===lift.name&&t.stops.includes(dest.level)&&
     (peer?t.peer?.owner===r.l&&t.peer.stops.includes(r.level):t.stops.includes(r.level)))
    if(!back)continue
    const to=support(dest)
    edge(gate+':'+key+':'+to,'lift',a,point(back),key,1,{room:key,gate,to,oneWay:true,y0:y,y1:dest.y,name:lift.name})
   }
  }
  if(request.profile.stepFree)continue
  for(const s of r.stairs){
   const length=stairLength(s),id='flight:'+r.l.b.id+':'+s.bottom+':'+s.top+':'+s.y
   if(!length||flights.has(id))continue
   flights.add(id)
   const station=(height:number,p:Point,top:boolean)=>{
    const landing=onStair(s,top?length+.56:-.56)
    const floor=active.find(t=>t.l===r.l&&Math.abs(t.y-height)<.06)
    const label=floor?support(floor):'landing:'+r.l.b.id+':'+height.toFixed(3)
    if(s.rise){
     anchor(label,landing)
     edge(id+(top?':upper':':lower'),'landing',p,landing,label,s.width,{room:floor?support(floor):key,y0:height,y1:height})
    }else anchor(label,p)
    return label
   }
   const steps=s.arc?Math.ceil(length/.14):1
   const cuts=new Set(Array.from({length:steps+1},(_,i)=>length*i/steps))
   if(s.landing){const start=(length-s.landing)*(s.split??.5);cuts.add(start);cuts.add(start+s.landing)}
   const ds=[...cuts].sort((a,b)=>a-b)
   const h=(d:number)=>s.y+s.rise*(stairProgress(s,...onStair(s,d))??d/length)
   let prev=station(s.y,s.bottom,false)
   for(let j=1;j<ds.length;j++){
    const u=ds[j-1],v=ds[j],to=j===ds.length-1?station(s.y+s.rise,s.top,true):id
    edge(id+':'+j,'steps',onStair(s,u),onStair(s,v),prev,Math.min(s.width,s.endWidth??s.width),{room:key,to,y0:h(u),y1:h(v)})
    prev=to
   }
  }
 }
 for(const path of links){
  const deck=phys.plan.paths.indexOf(path),id='passage:'+deck
  for(const [i,d] of path.ends.entries()){
   const r=active.find(r=>r.l===d.owner&&r.level===d.level)
   if(!r)continue
   const a=local(d.x,d.z,d.yaw,0,-.85),key=support(r)
   anchor(key,a)
   edge(id+':gate:'+i,'door',a,point(d),key,d.w,{room:key,to:id,y0:r.y,y1:d.y,gate:id+':'+i,grade:Math.abs(r.y-d.y)/.85})
  }
  const r=active.find(r=>r.l===path.ends[0].owner&&r.level===path.ends[0].level)
  if(!r)continue
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i]
   edge(id+':'+i,'passage',a,b,id,path.width,{deck,room:support(r),grade:Math.abs(deckProgress(path,...a).y-deckProgress(path,...b).y)/distance(a,b)})
  }
 }
 for(const [key,list] of anchors){
  const room=rooms.get(key),height=room?.y??Number(key.split(':')[2])
  const owner=room??active.find(r=>String(r.l.b.id)===key.split(':')[1])
  if(!owner)continue
  for(const [i,a] of list.entries())for(const b of list.slice(i+1)){
   if(!room&&distance(a,b)>4)continue
   edge(key+':'+a+':'+b,room?'floor':'landing',a,b,key,Number.MAX_VALUE,{room:support(owner),y0:height,y1:height,grade:0})
  }
 }
 return out
}

export function floorData(r:Room,phys:Physics,edge:Edge,p:Profile){
 const ring=(points:Point[])=>points.map(q=>r.world(...q))
 const outer=[r.outer,...r.annexes??[]].map(ring),holes=[...r.holes,...r.floorVoids].map(ring)
 const radius=p.radius??.3,height=p.height??1.74
 const range=Math.max(...outer.flat().map(q=>distance(q,edge.a)))+radius+1
 const walls=[...new Set([r.barriers,phys.walls,phys.outdoor,phys.closure,phys.parcels,phys.coach].flatMap(w=>w?[...w.grid.around(...edge.a,range)]:[]))]
  .filter(w=>w.base<=r.y+height+.08&&w.top>=r.y+.08).map(({a,b,r})=>({a,b,r}))
 return {edge,outer,holes,radius,walls}
}
