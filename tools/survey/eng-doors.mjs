import {placement,swings} from './fitments.mjs'

const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const round=x=>Math.round(x*100)/100
function sample(q){
  // Some symbols have a single cubic between two short tangents.
  if(q.length===6)return [q[0],...sample(q.slice(1,-1)),q[5]]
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
export function sectorDoors(page,params,out=swings(page,params)){
  const tr=placement(params),tips=new Map,arcs=[],short=[]
  const key=([x,z])=>Math.floor(x*10)*1e5+Math.floor(z*10)
  function remember(p,h,w){
    const k=key(p)
    if(!tips.has(k))tips.set(k,[])
    tips.get(k).push([p,h,w])
  }
  function* near(p){
    const k=key(p)
    for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
      const hits=tips.get(k+x*1e5+z)
      if(hits)yield* hits
    }
  }
  for(const raw of page.vectors){
    const q=tr(raw,1)
    for(let i=1;i<q.length;i++){
      const a=q[i-1],b=q[i],w=distance(a,b)
      if(w>.429&&w<1.379){remember(a,b,w);remember(b,a,w)}
    }
    if(q.length<3||q.length>23)continue
    // In older exports the hinge, leaf and swing trace form a single
    // path. Match just the curved portion against the full leaf as above.
    if(q.length===5||q.length===7||q.length===8){
      for(const p of [q,q.slice().reverse()]){
        const a=p[0],b=p[1],end=p.at(-1),r=distance(a,b)
        if(r<.428||r>1.379||Math.abs(distance(a,end)-r)>.052)continue
        if(Math.abs(distance(b,end)-Math.SQRT2*r)>.05)continue
        arcs.push([b,end,sample(p.slice(1))])
      }
    }
    const a=q[0],b=q.at(-1),w=distance(a,b)
    if(w<.214||w>1.992||Math.min(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))<.037)continue
    arcs.push([a,b,sample(q)])
  }
  for(const [a,b,pts] of arcs){
    let best=.156,door
    for(const [p,q] of [[a,b],[b,a]])for(const [l,hinge,w] of near(p)){
      const u=distance(p,l)
      if(u>.074)continue
      const h=hinge.slice()
      const axis=Math.abs(q[0]-h[0])>Math.abs(q[1]-h[1])?0:1,k=1-axis
      const width=Math.abs(q[axis]-h[axis])
      // Glazed entrance symbols can omit the hinge-end frame extrusion.
      // Extend that stroke only when it still gives a true quarter circle.
      const quarter=Math.abs(p[axis]-hinge[axis])<.062&&Math.abs(Math.abs(p[k]-q[k])-width)<.044
      if(Math.abs(h[k]-q[k])>(quarter?.106:.067)||Math.abs(width-w)>(quarter?.118:.063)||width<.42||width>1.363)continue
      if(quarter)h[k]=q[k]
      const residual=Math.max(...pts.map(pt=>Math.abs(distance(pt,h)-width)))
      if(residual>.049)continue
      const score=u+residual+Math.abs(h[k]-q[k])
      if(score>=best)continue
      best=score
      const pos=q.slice()
      pos[axis]=(q[axis]+h[axis])/2
      door=[...pos,axis,width+.02,Math.sign(p[k]-q[k]),Math.sign(h[axis]-q[axis])]
    }
    if(!door||!door[4]||out.some(d=>distance(d,door)<.237))continue
    if(door[3]<.672)short.push(door)
    else out.push(door.map(round))
  }
  // The narrow half of a door pair can be as little as 18 inches.
  // Require two opposed hinges and a single meeting point so that a
  // cabinet door or an unrelated arc cannot create a new portal.
  for(const d of short){
    const [, ,k,w,s,h]=d
    const joins=q=>q[2]===k&&q[4]===s&&q[5]===-h&&
      Math.abs(q[1-k]-d[1-k])<.073&&Math.abs(d[k]-q[k]-h*(q[3]+w)*.5)<.072
    if(!out.some(joins)||out.some(q=>distance(d,q)<.22))continue
    out.push(d.map(round))
  }
  return out
}

// Some upper plans omit the swing and leave a gap exactly one door
// module wide. Match either jamb to the opposite face, including a short
// wall stub or a T junction. Exclude any gap with a solid across it.
export function moduleDoors(rect,doors,span=.99,tolerance=.035){
  const found=[]
  for(const k of [0,1]){
    const j=1-k,begin=q=>q[k],end=q=>q[k+2],mid=q=>(q[j]+q[j+2])*.5
    const narrow=rect.filter(q=>q[j+2]-q[j]<.286&&q[j+2]-q[j]>.067&&end(q)-begin(q)>.064)
    for(const r of narrow)for(const d of [-1,1]){
      const x=mid(r),a=d>0?end(r):begin(r),b=a+d*span
      const p=[0,0]
      p[k]=(a+b)*.5;p[j]=x
      const overlaps=q=>distance(p,q)<span*.52
      if(doors.some(overlaps)||found.some(overlaps))continue
      if(!rect.some(q=>Math.abs((d>0?begin(q):end(q))-b)<tolerance&&x>q[j]-.086&&x<q[j+2]+.086))continue
      if(rect.some(q=>begin(q)<Math.max(a,b)-.067&&end(q)>Math.min(a,b)+.067&&q[j]<x+.086&&q[j+2]>x-.086))continue
      found.push([...p.map(round),k,span,1,d])
    }
  }
  return found
}
