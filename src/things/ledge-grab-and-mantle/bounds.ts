import {Matrix4} from 'three'
import type {Physics,Bounds,Barrier} from '../../physics.ts'
import {extract,slab,type Profile} from '../traversal-markup/index.ts'
import type {TraversalService} from '../traversal-markup/service.ts'

import {caps,type Roof} from './caps.ts'
export function identity(r:Roof,level:number){
  if(r.coping)return 'coping/'+[r.x,r.z]
  return ['bounds',level,r.x,r.z,r.a,r.w,r.d,r.top,Number(!!r.coping)].join('/')
}
export function sides(r:Roof){
  return [0,1,2,3].map(i=>{
    const w=i%2?r.d:r.w,d=i%2?r.w:r.d
    const profile:Profile={version:1,owner:'bounds',model:'rectangle',part:'side-'+i,variant:'static',
      surface:'top',material:r.coping?'metal':'unknown',date:'2026-12-25',source:'bounds',floor:null,
      reason:'inferred from live Walker support',triangles:slab(-w/2,w/2,d/2,d,0)}
    const marks=extract(profile,'bounds').filter(m=>m.kind==='ledge')
    return {profile,marks,local:new Matrix4().makeRotationY(i*Math.PI/2)}
  })
}
// The legacy owner has no placement events. Keep only the approach
// neighbourhood and verify membership again on each committed interval.
export function rectangles(phys:Physics,marks:TraversalService){
  const active=new Map<string,{roof:Roof,release:()=>void,valid:()=>boolean}>()
  function sync(x:number,z:number,level:number){
    const near=new Map<string,{roof:Roof,source:Bounds,wall:Barrier}>()
    for(const source of phys.current?[phys.furniture]:[phys.walls,phys.outdoor]){
      if(!source)continue
      for(const b of source.grid.at(x,z)??[]){
        const roof=b.ledge?.coping?b.ledge:caps.get(b)?.roof
        if(!roof||b.breached)continue
        near.set(identity(roof,level),{roof,source,wall:b})
      }
    }
    for(const [key,h] of active)if(near.get(key)?.roof!==h.roof||!h.valid()){h.release();active.delete(key)}
    for(const [instance,{roof,source,wall}] of near){
      if(active.has(instance))continue
      const def=caps.get(wall)
      const valid=()=>identity(roof,level)===instance&&!wall.breached&&!!source.grid.at(x,z)?.includes(wall)&&
        (def?def.walls.every(b=>!b.breached&&source.grid.at(...b.a)?.includes(b)):wall.ledge===roof)&&
        (phys.current?phys.furniture===source:source===phys.walls||source===phys.outdoor)
      // Traversal already owns the park roof's four oriented sides.
      if(!valid())continue
      if(roof.coping){active.set(instance,{roof,valid,release:()=>{}});continue}
      const patches=sides(roof).filter((_,i)=>def?.sides.includes(i))
      const {release}=marks.bind({instance,owner:'bounds',variant:'static',revision:'bounds',level,
        pose:new Matrix4().makeRotationY(roof.a).setPosition(roof.x,roof.top,roof.z),
        parts:patches.map(p=>p.profile.part),patches})
      active.set(instance,{roof,release,valid})
    }
  }
  function clear(){for(const h of active.values())h.release();active.clear()}
  return {sync,clear,get:(id:string)=>active.get(id)}
}
