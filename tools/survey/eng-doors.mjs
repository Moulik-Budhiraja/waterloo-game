import {placement,swings} from './fitments.mjs'

const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const round=x=>Math.round(x*100)/100
function sample(q){
  if(q.length!==4&&q.length!==7)return q
  const out=[q[0]]
  for(let i=0;i+3<q.length;i+=3){
    for(const t of [.25,.5,.75,1]){
      const b=1-t
      const f=k=>b**3*q[i][k]+3*b*b*t*q[i+1][k]+3*b*t*t*q[i+2][k]+t**3*q[i+3][k]
      out.push([f(0),f(1)])
    }
  }
  return out
}

// Some plots store a quarter-circle as two 45° cubic spans. The controls
// are too far off the circle to treat the seven points as a polyline.
// Others show the leaf partway open, leaving only a short circular sector.
// Recover each by matching the outer tip, arc and hinge of one drawn leaf.
export function sectorDoors(page,params){
  const tr=placement(params),lines=[],arcs=[],out=swings(page,params)
  for(const raw of page.vectors){
    const q=tr(raw,1)
    for(let i=1;i<q.length;i++){
      const a=q[i-1],b=q[i],w=distance(a,b)
      if(w>.653&&w<1.379)lines.push([a,b,w])
    }
    if(q.length<3||q.length>23)continue
    const a=q[0],b=q.at(-1),w=distance(a,b)
    if(w<.214||w>1.992||Math.min(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))<.037)continue
    arcs.push([a,b,sample(q)])
  }
  for(const [a,b,pts] of arcs){
    let best=.156,door
    for(const [p,q] of [[a,b],[b,a]])for(const [l,r,w] of lines){
      const u=distance(p,l),v=distance(p,r)
      if(Math.min(u,v)>.074)continue
      const h=u<v?r:l
      const axis=Math.abs(q[0]-h[0])>Math.abs(q[1]-h[1])?0:1,k=1-axis
      const width=Math.abs(q[axis]-h[axis])
      if(Math.abs(h[k]-q[k])>.067||Math.abs(width-w)>.063||width<.672||width>1.363)continue
      const residual=Math.max(...pts.map(pt=>Math.abs(distance(pt,h)-w)))
      if(residual>.049)continue
      const score=Math.min(u,v)+residual+Math.abs(h[k]-q[k])
      if(score>=best)continue
      best=score
      const pos=q.slice()
      pos[axis]=(q[axis]+h[axis])/2
      door=[...pos,axis,width+.02,Math.sign(p[k]-q[k]),Math.sign(h[axis]-q[axis])]
    }
    if(!door||!door[4]||out.some(d=>distance(d,door)<.237))continue
    out.push(door.map(round))
  }
  return out
}
