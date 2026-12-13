// Single-view survey in game coordinates. An observation is [x,y,z,u,v],
// where u,v are source pixels from the top left. Fit 4+ well separated
// landmarks at different depths. Use additional heldOut points to measure
// accuracy away from the controls. All angles including FOV are radians.
// Run node tools/survey/pose.mjs [input.json] or pass the input on stdin.
import {readFileSync} from 'node:fs'

const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const mul=(p,d)=>[p[0]*d,p[1]*d,p[2]*d]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const norm=p=>Math.hypot(...p)
const unit=p=>mul(p,1/norm(p))
const length2=(a,b)=>dot(sub(a,b),sub(a,b))
const combine=(m,p)=>[0,1,2].map(i=>p[0]*m[0][i]+p[1]*m[1][i]+p[2]*m[2][i])
const column=(m,i)=>[m[0][i],m[1][i],m[2][i]]
const trim=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))

// Rows of the world-to-camera matrix are right, down and forward.
// A positive bank rotates the camera clockwise looking along its axis.
export function frame({yaw,pitch,roll=0}){
  const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch)
  const m=[[c,0,-s],[s*b,-a,c*b],[-s*a,-b,-c*a]]
  return [combine(m,[Math.cos(roll),Math.sin(roll),0]),combine(m,[-Math.sin(roll),Math.cos(roll),0]),m[2]]
}
export function angles(axis){
  const [r,,f]=axis
  const yaw=Math.atan2(-f[0],-f[2]),pitch=Math.atan2(-f[1],Math.hypot(f[0],f[2]))
  const [right,down]=frame({yaw,pitch})
  return {yaw,pitch,roll:Math.atan2(dot(r,down),dot(r,right))}
}
function sensor(axis,eye,point){
  const d=sub(point,eye)
  return [dot(axis[0],d),dot(axis[1],d),dot(axis[2],d)]
}
function image(q,[u,v,w]){
  const x=u/w,y=v/w,t=q.focal*(1+(q.k1??0)*(x*x+y*y))
  return [q.width*.5+t*x,q.height*.5+t*y,w]
}
export function project(pose,point){
  return image(pose,sensor(frame(pose),pose.eye,point))
}
export function direction({width,height,focal,k1=0},[u,v]){
  const x=(u-width*.5)/focal,y=(v-height*.5)/focal
  const r=Math.hypot(x,y)
  let t=r
  for(let i=0;k1&&i<9;i++){
    const d=k1*t*t
    if(1+3*d<=0)throw Error('Pixel outside radial lens domain')
    t-=(t*(1+d)-r)/(1+3*d)
  }
  return unit([x*t/(r||1),y*t/(r||1),1])
}
export function ray(pose,pixel){
  return combine(frame(pose),direction(pose,pixel))
}

const product=(a,b)=>{
  const result=new Array(a.length+b.length-1).fill(0)
  for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)result[i+j]+=a[i]*b[j]
  return result
}
// Isolate the roots of a quartic between successive roots of its
// derivative. Include repeated roots in symmetric views.
function roots(coeff,lo=.002,hi=500){
  const a=coeff.slice()
  while(a.length>1&&Math.abs(a.at(-1))<1e-15)a.pop()
  if(a.length<2)return []
  if(a.length===2){
    const t=-a[0]/a[1]
    return t>lo&&t<hi?[t]:[]
  }
  const bounds=[lo,...roots(a.slice(1).map((q,i)=>q*(i+1)),lo,hi),hi]
  const value=x=>a.reduceRight((s,t)=>s*x+t,0)
  const out=[]
  for(let i=1;i<bounds.length;i++){
    let l=bounds[i-1],r=bounds[i]
    const a=value(l),b=value(r)
    if(Math.abs(a)<1e-13)out.push(l)
    if(a*b>=0)continue
    for(let k=0;k<60;k++){
      const h=(l+r)*.5
      if(value(h)*a>0)l=h
      else r=h
    }
    out.push((l+r)*.5)
  }
  return out
}
function basis(p,q,r){
  const u=unit(sub(q,p)),w=unit(cross(u,sub(r,p)))
  return [u,cross(w,u),w]
}

// Given three unit viewing rays, solve their range ratios with the law
// of cosines, then align the resulting metric triangle to its world copy.
function* threePoint(a,b,c,A,B,C){
  const L=length2(a,b),g=length2(a,c)/L,h=length2(b,c)/L
  const i=dot(A,B),j=dot(A,C),k=dot(B,C)
  const D=[1,-2*i,1],N=[g-h-1,-2*i*(g-h),g-h+1],Q=[-2*j,2*k]
  const nn=product(N,N),nq=product(N,Q)
  const qq=product(product(Q,Q),[1-g,2*g*i,-g])
  for(const x of roots(nn.map((v,t)=>v-2*j*(nq[t]??0)+qq[t]))){
    const d=D[0]+D[1]*x+x*x
    const discriminant=j*j-1+g*d
    if(discriminant< -1e-8||d<1e-13)continue
    for(const sign of [-1,1]){
      const y=j+sign*Math.sqrt(Math.max(0,discriminant))
      if(y<=0||Math.abs(x*x+y*y-2*k*x*y-h*d)>1e-5)continue
      const scale=Math.sqrt(L/d),p=mul(A,scale)
      const world=basis(a,b,c),cam=basis(p,mul(B,scale*x),mul(C,scale*y))
      const axis=[0,1,2].map(i=>combine(world,column(cam,i)))
      yield {eye:sub(a,combine(axis,p)),axis}
    }
  }
}

function triangles(points){
  // Limit the cubic search even when given a dense survey. Select
  // well-spread observations by farthest-point sampling in the image.
  const ids=[0]
  while(ids.length<Math.min(15,points.length)){
    let best=-1,distance=0
    for(let i=0;i<points.length;i++){
      const [, , ,u,v]=points[i]
      const d=Math.min(...ids.map(k=>(points[k][3]-u)**2+(points[k][4]-v)**2))
      if(d>distance){best=i;distance=d}
    }
    if(best<0)break
    ids.push(best)
  }
  const candidates=[]
  for(let i=0;i<ids.length;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++){
    const ix=[ids[i],ids[j],ids[k]], [a,b,c]=ix.map(l=>points[l])
    const area=norm(cross(sub(a,b),sub(a,c)))
    const projected=Math.abs((b[3]-a[3])*(c[4]-a[4])-(c[3]-a[3])*(b[4]-a[4]))
    if(area<1e-8||projected<1e-5)continue
    candidates.push({ix,score:area*projected})
  }
  return candidates.sort((a,b)=>b.score-a.score).slice(0,10).map(q=>q.ix)
}

function solve(A,b){
  // Pivot on the largest entry in each column. The system has at most
  // eight unknowns, including log focal length and radial distortion.
  const m=A.map((row,i)=>row.concat([b[i]])),n=b.length
  for(let j=0;j<n;j++){
    let index=j
    for(let i=j+1;i<n;i++)if(Math.abs(m[i][j])>Math.abs(m[index][j]))index=i
    if(Math.abs(m[index][j])<1e-18)return
    ;[m[index],m[j]]=[m[j],m[index]]
    const scale=m[j][j]
    for(let k=j;k<=n;k++)m[j][k]/=scale
    for(let i=0;i<n;i++){
      if(i===j)continue
      const weight=m[i][j]
      for(let k=j;k<=n;k++)m[i][k]-=weight*m[j][k]
    }
  }
  return m.map(row=>row[n])
}

function step(p,d){
  // Camera-space update on SO(3) avoids a pitch singularity at nadir.
  const w=d.slice(3,6),a=norm(w),s=a?Math.sin(a)/a:1,c=a?(1-Math.cos(a))/(a*a):.5
  const transform=v=>sub(sub(v,mul(cross(w,v),-s)),mul(cross(w,cross(w,v)),-c))
  const axis=p.axis.map((_,i)=>transform(column(p.axis,i)))
  return {...p,eye:sub(p.eye,combine(p.axis,d)),axis:axis.map((_,i)=>column(axis,i)),
    focal:p.focal*Math.exp(trim(d[6]??0,-.57,.57)),k1:p.k1+(d[7]??0)}
}

function evaluate(p,points,n=0){
  let cost=0
  const g=Array(n).fill(0),A=Array.from(g,()=>Array(n).fill(0))
  for(const q of points){
    const xyz=sensor(p.axis,p.eye,q),[u,v,z]=image(p,xyz)
    const x=xyz[0]/z,y=xyz[1]/z,r=x*x+y*y
    // The observation must lie on the monotone part of the distortion.
    if(z<=1e-5||1+3*p.k1*r<=0||!Number.isFinite(u+v))return {cost:Infinity}
    const e=u-q[3],f=v-q[4]
    cost+=e*e+f*f
    if(!n)continue
    const dx=[1/z,0,-x/z,-x*y,1+x*x,-y],dy=[0,1/z,-y/z,-1-y*y,x*y,x]
    const scale=p.focal*(1+p.k1*r)
    const ju=[],jv=[]
    for(let i=0;i<6;i++){
      const dh=2*p.k1*p.focal*(x*dx[i]+y*dy[i])
      ju.push(scale*dx[i]+x*dh)
      jv.push(scale*dy[i]+y*dh)
    }
    ju.push(x*scale,p.focal*x*r)
    jv.push(y*scale,p.focal*y*r)
    for(let i=0;i<n;i++){
      g[i]-=ju[i]*e+jv[i]*f
      for(let j=0;j<n;j++)A[i][j]+=ju[i]*ju[j]+jv[i]*jv[j]
    }
  }
  return {cost,g,A}
}

function refine(p,points,n){
  let loss=evaluate(p,points,n),lambda=.00032
  const size=Math.max(p.width,p.height)
  for(let i=0;i<80&&loss.cost>1e-18&&lambda<1e12;i++){
    const {A,g}=loss
    const update=solve(A.map((row,k)=>row.map((v,j)=>k===j?v*(1+lambda)+1e-13:v)),g)
    if(!update)break
    const next=step(p,update)
    if(next.focal<.09*size||next.focal>30*size||Math.abs(next.k1)>4){lambda*=8;continue}
    const score=evaluate(next,points)
    if(score.cost<loss.cost){
      const better=loss.cost-score.cost
      p=next
      loss=evaluate(p,points,n)
      if(better<1e-14*(1+loss.cost))break
      lambda=Math.max(1e-12,lambda*.275)
    }else lambda*=6.4
  }
  return {pose:p,cost:loss.cost}
}

function measure(pose,points){
  const residuals=points.map(point=>{
    const [u,v]=project(pose,point)
    return [u-point[3],v-point[4]]
  })
  return {residuals,rms:points.length?Math.sqrt(residuals.reduce((s,[u,v])=>s+u*u+v*v,0)/points.length):null}
}

/**
 * Input {width,height,points,heldOut?,radial?,initial?,fixedFocal?}.
 * Optionally seed {eye:[x,y,z], yaw, pitch, roll, focal, k1} in initial.
 * A numeric fixedFocal keeps a known focal length (pixels) constant.
 * The principal point is the image centre. No held-out measurement is
 * used to rank hypotheses or to adjust the fit.
 */
export function fitPose({width,height,points,heldOut=[],radial=false,initial={},fixedFocal}){
  const size=Math.max(width,height)
  if(!Number.isFinite(size)||Math.min(width,height)<=0)throw Error('Provide positive image dimensions')
  if(!Array.isArray(points)||points.length<(radial?5:4))throw Error('Provide at least '+(radial?5:4)+' survey points')
  if([...points,...heldOut].some(p=>!Array.isArray(p)||p.length!==5||!p.every(Number.isFinite)))
    throw Error('Survey points are [x,y,z,u,v]')
  if(fixedFocal!==undefined&&(!(fixedFocal>0)||!Number.isFinite(fixedFocal)||radial))
    throw Error('Use a positive fixedFocal in pixels for a pinhole fit')
  const focal=fixedFocal??initial.focal??.89*size
  const common={width,height,focal,k1:radial?(initial.k1??0):0}
  const seeds=[]
  const keep=pose=>{
    const {cost}=evaluate(pose,points)
    if(Number.isFinite(cost))seeds.push({pose,cost})
  }
  if(initial.eye&&Number.isFinite(initial.yaw)&&Number.isFinite(initial.pitch))
    keep({...common,eye:initial.eye,axis:frame(initial)})
  const indices=triangles(points)
  if(!indices.length)throw Error('Need non-collinear image and world points')
  const lenses=fixedFocal?[fixedFocal]:[focal,...Array.from({length:21},(_,i)=>size*.219*1.212**i)]
  for(const f of lenses){
    const candidates=[]
    let dirs
    try{dirs=points.map(q=>direction({...common,focal:f},q.slice(3)))}catch{continue}
    for(const [i,j,k] of indices)for(const solution of threePoint(points[i],points[j],points[k],dirs[i],dirs[j],dirs[k])){
      const pose={...common,focal:f,...solution}
      const {cost}=evaluate(pose,points)
      if(Number.isFinite(cost))candidates.push({pose,cost})
    }
    candidates.sort((a,b)=>a.cost-b.cost)
    // Keep more than one orientation for four-point ambiguities.
    if(candidates.length)seeds.push(candidates[0])
    const other=candidates.find(a=>dot(a.pose.axis[2],candidates[0].pose.axis[2])<.945)
    if(other)seeds.push(other)
  }
  if(!seeds.length)throw Error('No forward-facing pose found. Check correspondences or supply an initial pose.')
  const n=fixedFocal?6:radial?8:7
  seeds.sort((a,b)=>a.cost-b.cost)
  let best
  for(const seed of seeds.slice(0,18)){
    const q=refine(seed.pose,points,n)
    if(!best||q.cost<best.cost)best=q
    if(q.cost<1e-15)break
  }
  const {axis,...values}=best.pose
  const result={...values,...angles(axis),verticalFov:2*Math.atan(height*.5/values.focal),horizontalFov:2*Math.atan(width*.5/values.focal)}
  const train=measure(result,points),test=measure(result,heldOut)
  return {...result,...train,heldRms:test.rms,heldResiduals:test.residuals}
}

if(import.meta.main){
  try{
    const path=process.argv[2]
    const input=readFileSync(path&&path!=='-'?path:0,'utf8')
    console.log(JSON.stringify(fitPose(JSON.parse(input)),null,2))
  }catch(e){
    console.error(e.message)
    process.exitCode=1
  }
}
