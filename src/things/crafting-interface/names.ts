import type {Crafting,Preview} from '../crafting-system/index.ts'
import {literal} from '../localized-text-system/index.ts'
import {fixed,locale,nested} from '../localized-text-system/screen.ts'
import type {Residents} from '../resident-model/index.ts'
import {french,leads,partName,stockNames,terms,titles,verbs} from './french.ts'

// The English catalogue names stay the identifiers that routes, searches and saves use.
// These are the same names as the player reads them.
const word=(en:string,fr?:string)=>fr!==undefined&&locale()==='fr-CA'?literal(fr,'fr-CA'):literal(en,'en-CA')
const spaced=(id:string)=>id.replaceAll('-',' ')
export const productName=(c:Crafting,id:string)=>word(c.result(id)?.name??id,titles[id])
export const methodName=(c:Crafting,p:Preview)=>word(p.method,french(c,p).method)
export const stockName=(id:string,name:string)=>word(name,stockNames[id])
export const sourceName=(source:string)=>word(source,leads[source])
export const verbName=(verb:string)=>word(verb,verbs[verb])
/** What a finished object is used for. */
export const useName=(use:string)=>verbName(use[0].toUpperCase()+use.slice(1))
export const toolNames=(ids:readonly string[])=>word(ids.map(spaced).join(' + '),ids.map(id=>terms[id]??spaced(id)).join(' + '))
/** One part of a route, or the part a failure destroys. */
export function slotName(c:Crafting,route:string,id?:string){
  const [product,method]=JSON.parse(route||'[]') as string[]
  const r=c.result(product)?.routes.find(r=>r.id===method)
  const slot=r?.slots.find(s=>s.id===(id??r.loss))
  return slot?word(slot.name,partName(slot)):literal('stock')
}
export function ownerName(id:string,people?:Pick<Residents,'get'>){
  const name=id!=='player'&&people?.get(id)?.name
  return name?literal(name):nested(fixed(id==='player'?'crafting-interface.bill.yours':'crafting-interface.bill.third-party'))
}
