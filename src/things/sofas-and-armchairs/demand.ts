import type {Frame} from './index.ts'
import type {Cover} from './fabric.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'

export type City='Waterloo'|'Kitchener'
export type Slot={city:City,unit:string,room:string,slot:string,kind:string,mandatory:boolean}
export type Outcome={id:string,frame:Frame,cover:Cover,places:number}|{reason:'missing source'|'inaccessible'|'undersized'|'incompatible'}
export const permanent=(s:Slot)=>JSON.stringify([s.city,s.unit,s.room,s.slot])
export function survey(){
 const rows=new Map<string,Slot&Outcome>()
 function include(s:Slot,result:Outcome){
  const key=permanent(s)
  rows.set(key,freeze(structuredClone({...s,...result})))
 }
 function audit(city:City){
  const entries=[...rows].filter(([,s])=>s.city===city).sort(([a],[b])=>a.localeCompare(b)).map(([,s])=>s)
  const roots=new Map(entries.flatMap(s=>'id' in s?[[s.id,s] as const]:[]))
  const mandatory=entries.filter(s=>s.mandatory)
  const reasons={'missing source':0,inaccessible:0,undersized:0,incompatible:0}
  for(const s of entries)if('reason' in s)reasons[s.reason]++
  return freeze({city,reasons,units:new Set(entries.map(s=>s.unit)).size,requests:entries.length,mandatory:mandatory.length,
   filled:mandatory.filter(s=>'id' in s).length,roots:roots.size,places:[...roots.values()].reduce((sum,s)=>sum+s.places,0),entries})
 }
 return {include,audit}
}
type Draw=(purpose:string)=>number
function pick<T>(items:T[],n:number){
 if(!(n>=0&&n<1)||!items.length)throw RangeError('choice')
 return items[Math.floor(items.length*n)]
}
export function finish(frame:Frame,band:number,draw:Draw,condition?:number,display=false){
 if(!Number.isInteger(band)||band<0||band>5||condition!==undefined&&![0,1,2].includes(condition))throw RangeError('stock')
 const [a,b]=[[.65,.95],[.25,.85],[.1,.55]][Math.floor(band/2)]
 const u=draw('acquisition'),stock=u<a?0:u<b?1:2
 const [clean,used]=[[.05,.4],[.5,.9],[.8,1]][stock],w=draw('wear')
 if(!(u>=0&&u<1&&w>=0&&w<1))throw RangeError('draw')
 const grade=condition??(display||w<clean?0:w<used?1:2)
 const grey=frame==='left'||frame==='right'
 const cloth=Array.from({length:24},(_,i)=>i)
 const recipe=frame==='recliner'?24:pick(cloth.filter(i=>frame==='floral'?i%4===3:grey?i%4<2:true),draw('fabric'))
 const colour=pick(grey?cloth.slice(0,4):cloth,draw('colour'))
 return {stock:['reused','standard','premium'][stock],recipe,colour,wear:grade*8+pick(cloth.slice(0,8),draw('cut'))}
}

// Let the planner check all simultaneous approaches, table sweeps and carer spaces.
export function plan(count:number,draw:Draw,fits:(group:Frame[])=>boolean,convertible=false){
 if(!Number.isSafeInteger(count)||count<0)return
 const sizes:Frame[][]=[[],['wing','recliner'],['loveseat','compact','futon'],['floral','track'],['left','right']]
 function visit(group:Frame[],left:number):Frame[]|undefined{
  if(!left)return !convertible||group.includes('futon')?group:undefined
  for(let n=Math.min(4,left);n>0;n--){
   const choices=sizes[n].filter(f=>fits([...group,f]))
   if(!choices.length)continue
   const first=choices.indexOf(pick(choices,draw('frame/'+group.length+'/'+n)))
   for(let i=0;i<choices.length;i++){
    const result=visit([...group,choices[(first+i)%choices.length]],left-n)
    if(result)return result
   }
  }
 }
 return visit([],count)
}
