import {area,rect,subtract,type Bill,type Solid} from './plan.ts'
import type {Changes} from './changes.ts'
import type {Part} from './fit.ts'
import type {Vector3} from 'three'

// The fitter keeps closed convex shapes for physics and repair. The renderer
// needs neither face of a shared interface. Recompute after any removal, using
// rest coordinates within a single rigid link. Never pair across a moving joint.
export function internalFaces(parts:Part[]){
 const faces=new Map<string,Vector3[]>(),hidden=new Set<Vector3[]>()
 const point=(v:Vector3)=>v.toArray().map(x=>Math.round(x*1e6)).join(',')
 for(const p of parts)for(const face of p.rest??p.hull){
  const key=(p.link??'')+'|'+face.map(point).sort().join('|')
  const other=faces.get(key)
  if(!other){faces.set(key,face);continue}
  const normal=(f:Vector3[])=>f[1].clone().sub(f[0]).cross(f[2].clone().sub(f[0]))
  if(normal(face).dot(normal(other))<0){
   hidden.add(face);hidden.add(other);faces.delete(key)
  }
 }
 return hidden
}

// Combine only undamaged rectangular colour ranges. Keep the L0 id table,
// physics, socket and hit representation independent of this render proxy.
export function compact(b:Bill,state:Changes){
 const touched=[...state.removed,...Object.keys(state.conditions)]
 const rails=new Set(b.trim.filter(r=>!touched.some(k=>k.startsWith(r.id+'@'))).map(r=>r.id))
 let solids=b.solids
 function replace(match:(x:Solid)=>boolean,regions:Solid['polygon'][]){
  const targets=solids.filter(s=>match(s)&&!state.removed.includes(s.id))
  if(!targets.length||targets.some(s=>touched.includes(s.id)))return
  const sum=(q:Solid['polygon'][])=>q.reduce((s,p)=>s+area(p),0)
  if(Math.abs(sum(targets.map(x=>x.polygon))-sum(regions))>1e-4)return
  solids=solids.filter(s=>!match(s)).concat(regions.map(polygon=>({...targets[0],polygon})))
 }
 const {length,height,outline,holes,transition}=b.p
 if(!holes.length&&!transition&&outline.length===4){
  const q=outline.map(([x,y]):[number,number]=>[1000*x,1000*y])
  if(q.every(([x,y],i)=>x===q[(i+1)%4][0]||y===q[(i+1)%4][1])){
   if(area(q)<0)q.reverse()
   replace(s=>s.id.startsWith('floor/'),[q])
   replace(s=>s.id.startsWith('ceiling/'),[q])
  }
 }
 for(const side of ['1/','-1/']){
  const match=(s:Solid)=>s.id.startsWith(side)&&s.id.endsWith('/face')
  const initial=rect(-length*500,0,length*1000,height*1000)
  const removed=solids.filter(s=>match(s)&&state.removed.includes(s.id)).map(s=>s.polygon)
  const pieces=b.cuts.concat(removed).reduce((list,q)=>list.flatMap(p=>subtract(p,q)),[initial])
  replace(match,pieces)
 }
 return {bill:{...b,solids},rails}
}
