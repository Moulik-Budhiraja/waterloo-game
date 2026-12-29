import {stripLight} from './measured.ts'
import type {Batch} from './mesh.ts'
import type {Room} from './room.ts'

// The shared strip centres its housing 41 mm above the given height. The
// housing is 87 mm tall, so this puts its top on the ceiling panels.
export const flush=.041+.087/2
// What the housing adds to the tube at each end, and half its depth.
const cap=.021,deep=.051
type Box=[number,number,number,number]

// Sliding along the tube costs less than changing rows. Every floor
// tries the same moves, with grid order breaking ties at equal cost.
const radius=32,side=2*radius+1,step=.05
let steps:Uint16Array|undefined
function offsets(){
  if(steps)return steps
  const order=new Uint16Array(side*side),cost=new Float64Array(order.length)
  for(let i=0;i<order.length;i++){
    order[i]=i
    cost[i]=Math.hypot((Math.floor(i/side)-radius)*step,(i%side-radius)*step*1.6)
  }
  return steps=order.sort((a,b)=>cost[a]-cost[b])
}

// Repeated corners are usually exact. Retain the original four-decimal
// comparison for slightly different coordinates on adjoining faces.
function same(a:number,b:number){
  return a===b||Math.abs(a-b)<.00011&&a.toFixed(4)===b.toFixed(4)
}

// Footprints of every box that reaches into the given height band.
function solids(m:Batch,low:number,high:number){
  const found:Box[]=[],{positions:p}=m.coordinates('scan'),{kinds}=m,corners=new Uint32Array(8)
  for(let i=0;i+24<=kinds.length;){
    // A box starts with one upright face. Skip anything else cheaply.
    const k=i*3
    if(p[k]!==p[k+9]||p[k+2]!==p[k+11]||p[k+3]!==p[k+6]||p[k+5]!==p[k+8]||p[k+10]<=low||p[k+1]>=high){i++;continue}
    const b:Box=[1e9,1e9,-1e9,-1e9]
    let y0=1e9,y1=-1e9,j=i,count=0
    for(;j<i+24&&kinds[j]===kinds[i];j++){
      const x=p[j*3],y=p[j*3+1],z=p[j*3+2]
      let corner=0
      for(;corner<count;corner++){
        const t=corners[corner]
        if(same(x,p[t])&&same(y,p[t+1])&&same(z,p[t+2]))break
      }
      if(corner===count){
        if(count===8)break
        corners[count++]=j*3
      }
      b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],z);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],z)
      y0=Math.min(y0,y);y1=Math.max(y1,y)
    }
    if(j<i+24||count!==8){i++;continue}
    if(y1>low&&y0<high)found.push(b)
    i+=24
  }
  return found
}

// Porter's ceiling grid, fixed flush to the panels. A fixture that would run
// through a wall, a door header or a stair opening slides to the nearest clear
// spot on the same side instead. A lowered ceiling has its own lights, so only
// the extra fixtures hang there, flush to its soffit.
export function porterLights(r:Room,w:number,d:number,l:number,skip:(x:number,z:number)=>boolean,extra:[number,number,number][],
  lowered?:(x:number,z:number)=>boolean,soffit=r.h){
  const [x0,z0,x1,z1]=r.bounds
  const walls=solids(r.m,r.h-.15,r.h-.002),reach=1.65
  // Half extents of a housing, along x unless it is turned to run along z.
  const size=(long:number,turned:boolean):[number,number]=>turned?[deep,long/2+cap]:[long/2+cap,deep]
  const hits=(list:Box[],x:number,z:number,u:number,v:number,gap:number)=>{
    for(const b of list)if(x+u+gap>b[0]&&x-u-gap<b[2]&&z+v+gap>b[1]&&z-v-gap<b[3])return true
    return false
  }
  const open=(x:number,z:number,long=l,turned=false)=>{
    if(!r.inside(x,z,.55))return false
    for(let t=-.5;t<=.5;t+=.25){
      const X=turned?x:x+long*t,Z=turned?z+long*t:z
      if(skip(X,Z)||Math.abs(t)===.5&&!r.inside(X,Z,.16))return false
    }
    return true
  }
  const [half,depth]=size(l,false)
  // A shortened tube can also turn through 90 degrees. Allow either
  // orientation and the full search radius when rejecting distant lights.
  const range=(radius+1)*step+Math.max(l,.8)/2+cap
  const placed:[number,number,number,boolean?][]=[...extra],waiting:[number,number][]=[]
  for(let x=x0+w*.5;x<x1;x+=w)for(let z=z0+d*.5;z<z1;z+=d){
    if(lowered?.(x,z)||!open(x,z))continue
    if(hits(walls,x,z,half,depth,-.001))waiting.push([x,z])
    else placed.push([x,z,l])
  }
  for(const [x,z] of waiting){
    const close=walls.filter(b=>x+half+reach>b[0]&&x-half-reach<b[2]&&z+depth+reach>b[1]&&z-depth-reach<b[3])
    const nearby=placed.filter(q=>{
      const c=q[3]?deep:q[2]/2+cap,d=q[3]?q[2]/2+cap:deep
      return Math.abs(q[0]-x)<range+c+.16&&Math.abs(q[1]-z)<range+d+.5
    })
    const holds=(b:Box,u:number,v:number)=>u>b[0]&&u<b[2]&&v>b[1]&&v<b[3]
    const across=(u:number,v:number)=>close.some(b=>{
      if(holds(b,x,z)||Math.max(x,x+u)<=b[0]||Math.min(x,x+u)>=b[2]||Math.max(z,z+v)<=b[1]||Math.min(z,z+v)>=b[3])return false
      for(let t=.02;t<1;t+=.02)if(holds(b,x+u*t,z+v*t))return true
      return false
    })
    const fits=(gap:number,long=l,turned=false)=>{
      const [a,b]=size(long,turned)
      next: for(const i of offsets()){
        const u=(Math.floor(i/side)-radius)*step,v=(i%side-radius)*step
        if(hits(close,x+u,z+v,a,b,gap))continue
        for(const q of nearby){
          const c=q[3]?deep:q[2]/2+cap,d=q[3]?q[2]/2+cap:deep
          if(Math.abs(q[0]-x-u)<a+c+.16&&Math.abs(q[1]-z-v)<b+d+.5)continue next
        }
        if(across(u,v)||!open(x+u,z+v,long,turned))continue
        placed.push([x+u,z+v,long,turned])
        return true
      }
      return false
    }
    // A doorway too small for a full fixture gets a short one, turned if needed.
    fits(.08)||fits(.02)||fits(.02,.8)||fits(.02,.8,true)
  }
  for(const [x,z,long,turned] of placed)stripLight(r,x,z,long,turned?Math.PI/2:0,(lowered?.(x,z)?soffit:r.h)-flush)
}
