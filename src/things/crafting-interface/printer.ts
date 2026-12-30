import type {Crafting} from '../crafting-system/index.ts'
import {wordsFor,type Words} from './bill.ts'

export type Printer={
  quote:(actor:string,station:string,route:string)=>{revision:number,cents:number,colour?:number}|undefined
  read:(station:string,actor:string)=>{complete:number,total:number,grams:number}|undefined
}
export function machine(c:Crafting,printer:Printer,station:string,t:Words){
  const family=c.station(station)?.family
  if(!family)return
  const job=c.machines(station).find(m=>m.actor==='player')
  if(!job)return
  const printing=family==='3d-printer'
  const words=wordsFor(t)
  const status=job.status==='clearance'?words('crafting-interface.reason.output'):
    job.status==='paused'?job.reason==='power'?words('crafting-interface.reason.power'):words('crafting-interface.printer.paused'):
    job.status==='setup'?words('crafting-interface.printer.deposited'):
    printing?words('crafting-interface.printer.active'):words('crafting-interface.printer.progress')
  const part=printing?printer.read(station,'player'):undefined
  const time=job.remaining.toLocaleString(t('en-CA','fr-CA'),{minimumFractionDigits:1,maximumFractionDigits:1})
  const detail=time+' s'+(part?' · '+part.grams+' g · '+part.complete+'/'+part.total+words('crafting-interface.printer.layers'):'')
  return {job,status,detail,signature:JSON.stringify([job.id,job.status,job.reason])}
}
