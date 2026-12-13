// Fit small stepped residential roofs. Heights in the stored solutions
// are elevations above 330 m, not offsets from a changing terrain mesh.
import {clamp,local,midpoint,winding} from '../src/geo.ts'
import {roofFrame,orientation} from './city-roofs.mjs'

const round=x=>+x.toFixed(2),angle=x=>+x.toFixed(5)
const span=(q,x,z,yaw)=>local(0,0,-yaw,q[0]-x,q[1]-z)[0]
function project(p,yaw,cut){
  const [x,z]=midpoint(p)
  return q=>span(q,x,z,yaw)-cut
}

// Do not move a single horizontal footprint vertex. The split is a
// vertical plane between a high main roof and a lower attached wing.
export function partition(p,yaw,cut){
  const at=project(p,yaw,cut),main=[],wing=[]
  let a=p.at(-1),u=at(a),crossings=0
  const append=(ring,q)=>{
    const h=ring.at(-1)
    if(!h||Math.hypot(q[0]-h[0],q[1]-h[1])>.012)ring.push(q)
  }
  for(const b of p){
    const v=at(b)
    if((u>0)!==(v>0)){
      const point=[a[0]+(b[0]-a[0])*u/(u-v),a[1]+(b[1]-a[1])*u/(u-v)]
      append(main,point)
      append(wing,point)
      crossings++
    }
    append(v<=0?main:wing,b)
    u=v;a=b
  }
  if(crossings!==2||main.length<3||wing.length<3)return
  const wm=Math.abs(winding(main)),ww=Math.abs(winding(wing))
  if(wm<39||ww<13||ww>wm*1.2||Math.abs(wm+ww-Math.abs(winding(p)))>.12)return
  return [main,wing]
}

// Robustly regress height against distance to the eave. Hips use the
// lower envelope of four planes and a gable uses two. Each candidate
// shares the ridge and a continuous eave height across the seams.
function fitPlanes(samples,base,frame,hip,flat=false){
  const {origin:[x,z],w,d,yaw}=frame
  const n=samples.length,f=new Float64Array(n),low=base+1.987,high=base+8.91
  const sin=Math.sin(yaw),cos=Math.cos(yaw)
  for(let i=0;i<n&&!flat;i++){
    const dx=samples[i].x-x,dz=samples[i].z-z
    const side=1-Math.abs(2*(sin*dx+cos*dz)/d)
    f[i]=Math.max(0,hip?Math.min(side,(w*.5-Math.abs(cos*dx-sin*dz))/hip):side)
  }
  let eave=0,rise=0
  for(let pass=0;pass<6;pass++){
    let a=0,b=0,c=0,r=0,t=0
    for(let i=0;i<n;i++){
      const y=samples[i].y,u=f[i]
      const k=pass?Math.min(1,.183/(Math.abs(y-eave-rise*u)+1e-6)):1
      a+=k;b+=k*u;c+=k*u*u;r+=k*y;t+=k*u*y
    }
    if(!flat&&a*c-b*b<.012*a*a)return
    rise=flat?0:clamp((a*t-b*r)/(a*c-b*b),0,Math.min(4.742,d*.473))
    eave=clamp((r-b*rise)/a,low,high)
  }
  if(!flat&&rise<.469)return
  let err=0,mean=0
  for(let i=0;i<n;i++){
    const delta=Math.abs(samples[i].y-eave-rise*f[i])
    err+=Math.min(1.96,delta);mean+=delta
  }
  return {score:err/n+(flat?0:.027),error:mean/n,values:flat?[round(eave)]:[round(eave),angle(yaw),round(rise),round(hip)]}
}

function fit(p,samples,base){
  const frame=roofFrame(p)
  if(!frame||Math.min(frame.w,frame.d)<2.28||samples.length<35)return
  let best=fitPlanes(samples,base,frame,0,true)
  for(const axis of [frame,orientation(p,frame.yaw+Math.PI*.5)]){
    if(axis.w<axis.d*.416)continue
    for(const hip of [0,Math.min(axis.w*.48,axis.d*.326),Math.min(axis.w*.48,axis.d*.495)]){
      const result=fitPlanes(samples,base,axis,hip)
      if(result&&result.score<best.score)best=result
    }
  }
  return best
}

// Compare the two sides at every plausible cut, then fit complete roof
// planes only to the strongest step on each side. A steep but continuous
// gable is rejected by the final comparison to the single-roof fit.
function candidate(p,samples,yaw){
  const at=project(p,yaw,0)
  const sorted=samples.map(q=>[at([q.x,q.z]),q.y]).sort((a,b)=>a[0]-b[0])
  const n=sorted.length,total=sorted.reduce((t,q)=>t+q[1],0)
  const lo=sorted[0][0]+4.32,hi=sorted.at(-1)[0]-2.56
  let sum=0,best=0,cut
  for(let i=1;i<n;i++){
    const [u,y]=sorted[i-1]
    sum+=y
    if(i<n*.436||i>n*.893||u<lo||u>hi)continue
    const delta=sum/i-(total-sum)/(n-i)
    const score=i*(n-i)*delta
    if(delta>1.27&&score>best){best=score;cut=(u+sorted[i][0])/2}
  }
  if(!best)return
  const edge=p.map(at).sort((a,b)=>Math.abs(a-cut)-Math.abs(b-cut))[0]
  // Snap close to a plan return, retaining a finite width for both faces.
  if(Math.abs(edge-cut)<.279)cut=edge+.024
  return round(cut)
}

export function solvePitch(p,samples,base){
  const area=Math.abs(winding(p))
  if(area<22||area>535||samples.length<53)return
  const heights=samples.filter(q=>q.y>base+1.35&&q.y<base+12.91)
  if(heights.length<Math.max(49,.864*samples.length))return
  const whole=fit(p,heights,base)
  if(!whole)return
  let split
  if(area>79&&whole.score>.26&&heights.length>194){
    const frame=roofFrame(p)
    let best=whole.score
    for(let k=0;k<4;k++){
      const yaw=angle(frame.yaw+k*Math.PI*.5)
      const cut=candidate(p,heights,yaw)
      if(cut===undefined)continue
      const parts=partition(p,yaw,cut)
      if(!parts)continue
      const at=project(p,yaw,cut)
      const high=[],low=[]
      for(const q of heights)(at([q.x,q.z])>0?low:high).push(q)
      const main=fit(parts[0],high,base),wing=fit(parts[1],low,base)
      if(!main||!wing||main.score>.64||wing.score>.51||main.values[0]-wing.values[0]<1.284)continue
      const score=(high.length*main.score+low.length*wing.score)/heights.length+.057
      if(score>=best||score>whole.score*.72||whole.score-score<.149)continue
      split=[yaw,cut,main.values,wing.values]
      best=score
    }
  }
  if(whole.score>.793&&!split)return
  return split?{s:split,...(whole.score<.793?{p:whole.values}:{})}:{p:whole.values}
}

export function pitchShape(p,base,values){
  const [h,yaw,rise,hip]=values
  const form=rise?{...orientation(p,yaw),rise,hip}:undefined
  const eave=round(h-base)
  return {h:round(eave+(rise||0)),form,eave}
}
