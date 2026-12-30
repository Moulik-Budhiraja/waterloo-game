import type {Profile} from '../damage-model/parts.ts'
export function material(k:string):Profile{
 if(/^(pane|sash)$/.test(k))return 'laminated'
 if(/^(bottle|stack|cover|guard)/.test(k))return 'glass'
 if(/^(controls|valves|display|pilot|monitor|counter|scope|meter|supply|generator|top)$/.test(k))return 'plastic'
 if(k==='timber')return 'wood'
 if(/^(housing|water|gas|plate|door|drawer|spout)/.test(k))return 'metal'
 return 'steel'
}
export const removable=(k:string)=>['laminated','glass'].includes(material(k))||['controls','valves'].includes(k)
const essential=/^(base|legs|foot|rack|shelf\d|guard|spindle|column|chuck|bed|arm|controls|valves|deck|counter|top|timber|sash|display|cover|frame|monitor|scope|head|stem|pipe|bowl|basin|objective|table|jaw\d)$/
type Booking={id:string,actor:string,serial:number,vessel?:string}
type Event={kind:string,id:string,revision:number,cause:string,booking?:Booking}
export function stations(){
 const listeners=new Set<(e:Event)=>void>()
 const rows=new Map<string,ReturnType<typeof create>>()
 let serial=0
 function create(id:string,model:string,parts:string[],paint:VoidFunction){
  const condition:Record<string,number>=Object.fromEntries(parts.map(k=>[k,100]))
  let revision=++serial,booking:Booking|undefined
  const flags={power:true,access:true,level:true,clear:true,occupied:false,seal:true}
  function fault(){return parts.some(k=>essential.test(k)&&condition[k]<25)}
  function ready(){return !fault()&&flags.power&&flags.access&&flags.level&&flags.clear&&!flags.occupied&&flags.seal}
  function emit(kind:string,cause:string,token?:Booking){
   for(const fn of listeners)fn({kind,id,revision,cause,booking:token})
  }
  function update(cause:string,silent=false){
   revision=++serial
   const old=booking
   if(!ready()||old?.vessel&&!condition[old.vessel])booking=undefined
   paint()
   if(!silent&&old&&!booking)emit('invalidated',cause,old)
  }
  function read(){
   return {id,model,revision,condition:{...condition},...flags,available:ready()&&!booking,
    fault:fault(),pilot:flags.power&&!fault(),booking:booking?{...booking}:null,gas:condition.gas>=25,water:condition.water>=25}
  }
  return {condition,flags,read,emit,update,
   book(actor:string,expected:number,vessel?:string){
    if(!actor||!ready()||revision!==expected||booking||vessel&&!condition[vessel]||model==='pane'||model==='vice'||model.startsWith('sign'))return
    return booking=Object.freeze({id,actor,serial:++serial,vessel})
   },
   release(token:Booking,expected?:number){
    if(!booking||token.serial!==booking.serial||token.actor!==booking.actor||expected!==undefined&&(!ready()||expected!==revision))return false
    booking=undefined;revision=++serial;return true
   },
   dispose(){if(booking)emit('invalidated','unload',booking);booking=undefined;emit('removed','unload');rows.delete(id)}
  }
 }
 function add(...args:Parameters<typeof create>){
  const row=create(...args)
  rows.set(args[0],row)
  return row
 }
 function book(id:string,actor:string,revision:number,vessel?:string){return rows.get(id)?.book(actor,revision,vessel)}
 return {add,rows,book,bookBatch(requests:Parameters<typeof book>[]){
  return requests.slice().sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0).map(q=>book(...q))
 },readStation:(id:string)=>rows.get(id)?.read(),
 releaseBooking:(token:Booking)=>rows.get(token.id)?.release(token)??false,
 commitWork:(token:Booking,revision:number)=>rows.get(token.id)?.release(token,revision)??false,
 setHost(id:string,flags:Partial<ReturnType<typeof create>['flags']>){
  const row=rows.get(id)
  if(row){Object.assign(row.flags,flags);row.update('host')}
 },
 subscribe(fn:(e:Event)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}}
}
