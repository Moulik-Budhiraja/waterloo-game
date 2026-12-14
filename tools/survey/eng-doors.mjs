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
export function sectorDoors(page,params,out=swings(page,params),projectLeaf=false){
  const tr=placement(params),tips=new Map,arcs=[],short=[]
  const key=([x,z])=>Math.floor(x*10)*1e5+Math.floor(z*10)
  function remember(p,h,w){
    const k=key(p)
    if(!tips.has(k))tips.set(k,[])
    tips.get(k).push([p,h,w])
  }
  function* near(p){
    const k=key(p)
    const pad=projectLeaf?2:1
    for(let x=-pad;x<=pad;x++)for(let z=-pad;z<=pad;z++){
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
    let best=projectLeaf?.214:.156,door
    for(const [p,q] of [[a,b],[b,a]])for(const [l,hinge,w] of near(p)){
      const u=distance(p,l)
      // A 45° leaf may end short of the CAD sector by the thickness
      // of its frame. The candidate still needs the measured circular
      // sweep and a hinge aligned with the far end of that sweep.
      if(u>.074&&(!projectLeaf||u>.141||w<.614))continue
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
      if(u>.074&&(Math.abs(Math.abs(l[0]-h[0])-Math.abs(l[1]-h[1]))>.064||
        Math.abs(width-w)>.048||Math.abs(h[k]-q[k])>.042||residual>.036))continue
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

// An earlier plot style draws a jamb stub, mixed Bezier / tangent
// quadrant and leaf in a single stroke. Remove the 2" jamb return
// before circle fitting. Its radius differs from the leaf by design.
export function tracedLeaves(page,params,doors=[]){
  const tr=placement(params),out=[]
  for(const raw of page.vectors){
    if(raw.length<13||raw.length>25)continue
    const path=tr(raw,1)
    for(const q of [path,path.slice().reverse()]){
      const [h,t]=q,u=q.at(-2),v=q.at(-1),w=distance(h,t),stub=distance(u,v)
      if(w<.64||w>1.28||stub<.021||stub>.133)continue
      const k=Math.abs(t[0]-h[0])<.02?0:1,j=1-k
      if(Math.abs(t[k]-h[k])>.021||Math.abs(h[j]-u[j])>.025||Math.abs(v[j]-u[j])>.016)continue
      if(Math.abs(w-distance(h,u))>.024||Math.abs(w+stub-distance(h,v))>.026)continue
      const sx=Math.sign(t[j]-h[j]),sz=Math.sign(u[k]-h[k])
      const arc=q.slice(1,-1)
      if(arc.some((p,i)=>Math.abs(distance(p,h)-w)>.127*w||i&&((p[k]-arc[i-1][k])*sz<-.012||(p[j]-arc[i-1][j])*sx>.012)))continue
      const c=h.slice()
      c[k]+=sz*w*.5
      if(out.some(d=>distance(d,c)<.24)||doors.some(d=>distance(d,c)<.24))continue
      out.push([...c.map(round),k,round(w+.018),sx,-sz])
    }
  }
  return out
}

// These paired fire doors use two sectors drawn out to the same
// meeting point. The plotter rounded both sides of each leaf to its
// drawing grid, so an edge can miss 45° by more than one grid cell.
// Recover the radius from the chord, verify the cubic against the
// inferred circle, then require both swinging leaves at their tips.
export function pairedLeaves(page,b,installed=[]){
  const tr=placement(b),tips=new Map(),arcs=[]
  const tile=([x,z])=>Math.floor(4*x)*1e5+Math.floor(4*z)
  const remember=(p,h)=>{
    const k=tile(p)
    if(!tips.has(k))tips.set(k,[])
    tips.get(k).push([p,h])
  }
  for(const raw of page.vectors){
    const q=tr(raw,1)
    for(let i=1;i<q.length;i++){
      const t=q[i],p=q[i-1],d=distance(t,p)
      if(d<.486||d>1.43||Math.abs(Math.abs(p[0]-t[0])-Math.abs(p[1]-t[1]))>.14)continue
      remember(t,p)
      remember(p,t)
    }
    if(q.length!==4&&q.length!==7)continue
    for(const curve of [q,q.toReversed()]){
      const m=curve[0],next=curve[1],tip=curve.at(-1)
      const axis=Math.abs(m[0]-next[0])<.008?0:1,k=1-axis
      if(Math.abs(m[axis]-next[axis])>.008)continue
      const side=tip[k]-m[k],sag=tip[axis]-m[axis]
      if(Math.abs(side)<.342||Math.abs(sag/side)<.279||Math.abs(sag/side)>.562)continue
      const radius=distance(m,tip)**2/(2*sag),width=Math.abs(radius)
      if(width<.524||width>1.324)continue
      const hinge=m.slice()
      hinge[axis]+=radius
      if(sample(curve).some(p=>Math.abs(distance(p,hinge)-width)>.013))continue
      const key=tile(tip)
      let hit=false
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const lines=tips.get(key+i*1e5+j)
        if(lines?.some(([p,h])=>distance(tip,p)<.124&&distance(h,hinge)<.104))hit=true
      }
      if(hit)arcs.push({m,axis,side,sag,radius,width})
    }
  }
  const found=[]
  for(const a of arcs){
    if(!arcs.some(e=>a.axis===e.axis&&a.side*e.side>0&&a.sag*e.sag<0&&distance(a.m,e.m)<.026&&Math.abs(a.width-e.width)<.056))continue
    const pos=a.m.slice()
    pos[a.axis]+=a.radius*.5
    if(installed.some(p=>distance(p,pos)<.236)||found.some(p=>distance(p,pos)<.236))continue
    found.push([...pos.map(round),a.axis,round(a.width+.018),Math.sign(a.side),Math.sign(a.sag)])
  }
  return found
}
