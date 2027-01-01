type Backend=Pick<Storage,'getItem'|'setItem'>
// Enough for a few separate accidents. A guard that rejects every load must
// not fill storage with copies, so after these the record stays protected.
const copies=3

// Keep the exact bytes of an unreadable record under a key of their own.
// Only then may its owner start again. Throws when there is no room.
export function keepAside(store:Backend,key:string,raw:string){
  for(let n=1;n<=copies;n++){
    const slot=`waterloo.damaged.${n}.${key}`,kept=store.getItem(slot)
    if(kept===raw)return true
    if(kept!==null)continue
    store.setItem(slot,raw)
    return true
  }
  return false
}
