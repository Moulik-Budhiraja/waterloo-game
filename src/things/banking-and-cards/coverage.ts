import data from '../../../public/assets/things/banking-and-cards/coverage.json' with {type:'json'}
import {boundary,calendarBook,key} from '../game-clock/calendar.ts'
import {dateOf,following} from './records.ts'
import type {Batch,Location,Network,Person} from './index.ts'

/** Opening and closing minute for Sunday to Saturday, or null for a closed day. */
export type Hours=([number,number]|null)[]
type Site={id:string,network:string,city:string,address:string,counter?:true,machines?:number,hours?:Hours,always?:true}
export const sites=data.sites as unknown as Site[]
const kinds=new Map(data.networks.map(n=>[n.id,n.kind])),counters=sites.filter(s=>s.counter)
const first=(kind:string)=>counters.find(s=>kinds.get(s.network)===kind)!
const nearest=data.nearest as Record<string,string>

/** Where a person banks. Every fifth one belongs to a credit union, and a branch near home is used when the home is known. */
export function assign(id:string,age:number|undefined,ordinal=Number(id.match(/(\d+)\D*$/)?.[1]??1)):Person{
  const at=counters.find(s=>s.id===nearest[id])??first(ordinal%5?'bank':'credit-union')
  return {id,...(age===undefined?{}:{age}),institution:at.network,branch:at.id}
}
/** Every branch and machine outside the Student Life Centre, which campus.ts already registers, and everyone's bank. */
export const coverage:Batch={
  networks:data.networks as Network[],holidays:data.holidays,lazy:true,
  locations:sites.filter(s=>s.id!=='laurel-slc').flatMap((s):Location[]=>{
    const at={network:s.network,branch:s.id,city:s.city,address:s.address,level:0,entrance:'Street entrance'}
    return [
      // A machine without its own outside door keeps its building's hours. Unknown hours are left to the owner of the door.
      ...Array.from({length:s.machines??0},(_,i):Location=>({...at,id:s.id+'-atm-'+(i+1),kind:'atm',services:['withdraw'],...(s.hours&&!s.always?{hours:s.hours}:{})})),
      ...(s.counter?[{...at,id:s.id+'-teller-1',kind:'teller' as const,services:['deposit','withdraw'] as Location['services'],hours:s.hours}]:[])
    ]
  }),
  residents:data.ages.map((age,i)=>assign('p'+String(i+1).padStart(4,'0'),age))
}
export const campusHours=sites.find(s=>s.id==='laurel-slc')!.hours!

const calendar=calendarBook()
/** Whether a place is open now, and the next moment it opens. Tellers also keep statutory holidays. */
export function opening(t:Pick<Location,'kind'|'hours'>,holidays:Set<string>,at:number){
  if(!t.hours)return {open:true,next:null}
  let date=dateOf(at)
  for(let i=0;i<15;i++,date=following(date)){
    const shut=t.kind==='teller'&&(holidays.has(date)||calendar.record(key(date),'city').holidays.length)
    const row=shut?null:t.hours[new Date(date+'T00:00Z').getUTCDay()]
    if(!row)continue
    const from=boundary(date,row[0])
    if(at<from)return {open:false,next:from}
    if(at<boundary(date,row[1]))return {open:true,next:null}
  }
  return {open:false,next:null}
}
