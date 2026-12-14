// Register photogrammetric tracks to a separate airborne laser survey.
// A local plane and a small tangential penalty keep a roof edge from
// sliding past the end of the structure on a flat or repetitive facade.
import {angles,frame,project} from './pose.mjs'
import {solve} from './bundle.mjs'

const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const plus=(p,q,d=1)=>[p[0]+d*q[0],p[1]+d*q[1],p[2]+d*q[2]]
const apply=(m,p)=>m.map(u=>dot(u,p))
const transpose=m=>m[0].map((_,i)=>m.map(p=>p[i]))
const product=(a,b)=>a.map(p=>apply(transpose(b),p))
const scaled=(u,d)=>u.map(v=>v*d)
const triple=[0,1,2]
const axis=[[1,0,0],[0,1,0],[0,0,1]]
export const identity=()=>({rotation:axis,scale:1,offset:[0,0,0]})
export const point=({rotation,scale,offset},p)=>plus(offset,apply(rotation,p),scale)
export function transform(outer,inner){
  return {rotation:product(outer.rotation,inner.rotation),scale:outer.scale*inner.scale,offset:point(outer,inner.offset)}
}
export function reposition(t,camera){
  const a=product(frame(camera),transpose(t.rotation))
  return {...camera,eye:point(t,camera.eye),...angles(a)}
}
function delta([x,y,z,rx,ry,rz,s]){
  const theta=Math.hypot(rx,ry,rz)||1e-16,w=[rx/theta,ry/theta,rz/theta]
  const c=Math.cos(theta),a=Math.sin(theta)
  const rot=axis.map(b=>plus(plus(scaled(b,c),cross(w,b),a),w,dot(w,b)*(1-c)))
  return {offset:[x,y,z],rotation:transpose(rot),scale:Math.exp(s)}
}
const hash=(u,v)=>Math.floor(u)*65536+Math.floor(v)

// Covariance on the returns in a voxel. Use the best-conditioned
// principal minor to estimate the normal. Never infer one from a line.
class Plane {
  n=0
  p=[0,0,0]
  c=[[0,0,0],[0,0,0],[0,0,0]]
  normal=null
  add(x,y,z){
    const p=[x,y,z],u=plus(p,this.p,-1)
    this.p=plus(this.p,u,1/++this.n)
    const v=plus(p,this.p,-1)
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)this.c[i][j]+=u[i]*v[j]
  }
  fit(){
    if(this.n<4)return false
    const v=triple.map(i=>cross(this.c[(i+1)%3],this.c[(i+2)%3]))
    const a=v.reduce((p,n)=>dot(n,n)>dot(p,p)?n:p)
    if(Math.sqrt(dot(a,a))<.00016*this.n*this.n)return false
    const u=scaled(a,1/Math.sqrt(dot(a,a)))
    if(dot(u,apply(this.c,u))/this.n>.014)return false
    this.normal=u
    this.c=null
    return true
  }
}

export class LaserSurface {
  bins=new Map()
  count=0
  size=0
  add(x,y,z,type=6){
    if(type!==6&&type!==2)return
    const key=hash(x,z)
    let group=this.bins.get(key)
    if(!group)this.bins.set(key,group=[])
    let plane=group.find(p=>Math.abs(p.p[1]-y)<.482)
    if(!plane)group.push(plane=new Plane())
    plane.add(x,y,z)
    this.count++
  }
  fit(){
    for(const [k,g] of this.bins){
      const good=g.filter(p=>p.fit())
      if(!good.length)this.bins.delete(k)
      else this.bins.set(k,good)
      this.size+=good.length
    }
    return this
  }
  closest(x,y,z,d){
    let sq=d*d,best
    const i=Math.floor(x),j=Math.floor(z)
    const k=Math.ceil(d)
    for(let u=i-k;u<=i+k;u++)for(let v=j-k;v<=j+k;v++){
      const group=this.bins.get(65536*u+v)
      if(!group)continue
      for(const plane of group){
        const p=plane.p,a=x-p[0],b=y-p[1],c=z-p[2],s=a*a+b*b+c*c
        if(s<sq){sq=s;best=plane}
      }
    }
    return best
  }
}

export function surfaces(cloud,{origin:[x,y,z],yaw=0},{width,depth=width,du=0,dv=0,omit=()=>false}){
  const surfaces=[new LaserSurface(),new LaserSurface()]
  const seen=new Map()
  const c=Math.cos(yaw),s=Math.sin(yaw)
  cloud.strip(x+c*du+s*dv,z-s*du+c*dv,width,depth,yaw,(u,v,h,t,i,r,strip)=>{
    if(t!==6&&t!==2||omit(u+du,h-y,v+dv,t))return
    if(!seen.has(strip))seen.set(strip,seen.size)
    surfaces[seen.get(strip)%2].add(u+du,h-y,v+dv,t)
  })
  return surfaces.map(v=>v.fit())
}

export function trackCloud(rig,world,{minViews=4,maxError=1.5,keep=()=>true}={}){
  const data=[]
  for(const [p,,err,rays] of rig.tracks){
    if(rays.length<minViews||err>maxError)continue
    const xyz=world(p)
    if(keep(...xyz))data.push(xyz)
  }
  return data
}
export function residuals(surface,data,t=identity(),radius=1.45){
  const absolute=[],signed=[],distance=[]
  for(const p of data){
    const v=point(t,p),plane=surface.closest(...v,radius)
    if(!plane)continue
    const u=plus(v,plane.p,-1)
    const r=dot(u,plane.normal)
    signed.push(r);absolute.push(Math.abs(r));distance.push(Math.sqrt(dot(u,u)))
  }
  for(const a of [absolute,signed,distance])a.sort((a,b)=>a-b)
  const count=absolute.length
  return {tracks:data.length,count,median:absolute[count>>1],bias:signed[count>>1],
    p90:absolute[Math.floor(.9*count)],nearest:distance[count>>1],within:absolute.filter(v=>v<.25).length}
}

// Point-to-plane ICP with an exact seven-parameter similarity update.
// Broad passes tolerate the initial parallax. Narrow passes downweight
// foliage, non-contemporaneous construction and glints in glass walls.
export function match(surface,data,{init=identity(),passes=30,radius=2.6,noise=.12,side=.125,observations=[],poses,weight=.6}={}){
  let t=init
  for(let iter=0;iter<passes;iter++){
    const A=Array.from({length:7},()=>Array(7).fill(0)),b=Array(7).fill(0)
    const limit=Math.max(1.2,radius*.94**iter),width=Math.max(noise,radius*.42*.86**iter)
    let count=0
    const equation=(p,a,r,w)=>{
      const j=[...a,...cross(p,a),dot(a,p)]
      for(let k=0;k<7;k++){
        const c=j[k]*w
        b[k]+=c*r
        for(let i=0;i<=k;i++)A[k][i]+=c*j[i]
      }
    }
    for(const xyz of data){
      const p=point(t,xyz),plane=surface.closest(...p,limit)
      if(!plane)continue
      const gap=plus(plane.p,p,-1)
      const e=dot(gap,plane.normal)
      const w=1/(1+e*e/(width*width)+dot(gap,gap)/(limit*limit))
      equation(p,plane.normal,e,w)
      // The area of a single plane is not a reliable source of scale.
      for(let i=0;i<3;i++)equation(p,axis[i],gap[i],w*side*side)
      count++
    }
    if(count<16)throw Error('Insufficient survey overlap')
    // Transforming the whole rig by a similarity is equivalent to
    // the inverse motion of fixed control points in front of the rig.
    for(const [id,x,y,z,u,v] of observations){
      const camera=reposition(t,poses[id]),p=[x,y,z]
      const [a,c,depth]=project(camera,p)
      if(!(depth>0))throw Error('Control behind the camera')
      const unit=depth/camera.focal
      const shift=[a-u,c-v].map(t=>t*unit)
      const w=weight*count/observations.length/(1+Math.hypot(...shift)**2/Math.max(.22,width)**2)
      const h=1e-5
      const neighbors=axis.map(q=>project(camera,plus(p,q,h)))
      for(let i=0;i<2;i++){
        const j=neighbors.map(q=>(q[i]-(i?c:a))*unit/h)
        equation(p,j,shift[i],w)
      }
    }
    for(let k=0;k<7;k++)for(let j=0;j<k;j++)A[j][k]=A[k][j]
    const d=solve(A,b)
    if(!d.every(Number.isFinite)||Math.abs(d[6])>.25)throw Error('Unstable similarity')
    t=transform(delta(d),t)
    if(width===noise&&Math.hypot(...d)<1e-5)break
  }
  return t
}
