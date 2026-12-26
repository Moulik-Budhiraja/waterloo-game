import {Vector3} from 'three'
import type {Cover} from './cover.ts'
import type {Position} from '../surface-weather-layer/film.ts'

const hard=new Set(['asphalt','concrete','pavers','wood','steel','ice','tile'])
export const splashes=(kind:string,up:number,snow:number)=>up>=.5&&snow===0&&hard.has(kind)
export type Edge=readonly [number,number,number,number]
export type Boundary={circle?:readonly [number,number,number],edges?:readonly Edge[]}
export type Liquid={
  id:string,revision:number,point:Position,normal:Position,state:'liquid'|'solid',
  frame:string,boundary:Boundary
}
export type Reader=(a:Position,b:Position,revision:number)=>Liquid|null
export type Contact={
  id:string,receiver:string,kind:'hard'|'liquid',point:Vector3,normal:Vector3,birth:number,
  slot:number,w:number,strength:number,boundary?:Boundary,valid?:()=>boolean,blocked?:number
}
export const capacity=2048
export function shape(kind:Contact['kind'],age:number){
  return kind==='hard'?{height:.981*age-4.905*age*age,radius:.45*age,alpha:Math.min(1,2-10*age)}:
    {height:0,radius:.012+.56*age,alpha:1-age/.3}
}
export function bead(c:Contact,i:number,age:number){
  const n=c.normal,u=new Vector3(1,0,0).addScaledVector(n,-n.x).normalize()
  const v=new Vector3().crossVectors(n,u),angle=2*Math.PI*(c.w+i/3)
  const {height,radius}=shape('hard',age)
  return c.point.clone().addScaledVector(n,height).addScaledVector(u,radius*Math.cos(angle)).addScaledVector(v,radius*Math.sin(angle))
}
export function receipt(c:Contact,time:number){
  const {id,receiver,kind,point,normal,birth,strength}=c
  return Object.freeze({id,receiver,kind,point:Object.freeze({...point}),normal:Object.freeze({...normal}),birth,strength,
    ...shape(kind,Math.max(0,time-birth))})
}
export class Queue {
  active:Contact[]=[]
  overflow=0
  time=0
  private origin?:Position
  private instant?:number
  begin(eye:Position,time:number,instant:number){
    const o=this.origin
    if(o&&(Math.hypot(eye.x-o.x,eye.y-o.y,eye.z-o.z)>12||time<this.time||
      Math.abs(instant-this.instant!)>1000*(time-this.time)+2))this.active=[]
    this.origin={x:eye.x,y:eye.y,z:eye.z}
    this.instant=instant
  }
  private expire(time:number){
    this.active=this.active.filter(c=>time-c.birth<(c.kind==='hard'?.2:.3)-1e-8)
  }
  advance(time:number,hits:Contact[],grid?:Cover){
    if(time<this.time)this.active=[]
    this.active=this.active.filter(c=>!c.valid||c.valid())
    hits.sort((a,b)=>a.birth-b.birth||a.slot-b.slot)
    for(const c of hits){
      if(this.active.length===capacity)this.expire(c.birth)
      if(this.active.length===capacity)this.overflow++
      else this.active.push(c)
    }
    this.expire(time)
    if(grid&&time>this.time)for(const c of this.active)if(c.kind==='hard'){
      const age=Math.max(0,time-c.birth),start=Math.max(0,this.time-c.birth)
      for(let i=0;i<3;i++)if(!((c.blocked??0)&1<<i)){
        const a=bead(c,i,start),b=bead(c,i,age)
        // Clear the receiver's own render bias on the outward crossing.
        if(start===0&&age>.003)a.addScaledVector(c.normal,.0021)
        if(grid.first(a,b))c.blocked=(c.blocked??0)|1<<i
      }
    }
    this.time=time
  }
  frame(step:number){
    return Object.freeze(step===this.time?this.active.map(c=>receipt(c,step)):[])
  }
}

// Only edges that can cut the maximum footprint need to reach the shader.
export function nearby(edges:readonly Edge[],p:Position){
  return edges.filter(([x,z,X,Z])=>{
    const u=X-x,v=Z-z
    const t=Math.min(1,Math.max(0,((p.x-x)*u+(p.z-z)*v)/(u*u+v*v||1)))
    return (x+t*u-p.x)**2+(z+t*v-p.z)**2<=.183**2
  })
}
export function registry(){
  const readers=new Map<string,Reader>(),owners=new Map<string,string>(),reported=new Set<string>()
  function warn(owner:string,e:unknown){
    if(!reported.has(owner)){reported.add(owner);console.warn('rain-rendering',owner,e)}
  }
  function register(owner:string,read:Reader){
    if(!owner?.trim()||readers.has(owner)||typeof read!=='function')throw RangeError('Invalid liquid owner')
    readers.set(owner,read)
    return ()=>{
      if(readers.get(owner)!==read)return
      readers.delete(owner)
      for(const [id,name] of owners)if(name===owner)owners.delete(id)
    }
  }
  function query(a:Position,b:Position,revision:number){
    let best:Liquid|null=null
    for(const [owner,read] of readers){
      try{
        const hit=read(Object.freeze({...a}),Object.freeze({...b}),revision)
        if(!hit)continue
        const {id,normal:n,point:p,boundary,state}=hit
        const t=(a.y-p.y)/(a.y-b.y)
        if(!id||!hit.frame||!Number.isSafeInteger(hit.revision)||!['solid','liquid'].includes(state)||
          ![n.x,n.y,n.z,p.x,p.y,p.z,t].every(Number.isFinite)||Math.abs(Math.hypot(n.x,n.y,n.z)-1)>1e-5||
          t<=0||t>1.00005||Math.hypot(a.x+(b.x-a.x)*t-p.x,a.z+(b.z-a.z)*t-p.z)>1e-5||
          boundary.circle&&(!boundary.circle.every(Number.isFinite)||boundary.circle[2]<0)||
          boundary.edges?.some(e=>e.length!==4||!e.every(Number.isFinite)))throw RangeError('Invalid liquid hit')
        if(owners.has(id)&&owners.get(id)!==owner)throw RangeError('Duplicate liquid '+id)
        owners.set(id,owner)
        if(!best||p.y>best.point.y||p.y===best.point.y&&(state!==best.state?state==='solid':id<best.id))best=hit
      }catch(e){warn(owner,e)}
    }
    return best
  }
  return {register,query,owners,warn,readers,reported}
}
