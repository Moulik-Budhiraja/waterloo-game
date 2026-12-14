// Tie a set of relative camera poses and tracked surfaces to a survey in metres.
// Anchors may be seen by different cameras. A reserved observation never
// participates in the scale, initialisation, pose choice or refinement.
import {angles,direction,frame,fitPose,project,ray} from './pose.mjs'
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const add=(a,b,d=1)=>a.map((x,i)=>x+d*b[i])
const sub=(a,b)=>add(a,b,-1)
const mul=(a,s)=>a.map(x=>x*s)
const transpose=m=>m[0].map((_,j)=>m.map(a=>a[j]))
const product=(a,b)=>{const c=transpose(b);return a.map(r=>c.map(q=>dot(r,q)))}
const rotate=(m,v)=>m.map(a=>dot(a,v))
const length=v=>Math.hypot(...v)
const rms=r=>r.length?Math.sqrt(r.reduce((s,t)=>s+dot(t,t),0)/r.length):null

export function solve(a,b){
  const n=b.length
  const t=a.map((r,i)=>[...r,b[i]])
  for(let i=0;i<n;i++){
    let k=i
    for(let j=i+1;j<n;j++)if(Math.abs(t[j][i])>Math.abs(t[k][i]))k=j
    if(Math.abs(t[k][i])<1e-12)throw Error('Insufficient baseline or independent survey directions')
    ;[t[i],t[k]]=[t[k],t[i]]
    for(let j=n;j>=i;j--)t[i][j]/=t[i][i]
    for(let k=0;k<n;k++)if(k!==i)for(let j=n;j>=i;j--)t[k][j]-=t[k][i]*t[i][j]
  }
  return t.map(r=>r[n])
}

// Robust least squares on two-pixel residuals with a Cauchy loss. Large
// errors start with a shallow falloff to keep the full footprint in play.
export function refine(seed,measure,noise=2.4){
  let x=seed.slice()
  const shifts=x.map((_,i)=>i<3?1e-5:1e-6)
  let lambda=.001
  for(let k=0;k<62;k++){
    const r=measure(x),s=Math.max(noise,44*.792**k)
    const cost=q=>q.reduce((total,p)=>total+Math.log1p(dot(p,p)/(s*s)),0)
    const w=r.flatMap(p=>Array(p.length).fill(1/(1+dot(p,p)/(s*s))))
    const j=x.map((_,i)=>{
      const plus=x.slice()
      plus[i]+=shifts[i]
      return mul(sub(measure(plus).flat(),r.flat()),1/shifts[i])
    })
    const a=j.map((p,i)=>j.map((q,h)=>dot(p.map((v,k)=>v*w[k]),q)*(i===h?1+lambda:1)))
    const b=j.map(p=>-dot(p.map((v,k)=>v*w[k]),r.flat()))
    const delta=solve(a,b),next=add(x,delta)
    if(cost(measure(next))<cost(r)){
      x=next;lambda=Math.max(1e-8,lambda*.31)
      if(s===noise&&length(delta)<1e-9)break
    }else{
      lambda*=6
      if(lambda>1e10)break
    }
  }
  return x
}
const lens=v=>({width:v.size[0],height:v.size[1],focal:v.lens[0],k1:v.lens[3]??0})
function pinhole(view,point){
  const p=lens(view)
  const [x,y,z]=direction(p,point.slice(3))
  return [...point.slice(0,3),p.width/2+p.focal*x/z,p.height/2+p.focal*y/z]
}
export function align(model,{controls,held=[],lines=[],checkLines=[],start,noise,seed,correction=model.correction}){
  const shots=Object.fromEntries(Object.values(model.views).map(v=>[parseInt(v.name,10),v]))
  const names=Object.keys(shots)
  const keys=[...new Set([...controls,...lines].map(p=>p[0]))]
  if(keys.length<2)throw Error('Observe controls from at least two camera centres')
  const group=t=>controls.filter(o=>o[0]===t).map(o=>o.slice(1))
  const main=start??keys.sort((a,b)=>group(b).length-group(a).length)[0]
  const v=shots[main]
  for(const [i] of [...controls,...held,...lines,...checkLines])if(!shots[i])throw Error('Missing registered frame '+i)
  const base=v.rt.map(r=>r.slice(0,3))
  const rig=Object.fromEntries(names.map(i=>[i,{
    offset:rotate(base,sub(shots[i].eye,v.eye)),
    axis:product(shots[i].rt.map(r=>r.slice(0,3)),transpose(base)),optics:lens(shots[i])
  }]))
  const intrinsic=lens(v)
  const p=seed??fitPose({...intrinsic,points:group(main).map(t=>pinhole(v,t)),fixedFocal:intrinsic.focal})
  const first=frame(p)
  let xy=0,xx=0
  for(const [key,x,y,z,u,w] of controls){
    const m=rig[key]
    const unit=rotate(transpose(m.axis),direction(m.optics,[u,w]))
    const normal=a=>add(a,unit,-dot(a,unit))
    const a=normal(rotate(first,sub([x,y,z],p.eye))),b=normal(m.offset)
    xx+=dot(b,b);xy+=dot(a,b)
  }
  if(!(xx>1e-8&&xy>0))throw Error('No measurable parallax, check survey registration')
  const initial=[...p.eye,p.yaw,p.pitch,p.roll??0,Math.log(xy/xx)]
  const bind=(q,keys)=>{
    const eye=q.slice(0,3),axis=frame({yaw:q[3],pitch:q[4],roll:q[5]}),scale=Math.exp(q[6])
    return Object.fromEntries(keys.map(i=>{
      const {axis:r,offset,optics}=rig[i]
      return [i,{...optics,...angles(product(r,axis)),eye:add(eye,rotate(transpose(axis),offset),scale)}]
    }))
  }
  const residuals=(cameras,observations)=>observations.map(([i,x,y,z,u,v])=>{
    const [a,b,d]=project(cameras[i],[x,y,z])
    return d>.001?[a-u,b-v]:[1e5,1e5]
  })
  // Tie an observed point on a ledge or mullion to its surveyed 3-D line.
  // Intersect in undistorted sensor coordinates, then measure in raw pixels.
  const distances=(cameras,lines)=>lines.map(([id,p,unit,u,v])=>{
    const camera=cameras[id]
    const axis=ray(camera,[u,v]),d=sub(p,camera.eye)
    const along=dot(axis,unit)
    const denom=dot(unit,unit)-along*along
    if(denom<1e-9)throw Error('Edge seen end on')
    const t=(dot(axis,d)*along-dot(unit,d))/denom
    const [a,b,z]=project(camera,add(p,unit,t))
    return z>.001?[a-u,b-v]:[1e5,1e5]
  })
  const x=refine(initial,q=>{
    const cameras=bind(q,keys)
    return residuals(cameras,controls).concat(distances(cameras,lines))
  },noise)
  const poses=bind(x,names)
  if(correction){
    const {rotation:r,offset:t,scale:k}=correction
    for(const p of Object.values(poses)){
      p.eye=add(t,rotate(r,p.eye),k)
      Object.assign(p,angles(product(frame(p),transpose(r))))
    }
  }
  const scale=Math.exp(x[6])*(correction?.scale??1),origin=poses[main]
  const back=product(transpose(frame(origin)),base)
  const world=point=>add(origin.eye,rotate(back,sub(point,v.eye)),scale)
  const errors=residuals(poses,controls).concat(distances(poses,lines))
  const checks=residuals(poses,held).concat(distances(poses,checkLines))
  return {poses,scale,world,errors,checks,rms:rms(errors),heldRms:rms(checks)}
}

// Closest intersection of viewing rays with an optional known surface.
// Keep the widest stereo angle so near-coincident rays can be discarded.
export function intersect(poses,pixels,plane){
  if(!pixels.length||!plane&&pixels.length<2)throw Error('Need two views or a surface')
  const rows=[],rhs=[],rays=[]
  let span=0
  for(const [id,u,v] of pixels){
    const p=poses[id],q=ray(p,[u,v])
    for(const r of rays)span=Math.max(span,Math.acos(Math.min(1,Math.abs(dot(r,q)))))
    rays.push(q)
    for(let i=0;i<3;i++){
      const a=q.map((x,k)=>Number(k===i)-q[i]*x)
      rows.push(a);rhs.push(dot(a,p.eye))
    }
  }
  const cols=transpose(rows),a=product(cols,rows),b=rotate(cols,rhs)
  if(plane){
    const n=plane.slice(0,3)
    n.forEach((x,i)=>a[i].push(x))
    a.push([...n,0]);b.push(plane[3])
  }
  const xyz=solve(a,b).slice(0,3)
  const errors=pixels.map(([i,u,v])=>{
    const [x,y,z]=project(poses[i],xyz)
    if(z<=0)throw Error('Intersection behind the camera')
    return [x-u,y-v]
  })
  return {xyz,span,rms:rms(errors),errors}
}
