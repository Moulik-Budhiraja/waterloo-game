// Slow double-precision oracle. No Chapman, sky lookup or production marcher.
// Share only the optical inputs, exposure and isotropic return field.
import {type Model,type Ray,gain,ambient,groundReturn} from '../../../src/things/sky-and-atmosphere/transport.ts'
import {diffuse} from '../../../src/things/sky-and-atmosphere/diffuse.ts'
import {R,earth,top,black,rgb,dot,type RGB,type Beam} from '../../../src/things/sky-and-atmosphere/optics.ts'

function splits(h:number,u:number,length:number,n:number,spherical:boolean){
  const points=[0,length]
  const b=(earth+h)*u
  if(spherical)points.push(-b)
  for(const z of [0,1200,8000,16000,32000,64000,top]){
    if(spherical){
      const r=b*b+(z-h)*(2*earth+z+h)
      if(r>=0)points.push(-b+Math.sqrt(r),-b-Math.sqrt(r))
    }else if(u)points.push((z-h)/u)
  }
  const sorted=[...new Set(points.filter(v=>v>=0&&v<=length))].sort((a,b)=>a-b)
  const steps:number[]=[]
  for(let i=1;i<sorted.length;i++){
    const a=sorted[i-1],span=sorted[i]-a
    const count=Math.max(1,Math.ceil(n*(1/(2*(sorted.length-1))+span/(2*length))))
    for(let j=0;j<count;j++)steps.push(a+(j+.5)*span/count,span/count)
  }
  return steps
}
const height=(h:number,u:number,d:number)=>Math.sqrt((earth+h)**2+2*(earth+h)*u*d+d*d)-earth
function solar(h:number,u:number,m:number,n:number):RGB{
  const b=(earth+h)*u
  if(b<0&&b*b>h*(2*earth+h))return black
  const limit=Math.sqrt(Math.max(0,b*b+(top-h)*(2*earth+top+h)))-b
  const samples=splits(h,u,limit,n,true)
  let r=0,dust=0
  for(let i=0;i<samples.length;i+=2){
    const z=height(h,u,samples[i])
    if(z>top)continue
    r+=Math.exp(-z/8000)*samples[i+1]
    dust+=Math.exp(-z/1200)*samples[i+1]
  }
  return rgb(i=>Math.exp(-Math.min(80,R[i]*r+m*dust)))
}
function evaluate(model:Model,path:Ray,n:number):Beam{
  const {m,sun,table}=model,{dir,h,spherical,length}=path,u=dir[1]
  const mu=Math.max(-1,Math.min(1,dot(dir,sun)))
  const pr=3*(1+mu*mu)/(16*Math.PI),pm=(1-.8**2)/(4*Math.PI*(1+.8**2-1.6*mu)**1.5)
  const samples=splits(h,u,length,n,spherical)
  const tau=[0,0,0],I=[0,0,0],scale=gain(sun[1]),floor=ambient(model)
  const constant=!spherical&&u===0?solar(Math.max(0,h),sun[1],m,n/2):null
  for(let k=0;k<samples.length;k+=2){
    const d=samples[k],ds=samples[k+1]
    const z=Math.max(0,spherical?height(h,u,d):h+d*u)
    if(z>top)continue
    const cos=spherical?((earth+h)*sun[1]+d*mu)/(earth+z):sun[1]
    const beam=constant??solar(z,cos,m,n/2),bounce=diffuse(table,z,cos)
    const dr=Math.exp(-z/8000),dm=m*Math.exp(-z/1200)
    for(let i=0;i<3;i++){
      const ext=dr*R[i]+dm
      const r=model.rayleigh===false?0:dr*R[i],a=model.mie===false?0:.9*dm
      const source=(beam[i]*(pr*r+pm*a)+(r+a)*bounce[i])*scale[i]+ext*floor[i]
      I[i]+=Math.exp(-Math.min(80,tau[i]))*source*(-Math.expm1(-ext*ds))/ext
      tau[i]+=ds*ext
    }
  }
  const T=rgb(i=>Math.exp(-Math.min(80,tau[i])))
  if(spherical){
    const ground=u<0&&Math.abs(height(h,u,length))<.0001
    const terminal=ground?groundReturn(model):floor
    for(let i=0;i<3;i++)I[i]+=T[i]*terminal[i]
  }
  return {T,I:rgb(i=>I[i])}
}
export function reference(model:Model,path:Ray){
  let last=evaluate(model,path,128)
  for(let n=256;n<=8192;n*=2){
    const next=evaluate(model,path,n)
    const change=Math.max(...rgb(i=>Math.max(Math.abs(next.I[i]-last.I[i]),Math.abs(next.T[i]-last.T[i]))))
    if(change<=.0005)return {...next,view:n,solar:n/2,change}
    last=next
  }
  throw Error('Atmosphere reference did not converge')
}

// Batch the reference integral for an entire depth readback. Within one
// flat, clear daytime view, the incoming solar and diffuse fields depend
// only on height. Cache the midpoint coefficients in 5 cm bins, with
// separate 64 and 128 step sunlight integrations for convergence.
export function coveredReference(model:Model,h:number){
  const {sun,m,table}=model,scale=gain(sun[1]),floor=ambient(model)
  function batch(n:number){
    const cache:Float64Array[]=[]
    function fields(key:number){
      const z=key/20,beam=solar(z,sun[1],m,n/2),bounce=diffuse(table,z,sun[1])
      const dr=Math.exp(-z/8000),dm=m*Math.exp(-z/1200)
      const row=new Float64Array(12)
      for(let i=0;i<3;i++){
        const r=dr*R[i],a=.9*dm,ext=r+dm
        row[i]=ext
        row[i+3]=scale[i]*beam[i]*r/ext
        row[i+6]=scale[i]*beam[i]*a/ext
        row[i+9]=scale[i]*(r+a)*bounce[i]/ext+floor[i]
      }
      cache[key]=row
      return row
    }
    const pass=new Float64Array(3),incoming=new Float64Array(3)
    return (rays:Float32Array,k:number,d:number,pr:number,pm:number)=>{
      const ds=d/n,dy=rays[k+1]/n
      pass.fill(1);incoming.fill(0)
      for(let j=0;j<n;j++){
        const key=Math.round(20*Math.max(0,h+(j+.5)*dy))
        const f=cache[key]??fields(key)
        for(let i=0;i<3;i++){
          const removed=pass[i]*-Math.expm1(-f[i]*ds)
          incoming[i]+=removed*(pr*f[i+3]+pm*f[i+6]+f[i+9])
          pass[i]-=removed
        }
      }
      return {pass,incoming}
    }
  }
  const coarse=batch(128),fine=batch(256)
  return (rays:Float32Array,raw:Float32Array,lit:Float32Array,indices:number[])=>{
    let error=0,change=0,worst=-1
    for(const k of indices){
      const x=rays[k],y=rays[k+1],z=rays[k+2],d=Math.hypot(x,y,z)
      const mu=(x*sun[0]+y*sun[1]+z*sun[2])/d
      const pr=3*(1+mu*mu)/(16*Math.PI),pm=(1-.8**2)/(4*Math.PI*(1+.8**2-1.6*mu)**1.5)
      const a=coarse(rays,k,d,pr,pm),b=fine(rays,k,d,pr,pm)
      for(let i=0;i<3;i++){
        change=Math.max(change,Math.abs(a.pass[i]-b.pass[i]),Math.abs(a.incoming[i]-b.incoming[i]))
        const diff=Math.abs(lit[k+i]-(b.pass[i]*raw[k+i]+b.incoming[i]))
        if(diff>error){error=diff;worst=k}
      }
    }
    return {error,change,worst}
  }
}
