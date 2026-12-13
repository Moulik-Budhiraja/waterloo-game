import {local,segments,type Pt} from './geo.ts'
import type {Paint} from './streets-data.ts'
import type {Ground} from './height.ts'
import type {Batch,Color,V} from './mesh.ts'

export const stripe=44
export const white=0xf4f0de,yellow=0xf0bf3b,blue=0x3075a9

// Carry a dash's phase across polyline vertices. Both the renderer and
// aerial validation use the actual painted intervals, excluding the gaps.
export function* intervals({p,dash}:Paint){
  let advance=dash?.[2]||0
  for(const [a,b,d,yaw] of segments(p)){
    const parts:[number,number][]=[]
    if(dash){
      const [on,off]=dash,step=on+off
      for(let s=-(advance%step);s<d;s+=step)if(s+on>0)parts.push([Math.max(0,s),Math.min(d,s+on)])
    }else parts.push([0,d])
    advance+=d
    if(parts.length)yield {a,b,yaw,parts}
  }
}

// Long, narrow markings follow the intersections with the terrain triangles.
// The 2 m grid splits each square on its x+z diagonal (see Ground.at).
export function divisions(a:Pt,b:Pt){
  const cuts=[0,1]
  for(let axis=0;axis<3;axis++){
    const u=axis===2?a[0]+a[1]:a[axis],v=axis===2?b[0]+b[1]:b[axis]
    for(let i=(Math.floor(Math.min(u,v)/2)+1)*2;i<Math.max(u,v);i+=2)
      cuts.push((i-u)/(v-u))
  }
  return cuts.sort((a,b)=>a-b)
}
export function paint(m:Batch,ground:Ground,a:Pt,b:Pt,width:number,col:Color=white,dy=.018){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
  if(length<.012)return
  const sx=-dz*width/(2*length),sz=dx*width/(2*length)
  const point=(t:number,side:number):V=>{
    const x=a[0]+dx*t+sx*side,z=a[1]+dz*t+sz*side
    return [x,ground.at(x,z)+dy,z]
  }
  let last=0,p=point(0,1),q=point(0,-1)
  for(const t of divisions(a,b)){
    if(t<1&&(t-last)*length<.006)continue
    const r=point(t,1),s=point(t,-1)
    // +z is the right side looking along +x. Keep every face upward so
    // backface culling never removes the lines, including in sloping lots.
    m.quad(p,r,s,q,col,stripe)
    p=r;q=s;last=t
  }
}

export function accessMark(m:Batch,ground:Ground,x:number,z:number,yaw:number){
  const p=(u:number,v:number)=>local(x,z,yaw,u,v)
  const y=ground.at(x,z)
  paint(m,ground,p(-.73,0),p(.73,0),1.49,blue,.022)
  const ink=(a:Pt,b:Pt,w=.091)=>paint(m,ground,a,b,w,white,.035)
  const head=p(-.129,-.482)
  m.post(head[0],Math.max(y-.13,ground.at(...head)+.031),head[1],.012,.113,white,12)
  ink(p(-.129,-.334),p(-.059,.117),.102)
  ink(p(-.104,-.192),p(.214,-.192),.069)
  ink(p(-.109,.078),p(.307,.078))
  ink(p(.266,.045),p(.432,.435))
  ink(p(.387,.421),p(.554,.367))
  const arc=(t:number)=>p(-.123+.327*Math.sin(t),.227+.327*Math.cos(t))
  for(let i=0;i<17;i++)ink(arc(1.196-i*.219),arc(1.196-(i+1.055)*.219),.083)
}

// The yellow bus-only lettering is elongated in the direction of travel.
// Stroke it on the same terrain triangles as the surrounding hatching.
const letters:Record<string,Pt[]>={
  B:[[0,0],[0,1],[.73,1],[1,.91],[1,.61],[.68,.5],[0,.5],[.72,.5],[1,.4],[1,.09],[.73,0],[0,0]],
  U:[[0,1],[0,.11],[.29,0],[.73,0],[1,.11],[1,1]],
  S:[[1,.89],[.76,1],[.29,1],[0,.9],[0,.62],[1,.38],[1,.102],[.78,0],[.24,0],[0,.118]],
  O:[[0,.11],[0,.89],[.25,1],[.75,1],[1,.89],[1,.11],[.75,0],[.25,0],[0,.11]],
  N:[[0,0],[0,1],[1,0],[1,1]],
  L:[[0,1],[0,0],[1,0]],
  Y:[[0,1],[.5,.535],[.5,0],[.5,.535],[1,1]]
}
function busMark(m:Batch,g:Ground,x:number,z:number,yaw:number,text:string){
  const w=text.length===3?.664:.555
  for(let i=0;i<text.length;i++){
    const points=letters[text[i]]
    const at=([u,v]:Pt)=>local(x,z,yaw,(v-.5)*2.152,w*(i+.5-text.length*.5)+(u-.5)*(w-.216))
    for(let k=1;k<points.length;k++)paint(m,g,at(points[k-1]),at(points[k]),.136,yellow,.025)
  }
}

// Tapered arrows, the bicycle stencil and advance rail warnings use the same
// paint as the strips. The +x axis runs in the direction of travel.
export function stencil(m:Batch,g:Ground,x:number,z:number,yaw:number,kind:string){
  if(kind==='bus'||kind==='only')return busMark(m,g,x,z,yaw,kind.toUpperCase())
  if(kind==='access')return accessMark(m,g,x,z,yaw-Math.PI*.5)
  const point=(u:number,v:number)=>local(x,z,yaw,u,v)
  const line=(a:Pt,b:Pt,width:number,dy=.024)=>paint(m,g,point(...a),point(...b),width,white,dy)
  const triangle=(a:Pt,b:Pt,c:Pt)=>{
    const vertex=(p:Pt):V=>{
      const [u,v]=point(...p)
      return [u,g.at(u,v)+.027,v]
    }
    const up=(b[0]-a[0])*(c[1]-a[1])<(c[0]-a[0])*(b[1]-a[1])
    m.tri(vertex(a),vertex(up?b:c),vertex(up?c:b),white,stripe)
  }
  if(kind==='rail'){
    for(const side of [-1,1])line([-2.27,side*.745],[2.27,-side*.745],.182,side<0?.025:.028)
    return
  }
  if(kind==='bike'||kind==='cycleBox'){
    // A stretched bicycle is readable at the low angle of a driver's eye.
    for(const dx of [-.601,.602]){
      const wheel=(t:number):Pt=>[dx+.37*Math.cos(t),.171+.213*Math.sin(t)]
      for(let k=0;k<14;k++)line(wheel(k*Math.PI/7),wheel((k+1.16)*Math.PI/7),.067)
    }
    const body:Pt[]=[[-.601,.17],[-.315,-.18],[.048,.147],[-.601,.17]]
    for(let i=1;i<body.length;i++)line(body[i-1],body[i],.065,.026)
    line([.048,.147],[.395,-.154],.067)
    line([-.318,-.159],[.408,-.159],.065,.026)
    line([.36,-.348],[.603,.176],.073,.027)
    line([.33,-.338],[.629,-.338],.084)
    line([-.32,-.148],[-.408,-.303],.061)
    line([-.609,-.305],[-.241,-.305],.083)
    if(kind==='cycleBox')return
    line([1.32,0],[2.812,0],.137)
    for(const i of [-1,1])line([2.262,i*.362],[2.874,0],.131,.027)
    return
  }
  if(kind==='through'){
    line([-2.15,0],[.92,0],.276)
    triangle([.662,-.52],[2.376,0],[.662,.52])
    return
  }
  if(kind==='aisle'){
    line([-.93,0],[.41,0],.134)
    triangle([.299,-.293],[1.019,0],[.299,.293])
    return
  }
  const dir=kind==='right'?1:-1
  line([-2.1,0],[.379,0],.284)
  const arc=(t:number):Pt=>[.369+.886*Math.sin(t),dir*(.886-.886*Math.cos(t))]
  for(let i=0;i<9;i++)line(arc(i*.153),arc((i+1.16)*.153),.288,.024+i*.00034)
  triangle([.36,dir*.523],[1.441,dir*1.326],[1.978,dir*.523])
}
