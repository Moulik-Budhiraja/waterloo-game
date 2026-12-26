import type {Layer,Vec} from '../perception/senses.ts'

export type RGB=readonly [number,number,number]
export type Point=Vec & {world?:string,level?:number}
export type Fixture={
  id:string,key:string,world:string,level:number,position:Vec,
  kind:'point'|'spot'|'rectangle',axis?:Vec,up?:Vec,inner?:number,outer?:number,width?:number,height?:number,
  rangeM:number,candela:number,kelvin?:number,linearRGB?:RGB,dimmer?:number,gate?:'automatic'|'owner',
  enabled?:boolean,halo?:boolean,inferred?:boolean,circuit?:string,evidence:Readonly<Record<string,string>>,
  face?:string,socket?:string,visibility?:string,projection?:(u:number,v:number)=>number
}
export type Source=Readonly<Fixture & {
  owner:string,tint:RGB,samples:readonly Vec[],dimmer:number,enabled:boolean,halo:boolean,
  gate:'automatic'|'owner',effectiveCandela:number
}>
export const world='waterloo'
export function requireLight(test:unknown):asserts test{
  if(!test)throw RangeError('Invalid night light input')
}
export const name=(v:string)=>typeof v==='string'&&!!v.trim()
export const finite=(v:number)=>Number.isFinite(v)&&Number.isFinite(Math.fround(v))&&(!v||!!Math.fround(v))
export const unit=(v:number)=>finite(v)&&v>=0&&v<=1
function vector(x:number,y:number,z:number){
  requireLight(finite(x)&&finite(y)&&finite(z))
  return Object.freeze({x,y,z})
}
export function point(p:Vec){
  requireLight(p)
  return vector(p.x,p.y,p.z)
}
// Share only frozen results. A negative zero in an axis must survive normalization.
const upVector=vector(0,1,0),downVector=vector(0,-1,0)
const dot=(a:Vec,b:Vec)=>a.x*b.x+a.y*b.y+a.z*b.z
export function normalize(p:Vec){
  requireLight(p)
  const {x,y,z}=p
  requireLight(finite(x)&&finite(y)&&finite(z))
  if(Object.is(x,0)&&Object.is(z,0)){
    if(y===1)return upVector
    if(y===-1)return downVector
  }
  const length=Math.hypot(x,y,z)
  requireLight(length>0)
  return vector(x/length,y/length,z/length)
}
const anchors:readonly [number,...RGB][]=[
  [1800,1,.28,.05],[3000,1,.695,.392],[4000,1,.82,.62],[6500,1,1,1],[10000,.62,.76,1]
]
export function colour(k:number):RGB{
  requireLight(finite(k))
  const i=anchors.findIndex(a=>a[0]>=k)
  if(i<=0){
    const [,red,green,blue]=anchors[i<0?anchors.length-1:0]
    return [red,green,blue]
  }
  const a=anchors[i-1],b=anchors[i],t=(k-a[0])/(b[0]-a[0])
  const channel=(j:number)=>t===1?b[j]:a[j]+t*(b[j]-a[j])
  return [channel(1),channel(2),channel(3)]
}
const warm=Object.freeze(colour(3000)),cool=Object.freeze(colour(6500))
export function attenuation(d:number,r:number){
  return Math.max(0,1-(d/r)**4)/Math.max(d*d,.25)
}
export function legacyPower(strength:number,r:number,height?:number){
  const h=Math.min(.9*r,Math.max(.5,Number.isFinite(height)?height!:.4*r))
  return 20*strength*h*h/(1-(h/r)**4)
}
// A fixed socket can appear in several consecutive district surveys.
// Only the immutable result of our own validation can skip the next one.
const prepared=new WeakSet<Source>()
export function fixedSocket(input:Fixture){
  const lamp=source('surfaces',input,1)
  prepared.add(lamp)
  return lamp
}
export function source(owner:string,input:Fixture,twilight:number):Source{
  // Keep a fresh identity for each replace and its change notification.
  if(owner==='surfaces'&&twilight===1&&prepared.has(input as Source))return Object.freeze({...input as Source})
  requireLight(input&&typeof input==='object'&&name(owner)&&unit(twilight))
  const {id,key,world,level,rangeM:r,candela,kind,evidence,kelvin,linearRGB,
    dimmer=1,gate='owner',enabled=true,halo=true}=input
  requireLight(name(id)&&name(key)&&name(world)&&Number.isSafeInteger(level)&&
    finite(r)&&r>=1&&finite(r*r)&&finite(candela)&&candela>=0&&finite(4*candela)&&
    unit(dimmer)&&finite(candela*dimmer)&&(gate==='owner'||gate==='automatic')&&
    typeof enabled==='boolean'&&typeof halo==='boolean'&&
    (kind==='point'||kind==='spot'||kind==='rectangle')&&evidence&&typeof evidence==='object'&&!Array.isArray(evidence))
  const labels=Object.keys(evidence)
  requireLight(labels.length)
  for(let i=0;i<labels.length;i++)requireLight(name(labels[i])&&name(evidence[labels[i]]))
  const {circuit,face,socket,visibility}=input
  requireLight((circuit===undefined||name(circuit))&&(face===undefined||name(face))&&
    (socket===undefined||name(socket))&&(visibility===undefined||name(visibility)))
  requireLight(input.inferred===undefined||typeof input.inferred==='boolean')
  requireLight((kelvin===undefined)!==(linearRGB===undefined))
  if(linearRGB!==undefined)requireLight(Array.isArray(linearRGB)&&linearRGB.length===3&&
    unit(linearRGB[0])&&unit(linearRGB[1])&&unit(linearRGB[2])&&Math.max(linearRGB[0],linearRGB[1],linearRGB[2])===1)
  const tint:RGB=linearRGB?[linearRGB[0],linearRGB[1],linearRGB[2]]:
    kelvin===3000?warm:kelvin===6500?cool:colour(kelvin!)
  const position=point(input.position)
  const axis=input.axis===undefined?undefined:normalize(input.axis)
  const up=input.up===undefined?undefined:normalize(input.up)
  const {inner,outer,width,height,projection}=input
  requireLight(projection===undefined||kind==='spot'&&typeof projection==='function')
  requireLight((inner===undefined&&outer===undefined||kind==='spot')&&
    (width===undefined&&height===undefined||kind==='rectangle')&&
    (!axis||!up||Math.abs(dot(axis,up))<=1e-6))
  if(kind==='spot'){
    requireLight(axis&&inner!==undefined&&outer!==undefined&&finite(inner)&&finite(outer)&&inner>=0&&
      Math.fround(inner)<Math.fround(outer)&&outer<=90)
  }
  let samples=[position]
  if(kind==='rectangle'){
    requireLight(axis&&up&&Math.abs(dot(axis,up))<=1e-6&&width&&height&&finite(width)&&width>0&&finite(height)&&height>0)
    const right={x:axis.y*up.z-axis.z*up.y,y:axis.z*up.x-axis.x*up.z,z:axis.x*up.y-axis.y*up.x}
    samples=[]
    for(let i=0;i<4;i++){
      const u=(i<2?-width:width)/4,v=(i%2?height:-height)/4
      samples.push(vector(position.x+right.x*u+up.x*v,position.y+right.y*u+up.y*v,position.z+right.z*u+up.z*v))
    }
  }
  const effectiveCandela=enabled?candela*dimmer*(gate==='automatic'?twilight:1):0
  requireLight(finite(effectiveCandela)&&finite(effectiveCandela/(20*samples.length))&&
    finite(tint[0]*effectiveCandela)&&finite(tint[1]*effectiveCandela)&&finite(tint[2]*effectiveCandela))
  const record={...input,owner,position,dimmer,gate,halo,enabled,effectiveCandela,
    ...(axis?{axis}:undefined),...(up?{up}:undefined),samples:Object.freeze(samples),tint:Object.freeze(tint),
    ...(linearRGB?{linearRGB:tint}:undefined),evidence:Object.freeze({...evidence})}
  return Object.freeze(record)
}

const transmission={clear:.8,tinted:.5,leaves:.6,open:1,post:0,person:0,panel:0,door:0,wall:0,terrain:0,floor:0}
export function transmit(layers:readonly Layer[]){
  const seen=new Set<string>()
  let value=1
  for(const l of layers){
    requireLight(l&&name(l.id)&&Object.hasOwn(transmission,l.kind))
    if(!seen.has(l.id))value*=transmission[l.kind]
    seen.add(l.id)
  }
  return value
}
export type Trace=(from:Vec,to:Vec,source:Source)=>readonly Layer[]
/** Whether a lit lamp hangs over a point but too high for its range to reach it. */
export const overhead=(p:Vec,lamps:readonly Fixture[],lit:(key:string)=>boolean)=>
  lamps.some(l=>l.position.y-p.y>=l.rangeM&&Math.hypot(l.position.x-p.x,l.position.z-p.z)<l.rangeM&&lit(l.key))
export function resolve(sources:readonly Source[],p:Point,normal?:Vec,trace?:Trace){
  point(p)
  const n=normal&&normalize(normal),ids:string[]=[],linearRGB:[number,number,number]=[0,0,0]
  let lux=0
  for(let i=0;i<sources.length;i++){
    const s=sources[i]
    if(!s.effectiveCandela||s.world!==(p.world??world)||p.level!==undefined&&p.level!==s.level)continue
    let total=0
    for(let j=0;j<s.samples.length;j++){
      const a=s.samples[j]
      const x=p.x-a.x,y=p.y-a.y,z=p.z-a.z,d=Math.hypot(x,y,z)
      if(d>=s.rangeM)continue
      let gain=1
      if(d>0){
        const ray={x:x/d,y:y/d,z:z/d}
        if(n)gain=Math.max(0,-dot(ray,n))
        if(s.kind==='spot'){
          const angle=Math.acos(Math.max(-1,Math.min(1,dot(ray,s.axis!))))*180/Math.PI
          const t=Math.max(0,Math.min(1,(s.outer!-angle)/(s.outer!-s.inner!)))
          gain*=t*t*(3-2*t)
          if(gain&&s.projection){
            const mask=s.projection(.5+.5*ray.x,.5+.5*ray.z)
            requireLight(unit(mask))
            gain*=mask
          }
        }else if(s.kind==='rectangle')gain*=Math.max(0,dot(ray,s.axis!))
        if(gain&&trace)gain*=transmit(trace(a,p,s))
      }
      total+=s.effectiveCandela/s.samples.length*gain*attenuation(d,s.rangeM)
    }
    if(!total)continue
    ids.push(s.owner+'/'+s.id)
    lux+=total
    for(let i=0;i<3;i++)linearRGB[i]+=total*s.tint[i]/20
  }
  return Object.freeze({ids:Object.freeze(ids),linearRGB:Object.freeze(linearRGB),lux,light:Math.min(1,Math.max(...linearRGB))})
}
