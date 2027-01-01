// One draw holds at most 4,096 copies and its buffers grow by 256.
export const limit=4096,increment=256
export function capacity(count:number){
  const rest=count%limit
  return count-rest+Math.ceil(rest/increment)*increment
}
export const segments=(count:number)=>Math.ceil(count/limit)

export type Handle=Readonly<{slot:number,generation:number}>
// The live entries always fill the front of the table. Removing one moves
// the last entry into its place, and every change of occupant gets a new
// generation so that a handle kept from before no longer resolves.
export class Slots<K>{
  readonly ids:K[]=[]
  private readonly at=new Map<K,number>()
  private readonly generations:number[]=[]
  private serial=0
  get count(){return this.ids.length}
  find(id:K){return this.at.get(id)}
  add(id:K){
    if(this.at.has(id))throw Error('Duplicate slot')
    const slot=this.ids.push(id)-1
    this.at.set(id,slot);this.generations[slot]=++this.serial
    return slot
  }
  // Returns the slot to rewrite, or nothing if the last entry left.
  remove(id:K){
    const slot=this.at.get(id)
    if(slot===undefined)throw Error('Unknown slot')
    const last=this.ids.pop()!
    this.at.delete(id);this.generations[slot]=++this.serial
    if(last===id)return
    this.ids[slot]=last;this.at.set(last,slot)
    return slot
  }
  handle(slot:number):Handle{return {slot,generation:this.generations[slot]}}
  resolve({slot,generation}:Handle){return this.generations[slot]===generation?this.ids[slot]:undefined}
}
