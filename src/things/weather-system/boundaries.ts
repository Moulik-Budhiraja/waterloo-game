import {hour,type Plan} from './plan.ts'
import {active,sample} from './sample.ts'

// On each dry piece, at most two curves can overlap. An opposing fog
// ramp gives cloud = 1 - c F(x)(1-F(x)), with a minimum at the midpoint.
// At midnight the two factors of clear area are a half smoothstep and
// a full ramp. In the opposing case both are log-concave along the
// handover, so their product has just one maximum.
function minimum(d:Plan,lo:number,hi:number){
  const cloud=(t:number)=>sample(d,t).cloud
  while(lo<hi){
    const m=Math.floor((lo+hi)/2)
    if(cloud(m)<=cloud(m+1))hi=m
    else lo=m+1
  }
  return lo
}
function changes(d:Plan,lo:number,hi:number,keys:Set<number>){
  // Fog, haze and the dry overcast rule are constant here. The remaining
  // labels follow monotone cloud thresholds. Locate the first integer ms.
  const label=(t:number)=>sample(d,t).state
  const end=label(hi)
  while(lo<hi&&label(lo)!==end){
    const state=label(lo)
    let a=lo,b=hi
    while(b-a>1){
      const m=Math.floor((a+b)/2)
      if(label(m)===state)a=m
      else b=m
    }
    keys.add(b)
    lo=b
  }
}
export function boundaries(d:Plan){
  const keys=new Set([d.start,d.start+hour,d.end-hour,d.end])
  const splits=new Set<number>()
  function add(t:number){
    if(t>=d.start&&t<=d.end)keys.add(t)
  }
  function half(t:number){
    if(t>=d.start&&t<d.end){splits.add(t);splits.add(t+1)}
  }
  if(d.fogStart!==null){
    for(const h of [0,.5,1,4,4.5,5])add(d.fogStart+h*hour)
    half(d.fogStart+4.5*hour)
  }
  for(const p of d.phases){
    for(const t of [p.start-hour,p.start-hour/2,p.start,p.start+1,p.start+hour/2,p.peakStart,
      p.peakEnd,p.end-hour/2,p.end,p.retreatEnd])add(t)
    half(p.end+hour/2)
    if(p.midnight!==null)for(const h of [-1,0,1])add(p.midnight+h*hour)
  }
  const parts=[...new Set([...keys,...splits])].sort((a,b)=>a-b)
  for(let i=1;i<parts.length;i++){
    const a=parts[i-1],b=parts[i]-1,p=active(d,a)
    if(p&&a>p.start&&a<p.end)continue
    if(splits.has(a)&&a>d.start&&sample(d,a-1).state!==sample(d,a).state)keys.add(a)
    if(a>=b)continue
    const overlaps=p&&(a<d.start+hour||a>=d.end-hour||d.fogStart!==null&&a>=d.fogStart&&a<d.fogStart+5*hour)
    if(overlaps){
      const m=minimum(d,a,b)
      changes(d,a,m,keys)
      changes(d,m,b,keys)
    }else changes(d,a,b,keys)
  }
  return Object.freeze([...keys].sort((a,b)=>a-b))
}
