// Donor lists for a whole city. choose() ranks every observation against every
// gap, which is 10^10 comparisons here. These pools hold only the donors it would
// pick, so the decision and its tier are unchanged.
import {compare} from '../placement-data/records.mjs'
import {residential,floors} from './classify.mjs'

const axis=n=>Math.floor(n/500)
const push=(map,k,v)=>{const list=map.get(k);if(list)list.push(v);else map.set(k,[v])}
const fields=['type','era','storeys','unitCount','businessUnits','roof','cladding']
// Counts only compare between buildings with similar floor areas. Without this a
// tower gives a walk-up next door its 250 homes. Among recorded apartments the
// estimate is within a quarter of the count for 72% instead of 47%.
const stack=d=>d.area*(d.storeys??floors(d.eave,residential(d.type))??NaN)
export function similar(r,d){
  const [a,b]=[stack(r),stack(d)]
  return Math.max(a,b)<=1.25*Math.min(a,b)
}
// A permit for a whole site can sit on one small outline. Nobody lends or borrows
// homes that would each get under 25 m² of floor.
const roomy=(r,d)=>d.unitCount*25<=Math.min(stack(r),stack(d))
const counted=new Set(['unitCount','businessUnits']),light=new Set(['shed','garage','shelter'])
// Two readings of "comparable" that choose() leaves open. An institution's brick
// store says nothing about the finish of a garden shed.
export const suits=(r,f,d)=>(!counted.has(f)||similar(r,d))&&(f!=='unitCount'||roomy(r,d))&&(f!=='cladding'||!light.has(r.type)||!r.land||r.land===d.land)
export function comparables(rows){
  const near=new Map(),far=new Map(),dated=new Map()
  for(const d of rows)for(const f of fields){
    if(d[f]==null||d.basis?.[f]?.confidence==='inferred')continue
    const forms=['*',d.type]
    if(f==='roof'||f==='cladding'){forms.push(d.type+'/'+d.era);if(d.style)forms.push('style/'+d.style)}
    for(const form of f==='type'?['*']:forms){
      const k=d.city+'/'+f+'/'+form
      push(near,k+'/'+axis(d.anchor[0])+','+axis(d.anchor[1]),d)
      if(f!=='era'){
        push(far,k,d)
        if(d.neighbourhood)push(far,k+'/'+d.neighbourhood,d)
      }
    }
    if(f==='era')push(dated,d.city,d)
  }
  for(const list of far.values())list.sort((a,b)=>a.area-b.area||compare(a.id,b.id))
  for(const list of dated.values())list.sort((a,b)=>a.year-b.year||compare(a.id,b.id))
  return r=>{
    const [x,z]=r.anchor.map(axis)
    const allowed=(f,d)=>d.id!==r.id&&(!r.group||d.group!==r.group)&&(f!=='era'||!r.periods||r.periods.includes(d.era))&&
      (f!=='type'||!r.allowed||r.allowed.includes(d.type))&&(f!=='type'||!r.land||r.land===d.land)&&suits(r,f,d)
    function local(f,form,test=()=>true){
      const pool=[]
      for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++)for(const d of near.get(r.city+'/'+f+'/'+form+'/'+i+','+j)??[])
        if(Math.hypot(d.anchor[0]-r.anchor[0],d.anchor[1]-r.anchor[1])<=500&&allowed(f,d)&&test(d))pool.push(d)
      return best(pool)
    }
    // Keep every tie at the seventh place. choose() settles them.
    function best(pool){
      if(pool.length<=7)return pool
      const same=d=>!!r.neighbourhood&&d.neighbourhood===r.neighbourhood
      const key=d=>(same(d)?0:1e9)+Math.abs(d.area-r.area)
      const limit=pool.map(key).sort((a,b)=>a-b)[6]
      return pool.filter(d=>key(d)<=limit)
    }
    function closest(list=[],f){
      let hi=list.length,lo=0
      while(lo<hi){const mid=(lo+hi)>>1;if(list[mid].area<r.area)lo=mid+1;else hi=mid}
      let left=lo-1,right=lo,limit=Infinity
      const found=[]
      while(left>=0||right<list.length){
        const a=left>=0?r.area-list[left].area:Infinity,b=right<list.length?list[right].area-r.area:Infinity
        if(Math.min(a,b)>limit)break
        const d=a<=b?list[left--]:list[right++]
        if(!allowed(f,d))continue
        found.push(d)
        if(found.length===7)limit=Math.min(a,b)
      }
      return found
    }
    function remote(f,form){
      const k=r.city+'/'+f+'/'+form,home=r.neighbourhood?closest(far.get(k+'/'+r.neighbourhood),f):[]
      return home.length>=7?home:[...new Set([...home,...closest(far.get(k),f)])]
    }
    const first=(...tries)=>{for(const t of tries){const pool=t();if(pool.length)return pool}return []}
    const forms=f=>[...r.style?['style/'+r.style]:[],r.type+'/'+r.era,r.type]
    const pools={
      type:()=>first(()=>local('type','*'),()=>remote('type','*')),
      era:()=>first(()=>local('era',r.type,d=>!r.neighbourhood||d.neighbourhood===r.neighbourhood),
        ()=>residential(r.type)?[]:first(()=>local('era','*'),()=>{
          const list=(dated.get(r.city)??[]).filter(d=>allowed('era',d))
          return list.length?[list[(list.length-1)>>1]]:[]
        }))
    }
    for(const f of ['storeys','unitCount','businessUnits'])pools[f]=()=>first(()=>local(f,r.type),()=>remote(f,r.type))
    for(const f of ['roof','cladding'])pools[f]=()=>first(...forms(f).map(k=>()=>local(f,k)),...forms(f).map(k=>()=>remote(f,k)))
    return pools
  }
}
