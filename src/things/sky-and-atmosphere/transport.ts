import {black,white,earth,scaleR,scaleM,R,clamp,density,column,dot,phase,limits,heightAt,rgb,sunlight,transmit,type Beam,type RGB} from './optics.ts'
import {diffuse} from './diffuse.ts'

export type Model={m:number,sun:RGB,table:Float32Array,cloud:number,rayleigh?:boolean,mie?:boolean,ground?:RGB}
export type Sheet={distance:number,T:RGB,I:RGB}
export type Medium={start:number,end:number,extinction:RGB,scattering:RGB,emission?:RGB,total?:boolean}
export type Layer=Medium|Sheet
export type Ray={dir:RGB,h:number,length:number,spherical:boolean}
export const smooth=(a:number,b:number,x:number)=>{
  const t=clamp((x-a)/(b-a))
  return t*t*(3-2*t)
}
// One colour balance for all transport. Increase exposure logarithmically
// through civil twilight. Compress highlights only on the terminal image.
export function gain(u:number):RGB{
  const day=smooth(0,.32,u),dusk=smooth(.005,.15,-u)
  return rgb(i=>[9.75,12,15.6][i]*day+(1-day)*[33,21,53][i]*Math.exp([2.32,3.7,4.55][i]*dusk))
}
export function display(I:RGB,u:number):RGB{
  const shoulder=.25+.75*(1-smooth(.01,.4,u))
  return rgb(i=>I[i]<=.55?I[i]:.55+shoulder*(1-Math.exp((.55-I[i])/shoulder)))
}
export function ambient({sun,cloud,m}:Model):RGB{
  // Diffuse daylight under a thick cloud deck and the clear night floor.
  const night=1-smooth(-.18,-.04,sun[1])
  const overcast=smooth(.42,1,cloud)*smooth(-.11,.48,sun[1])*smooth(.0001,.001,m)
  return rgb(i=>[.004,.011,.0395][i]*night+[.28,.325,.37][i]*overcast)
}

export function ray(h:number,dir:RGB):Ray{
  h=Math.max(0,h)
  return {h,dir,length:limits(h,dir[1]).end,spherical:true}
}
export function transport(model:Model,path:Ray,layers:readonly Layer[]=[],steps=64):Beam{
  const {m,sun,table}=model,{dir,h,length,spherical}=path
  if(length<0||!Number.isFinite(length))throw RangeError('Invalid distance')
  if(!length)return {T:white,I:spherical&&limits(h,dir[1]).ground?groundReturn(model):black}
  const mu=dot(dir,sun),p=phase(mu),up=dir[1],exposure=gain(sun[1]),fill=ambient(model)
  const boundary=spherical?limits(h,up):{start:0,end:length,ground:false}
  const cuts=new Set([boundary.start,length])
  for(const layer of layers){
    if('distance' in layer)cuts.add(layer.distance)
    else {cuts.add(layer.start);cuts.add(layer.end)}
  }
  const T=[1,1,1],I=[0,0,0]
  let previous=0
  for(const end of [...cuts].sort((a,b)=>a-b)){
    const media=layers.filter((l):l is Medium=>'start' in l&&l.start<end&&l.end>previous)
    const count=spherical?steps:Math.max(1,Math.min(steps,Math.ceil(Math.abs((end-previous)*up)/125)))
    let a=previous
    for(let j=1;j<=count&&end>previous;j++){
      const f=j/count,b=previous+(end-previous)*(spherical?f*f*f:f)
      const distance=(a+b)*.5
      const z=spherical?heightAt(h,up,distance):Math.max(0,h+distance*up)
      const cosine=spherical?clamp(((earth+h)*sun[1]+distance*mu)/(earth+z),-1,1):sun[1]
      const direct=sunlight(z,cosine,m),indirect=diffuse(table,z,cosine)
      const profile=(H:number)=>spherical?density(z,H):column(h+a*up,h+b*up,H)
      const r=profile(scaleR),dust=m*profile(scaleM)
      for(let c=0;c<3;c++){
        const base=r*R[c]+dust
        let ext=base,source=0,emission=0
        for(const l of media){
          const residual=Math.max(0,l.extinction[c]-(l.total?base:0))
          ext+=residual
          source+=Math.min(residual,l.scattering[c])
          emission+=l.emission?.[c]??0
        }
        const molecular=model.rayleigh===false?0:r*R[c],haze=model.mie===false?0:.9*dust
        const single=direct[c]*(molecular*p.rayleigh+haze*p.mie+source/(4*Math.PI))
        const multiple=indirect[c]*(molecular+haze+source)
        const tau=ext*(b-a),integral=ext?-Math.expm1(-tau)/ext:b-a
        I[c]+=T[c]*((single+multiple)*exposure[c]+base*fill[c]+emission)*integral
        T[c]*=transmit(tau)
      }
      a=b
    }
    for(const l of layers)if('distance' in l&&l.distance===end){
      for(let c=0;c<3;c++){I[c]+=T[c]*l.I[c];T[c]*=l.T[c]}
    }
    previous=end
  }
  if(spherical){
    const terminal=boundary.ground?groundReturn(model):fill
    for(let c=0;c<3;c++)I[c]+=T[c]*terminal[c]
  }
  return {T:rgb(i=>Math.max(T[i],Math.exp(-80))*(T[i]===0?0:1)),I:rgb(i=>I[i])}
}

// All level-ground flux queries use the same 24 paths. Store integration
// distances and densities once. Only the transmission and path integrals
// depend on visibility. Keep double precision and transport's operation order.
const rays=24,steps=24
function groundPath(i:number){
  const f=(i+.5)/rays,r=Math.sqrt(f),a=i*2.39996323
  const {dir,length}=ray(0,[r*Math.cos(a),Math.sqrt(1-f),r*Math.sin(a)])
  const column=()=>new Float64Array(steps)
  const distance=column(),height=column(),air=column(),haze=column(),span=column()
  let start=0
  for(let j=0;j<steps;j++){
    const u=(j+1)/steps,end=length*(u*u*u)
    distance[j]=(start+end)*.5
    height[j]=heightAt(0,dir[1],distance[j])
    air[j]=density(height[j],scaleR)
    haze[j]=density(height[j],scaleM)
    span[j]=end-start
    start=end
  }
  return {dir,distance,height,air,haze,span,T:[1,1,1],
    pass:new Float64Array(steps*3),integral:new Float64Array(steps*3)}
}
let paths:ReturnType<typeof groundPath>[]|undefined,lastM:number|undefined
function prepare(m:number){
  const all=paths??=Array.from({length:rays},(_,i)=>groundPath(i))
  if(Object.is(lastM,m))return all
  for(const {air,haze,span,T,pass,integral} of all){
    T.fill(1)
    for(let j=0;j<steps;j++){
      const dust=m*haze[j]
      for(let c=0;c<3;c++){
        const ext=air[j]*R[c]+dust,tau=ext*span[j]
        pass[j*3+c]=T[c]
        integral[j*3+c]=ext?-Math.expm1(-tau)/ext:span[j]
        T[c]*=transmit(tau)
      }
    }
  }
  lastM=m
  return all
}

// Cosine-weighted sky flux / pi, excluding the direct solar disc.
// The flux for a level Lambertian terminal depends only on solar altitude
// and optical profile. No dependence on view direction or world bearing.
export function groundReturn(model:Model):RGB{
  if(model.ground)return model.ground
  const {m,table,rayleigh,mie}=model,y=model.sun[1],sun:RGB=[Math.sqrt(Math.max(0,1-y*y)),y,0]
  const total=[0,0,0],exposure=gain(y),fill=ambient(model)
  const beam:[number,number,number]=[0,0,0],sky:[number,number,number]=[0,0,0]
  for(const {dir,distance,height,air,haze,T,pass,integral} of prepare(m)){
    const mu=dot(dir,sun),p=phase(mu),I=[0,0,0]
    for(let j=0;j<steps;j++){
      const d=distance[j],z=height[j],r=air[j],dust=m*haze[j]
      const cosine=clamp((earth*y+d*mu)/(earth+z),-1,1)
      const direct=sunlight(z,cosine,m,beam,r,haze[j]),indirect=diffuse(table,z,cosine,sky)
      for(let c=0;c<3;c++){
        const base=r*R[c]+dust
        const molecular=rayleigh===false?0:r*R[c],mist=mie===false?0:.9*dust
        const single=direct[c]*(molecular*p.rayleigh+mist*p.mie)
        const multiple=indirect[c]*(molecular+mist)
        I[c]+=pass[j*3+c]*((single+multiple)*exposure[c]+base*fill[c])*integral[j*3+c]
      }
    }
    for(let c=0;c<3;c++)total[c]+=I[c]+T[c]*fill[c]
  }
  return rgb(i=>.18*total[i]/rays)
}
