import type {Station} from './fronts.ts'
export const wash=(s:Station)=>s.kind==='sink'||s.kind==='shower'
export const sanitary=(s:Station)=>wash(s)||s.kind==='toilet'
export const available=(s:Station)=>!s.disposed&&s.state.power&&s.state.drain!==false&&!s.state.refill
type Wait={actor:string,time:number,valid:()=>boolean,grant:()=>void}
export function waiting(){
  const lines=new Map<Station,Wait[]>()
  const grants=new Map<Station,Wait>()
  function leave(s:Station,actor:string){
    const line=lines.get(s)?.filter(q=>q.actor!==actor)
    if(line?.length)lines.set(s,line)
    else lines.delete(s)
    if(grants.get(s)?.actor===actor)grants.delete(s)
  }
  return {leave,enter(s:Station,q:Wait){
    if(q.actor==='player'||!q.valid())return false
    const line=lines.get(s)??[]
    if(line.some(a=>a.actor===q.actor)||grants.get(s)?.actor===q.actor)return false
    lines.set(s,[...line,q].sort((a,b)=>a.time-b.time||a.actor.localeCompare(b.actor)))
    return true
  },blocked:(s:Station,id:string)=>grants.has(s)&&grants.get(s)?.actor!==id,
  tick(time:number,busy:(s:Station)=>boolean){
    for(const [s,q] of grants)if(s.disposed||!q.valid()||time-q.time>=10000)grants.delete(s)
    for(const [s,line] of lines){
      if(s.disposed){lines.delete(s);continue}
      if(busy(s)||!available(s)||grants.has(s))continue
      while(line.length){
        const q=line.shift()!
        if(!q.valid())continue
        grants.set(s,{...q,time})
        q.grant()
        break
      }
      if(!line.length)lines.delete(s)
    }
  }}
}

import {SkinnedMesh} from 'three'
import type {Person} from '../../people.ts'
// Work on private vertices only while a body is dirty. Release the copy
// when clean, so the cached outfit and other instances never change.
export function stains(person:Person){
  let previous=-1
  const restore:(()=>void)[]=[]
  return (mask:number)=>{
    if(mask===previous)return
    for(const off of restore.splice(0))off()
    previous=mask
    if(!mask)return
    person.model?.traverse(mesh=>{
      if(!(mesh instanceof SkinnedMesh))return
      const original=mesh.geometry
      if(!original.hasAttribute('color'))return
      const copy=original.clone(),color=copy.getAttribute('color'),skin=copy.getAttribute('skinIndex')
      mesh.geometry=copy
      restore.push(()=>{if(mesh.geometry===copy)mesh.geometry=original;copy.dispose()})
      const regions=mesh.skeleton.bones.map(b=>b===person.bones.HandL?1:b===person.bones.HandR?2:
        /Foot|Shin|Thigh/.test(b.name)?8:/Head|Spine|Chest|Hips/.test(b.name)?4:0)
      const pos=copy.getAttribute('position')
      for(let i=0;i<color.count;i++){
        if(!(mask&regions[skin.getX(i)]))continue
        const smudge=.45+.24*Math.sin(pos.getX(i)*75)*Math.cos(pos.getY(i)*57)
        color.setXYZ(i,color.getX(i)*smudge,color.getY(i)*smudge*.73,color.getZ(i)*smudge*.46)
      }
    })
  }
}
