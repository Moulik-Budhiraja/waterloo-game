import {Vector3} from 'three'
import {requirePoint,type Point,type RGB} from './index.ts'

export type Incident={environment:RGB,emitter:RGB}
export type RayHit={part:string,distance:number,transmission:number,colour:RGB,normal:Vector3,code:number}
export type Cast=(origin:Point,dir:Vector3,min:number,limit:number)=>RayHit|undefined
type Read=(d:Vector3)=>Incident
const black:RGB=[0,0,0]
const rgb=(f:(i:number)=>number):RGB=>[f(0),f(1),f(2)]
const tuple=(v:RGB)=>Object.freeze(v)
export const reach=330

export function fraction(v:number){
  if(!Number.isFinite(v)||v<0||v>1)throw RangeError('Invalid fraction')
  return v
}
export function legacyFilm(wetness:number,exposure:number,paving:number,street:number){
  return fraction(wetness)*fraction(exposure)*fraction(.76*fraction(paving)+fraction(street))
}
export function reflected(incident:Point,normal:Point,face=normal){
  requirePoint(incident,true);requirePoint(normal,true);requirePoint(face,true)
  const d=new Vector3().copy(incident).reflect(new Vector3().copy(normal)).normalize()
  return d.dot(face)>0?d:null
}

// Importance-sample a GGX half vector with N=V at each of the eight
// perceptual levels. All weights are normalised after horizon rejection.
function kernel(level:number,count:number){
  if(!level)return [new Vector3(0,0,1)]
  const a2=(level/7)**4,taps:Vector3[]=[]
  for(let i=0;i<count;i++){
    let bits=i,v=0
    for(let scale=.5;bits;bits>>=1,scale*=.5)v+=(bits&1)*scale
    const z=2*(1-v)/(1+(a2-1)*v)-1
    if(z<=0)continue
    const phi=2*Math.PI*(i+.5)/count,r=Math.sqrt(1-z*z)
    taps.push(new Vector3(r*Math.cos(phi),r*Math.sin(phi),z))
  }
  return taps
}
const levels=[32,64].map(n=>Array.from({length:8},(_,i)=>kernel(i,n)))
export function filtered(dir:Vector3,roughness:number,read:Read,centre=read(dir),samples=32){
  const lod=fraction(roughness)*7
  if(!lod)return centre
  const t=new Vector3(Math.abs(dir.x)<.95?1:0,0,Math.abs(dir.x)<.95?0:1).projectOnPlane(dir).normalize()
  const b=new Vector3().crossVectors(dir,t)
  const environment:[number,number,number]=[0,0,0],emitter:[number,number,number]=[0,0,0]
  function add(level:number,weight:number){
    if(!weight)return
    const taps=samples===32?levels[0][level]:samples===64?levels[1][level]:kernel(level,samples)
    const sum=taps.reduce((w,p)=>w+p.z,0)
    for(const v of taps){
      const q=v.z===1?centre:read(dir.clone().multiplyScalar(v.z).addScaledVector(t,v.x).addScaledVector(b,v.y).normalize())
      for(let j=0;j<3;j++){
        environment[j]+=q.environment[j]*v.z*weight/sum
        emitter[j]+=q.emitter[j]*v.z*weight/sum
      }
    }
  }
  add(Math.floor(lod),1-(lod%1));add(Math.ceil(lod),lod%1)
  return {environment,emitter}
}

export type Transport={
  sky:(d:Vector3)=>RGB
  light:(hit:RayHit,p:Vector3,d:Vector3)=>Incident
  cast?:Cast
}
export function incoming(origin:Point,d:Vector3,provider:Transport){
  let first:RayHit|undefined,through=1,min=0
  const env=[0,0,0],emit=[0,0,0]
  while(through>0){
    const hit=provider.cast?.(origin,d,min,reach)
    if(!hit)break
    min=hit.distance+1e-6
    if(hit.transmission===1)continue
    first??=hit
    const q=provider.light(hit,new Vector3().copy(origin).addScaledVector(d,hit.distance),d)
    const weight=through*(1-hit.transmission)
    for(let j=0;j<3;j++){
      env[j]+=weight*q.environment[j]
      emit[j]+=weight*q.emitter[j]
    }
    through*=hit.transmission
  }
  const sky=through?provider.sky(d):black
  return {part:first?.part??null,distance:first?.distance??null,skyFraction:through,
    environment:rgb(i=>env[i]+through*sky[i]),emitter:rgb(i=>emit[i])}
}
export function probeRay(point:Point,direction:Point,roughness:number,provider:Transport,samples=32){
  requirePoint(point);requirePoint(direction,true);fraction(roughness)
  const d=new Vector3().copy(direction).normalize(),read=(ray:Vector3)=>incoming(point,ray,provider)
  const centre=read(d)
  const {environment,emitter}=filtered(d,roughness,read,centre,samples)
  return Object.freeze({part:centre.part,distance:centre.distance,skyFraction:centre.skyFraction,level:roughness*7,
    environment:tuple(environment),emitter:tuple(emitter),rgb:tuple(rgb(i=>environment[i]+emitter[i]))})
}
