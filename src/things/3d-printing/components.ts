import {forbidden} from '../crafting-system/catalogue.ts'
import type {Crafting} from '../crafting-system/index.ts'
import {supported} from './index.ts'
import {decode} from './venue.ts'

export type Component={
  product:string,route:string,size:readonly number[],stock:readonly string[],capability:'printing',level:number,
  lattice:0|1,socket?:readonly number[],use:string,seconds?:number,
  complete:(item:NonNullable<ReturnType<Crafting['product']>>)=>void
}
const allowed=new Set(['product','route','size','stock','capability','level','lattice','socket','use','seconds','complete'])
// Components refer to a registered, printable Crafting bill. There is no
// secondary recipe interpreter or arbitrary nested action graph here.
export function components(c:Crafting,bills:ReadonlyMap<string,{product:string}>){
  type Entry={revision:number,seconds?:number,complete:Component['complete']}
  const current=new Map<string,Entry>(),versions=new Map<string,Entry>()
  const key=(route:string,revision:number)=>JSON.stringify([route,revision])
  function registerPart(owner:string,revision:number,d:Component){
    const p=c.result(d.product),r=p?.routes.find(r=>JSON.stringify([d.product,r.id])===d.route)
    const socket=d.socket,old=current.get(d.route)
    if(owner!=='prototype-gadgets'||!Number.isSafeInteger(revision)||revision<1||old&&revision<=old.revision||
      versions.has(key(d.route,revision))||!p||forbidden(p)||!r?.machine||bills.get(d.route)?.product!==p.id||
      Object.keys(d).some(k=>!allowed.has(k))||typeof d.complete!=='function'||p.use!==d.use||
      d.capability!=='printing'||!r.needs.some(n=>n.capability===d.capability&&n.level===d.level)||
      JSON.stringify(p.def.size)!==JSON.stringify(d.size)||JSON.stringify(r.slots.map(s=>s.id))!==JSON.stringify(d.stock)||
      d.lattice!==Number(supported.has(p.id))||(d.lattice?(!socket||socket.length!==3||
        !socket.every((v,i)=>Number.isFinite(v)&&v>=0&&v<=p.def.size[i])):socket!==undefined)||
      d.seconds!==undefined&&(!Number.isInteger(d.seconds)||d.seconds<1||d.seconds>86400))throw Error('Invalid print component')
    const entry={revision,seconds:d.seconds,complete:d.complete}
    current.set(d.route,entry);versions.set(key(d.route,revision),entry)
    return ()=>{if(current.get(d.route)===entry)current.delete(d.route)}
  }
  function deliver(id:string){
    const item=c.product(id),history=item?.history,revision=decode(history?.drawing)?.part
    if(!item||!history||!revision)return
    const entry=versions.get(key(history.route,revision))
    if(entry)try{entry.complete(item)}catch(error){console.warn(error)}
  }
  return {registerPart,deliver,read:(route:string)=>current.get(route),dispose(){current.clear();versions.clear()}}
}
