import type {Crafting} from '../crafting-system/index.ts'
import type {Words} from './bill.ts'

export type Printer={
  quote:(actor:string,station:string,route:string)=>{revision:number,cents:number,colour?:number}|undefined
  read:(station:string,actor:string)=>{complete:number,total:number,grams:number}|undefined
}
export function machine(c:Crafting,printer:Printer,station:string,t:Words){
  if(c.station(station)?.family!=='3d-printer')return
  const job=c.machines(station)[0]
  if(!job||job.actor!=='player')return
  const status=job.status==='clearance'?t('Clear the output shelf','Libérez la tablette'):
    job.status==='paused'?job.reason==='power'?t('Power off','Hors tension'):t('Paused','En pause'):
    job.status==='setup'?t('Filament deposited','Filament déposé'):t('Printing','Impression')
  const part=printer.read(station,'player')
  const time=job.remaining.toLocaleString(t('en-CA','fr-CA'),{minimumFractionDigits:1,maximumFractionDigits:1})
  const detail=time+' s'+(part?' · '+part.grams+' g · '+part.complete+'/'+part.total+t(' layers',' couches'):'')
  return {job,status,detail,signature:JSON.stringify([job.id,job.status,job.reason])}
}
