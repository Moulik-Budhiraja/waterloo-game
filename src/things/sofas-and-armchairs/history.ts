import type {Frame} from './index.ts'
import {records} from './generated.ts'
import type {Joint} from './motion.ts'

export type Mark={part:string,x:number,z:number,radius:number,burn:boolean,inferred:boolean}
export type History={cover?:import("./fabric.ts").Cover,frame:Frame,joint:Joint,marks:Mark[],serial:number,last:string,revision:Record<string,number>}
export type Receipt={serial:number,part:string,kind:'tea'|'heat'|'clean'|'replace',amount:number,x?:number,z?:number,authorized?:boolean}
export function blank(frame:Frame):History{
 return {frame,joint:{stroke:0,goal:0},marks:[],serial:0,last:'',revision:{}}
}
export function accepts(data:unknown){
 if(!Array.isArray(data))return false
 const seen=new Set<string>()
 return data.every(row=>{
  if(!Array.isArray(row)||row.length!==2||typeof row[0]!=='string'||!row[0]||seen.has(row[0]))return false
  seen.add(row[0])
  const r:History=row[1]
  if(!r?.joint||!Object.hasOwn(records,r.frame)||!Number.isSafeInteger(r.serial)||r.serial<0||typeof r.last!=='string'||!r.revision)return false
  if(r.cover&&![r.cover.recipe,r.cover.colour,r.cover.wear].every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(i?23:24)))return false
  const max=r.frame==='futon'?800:r.frame==='recliner'?1140:0
  return Number.isInteger(r.joint.stroke)&&r.joint.stroke>=0&&r.joint.stroke<=max&&[0,r.frame==='futon'?800:0].includes(r.joint.goal)&&
   Object.entries(r.revision).every(([k,n])=>Object.hasOwn(records[r.frame].parts,k)&&Number.isSafeInteger(n)&&n>=0)&&
   Array.isArray(r.marks)&&r.marks.every(m=>m&&Object.hasOwn(records[r.frame].parts,m.part)&&Number.isFinite(m.x)&&Math.abs(m.x)<=2500&&
    Number.isFinite(m.z)&&Math.abs(m.z)<=2000&&typeof m.burn==='boolean'&&(m.burn?m.radius===30:[25,60,110].includes(m.radius)))
 })
}
// Discs are compact runs of 5 mm cells, sampled in the uncompressed panel frame.
export function mark(r:History,q:Receipt,confirm:()=>boolean){
 const terms=JSON.stringify(q)
 if(q.serial===r.serial)return terms===r.last
 if(!['tea','heat','clean','replace'].includes(q.kind)||q.serial!==r.serial+1||!Number.isSafeInteger(q.amount)||q.amount<0||!Object.hasOwn(records[r.frame].parts,q.part))return false
 const [slot,cx,,cz,w,,d]=(records[r.frame].parts as unknown as Record<string,readonly [string,...number[]]>)[q.part]
 const x=q.x??cx,z=q.z??cz
 if(slot!=='upholstery'||!(Math.abs(x-cx)<=w/2&&Math.abs(z-cz)<=d/2))return false
 const burn=q.kind==='heat',replace=q.kind==='replace'
 if((replace||q.kind==='clean')&&!q.authorized||!confirm())return false
 if(replace||q.kind==='clean'){
  r.marks=r.marks.filter(m=>m.part!==q.part||!replace&&m.burn)
  if(replace)r.revision[q.part]=(r.revision[q.part]??0)+1
 }else if(q.amount){
  const radius=burn?30:q.amount<50?25:q.amount<200?60:110
  r.marks.push({part:q.part,x,z,radius,burn,inferred:q.x===undefined||q.z===undefined})
 }
 r.last=terms;r.serial=q.serial
 return true
}
