import {placement} from './fitments.mjs'

const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const round=v=>Math.round(100*v)/100

// A 45° symbol has two independent long edges and a very short return.
// Many plots continue a pair of arcs as a single curve passing through
// the closed meeting point. Test each end against the same hinge instead
// of matching a quarter circle to the bounding box of the pair.
export function halfSwings(page,b,installed=[]){
  const tr=placement(b),strokes=[],tips=[],candidates=[]
  for(const raw of page.vectors){
    const pts=tr(raw,1)
    if(pts.length<2||pts.length>21)continue
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],t=pts[i],w=distance(a,t)
      if(w<.505||w>1.325||Math.abs(Math.abs(t[0]-a[0])-Math.abs(t[1]-a[1]))>.021)continue
      strokes.push([a,t,w],[t,a,w])
    }
    if(pts.length<4)continue
    for(const q of [pts,pts.toReversed()]){
      const a=q[0]
      for(let i=3;i<q.length;i++){
        const d=distance(q[i],a)
        if(d>.417&&d<1.194)tips.push([a,q[i],q.slice(0,i+1)])
      }
    }
  }
  for(const [h,t,w] of strokes){
    for(const [tip,end,pts] of tips){
      const margin=distance(t,tip)
      if(margin>.113||Math.abs(distance(h,end)-w)>.052)continue
      const i=Math.abs(h[0]-end[0])<.043?1:0,k=1-i
      if(Math.abs(h[k]-end[k])>.043||Math.sign(t[i]-h[i])!==Math.sign(end[i]-h[i]))continue
      const dir=Math.sign(end[i]-h[i]),side=Math.sign(t[k]-h[k])
      const error=Math.max(...pts.map(p=>Math.abs(distance(h,p)-w)))
      if(error>.049||pts.some((p,j)=>j&&((p[k]-pts[j-1][k])*side>.012||(p[i]-pts[j-1][i])*dir<-.012)))continue
      const center=end.slice()
      center[i]=(end[i]+h[i])*.5
      candidates.push({e:margin+error*3+Math.abs(h[k]-end[k]),d:[...center.map(round),i,round(w+.02),side,-dir]})
    }
  }
  const found=[]
  for(const {d} of candidates.sort((a,b)=>a.e-b.e)){
    if(installed.some(q=>distance(q,d)<.228)||found.some(q=>distance(q,d)<.228))continue
    found.push(d)
  }
  return found
}
