import {cycle,green,movements,walks,red,yellow,type Group} from './plan.ts'

export type Phase={
 instant:number,group:Group,start:number,held:boolean,recall:boolean,
 serving:string[],calls:Record<string,string>
}
export const other=(g:Group):Group=>g===0?1:0
export const span=(g:Group)=>green[g]+yellow+red
export function select(p:Phase){
 p.serving=walks.filter(id=>movements.get(id)===p.group&&
   (p.recall&&!p.group||Object.values(p.calls).includes(id)))
 for(const [k,id] of Object.entries(p.calls))if(p.serving.includes(id))delete p.calls[k]
}
export function initial(instant:number,elapsed:number,recall=true):Phase{
 if(!Number.isSafeInteger(instant)||!Number.isSafeInteger(elapsed)||elapsed<0)throw RangeError('Invalid anchor')
 const progress=elapsed%cycle,group=progress>=span(0)?1:0
 const p:Phase={instant,group,start:instant-progress+group*span(0),held:false,recall,serving:[],calls:{}}
 select(p)
 return p
}
// The clock supplies a detached draft. A stalled body can postpone the next
// onset indefinitely. Never subtract that delay from the following green.
export function advance(p:Phase,to:number,occupied:Iterable<string>){
 if(!Number.isSafeInteger(to)||to<p.instant)throw RangeError('Invalid interval')
 const locks=new Set(occupied)
 if(!locks.size&&!p.held&&!Object.keys(p.calls).length&&to-p.instant>=cycle){
  const rounds=Math.floor((to-p.instant)/cycle)
  p.start+=rounds*cycle
  p.instant+=rounds*cycle
  select(p)
 }
 while(to>=p.start+span(p.group)){
  const next=other(p.group)
  if([...locks].some(id=>movements.get(id)!==next)){
   p.held=true
   break
  }
  p.start=p.held?p.instant:p.start+span(p.group)
  p.held=false;p.group=next
  select(p)
  if(!locks.size&&!Object.keys(p.calls).length&&to-p.start>=cycle){
   p.start+=Math.floor((to-p.start)/cycle)*cycle
   select(p)
  }
 }
 p.instant=to
}
export function colour(p:Phase,g:Group){
 const t=p.instant-p.start
 if(p.held||g!==p.group||t>=green[g]+yellow)return 'red'
 return t<green[g]?'green':'amber'
}
export function amber(gap:number,speed:number,remaining:number){
 return Number.isFinite(speed)&&speed>0&&Number.isFinite(gap)&&Number.isFinite(remaining)&&
  Math.max(0,gap)<speed**2/7.62+1.1&&Math.max(0,gap)+.59<Math.max(0,remaining-.084)*speed
}
