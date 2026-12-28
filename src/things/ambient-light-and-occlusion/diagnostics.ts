import {Vector3} from 'three'
import {hierarchy,type Face} from './trace.ts'
import {legacyFilm,probeRay,type Cast} from './probe.ts'
import type {RGB} from './index.ts'

export function controls(){
  const black:RGB=[0,0,0],blue:RGB=[0,0,1],red:RGB=[1,0,0],constant:RGB=[.25,.5,1]
  const origin=new Vector3(),forward=new Vector3(0,0,1)
  const edges=[]
  for(const roughness of [0,.11,.33,1]){
    let error=0,count=0,level=0
    for(let i=0;i<3;i++)for(const a of [-1,1])for(const b of [-1,1])for(const d of [-1e-6,1e-6]){
      const ray=new Vector3().setComponent(i,a*(1+d)).setComponent((i+1)%3,b).normalize()
      const q=probeRay(origin,ray,roughness,{sky:()=>constant,light:()=>{throw Error('Unexpected hit')}})
      level=q.level
      error=Math.max(error,...q.rgb.map((v,j)=>Math.abs(v-constant[j])))
      count++
    }
    edges.push({roughness,level,count,error})
  }
  const wall:Face={a:new Vector3(-8,-8,4),b:new Vector3(8,-8,4),c:new Vector3(0,8,4),
    part:'wall',colour:red,transmission:0,primitive:0}
  const revisions=[0,1,2,3,4].map((revision,i)=>{
    const tree=hierarchy(i===1?[]:[wall])
    const cast:Cast=(p,d,min,limit)=>{
      const h=tree.first(p,d,limit,min)
      return h&&{...h.face,distance:h.distance,normal:new Vector3(0,0,-1),code:0}
    }
    const x=i===3?-.001:i===4?.001:0
    return {revision,x,...probeRay(new Vector3(x,0,0),forward,0,{cast,sky:()=>blue,
      light:h=>({environment:h.colour,emitter:black})})}
  })
  const coating=[[0,1,0],[1,1,0],[1,0,1]].map(([exposure,paving,street])=>{
    const film=legacyFilm(1,exposure,paving,street)
    return {film,response:.25*(1-film)+.75*film}
  })
  return {edges,revisions,coating}
}

// Keep measured durations in ambientQA. Replay compares the lighting state
// produced by the worker, including failures and outstanding work.
export function replayState<T extends {cost:number,stages:object,started:number}>(state:T){
  const {cost,stages,started,...value}=state
  return value
}
