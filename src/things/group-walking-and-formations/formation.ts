import type {Edge,Itinerary} from '../navigation/index.ts'

export type Slot={r:number,back:number,row:number}
export type Point={x:number,z:number}
export type Strip={from:number,to:number,width:number}
export type Obstacle={s:number,r:number,radius:number}
export const pitch=(a:number,b:number)=>Math.max(1,a+b+.2)

// Width is pavement edge to pavement edge. Never erode a centre interval twice.
export function layout(radii:number[],width:number):Slot[]{
  if(!radii.length||!(width>2*Math.max(...radii)))return []
  for(let columns=radii.length===4?2:Math.min(3,radii.length);columns;columns--){
    const slots:Slot[]=[]
    let back=0,last=0,setback=0
    for(let i=0;i<radii.length;i+=columns){
      const row=radii.slice(i,i+columns),centres=[0],radius=Math.max(...row)
      for(let j=1;j<row.length;j++)centres.push(centres[j-1]+Math.max(.8,row[j-1]+row[j]+.1))
      const span=row[0]+centres.at(-1)!+row.at(-1)!
      if(row.length>1&&width+1e-12<span+.2)break
      if(i)back+=Math.max(pitch(last,radius),last+radius+.2+setback)
      setback=row.length===3&&width<3.2?.15:0
      centres.forEach((x,j)=>slots.push({r:x+row[0]-span/2,back:back+(j===1?setback:0),row:i/columns}))
      last=radius
    }
    if(slots.length===radii.length)return slots
  }
  return []
}

export class Track{
  parts:{edge:Edge,start:number,end:number,fx:number,fz:number}[]=[]
  end:number
  constructor(route:Itinerary,start=0){
    for(const edge of route.sections){
      const dx=edge.b[0]-edge.a[0],dz=edge.b[1]-edge.a[1],length=Math.hypot(dx,dz)
      if(!length)continue
      this.parts.push({edge,start,end:start+length,fx:dx/length,fz:dz/length})
      start+=length
    }
    if(!this.parts.length)throw Error('Empty route')
    this.end=start
  }
  at(s:number){return this.parts.find(p=>s<p.end-1e-9)??this.parts.at(-1)!}
  point(s:number,r=0){
    const {edge,start,fx,fz}=this.at(s)
    return {x:edge.a[0]+(s-start)*fx-r*fz,z:edge.a[1]+(s-start)*fz+r*fx}
  }
  width(rear:number,front:number,strips:Strip[]){
    let w=Infinity
    for(const [i,p] of this.parts.entries()){
      if(p.end<rear||p.start>front)continue
      const prev=this.parts[i-1]
      w=Math.min(w,p.edge.width)
      if(p.edge.gate||prev&&p.start>=rear&&prev.fx*p.fx+prev.fz*p.fz<.995)w=Math.min(w,1.59)
    }
    for(const strip of strips)if(strip.to>=rear&&strip.from<=front)w=Math.min(w,strip.width)
    return w
  }
}

// Minimum centre distance over the full tick, including between sampled endpoints.
export function sweep(a:Point,b:Point,c:Point,d=c){
  const x=a.x-c.x,z=a.z-c.z,u=b.x-d.x-x,v=b.z-d.z-z
  const t=Math.max(0,Math.min(1,-(x*u+z*v)/(u*u+v*v||1)))
  return Math.hypot(x+u*t,z+v*t)
}

export function bypass(width:number,o:Obstacle,radii:number[],slots:Slot[]){
  const sides=[[-width/2,o.r-o.radius],[o.r+o.radius,width/2]]
  const count=[0,0],largest=Math.max(...radii)
  const open=sides.map(([a,b])=>b-a>2*largest)
  if(!open.some(Boolean))return []
  return slots.map(({r},i)=>{
    const lines=sides.map(([a,b])=>b-a>=2*radii[i]+.2?
      Math.max(a+radii[i]+.1,Math.min(b-radii[i]-.1,r)):(a+b)/2)
    const side=!open[0]?1:!open[1]?0:r< -1e-8?0:r>1e-8?1:
      count[0]!==count[1]?Number(count[0]>count[1]):Number(Math.abs(lines[1]-r)<Math.abs(lines[0]-r))
    return {r:lines[side],side,rank:count[side]++}
  })
}
