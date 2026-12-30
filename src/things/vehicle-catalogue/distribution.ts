import {classes,matrices,evidence,pools,type Pool} from './registrations.ts'
import {fuels,type Planned} from './production.ts'
import {fraction,add,scale,type Share} from './exact.ts'

type Interval={band:number,first:number,last:number,mass:Share}
export type Distribution=Record<Pool,{share:Share,bands:Interval[]}>
export function empty():Distribution{
  return Object.fromEntries(pools.map(key=>[key,{share:fraction(0),bands:[] as Interval[]}])) as Distribution
}
const levels=[
  (r:Planned)=>r.segment,
  (r:Planned)=>r.make+'/'+r.token,
  (r:Planned)=>String(r.start),
  (r:Planned)=>r.body,
  (r:Planned)=>r.grade
]
function split(rows:Planned[],mass:Share,modern:boolean,emit:(r:Planned,m:Share)=>void,depth=0){
  if(depth===levels.length){
    if(rows.length!==1)throw Error('vehicle-catalogue duplicate '+rows[0].id)
    return emit(rows[0],mass)
  }
  const groups=new Map<string,Planned[]>()
  for(const row of rows){
    const key=levels[depth](row)
    if(!groups.has(key))groups.set(key,[])
    groups.get(key)!.push(row)
  }
  const weight=([r]:Planned[])=>depth===0?r.tickets:depth===1&&modern?r.modern:1
  const total=[...groups.values()].reduce((n,g)=>n+weight(g),0)
  for(const g of groups.values())split(g,scale(mass,weight(g),total),modern,emit,depth+1)
}
export function allocate(rows:Planned[]){
  const result=new Map(rows.map(r=>[r.id,empty()]))
  if(result.size!==rows.length)throw Error('vehicle-catalogue duplicate id')
  const eligible=rows.filter(r=>!r.donor&&(r.grossKg??0)<=4536)
  for(const pool of pools){
    const matrix=matrices[pool],total=matrix.flat().reduce((a,b)=>a+b)
    if(!Number.isSafeInteger(total)||total<=0)throw Error('vehicle-catalogue '+pool+' total')
    matrix.forEach((cells,i)=>cells.forEach((count,j)=>{
      if(!Number.isSafeInteger(count)||count<0)throw Error('vehicle-catalogue '+pool+' count')
      if(!count)return
      const fuel=Object.values(fuels)[j],category=classes[i]
      const cell=eligible.filter(r=>r.class===category&&r.fuel===fuel)
      const age=i<2?evidence.ages.passenger:evidence.ages.commercial
      const bands=(pool==='stock'?[[0,2007,age[0]],[2008,2018,age[1]],[2019,2026,age[2]]]:[[2026,2026,1]])
        .map(([lo,hi,w])=>({lo,hi,w,group:cell.filter(r=>r.first<=hi&&r.last>=lo)})).filter(b=>b.group.length)
      if(!bands.length)throw Error(['vehicle-catalogue',pool,category,fuel,count,'missing'].join(' '))
      const sum=bands.reduce((n,b)=>n+b.w,0)
      for(const {lo,hi,w,group} of bands){
        split(group,scale(fraction(count,total),w,sum),lo>=2019,(row,mass)=>{
          const d=result.get(row.id)![pool]
          d.share=add(d.share,mass)
          d.bands.push({band:lo,first:Math.max(lo,row.first),last:Math.min(hi,row.last),mass})
        })
      }
    }))
  }
  return result
}
