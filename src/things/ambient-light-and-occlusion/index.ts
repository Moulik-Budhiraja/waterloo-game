import {Vector3} from 'three'
import type {LightingSample} from '../time-of-day-lighting/index.ts'

export type Point=Readonly<{x:number,y:number,z:number}>
export type RGB=readonly [number,number,number]
export type Crossing={distance:number,colour:RGB,transmission?:number,part?:string,primitive?:number,metalness?:number}
export type Weights={A:number,P:RGB}
export type Sky=Pick<LightingSample,'skyRGB'|'groundRGB'>
const saturate=(v:number)=>Math.min(1,Math.max(0,v))
export function requirePoint(p:Point,unit=false){
  if(!p||![p.x,p.y,p.z].every(Number.isFinite)||unit&&Math.abs(Math.hypot(p.x,p.y,p.z)-1)>1e-6)
    throw RangeError('Invalid ambient '+(unit?'normal':'point'))
}
export function contact(gap:number){
  if(!(gap>=0))throw RangeError('Invalid gap')
  const x=saturate((gap-.002)/.238)
  return .52+.48*x*x*(3-2*x)
}
export function diffuse({skyRGB:K,groundRGB:G}:Sky,ny:number,{A,P}:Weights):RGB{
  const w=(1+ny)*.5
  const channel=(i:number)=>(w*K[i]+(1-w)*G[i])*(.22+.78*A)+.36*P[i]*G[i]
  return [channel(0),channel(1),channel(2)]
}
export function directions(n:Point){
  requirePoint(n,true)
  const v=new Vector3().copy(n)
  const t=new Vector3(1,0,0).projectOnPlane(v)
  if(t.lengthSq()<1e-6)t.set(0,0,1).projectOnPlane(v)
  t.normalize()
  const b=new Vector3().crossVectors(v,t)
  return Array.from({length:64},(_,i)=>{
    let j=0
    for(let k=0;k<6;k++)j=j*2+((i>>k)&1)
    const u=(i+.5)/64,a=Math.PI*j/32
    return v.clone().multiplyScalar(Math.sqrt(1-u))
      .addScaledVector(t,Math.sqrt(u)*Math.cos(a)).addScaledVector(b,Math.sqrt(u)*Math.sin(a))
  })
}

// Crossings are ordered per direction, never pooled across rays. A duplicate
// triangle on the seam of a pane must not consume a second share of light.
export function integrate(rays:readonly (readonly Crossing[])[]):Weights{
  if(rays.length!==64)throw RangeError('Expected 64 ambient rays')
  let A=1,r=0,g=0,b=0
  for(const hits of rays){
    let t=1,previous=-1
    for(const hit of [...hits].sort((a,b)=>a.distance-b.distance||
      (a.part??'').localeCompare(b.part??'')||(a.primitive??0)-(b.primitive??0))){
      const {distance:d,transmission:q=0,metalness:m=0,colour:c}=hit
      if(!Number.isFinite(d)||d<0||!(q>=0&&q<=1&&m>=0&&m<=1)||c.length!==3||!c.every(Number.isFinite))
        throw RangeError('Invalid crossing')
      if(d>=32||!t)break
      if(d-previous<1e-6)continue
      previous=d
      const w=t*(1-q)*saturate((32-d)/8)/64
      A-=w
      if(!q){
        r+=w*saturate(c[0]*(1-m));g+=w*saturate(c[1]*(1-m));b+=w*saturate(c[2]*(1-m))
      }
      t*=q
    }
  }
  return {A,P:[r,g,b]}
}
