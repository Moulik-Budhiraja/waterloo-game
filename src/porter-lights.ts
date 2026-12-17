import {stripLight} from './measured.ts'
import type {Batch} from './mesh.ts'
import type {Room} from './room.ts'

// The shared strip centres its housing 41 mm above the given height. The
// housing is 87 mm tall, so this puts its top on the ceiling panels.
export const flush=.041+.087/2
// What the housing adds to the tube at each end, and half its depth.
const cap=.021,deep=.051
type Box=[number,number,number,number]

// Footprints of every box that reaches into the given height band.
function solids(m:Batch,low:number,high:number){
  const found:Box[]=[],{positions:p,kinds}=m
  for(let i=0;i+24<=kinds.length;){
    // A box starts with one upright face. Skip anything else cheaply.
    const k=i*3
    if(p[k]!==p[k+9]||p[k+2]!==p[k+11]||p[k+3]!==p[k+6]||p[k+5]!==p[k+8]||p[k+10]<=low||p[k+1]>=high){i++;continue}
    const b:Box=[1e9,1e9,-1e9,-1e9],corners=new Set<string>()
    let y0=1e9,y1=-1e9,j=i
    for(;j<i+24&&kinds[j]===kinds[i]&&corners.size<9;j++){
      const x=p[j*3],y=p[j*3+1],z=p[j*3+2]
      corners.add(x.toFixed(4)+' '+y.toFixed(4)+' '+z.toFixed(4))
      b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],z);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],z)
      y0=Math.min(y0,y);y1=Math.max(y1,y)
    }
    if(j<i+24||corners.size!==8){i++;continue}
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
  const hit=(x:number,z:number,gap:number,from=walls,long=l,turned=false)=>{
    const [u,v]=size(long,turned)
    return from.filter(b=>x+u+gap>b[0]&&x-u-gap<b[2]&&z+v+gap>b[1]&&z-v-gap<b[3])
  }
  const open=(x:number,z:number,long=l,turned=false)=>r.inside(x,z,.55)&&[-.5,-.25,0,.25,.5].every(t=>{
    const X=turned?x:x+long*t,Z=turned?z+long*t:z
    return !skip(X,Z)&&(Math.abs(t)<.5||r.inside(X,Z,.16))
  })
  const offsets:[number,number][]=[]
  for(let i=-32;i<=32;i++)for(let j=-32;j<=32;j++)offsets.push([i*.05,j*.05])
  // Sliding along the tube keeps the row straight, so prefer that.
  const cost=([u,v]:[number,number])=>Math.hypot(u,v*1.6)
  offsets.sort((a,b)=>cost(a)-cost(b))
  const placed:[number,number,number,boolean?][]=[...extra],waiting:[number,number][]=[]
  for(let x=x0+w*.5;x<x1;x+=w)for(let z=z0+d*.5;z<z1;z+=d){
    if(lowered?.(x,z)||!open(x,z))continue
    if(hit(x,z,-.001).length)waiting.push([x,z])
    else placed.push([x,z,l])
  }
  for(const [x,z] of waiting){
    const close=hit(x,z,reach)
    const holds=(b:Box,u:number,v:number)=>u>b[0]&&u<b[2]&&v>b[1]&&v<b[3]
    const across=(u:number,v:number)=>close.some(b=>{
      if(holds(b,x,z))return false
      for(let t=.02;t<1;t+=.02)if(holds(b,x+u*t,z+v*t))return true
      return false
    })
    const fits=(gap:number,long=l,turned=false)=>{
      const [a,b]=size(long,turned)
      const spot=offsets.find(([u,v])=>!hit(x+u,z+v,gap,close,long,turned).length&&open(x+u,z+v,long,turned)&&!across(u,v)&&
        !placed.some(q=>{
          const [c,d]=size(q[2],!!q[3])
          return Math.abs(q[0]-x-u)<a+c+.16&&Math.abs(q[1]-z-v)<b+d+.5
        }))
      return spot&&placed.push([x+spot[0],z+spot[1],long,turned])
    }
    // A doorway too small for a full fixture gets a short one, turned if needed.
    fits(.08)||fits(.02)||fits(.02,.8)||fits(.02,.8,true)
  }
  for(const [x,z,long,turned] of placed)stripLight(r,x,z,long,turned?Math.PI/2:0,(lowered?.(x,z)?soffit:r.h)-flush)
}
