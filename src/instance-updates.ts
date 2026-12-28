import type {InstancedBufferAttribute} from 'three'

// Repaint all occupied rows, even if another view consumed the previous
// update. A larger pending upload can still belong to the next pass.
export function publishInstances(a:InstancedBufferAttribute,count:number){
  if(!count)return
  const end=count*a.itemSize,pending=a.updateRanges[0]
  if(pending){
    pending.count=Math.max(pending.start+pending.count,end)
    pending.start=0
  }else a.addUpdateRange(0,end)
  a.needsUpdate=true
}
