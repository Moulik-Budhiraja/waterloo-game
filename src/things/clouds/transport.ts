import {bounds,density,S,type Field} from './field.ts'
import {dot,earth,heightAt,limits,phase,rgb,sunlight,transmit,type RGB,type Point} from '../sky-and-atmosphere/optics.ts'
import {ambient,gain,type Model,type Sheet} from '../sky-and-atmosphere/transport.ts'
import {diffuse} from '../sky-and-atmosphere/diffuse.ts'

export type Emit=(point:Point,dir:RGB,d:readonly number[])=>RGB
// Sort both crossings of every active shell. Include the turning point
// implicitly when both endpoints are outside the same side of the shell.
export function intervals(f:Field,h:number,u:number,length:number,sphere:boolean,view:boolean){
  const bands=bounds(f),r=earth+h,b=r*u
  const end=Math.min(length,sphere?limits(h,u).end:Infinity,view?64000/Math.sqrt(Math.max(0,1-u*u)):Infinity)
  const cuts=new Set([0,end])
  const add=(t:number)=>{if(t>0&&t<end)cuts.add(t)}
  for(const [lo,hi] of bands)for(const y of [lo,hi]){
    if(!sphere){if(u)add((y-h)/u);continue}
    const q=(y-h)*(2*earth+h+y),root=Math.sqrt(b*b+q)
    add(-b-root);add(-b+root)
  }
  const points=[...cuts].sort((a,b)=>a-b),out:number[][]=[]
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],t=(a+b)/2,y=sphere?heightAt(h,u,t):h+u*t
    if(b>a&&bands.some(([lo,hi])=>lo<=y&&hi>=y))out.push([a,b])
  }
  return out
}
const along=(p:Point,d:RGB,t:number,sphere:boolean)=>({x:p.x+t*d[0],y:sphere?heightAt(p.y,d[1],t):p.y+t*d[1],z:p.z+t*d[2]})
export function solar(f:Field,p:Point,sun:RGB,step=40){
  let tau=0
  for(const [a,b] of intervals(f,p.y,sun[1],Infinity,true,false)){
    const n=Math.min(256,Math.ceil((b-a)/step)),dt=(b-a)/n
    for(let i=0;i<n;i++){
      tau+=density(f,along(p,sun,a+dt*(i+.5),true)).k*dt
      if(tau>=80)return transmit(80)
    }
  }
  return transmit(tau)
}
export function march(f:Field,model:Model,p:Point,d:RGB,length:number,sphere:boolean,emit?:Emit,step=8,fast=false){
  const {sun,m,table}=model,u=sun[1],factor=gain(u),floor=ambient(model),mie=phase(dot(d,sun)).mie
  const I=[0,0,0],sheets:Sheet[]=[]
  let tau=0,first:number|null=null,last:number|null=null,steps=0
  for(const [a,b] of intervals(f,p.y,d[1],length,sphere,true)){
    const n=f.slab&&!emit?1:Math.min(fast?20:Infinity,Math.ceil((b-a)/step)),dt=(b-a)/n
    for(let i=0;i<n;i++){
      const t=a+(i+.5)*dt,q=along(p,d,t,sphere),sample=density(f,q)
      steps++
      if(!sample.k)continue
      const k=sample.k*(1-S((t*Math.hypot(d[0],d[2])-48000)/16000))
      if(!k)continue
      first??=a+i*dt;last=a+(i+1)*dt
      const light=sunlight(q.y,u,m),fill=diffuse(table,q.y,u)
      const J=f.slab?1:solar(f,q,sun,fast?150:40),extra=emit?.(q,d,sample.d)
      const tr=transmit(k*dt),prior=transmit(tau)
      const value=rgb(c=>{
        const source=f.slab?1:.995*(factor[c]*light[c]*J*mie+(.35+.65*Math.sqrt(J))*(fill[c]*factor[c]+floor[c]))
        return (1-tr)*(source+(extra?.[c]??0)+(f.emission?.[c]??0))
      })
      for(let c=0;c<3;c++)I[c]+=prior*value[c]
      tau+=k*dt
      if(fast)sheets.push({distance:t,T:[tr,tr,tr],I:value})
      if(fast&&tau>12)break
    }
  }
  return {T:rgb(()=>transmit(tau)),I:rgb(c=>I[c]),first,last,steps,sheets}
}
