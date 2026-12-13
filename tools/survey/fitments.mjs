import {basis} from './register.mjs'

// Return wall prisms as [x0,z0,x1,z1]. Triangulated bands are often split
// at every dimension tick, post, or intersecting segment in the CAD export.
// Sweep both directions and retain the less fragmented partition.
const snap=x=>Math.round(x*100)
const asMetres=v=>v/100
const asc=(a,b)=>a-b
export const extent=pts=>[Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))]
export function placement(b){
  const tr=basis(b)
  return (p,i=0)=>{
    const pts=[]
    for(;i<p.length;i+=2)pts.push(tr(p[i],p[i+1]))
    return pts
  }
}
function union(boxes,flip=0){
  let cuts=new Map
  for(const rect of boxes){
    const [a,b,c,d]=flip?[rect[1],rect[0],rect[3],rect[2]]:rect
    const k=[a,c]
    for(const v of [b,d]){
      if(!cuts.has(v))cuts.set(v,[])
      cuts.get(v).push(k)
    }
  }
  const active=new Set(),out=[]
  let last=new Map,prev
  for(const b of [...cuts.keys()].sort(asc)){
    if(prev!==undefined){
      const current=new Map
      let low=NaN,high=NaN
      const add=()=>{
        if(!Number.isFinite(low))return
        let v=last.get(low)
        if(v&&v[2]===high)v[3]=b
        else out.push(v=[low,prev,high,b])
        current.set(low,v)
      }
      for(const [l,r] of Array.from(active).sort((a,b)=>a[0]-b[0])){
        if(l<=high+2)high=Math.max(high,r)
        else{add();low=l;high=r}
      }
      add();last=current
    }
    for(const item of cuts.get(b))if(!active.delete(item))active.add(item)
    prev=b
  }
  return flip?out.map(([a,b,c,d])=>[b,a,d,c]):out
}
const intervalNear=(l,r,a,b,eps=.005)=>l<b+eps&&a<r+eps
export function massing(page,b,clip){
  const tr=placement(b)
  const solids=[],angles=[]
  for(const raw of page.walls){
    const p=tr(raw)
    const [x,z,u,v]=extent(p)
    if(clip&&!clip((x+u)/2,(z+v)/2))continue
    const lo=Math.min(v-z,u-x),hi=Math.max(v-z,u-x)
    if(lo<.006||hi<.049||lo>5.5||hi>101)continue
    // A triangle from an oblique run has an intermediate point. Preserve
    // its orientation rather than filling its enclosing rectangle.
    if(p.some(([a,c])=>Math.min(a-x,u-a)>.023&&Math.min(c-z,v-c)>.023)){
      if(hi>.16)angles.push(p)
      continue
    }
    const q=[x,z,u,v].map(snap)
    if(q[0]!==q[2]&&q[1]!==q[3])solids.push(q)
  }
  // When the plotter used dozens of ribbons for one thick wall, keep the
  // result a single prism. Insets under 3 cm are filled in for collision.
  const u=union(union(solids),1),w=union(u)
  const result=w.length<u.length?w:u
  return {rect:result.map(q=>q.map(asMetres)).filter(([x,z,u,v])=>Math.min(v-z,u-x)>.032&&Math.max(v-z,u-x)>.069),angles}
}

// Door swings are cubic approximations to sectors. The normals at the two
// endpoints meet at the hinge. Look for the drawn leaf and jamb to tell
// which end lies in the wall and which end is at full travel.
export function swings(page,b){
  const tr=placement(b),swings=[],runs=[]
  for(const p of page.vectors){
    const pts=tr(p,1)
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],[u,v]=pts[i],len=Math.hypot(x-u,z-v)
      if(len>.579&&len<1.61&&Math.min(Math.abs(x-u),Math.abs(z-v))<.033)runs.push([(x+u)*.5,(z+v)*.5,len,Math.abs(x-u)>Math.abs(z-v)])
    }
    // Some CAD exporters flatten circular arcs at plot time. Fit both
    // possible hinges and require a complete quarter turn, uniform radius
    // and a real leaf stroke before treating one as a door.
    if(pts.length>=6&&pts.length<=50){
      const a=pts[0],c=pts.at(-1),dx=Math.abs(a[0]-c[0]),dz=Math.abs(a[1]-c[1])
      const r=(dx+dz)*.5
      if(r>.683&&r<1.408&&Math.abs(dx-dz)<.047){
        for(const h of [[c[0],a[1]],[a[0],c[1]]]){
          let error=0,path=0,prior=a
          for(const p of pts){
            error=Math.max(error,Math.abs(Math.hypot(p[0]-h[0],p[1]-h[1])-r))
            path+=Math.hypot(p[0]-prior[0],p[1]-prior[1]);prior=p
          }
          // A hybrid plot uses two short tangents around a cubic. Test the
          // actual Bézier midpoint, since control points sit off the arc.
          if(pts.length===6&&error>=.038){
            error=0
            for(const t of [0,.25,.5,.75,1]){
              const s=1-t
              const at=i=>s**3*pts[1][i]+3*s*s*t*pts[2][i]+3*s*t*t*pts[3][i]+t**3*pts[4][i]
              error=Math.max(error,Math.abs(Math.hypot(at(0)-h[0],at(1)-h[1])-r))
            }
          }
          if(error<.038&&Math.abs(path/r-Math.PI/2)<(pts.length===6?.119:.065))swings.push([h,a,c])
        }
      }
    }
    if(pts.length!==4)continue
    const [[x,z],[a,c],[u,v],[s,t]]=pts
    const l=Math.hypot(a-x,c-z),r=Math.hypot(u-s,v-t),L=Math.hypot(x-s,z-t)/Math.SQRT2
    if(L<.691||L>1.463||Math.abs(l/r-1)>.152||Math.abs(l/L-.542)>.087||Math.abs(((a-x)*(u-s)+(c-z)*(v-t))/(l*r))>.184)continue
    const tx=a-x,tz=c-z,ux=u-s,uz=v-t
    const den=tx*uz-tz*ux
    const d=((s-x)*ux+(t-z)*uz)/den
    swings.push([[x-d*tz,z+d*tx],[x,z],[s,t]])
  }
  const out=[]
  for(const [h,a,c] of swings){
    function score(p){
      const x=(p[0]+h[0])*.5,z=(p[1]+h[1])*.5,f=Math.abs(a[0]-h[0]),g=Math.abs(c[0]-h[0]),horiz=p===a?f>g:g>f
      const length=Math.hypot(p[0]-h[0],p[1]-h[1])
      let s=0
      for(const [u,v,d,t] of runs){
        if(t!==horiz||Math.abs(x-u)>.153||Math.abs(z-v)>.153||Math.abs(length-d)>.156)continue
        s+=1-Math.min(.97,Math.hypot(x-u,z-v)*6)
      }
      return s
    }
    const sa=score(a),sc=score(c)
    if(Math.max(sa,sc)<.029||sa===sc)continue
    const [p,q]=sa>sc?[a,c]:[c,a]
    const hor=Math.abs(h[0]-q[0])>Math.abs(h[1]-q[1])
    let [x,z]=h
    if(hor){x=p[0];z=q[1]}else{x=q[0];z=p[1]}
    const sign=Math.sign(hor?p[1]-z:p[0]-x)
    const dir=Math.sign(hor?x-q[0]:z-q[1])
    const length=Math.hypot(q[0]-x,q[1]-z)+.02
    const u=hor?(x+q[0])/2:x,v=hor?z:(z+q[1])/2
    if(length<.68||length>1.399||out.some(o=>Math.hypot(u-o[0],v-o[1])<.21))continue
    out.push([u,v,hor?0:1,length,sign,dir].map(x=>snap(x)/100))
  }
  return out
}
