import {InstancedBufferAttribute,type BufferAttribute,type InterleavedBufferAttribute} from 'three'

// A camera can miss a refresh that another renderer has already consumed.
// Include all occupied slots and preserve any larger update still pending.
// The caller owns the version change, which can precede the final count.
export function instanceRows(a:BufferAttribute|InterleavedBufferAttribute,count:number){
  if(!(a instanceof InstancedBufferAttribute)||count===0)return
  const end=count*a.itemSize,pending=a.updateRanges[0]
  if(pending){
    pending.count=Math.max(pending.start+pending.count,end)
    pending.start=0
  }else a.addUpdateRange(0,end)
}
