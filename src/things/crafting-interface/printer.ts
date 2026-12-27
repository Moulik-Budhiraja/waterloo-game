import type {Crafting} from '../crafting-system/index.ts'
import type {Words} from './bill.ts'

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
  const status=job.status==='clearance'?t('Clear the output shelf','Libérez la tablette'):
    job.status==='paused'?job.reason==='power'?t('Power off','Hors tension'):t('Paused','En pause'):
    job.status==='setup'?t('Stock deposited','Matière déposée'):printing?t('Printing','Impression'):t('In progress','En cours')
  const part=printing?printer.read(station,'player'):undefined
  const time=job.remaining.toLocaleString(t('en-CA','fr-CA'),{minimumFractionDigits:1,maximumFractionDigits:1})
  const detail=time+' s'+(part?' · '+part.grams+' g · '+part.complete+'/'+part.total+t(' layers',' couches'):'')
  return {job,status,detail,signature:JSON.stringify([job.id,job.status,job.reason])}
}
