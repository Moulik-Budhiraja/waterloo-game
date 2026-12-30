import type {Vec} from './models.ts'

// Sweep an upright walking cylinder between the landing and seat in passage
// coordinates. Expand each obstacle by the support radius and standing height.
export type Barrier={min:Vec,max:Vec}
export function clearPassage(from:Vec,to:Vec,barriers:Barrier[],radius=.33,height=1.79){
  if(![...from,...to,radius,height].every(Number.isFinite)||radius<=0||height<=0)return false
  return !barriers.some(({min,max})=>{
    let start=0,end=1
    for(let i=0;i<3;i++){
      const lo=min[i]-(i===1?height+.13:radius),hi=max[i]+(i===1?-.13:radius)
      const delta=to[i]-from[i]
      if(!delta){
        if(from[i]<lo||from[i]>hi)return false
      }else{
        const a=(lo-from[i])/delta,b=(hi-from[i])/delta
        start=Math.max(start,Math.min(a,b));end=Math.min(end,Math.max(a,b))
        if(start>end)return false
      }
    }
    return true
  })
}
