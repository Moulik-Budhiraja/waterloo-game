import {tompa,endCircle} from './streets-junctions.mjs'
import {surveyGuide} from './streets-survey.mjs'
import {along,clamp,lerp} from '../src/geo.ts'

const round=x=>Math.round(x*100)/100
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const move=(a,u,len)=>[a[0]+u[0]*len,a[1]+u[1]*len]
const cross=(u,v)=>u[0]*v[1]-u[1]*v[0]
const unit=(a,b)=>sub(b,a).map(v=>v/(dist(a,b)||1))
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]
const length=path=>path.reduce((d,p,i)=>d+(i?dist(p,path[i-1]):0),0)

export function parametric(p){
  const d=[0]
  for(let i=1;i<p.length;i++)d.push(d[i-1]+dist(p[i-1],p[i]))
  const end=d.at(-1)
  const at=s=>{
    const i=d.findIndex(u=>u>s)
    return i===0?p[0]:i===-1?p.at(-1):mix(p[i-1],p[i],(s-d[i-1])/(d[i]-d[i-1]))
  }
  const tangent=s=>unit(at(s-1.4),at(s+1.4))
  function nearest(point){
    let best=Infinity,station=0
    for(let i=1;i<d.length;i++){
      const a=p[i-1],b=p[i],f=along(...point,a,b),v=dist(mix(a,b,f),point)
      if(v<best){best=v;station=lerp(d[i-1],d[i],f)}
    }
    return station
  }
  return {d,end,at,tangent,nearest}
}
function curve(p,u,q,v,a,b){
  const n=Math.max(6,Math.ceil(dist(p,q)/1.37))
  const r=move(p,u,a),s=move(q,v,-b)
  return Array.from({length:n+1},(_,i)=>{
    const t=i/n
    const k=mix(r,s,t)
    return mix(mix(mix(p,r,t),k,t),mix(k,mix(s,q,t),t),t).map(round)
  })
}

// Join the campus entry and Seagram across the University intersection.
// Tapers for turns move the through lane sideways between the stop bars.
function combine(first,second,tail,head,name='Seagram Drive',speed=8.91){
  const a=parametric(first.p),b=parametric(second.p)
  const p=first.p.filter((_,i)=>a.d[i]<a.end-tail)
  const q=second.p.filter((_,i)=>b.d[i]>head)
  const path=curve(p.at(-1),unit(p.at(-2),p.at(-1)),q[0],unit(q[0],q[1]),tail*.82,head*.82)
  p.pop()
  const joint=p.concat(path)
  const shift=length(joint)-b.d[b.d.length-q.length]
  return {name,speed,p:joint.concat(q.slice(1)),stops:first.stops.concat(second.stops.map(([s,g,t])=>[round(s+shift),g,t]))}
}

// Lanes end on a tangent of the destination lane, or start on a tangent of
// the inbound lane. "s" always measures from the target path's actual start.
function join(lane,other,ending,radius){
  const a=parametric(lane.p),b=parametric(other.p),at=ending?a.end:0
  const p=a.at(at),u=a.tangent(at),nearest=b.nearest(p),v=b.tangent(nearest),diff=sub(b.at(nearest),p)
  const denominator=cross(u,v)
  if(Math.abs(denominator)<.26)throw Error('No lane intersection between '+lane.name+' and '+other.name)
  const sign=ending?1:-1
  const offset=cross(diff,v)/denominator
  const desired=at+offset-sign*radius
  const stopLimit=lane.stops.length?(ending?lane.stops.at(-1)[0]+.33:lane.stops[0][0]-.33):(ending?0:a.end)
  const start=ending?Math.max(stopLimit,desired):Math.min(stopLimit,desired)
  const trim=clamp(start,.15,a.end-.15)
  const targetS=nearest+cross(diff,u)/denominator+sign*radius
  const s=dist(other.p[0],other.p.at(-1))<.1?(targetS+b.end)%b.end:clamp(targetS,0,b.end)
  const corner=move(p,u,offset),own=a.at(trim),target=b.at(s)
  const arm0=clamp(dist(own,corner)*.56,1,10),arm1=clamp(dist(target,corner)*.56,1,10)
  const info={other,p:target}
  if(ending){
    const turn=curve(own,a.tangent(trim),target,b.tangent(s),arm0,arm1)
    lane.p=lane.p.filter((_,i)=>a.d[i]<trim-.27).concat(turn)
    lane.next=info
  }else{
    const turn=curve(target,b.tangent(s),own,a.tangent(trim),arm1,arm0)
    const shift=length(turn)-trim
    lane.p=turn.concat(lane.p.filter((_,i)=>a.d[i]>trim+.27))
    lane.stops=lane.stops.map(([s,g,t])=>[round(s+shift),g,t])
    lane.from=info
  }
}

// Continue Hagey on separate concentric arcs through the two-lane rotary.
// The approaches widen before the yield line, then merge into the existing
// northern divided alignment. Keep the old stationing south of the circle.
function throughRotary(lane,reverse,outer,extension){
  const original=parametric(lane.p),sign=reverse?-1:1
  const ix=reverse?0:original.end
  const start=ix-sign*13.28,point=original.at(start),tangent=original.tangent(start).map(v=>v*sign)
  const radius=outer?16.317:12.873
  const arc=Array.from({length:17},(_,i)=>{
    const theta=(8-i)*.084
    return tompa(sign*radius*Math.cos(theta),radius*Math.sin(theta))
  })
  const north=graham(extension,reverse,outer)
  const first=curve(point,tangent,arc[0],unit(arc[0],arc[1]),6.7,6.16)
  const last=curve(arc.at(-1),unit(arc.at(-2),arc.at(-1)),north[0],unit(north[0],north[1]),6.68,6.48)
  const path=first.concat(arc.slice(1,-1),last,north.slice(1))
  if(reverse){
    const shift=length(path)-start
    lane.p=path.reverse().concat(lane.p.filter((_,i)=>original.d[i]>start+.27))
    lane.stops=lane.stops.map(([s,g,t])=>[round(s+shift),g,t])
  }else lane.p=lane.p.filter((_,i)=>original.d[i]<start-.27).concat(path)
}

function turnaround([north,south]){
  const source=parametric(south.p),target=parametric(north.p)
  const p=source.at(source.end-10.5),q=target.at(10.5)
  const ring=Array.from({length:39},(_,i)=>{
    const a=(187-298*i/38)*Math.PI/180
    return endCircle(8.41*Math.cos(a),8.41*Math.sin(a))
  })
  const entry=curve(p,source.tangent(source.end-10.5),ring[0],unit(ring[0],ring[1]),5.5,4.67)
  const exit=curve(ring.at(-1),unit(ring.at(-2),ring.at(-1)),q,target.tangent(10.5),5.11,4.79)
  south.p=south.p.filter((_,i)=>source.d[i]<source.end-10.81).concat(entry,ring.slice(1,-1),exit)
  south.next={other:north,p:q}
  north.p=[q.map(round),...north.p.filter((_,i)=>target.d[i]>10.82)]
  north.stops=north.stops.map(([s,g,t])=>[round(s-10.5),g,t])
  north.from={other:south,p:q}
}

// Continue beyond the walking boundary, including the visible distance
// beyond the player. The points are control points down each outgoing road.
function band(p,half){
  const edge=sign=>p.map((q,i)=>{
    const [u,v]=unit(p[i-1]||q,p[i+1]||q)
    return move(q,[-v,u],sign*half).map(round)
  })
  return {surface:'parking',p:edge(-1).concat(edge(1).reverse())}
}
export function connectDrives(paths,plan){
  throughUptown(paths,plan)
  for(const [i,r] of paths.hagey.entries())throughRotary(r,i<2,i%2===1,paths.hageyNorth[i])
  delete paths.hageyNorth
  turnaround(paths.sunview)
  const [inbound,outbound]=paths.mainEntry
  paths.seagram=[combine(paths.seagram[0],inbound,12,10),combine(outbound,paths.seagram[1],10,12)]
  delete paths.mainEntry
  const {seagram,ring,hagey,university,phillip,westmount,keats,bauer,columbia,lester,albert}=paths

  // Choose the outer receiving lane for right turns. The two southbound
  // Hagey lanes split to opposite sides of Ring Road at North Campus Road.
  function endsHere(pair,startAtJunction,other,radius,left=false){
    const direction=startAtJunction?-1:1
    for(let i=0;i<pair.length;i++){
      const lane=pair[i],ending=i<pair.length/2?startAtJunction:!startAtJunction
      const path=parametric(lane.p),point=path.at(ending?path.end:0)
      const u=path.tangent(ending?path.end:0)
      const candidates=other.length===4?[other[1],other[3]]:other
      const partner=candidates.find(r=>{
        const target=parametric(r.p),v=target.tangent(target.nearest(point))
        return cross(u,v)*(ending?1:-1)*(left?-1:1)>.2
      })
      if(!partner)throw Error('No turn for '+lane.name+' '+direction)
      join(lane,partner,ending,radius)
    }
  }
  endsHere(phillip,false,university,10.6)
  endsHere(keats,true,university,9.35)
  endsHere(bauer,true,westmount,10.2)
  endsHere(seagram,true,ring,6.41)
  endsHere(seagram,false,albert,7.9)
  endsHere(lester,true,columbia,7.81)
  endsHere(lester,false,seagram,7.95)
  endsHere([hagey[1],hagey[3]],true,ring,7.6)
  endsHere([hagey[0],hagey[2]],true,ring,8.95,true)

  endsHere(paths.hickory,true,lester,6.87)
  endsHere(paths.sunview,true,paths.hickory,6.44)

  const drives=Object.values(paths).flat()
  for(const lane of drives){
    for(const key of ['next','from'])if(lane[key]){
      const {other,p}=lane[key]
      lane[key]={to:drives.indexOf(other),s:round(parametric(other.p).nearest(p))}
      // At acute junctions a turn sweeps outside the two rectangular
      // carriageways. Include this part of the paved apron in the mask.
      const route=parametric(lane.p)
      const path=lane.p.filter((_,i)=>key==='next'?route.d[i]>route.end-23:route.d[i]<23)
      plan.patches.push(band(path,1.467))
    }
  }
  return drives
}

// The next rotary at Wes Graham Way sits just beyond the playable edge.
// Follow the real arc there so vehicles don't spawn on the approach.
function graham(extension,reverse,outer){
  const road=reverse?extension.p.slice().reverse():extension.p.slice()
  const radius=outer?36.728:33.199
  const ring=Array.from({length:37},(_,i)=>{
    const theta=reverse?1.772+i*1.803/36:.447-i*1.804/36
    return [-640.35+radius*Math.cos(theta),-1110.24+radius*Math.sin(theta)].map(round)
  })
  const side=outer?1:-1
  const end=reverse?[[-669.93,-1141.13],[-670.71,-1151.3],[-682.65,-1183.84],[-706.51,-1233.14]]:
    [[-650.84,-1156.73],[-659.606,-1168.87],[-674.122,-1195.39],[-696.97,-1242.47]]
  for(const [i,p] of end.entries()){
    const u=unit(end[i-1]||p,end[i+1]||p)
    end[i]=move(p,[-u[1],u[0]],(reverse?-1:1)*side*1.623).map(round)
  }
  const approach=curve(road.at(-1),unit(road.at(-2),road.at(-1)),ring[0],unit(ring[0],ring[1]),13.79,11.47)
  const exit=curve(ring.at(-1),unit(ring.at(-2),ring.at(-1)),end[0],unit(end[0],end[1]),8.03,7.471)
  return road.concat(approach.slice(1,-1),ring,exit.slice(1,-1),end)
}

function throughUptown(paths,plan){
  const {albert,erb,caroline,albertEast,bauer}=paths
  // Beyond the playable edge Bauer meets the through road. Keep the
  // handoff here too, since spawning a vehicle on the junction can put
  // it directly in front of a driver travelling south on Caroline.
  join(bauer[0],caroline[1],false,12.338)
  join(bauer[1],caroline[1],true,9.327)
  // The surface LRT track follows Caroline past the Bauer stop sign.
  // Westbound drivers turn across it from Caroline. A short holding
  // bar in the bend does not stop drivers continuing straight.
  const east=bauer[1].stops,bar=east.at(-1)[0],approach=parametric(bauer[0].p)
  east.splice(-1,0,[round(bar-.02),-2,12])
  const interval=5.613,p=approach.at(interval),u=approach.tangent(interval)
  plan.paint.push({p:[-1,1].map(k=>move(p,[-u[1],u[0]],k*1.463).map(round)),w:.428,kind:'white'})
  bauer[0].stops.unshift([round(interval),-2,12])
  // The northbound Albert approach originates on eastbound Erb. In
  // the opposite direction a separate slip bypasses the signals.
  const inbound=combine(albertEast[0],albert[0],5.41,5.73,albert[0].name,10.14)
  albertTurn(inbound,erb[2])
  albert[0]=inbound
  delete paths.albertEast

  const slip=albert[1],source=parametric(slip.p),leg=parametric(caroline[2].p)
  const centre=[1353.023,292.753],h=leg.nearest([1341.53,319.039])
  const a=curve(slip.p.at(-1),source.tangent(source.end),centre,[-.218,.976],6.736,5.11)
  const b=curve(centre,[-.218,.976],leg.at(h),leg.tangent(h),6.184,9.62)
  const ramp=a.concat(b.slice(1))
  slip.p.push(...ramp.slice(1))
  slip.next={other:caroline[2],p:leg.at(h)}
  plan.patches.push(band(ramp,2.398))
  // Caroline South feeds the inside westbound lane of Erb, and traffic
  // from Bridgeport feeds the outside. Neither crosses a second lane.
  for(const [lane,receiving] of [[caroline[0],erb[0]],[caroline[2],erb[1]]]){
    join(lane,receiving,true,11.743)
    const target=parametric(receiving.p),p=lane.p.at(-1),trim=target.nearest(p)
    receiving.p=[p,...receiving.p.filter((_,i)=>target.d[i]>trim+.28)]
    receiving.stops=receiving.stops.map(([s,g,t])=>[round(s-trim),g,t])
    receiving.from={other:lane,p}
  }
}

// The dedicated Albert left pocket starts west of the crossing. Split
// at the opening in the dashed line, before either vehicle turns, so
// a queue waiting to go north is out of the through lane.
function albertTurn(lane,through){
  const g=surveyGuide('erb'),from=parametric(through.p),to=parametric(lane.p)
  const z=from.nearest(g.at(1639.811,1.727)),start=from.at(z)
  const bay=Array.from({length:21},(_,i)=>g.at(1665.91+2.121*i,-1.891).map(round))
  const taper=curve(start,from.tangent(z),bay[0],unit(bay[0],bay[1]),10.711,11.029)
  const trim=12.081,arc=curve(bay.at(-1),unit(bay.at(-2),bay.at(-1)),to.at(trim),to.tangent(trim),6.493,5.821)
  const path=taper.concat(bay.slice(1),arc.slice(1))
  const shift=length(path)-trim
  lane.p=path.concat(lane.p.filter((_,i)=>to.d[i]>trim+.32))
  lane.stops=lane.stops.map(([s,g,t])=>[round(s+shift),g,t])
  lane.from={other:through,p:start}
}
