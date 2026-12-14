import {placement} from './fitments.mjs'
import {local,bounds} from '../../src/geo.ts'

// The front rail of each chair is bracketed by two short corner curves.
// The layers repeat, some in reverse order. Neither the block count nor
// the direction of the pen is a reliable indication of occupied places.
export function chairEdges(page,b,accept){
  const tr=placement(b),points=[]
  const middle=v=>{
    const [a,z,u,w]=bounds(tr(v,1))
    return [(a+u)/2,(z+w)/2]
  }
  for(const [i,v] of page.vectors.entries()){
    if(v.length!==5)continue
    const prev=page.vectors[i-1],next=page.vectors[i+1]
    if(prev?.length!==15||next?.length!==15)continue
    const [[x,z],[u,w]]=tr(v,1),length=Math.hypot(x-u,z-w)
    if(length<.302||length>.43)continue
    const a=(x+u)/2,h=(z+w)/2
    if(!accept(a,h))continue
    const d=([s,t])=>Math.hypot(s-a,t-h)
    if(d(middle(prev))>.276||d(middle(next))>.276||points.some(p=>d(p)<.016))continue
    points.push([a,h])
  }
  return points
}

export function circleFit(arc){
  // Algebraic circle fit. Rows on either side of the central aisle
  // share a radius, but consecutive rows can have different centres.
  let x=0,z=0
  for(const p of arc){x+=p[0]/arc.length;z+=p[1]/arc.length}
  let aa=0,ab=0,bb=0,au=0,bu=0
  for(const [u,v] of arc){
    const a=u-x,b=v-z,q=(a*a+b*b)*.5
    aa+=a*a;ab+=a*b;bb+=b*b;au+=a*q;bu+=b*q
  }
  const det=aa*bb-ab*ab
  if(det<1e-6)throw Error('Degenerate seating arc')
  x+=(bb*au-ab*bu)/det;z+=(aa*bu-ab*au)/det
  const radii=arc.map(([a,b])=>Math.hypot(a-x,b-z))
  const r=radii.reduce((a,b)=>a+b)/arc.length
  return {x,z,r,error:Math.sqrt(radii.reduce((a,b)=>a+(b-r)**2,0)/arc.length)}
}
function banks(points,distance){
  const rows=[]
  let last=-Infinity
  for(const p of points.toSorted((a,b)=>distance(a)-distance(b))){
    const s=distance(p)
    if(s-last>.36)rows.push([])
    rows.at(-1).push(p)
    last=s
  }
  return rows
}

export function hageySeats(page,b,n){
  const result={}
  const sample=chairEdges(page,b,(x,z)=>x>-53.5&&z> -51.5&&x< -7&&z< -4)
  const collect=(id,keep,metric)=>{
    const rows=banks(sample.filter(p=>keep(...p)),metric)
    if(rows.length!==(id===1101?9:3))throw Error('Review Hagey row split '+id+' '+rows.map(q=>q.length))
    result[id]=rows.flatMap((row,i)=>{
      if(id===1101&&circleFit(row).error>.022)throw Error('Review Hagey arc '+(i+1))
      return row.map(([x,z])=>[Math.round(x*1000),Math.round(z*1000),i])
    })
  }
  // The lower plan cuts the theatre at a landing. Only the overhead
  // projection on the upper plan contains all nine rows.
  if(n===2)collect(1101,(x,z)=>x< -26.74&&z< -22.8,([x,z])=>Math.hypot(x+41,z+38))
  const horseshoe=(id,x,z,angle=0)=>{
    const pos=(u,v)=>local(0,0,-angle,u-x,v-z)
    collect(id,(u,v)=>{
      const [a,h]=pos(u,v)
      return Math.abs(a)<5.57&&h> -5.6&&h<4.412
    },([u,v])=>{
      const [a,h]=pos(u,v)
      return Math.hypot(a,Math.min(0,h))
    })
  }
  if(n===1){
    horseshoe(1102,-15.34,-42.781,Math.PI/2)
    horseshoe(1104,-15.34,-29.832,Math.PI/2)
    horseshoe(1106,-33.022,-12.14)
    horseshoe(1108,-45.968,-12.14)
  }else{
    horseshoe(2104,-33.001,-9.244)
    horseshoe(2107,-45.958,-9.244)
  }
  return result
}
