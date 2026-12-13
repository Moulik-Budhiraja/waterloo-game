// Fit the national one-metre surface raster to the roof itself, avoiding
// the nearest treetops. An unusually tall return over a tiny garage should
// not turn a garden shed into a seven-storey apartment.
import {bounds,clamp,local,segments,inRing} from '../src/geo.ts'
import {offset} from './elevation.mjs'

const round=x=>+x.toFixed(2)
export function sampleRoof(b,dsm){
  const [x0,z0,x1,z1]=bounds(b.p),samples=[]
  const step=Math.max(1,Math.floor(Math.sqrt((x1-x0)*(z1-z0)/960)))
  for(let x=Math.ceil(x0);x<x1;x+=step)for(let z=Math.ceil(z0);z<z1;z+=step){
    if(!inRing(x,z,b.p)||b.holes?.some(p=>inRing(x,z,p)))continue
    const h=dsm[offset(x,z)]-330-b.base
    if(h>.25&&h<118)samples.push({x,z,h})
  }
  return samples.sort((a,b)=>a.h-b.h)
}
export const quantile=(s,p)=>s[Math.floor(s.length*p)]?.h??0

export function orientation(p,yaw){
  const [a,b,c,d]=bounds(p.map(([x,z])=>local(0,0,-yaw,x,z)))
  // Quantize the frame first. The enclosing dimensions must still include
  // every vertex after rounding, even on narrow triangular hip returns.
  const origin=local(0,0,yaw,(a+c)/2,(b+d)/2).map(round),angle=+yaw.toFixed(5)
  const q=p.map(([x,z])=>local(0,0,-angle,x-origin[0],z-origin[1]))
  const span=axis=>Math.ceil(200*Math.max(...q.map(v=>Math.abs(v[axis]))))/100
  return {origin,w:span(0),d:span(1),yaw:angle}
}
export function roofFrame(p){
  let best,score=Infinity
  for(const [,,length,yaw] of segments(p,true)){
    if(length<2&&best)continue
    const fit=orientation(p,yaw)
    const cost=fit.w*fit.d+2/length
    if(cost<score){score=cost;best=fit}
  }
  return best
}

// Continuous tent height, with a short hip at either end or a full gable.
// This function also drives the rendered roof, including its irregular ends.
function proportions(s,{origin:[x,z],w,d,yaw},hip){
  return s.map(q=>{
    const [u,v]=local(0,0,-yaw,q.x-x,q.z-z)
    const t=1-Math.abs(2*v/d)
    return {h:q.h,f:clamp(hip?Math.min(t,(w*.5-Math.abs(u))/hip):t,0,1)}
  })
}
function estimate(v,rise,minEave,maxEave){
  const dif=v.map(q=>q.h-q.f*rise).sort((a,b)=>a-b)
  const h=clamp(dif[Math.floor(dif.length*.437)],minEave,maxEave)
  let score=0
  for(const d of dif)score+=Math.min(1.6,Math.abs(d-h))
  return {score:score/dif.length,h,rise}
}
export function fitRoof(b,s,garage,terrace){
  const frame=roofFrame(b.p)
  if(!frame||Math.min(frame.w,frame.d)<1.65||b.holes?.length)return
  const a=frame.w>=frame.d?frame:orientation(b.p,frame.yaw+Math.PI*.5)
  const minEave=garage?2.21:2.72,maxEave=garage?3.37:terrace?9.38:7.18
  // Filter tree and ground returns, but preserve plausible peaks.
  const valid=s.filter(q=>q.h>minEave-.74&&q.h<maxEave+(garage?2.3:4.3))
  let best
  if(valid.length>=10&&valid.length>s.length*.32){
    const flat=estimate(proportions(valid,a,0),0,minEave,maxEave)
    for(const axis of [a,orientation(b.p,a.yaw+Math.PI*.5)]){
      if(axis.d>2.06*axis.w)continue
      for(const hip of [0,Math.min(axis.w*.48,axis.d*.49)]){
        const v=proportions(valid,axis,hip)
        const limit=Math.min(garage?1.72:4.3,axis.d*.385)
        for(let rise=garage?.62:1.16;rise<=limit;rise+=.32){
          const {h,score}=estimate(v,rise,minEave,maxEave)
          const loss=score+(axis===a?0:.083)
          if(!best||loss<best.loss)best={loss,h,form:{...axis,hip:round(hip),rise:round(rise)}}
        }
      }
    }
    if((b.roof==='flat'||flat.score<.24||terrace&&flat.score<(best?.loss??1)+.055)&&b.roof!=='gabled')
      return {eave:round(flat.h)}
  }
  if(!best||best.loss>1.17){
    const eave=garage?2.55:terrace?5.93:4.73
    if(b.roof==='flat')return {eave}
    best={h:eave,form:{...a,hip:b.roof==='gabled'?0:round(Math.min(a.w*.4,a.d*.46)),rise:round(Math.min(garage?1.1:2.43,a.d*.249))}}
  }
  return {eave:round(best.h),form:best.form}
}
