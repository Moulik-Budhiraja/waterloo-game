// A 500 m square plus its eight neighbours contains the complete local circle.
// Index observations before classifying anything, never insert an estimate.
import {compare} from '../placement-data/records.mjs'
import {choose,era,residential} from './classify.mjs'
const axis=n=>Math.floor(n/500)
const bucket=([x,z])=>[axis(x),axis(z)]
const append=(map,k,v)=>{
 let list=map.get(k)
 if(!list)map.set(k,list=[])
 list.push(v)
}
const key=(city,field,form)=>city+'/'+field+'/'+form
export function comparables(rows){
 const cells=new Map(),index=new Map()
 for(const row of rows){
  const d={...row,era:era(row.year)}
  append(cells,bucket(d.anchor).join(),d)
  for(const field of ['type','era','storeys','unitCount','roof','cladding']){
   if(d[field]==null||d.basis?.[field]?.confidence==='inferred')continue
   const group=field==='era'||field==='type'?'*':d.type
   if(!group)continue
   append(index,key(d.city,field,group),d)
   if(field==='type')append(index,key(d.city,field,d.type),d)
   if(field==='roof'||field==='cladding'){
    if(d.style&&d.basis?.style?.confidence!=='inferred')append(index,key(d.city,field,'style/'+d.style),d)
    append(index,key(d.city,field,d.type+'/'+d.era),d)
   }
  }
 }
 for(const list of index.values())list.sort((a,b)=>a.area-b.area||compare(a.id,b.id))
 return r=>{
  const [x,z]=bucket(r.anchor),local=[]
  for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
   for(const d of cells.get(i+','+j)??[]){
    if(d.city===r.city&&Math.hypot(d.anchor[0]-r.anchor[0],d.anchor[1]-r.anchor[1])<=500)local.push(d)
   }
  }
  // Restrict remote search by area only after the entire local tier is
  // exhausted. Never truncate an equal-distance tie.
  const remote=(field,form,test)=>{
   const list=index.get(key(r.city,field,form))??[]
   let lo=0,hi=list.length
   while(lo<hi){
    const mid=(lo+hi)>>1
    if(list[mid].area<r.area)lo=mid+1
    else hi=mid
   }
   let left=lo-1,right=lo,limit=Infinity
   const result=[]
   while(left>=0||right<list.length){
    const a=left>=0?r.area-list[left].area:Infinity,b=right<list.length?list[right].area-r.area:Infinity
    if(Math.min(a,b)>limit)break
    const d=a<=b?list[left--]:list[right++]
    if(d.id===r.id||r.aliases?.includes(d.id)||d.aliases?.includes(r.id)||r.group&&r.group===d.group||r.reviewGroup&&r.reviewGroup===d.reviewGroup||!test(d))continue
    result.push(d)
    if(result.length===7)limit=Math.min(a,b)
   }
   return result
  }
  const cache={}
  function candidates(field){
   if(cache[field])return cache[field]
   const near=local.filter(d=>d[field]!=null)
   const pick=choose(r,field,near)
   if(pick){
    const selected=new Set(pick.donors)
    return cache[field]=near.filter(d=>selected.has(d.id))
   }
   const any=()=>true
   if(field==='type')return (r.allowed??['*']).flatMap(form=>remote(field,form,d=>!r.land||r.land===d.land))
   if(field==='era'){
    if(residential(r.type))return []
    const dated=(index.get(key(r.city,'era','*'))??[]).filter(d=>d.id!==r.id&&
     !r.aliases?.includes(d.id)&&!d.aliases?.includes(r.id)&&(!r.group||r.group!==d.group)&&
     (!r.reviewGroup||r.reviewGroup!==d.reviewGroup)&&(!r.periods||r.periods.includes(d.era)))
    dated.sort((a,b)=>a.year-b.year||compare(a.id,b.id))
    return dated.length?[dated[(dated.length-1)>>1]]:[]
   }
   if(field==='roof'||field==='cladding'){
    if(r.style){
     const style=remote(field,'style/'+r.style,any)
     if(style.length)return style
    }
    const sameEra=remote(field,r.type+'/'+r.era,any)
    if(sameEra.length)return sameEra
   }
   return remote(field,r.type,any)
  }
  return {cityMedian:true,...Object.fromEntries(['type','era','storeys','unitCount','roof','cladding'].map(f=>[f,()=>candidates(f)]))}
 }
}
