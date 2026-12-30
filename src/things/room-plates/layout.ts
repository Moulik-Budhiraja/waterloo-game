import {bounds,inRing,local,type Pt,type Ring} from '../../geo.ts'

export function projection(ring:Ring,reader:Pt,yaw:number,annexes:Ring[]=[]){
  const rotate=([x,z]:Pt):Pt=>[Math.cos(yaw)*x-Math.sin(yaw)*z,-Math.sin(yaw)*x-Math.cos(yaw)*z]
  const [l,b,r,t]=bounds([ring,...annexes].flatMap(p=>p.map(rotate)))
  const w=r-l,h=t-b
  if(!Number.isFinite(w+h)||w<=0||h<=0)throw Error('Invalid map extent')
  if(![ring,...annexes].some(p=>inRing(...reader,p)))throw Error('Reader off the floor plan')
  const scale=Math.min(840/w,540/h)
  const point=(p:Pt):Pt=>{
    const [x,y]=rotate(p)
    return [(x-(l+r)/2)*scale,(y-(b+t)/2)*scale]
  }
  return {point,scale,width:w*scale,height:h*scale,disc:point(reader),reader}
}
export function samplePlan(yaw:number){
  const at=(u:number,v:number)=>local(0,0,yaw,u,-v)
  const map=projection([at(-70,-45),at(70,-45),at(70,45),at(-70,45)],at(0,0),yaw)
  return {...map,branch:map.point(at(10,5))}
}

type Candidate={parent:string,id:string,level:number,kind:'display'|'reception'|'office',date:string,
  width:number,height:number,distance:number,installed?:boolean}
export function departments(parent:string,candidates:Candidate[]){
  const priority={display:0,reception:1,office:2}
  const rows=candidates.filter(c=>c.parent===parent).sort((a,b)=>
    Number(!!b.installed)-Number(!!a.installed)||priority[a.kind]-priority[b.kind]||
    b.date.localeCompare(a.date)||a.id.localeCompare(b.id))
  const kept:Candidate[]=[],ids=new Set<string>()
  for(const c of rows){
    if(ids.has(c.id))throw Error('Duplicate department sign '+c.id)
    ids.add(c.id)
    if(c.width>0&&c.height>0&&c.width*c.height<=5*.3048**2&&c.distance>=0&&c.distance<=2&&kept.length<2)kept.push(c)
    else if(c.installed)throw Error('Noncompliant department sign '+c.id)
  }
  return kept
}

export type Turn='left'|'right'|'straight'|'u-left'|'u-right'
export function turn(degrees:number):Turn{
  if(!Number.isFinite(degrees))throw Error('Unknown bearing')
  const n=(degrees%360+360)%360,a=n>180?n-360:n
  if(Math.abs(a)<=30)return 'straight'
  if(Math.abs(a)<=150)return a>0?'right':'left'
  return a>0?'u-right':'u-left'
}
export type Link={from:string,to:string,destination:string,level:number,open:boolean,via?:'lift'|'stair'}
export function direction(incoming:Link,outgoing:Link,reverse:Link,target:string,degrees:number){
  if(!incoming.open||!outgoing.open||!reverse.open||incoming.to!==outgoing.from||
    outgoing.to!==reverse.from||reverse.to!==outgoing.from||outgoing.destination!==target||
    reverse.destination!==outgoing.from||outgoing.level!==incoming.level&&!outgoing.via)return null
  return {turn:turn(degrees),target,via:outgoing.via}
}

type Measure=(text:string,cap:number)=>number
export function wrap(text:string,width:number,cap:number,measure:Measure){
  const lines:string[]=[]
  for(const token of text.trim().split(/\s+/)){
    if(!token||measure(token,cap)>width)throw Error('Oversize word '+token)
    if(lines.length&&measure(lines.at(-1)+' '+token,cap)<=width)lines[lines.length-1]+=' '+token
    else lines.push(token)
  }
  return lines
}
export function caption(name:string,short:string,paper:boolean,measure:Measure){
  const width=paper?255:560
  for(const text of [name,short]){
    for(let cap=paper?30:24;cap>=(paper?30:16);cap--){
      if(text.split(/\s+/).some(s=>measure(s,cap)>width))continue
      const lines=wrap(text,width,cap,measure)
      if(lines.length<=2)return {lines,cap}
    }
  }
  throw Error('No fitting caption '+name)
}
export type Entry={level:number,name:string,number:string,first:string,id:string}
export function directory(entries:Entry[],measure:Measure){
  const rows=entries.slice().sort((a,b)=>a.level-b.level||a.name.localeCompare(b.name,'en')||a.id.localeCompare(b.id))
    .flatMap(entry=>wrap(entry.name,224,14,measure).map((name,i)=>{
      const {level,number,first}=entry
      const cells=[String(level),name,number,first]
      if(cells.some((s,j)=>measure(s,14)>[26,224,68,74][j]))throw Error('Overflow '+entry.id)
      return i?['',name,'','']:cells
    }))
  return Array.from({length:Math.ceil(rows.length/40)},(_,i)=>rows.slice(i*40,i*40+40))
}
