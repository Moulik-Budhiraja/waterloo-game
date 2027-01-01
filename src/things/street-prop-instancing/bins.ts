import type {Box3} from 'three'

// Each 256 m page divides into 8 by 8 bins of 32 m.
export const span=32
export function bin(v:number){
  const page=Math.floor(v/256),cell=Math.floor((v-page*256)/span)
  if(!Number.isSafeInteger(page*8+cell))throw RangeError('Invalid position')
  return {page,cell}
}
const index=(v:number)=>{const {page,cell}=bin(v);return page*8+cell}

// Bounds are closed, so a member that only touches an edge is in both bins.
export class Bins<T extends {box:Box3}>{
  private cells=new Map<string,Set<T>>()
  get size(){return this.cells.size}
  private *keys(x0:number,z0:number,x1:number,z1:number){
    for(let i=Math.ceil(x0/span)-1;i<=index(x1);i++)for(let j=Math.ceil(z0/span)-1;j<=index(z1);j++)yield i+'_'+j
  }
  add(item:T){
    const {min,max}=item.box,keys=[...this.keys(min.x,min.z,max.x,max.z)]
    for(const k of keys){
      const cell=this.cells.get(k)
      if(cell)cell.add(item)
      else this.cells.set(k,new Set([item]))
    }
    return ()=>{
      for(const k of keys){
        const cell=this.cells.get(k)
        if(cell?.delete(item)&&!cell.size)this.cells.delete(k)
      }
    }
  }
  query([x0,z0,x1,z1]:readonly number[]){
    const found=new Set<T>()
    for(const k of this.keys(x0,z0,x1,z1))for(const item of this.cells.get(k)??[]){
      const {min,max}=item.box
      if(min.x<=x1&&max.x>=x0&&min.z<=z1&&max.z>=z0)found.add(item)
    }
    return found
  }
}
