/// <reference lib="es2024.arraybuffer" />
import {pits,excavate} from '../../excavation.ts'
import {qLocal} from '../../quantum-plan.ts'
import {unionLocal} from '../../union-plan.ts'
import * as T from 'three'
import type {Ground} from '../../height.ts'
import {Surfaces} from './index.ts'

const compileSurvey=Surfaces.prototype.compile
function discard(a:T.TypedArray){
  if(a.byteLength&&a.buffer instanceof ArrayBuffer)a.buffer.transfer?.(0)
}

// Travel, edits and streaming use precisely the same triangulation. A
// distant tile can pause between strips without exposing a partial mesh.
export function *buildTile(source:Ground,x:number,z:number,surfaces=source.surfaces):Generator<void,T.BufferGeometry>{
  const w=128,s=w+1
  const positions=new Float32Array(s*s*3),uv=new Float32Array(s*s*2),n=new Float32Array(s*s*3)
  // The unsplit grid fits in 16 bits. Only excavation and subdivision
  // need an index list that can change size after the first pass.
  const base=new T.Uint16BufferAttribute(w*w*6,1),indices=base.array
  const split:[number,number,number][]=[]
  let count=0
  const ground=surfaces?.base??source,cell=(u:number,v:number)=>ground.fine?.[Math.round(v*.5+ground.half)*ground.width+Math.round(u*.5+ground.half)]||1
  // Each survey height contributes to four normals. Keep the ungraded
  // samples at full precision until the differences reach the normal buffer.
  const raw=new Float64Array(s*s)
  for(let j=0;j<=w;j++)for(let i=0;i<=w;i++){
    if(!i&&j%4===0)yield
    const k=j*s+i,a=k*3,px=x+i*2,pz=z+j*2
    positions[a]=px;positions[a+1]=ground.at(px,pz);positions[a+2]=pz
    raw[k]=ground.raw(px,pz)
    uv[k*2]=i/w;uv[k*2+1]=1-j/w
    if(j<w&&i<w){
      // Keep the earth out of the two open stairs and the marketplace light well.
      if(px>-326&&px< -210&&pz>-255&&pz< -131){
        const [u,v]=unionLocal(px+1,pz+1)
        if((u>-32.1&&u< -4.91&&v>-12.643&&v<9.933)||(u>-84.61&&u< -76.196&&v>-16.759&&v<-.268))continue
      }
      if(px>-238&&px< -122&&pz>-179&&pz< -94){
        const [u,v]=qLocal(px+1,pz+1)
        if(u>-44&&u<-23.6&&v>-30&&v< -16.8||u>-17.5&&u<27.278&&v>-29.715&&v< -6.91)continue
      }
      if(cell(px,pz)>1){split.push([i,j,k]);continue}
      indices[count++]=k;indices[count++]=k+s;indices[count++]=k+1
      indices[count++]=k+1;indices[count++]=k+s;indices[count++]=k+s+1
    }
  }
  for(let j=0;j<=w;j++)for(let i=0;i<=w;i++){
    const k=j*s+i,a=k*3,px=x+i*2,pz=z+j*2
    n[a]=(i?raw[k-1]:ground.raw(px-2,pz))-(i<w?raw[k+1]:ground.raw(px+2,pz))
    n[a+1]=4
    n[a+2]=(j?raw[k-s]:ground.raw(px,pz-2))-(j<w?raw[k+s]:ground.raw(px,pz+2))
  }
  discard(raw)
  const dig=pits.some(p=>p.x<x+256&&p.u>x&&p.z<z+256&&p.v>z)
  const index=dig||split.length?Array.from(indices.subarray(0,count)):[]
  let [coords,normals,map]=dig?excavate(positions,n,uv,index,2):[positions,n,uv]
  if(split.length){
    const pos:number[]=[],nor:number[]=[],tex:number[]=[],first=coords.length/3
    let batch=0
    for(const [i,j,k] of split){
      if(batch++%8===0)yield
      const px=x+i*2,pz=z+j*2,c=cell(px,pz),start=first+pos.length/3,q=c+1
      // Along an edge shared with a coarser cell, keep to that cell's facets.
      const edge=(a:number,b:number,near:number,along:boolean)=>{
        const m=Math.min(c,near),t=(along?a:b)/c*m,e=Math.min(m-1,Math.floor(t)),h=(s:number)=>along?ground.at(px+2*s/m,pz+2*b/c):ground.at(px+2*a/c,pz+2*s/m)
        return h(e)+(h(e+1)-h(e))*(t-e)
      }
      for(let b=0;b<=c;b++)for(let a=0;a<=c;a++){
        const u=px+2*a/c,v=pz+2*b/c,s1=a/c,t1=b/c
        const y=b===0||b===c?edge(a,b,cell(px,pz+(b?2:-2)),true):a===0||a===c?edge(a,b,cell(px+(a?2:-2),pz),false):ground.at(u,v)
        pos.push(u,y,v);tex.push((i+s1)/w,1-(j+t1)/w)
        const lift=(u:number,v:number)=>ground.at(u,v)-ground.raw(u,v)
        const dx=(lift(u-.05,v)-lift(u+.05,v))*40,dz=(lift(u,v-.05)-lift(u,v+.05))*40
        for(let d=0;d<3;d++){
          const origin=k*3+d,offset=s*3
          const normal=s1+t1<=1?n[origin]*(1-s1-t1)+s1*n[origin+3]+t1*n[origin+offset]:
            n[origin+offset+3]*(s1+t1-1)+(1-t1)*n[origin+3]+(1-s1)*n[origin+offset]
          nor.push(normal+(d===0?dx:d===1?0:dz))
        }
        if(a<c&&b<c){
          const o=start+b*q+a
          index.push(o,o+q,o+1,o+1,o+q,o+q+1)
        }
      }
    }
    const join=(a:Float32Array,b:number[])=>{
      const out=new Float32Array(a.length+b.length)
      out.set(a);out.set(b,a.length)
      discard(a)
      return out
    }
    coords=join(coords,pos);normals=join(normals,nor);map=join(map,tex)
  }
  if(coords!==positions)discard(positions)
  if(normals!==n)discard(n)
  if(map!==uv)discard(uv)
  const g=new T.BufferGeometry()
  if(dig||split.length)g.setIndex(index)
  else g.setIndex(count===base.count?base:new T.Uint16BufferAttribute(indices.subarray(0,count),1))
  if(g.index!==base)discard(indices)
  g.setAttribute('position',new T.BufferAttribute(coords,3))
  g.setAttribute('uv',new T.BufferAttribute(map,2))
  g.setAttribute('normal',new T.BufferAttribute(normals,3));g.normalizeNormals()
  const surface=new T.Uint8BufferAttribute(coords.length/3,1)
  g.setAttribute('surface',surface)
  const original=g.index!,compile=surfaces?.compile
  let tile:T.BufferGeometry|undefined
  try{
    tile=surfaces&&compile===compileSurvey
      ?yield* surfaces.compileSteps(g,x,z)
      :compile?.call(surfaces,g,x,z)??g
  }finally{
    // A failed or superseded survey never hands its private grid to a mesh.
    if(!tile)g.dispose()
  }
  // The survey replaces this private grid in full. Other compilers can
  // retain the input, as can every reader of a published or retired tile.
  if(compile===compileSurvey&&tile.index!==original){
    discard(original.array);discard(surface.array)
    discard(coords);discard(normals);discard(map)
  }
  return tile
}
