import type {Residents,Observation,Change} from '../resident-model/index.ts'
import type {Facts,Event} from './senses.ts'

export type Evidence=Facts & {handle:string,time:number,direction?:number,origin:string}
export type Delivery={kind:'conversation'|'message'|'post'|'report',id:string,confirmed:boolean,time:number}
const producer='perception'
function projection(id:string,data:Evidence,source=id):Observation{
 return {kind:'observation',id,subject:id,actor:null,source,event:producer,
  place:data.visible?.place||'unknown',outcome:JSON.stringify(data),objects:[],
  channel:data.visible?'sight':'hearing'}
}
type Saved=ReturnType<Residents['save']>
const routine=/^(press|dry|release|([a-z]+-)?(click|slam|rattle)|[a-z]+-(button|joint|latch|slap|lock|unlock))$/
/** Older saves hold a memory for everyone near each everyday door sound. Nothing reads them, so drop them.
 * All who noticed a sound share its sequence, so one clear account settles the faint ones.
 * A sound nobody placed, which might have been a stolen car or a blow, stays. So does a door someone saw
 * move when nobody heard a latch: it might have been broken in. */
export function forgetDoors(saved:Saved):Saved{
 const named=new Set<number>(),seen=new Set<number>(),latch=new Set<number>()
 for(const d of Object.values(saved.rows))for(const m of d.memories){
  if(m.kind!=='observation'||m.event!==producer||m.source!==m.id||m.channel==='retelling')continue
  const {visible,heard}=JSON.parse(m.outcome) as Evidence
  if(heard?.subtype&&routine.test(heard.subtype))named.add(m.sequence)
  if(visible?.points.length&&visible.points.every(p=>p.role==='leaf'))seen.add(m.sequence)
  if(heard?.kind==='latch')latch.add(m.sequence)
 }
 const door=(n:number)=>named.has(n)||seen.has(n)&&latch.has(n)
 return {...saved,rows:Object.fromEntries(Object.entries(saved.rows).map(([id,d])=>
  [id,{...d,memories:d.memories.filter(m=>!door(m.sequence))}]))}
}
export class Accounts{
 private residents:Residents
 constructor(residents:Residents){this.residents=residents}
 valid(e:Event){
  return [e.actor,...e.participants??[]].every(id=>id===undefined||id==='player'||!!this.residents.get(id))
 }
 private write(changes:Change[],actor?:string){
  if(!changes.length)return
  const r=this.residents,serial=r.serial(producer)+1
  const attempt=()=>r.commit(producer,serial,Object.fromEntries(changes.map(c=>[c.id,r.get(c.id)!.revision])),changes,actor)
  const result=attempt()
  return result.status==='stale'?attempt():result
 }
 record(e:Event,rows:{id:string,n:Evidence}[]){
  // What the player starts is remembered for good, so each latch would stay in the save.
  if(e.routine)return
  const changes=rows.map(({id,n})=>projection(id,n))
  return this.write(changes,e.actor)
 }
 private read(id:string,handle:string){
  for(const note of this.residents.recall(id,{kind:producer})){
   const data:Evidence=JSON.parse(note.outcome)
   if(data.handle===handle)return {note,data}
  }
 }
 account(id:string,handle:string,fields:readonly string[]){
  const row=this.read(id,handle)
  if(!row)return
  const {note,data}=row
  const {origin,time}=data
  return {handle,origin,time,source:note.source,channel:note.channel,sequence:note.sequence,minute:note.minute,corrects:note.corrects,
   visible:fields.includes('visible')?data.visible:undefined,heard:fields.includes('heard')?data.heard:undefined,
   direction:fields.includes('direction')?data.direction:undefined}
 }
 relay(from:string,to:string,handle:string,fields:readonly string[],delivery:Delivery){
  const r=this.residents
  if(!delivery?.confirmed||!delivery.id?.trim()||!['conversation','message','post','report'].includes(delivery.kind)||
   !Number.isFinite(delivery.time)||from===to||!r.get(to))return
  const key='delivery/'+delivery.id
  if(r.fact(to,producer,key))return
  const a=this.account(from,handle,fields)
  if(!a||delivery.time<a.time||(!a.visible&&!a.heard&&a.direction===undefined))return
  const data={handle:crypto.randomUUID(),time:a.time,origin:a.origin,visible:a.visible,heard:a.heard,direction:a.direction,delivered:delivery.time}
  const note=projection(to,data,from)
  note.channel='retelling'
  if(this.write([note,{kind:'fact',id:to,provider:producer,key,version:1,value:data.handle}],from)?.status==='committed')return data.handle
 }
 correct(id:string,handle:string,fields:readonly string[],time:number){
  const a=this.account(id,handle,fields)
  if(!a||!Number.isFinite(time)||time<a.time)return
  const data={handle:crypto.randomUUID(),time,origin:a.origin,visible:a.visible,heard:a.heard,direction:a.direction}
  const note=projection(id,data,a.source)
  note.kind='correction';note.corrects=a.sequence;note.channel=a.channel
  if(this.write([note])?.status==='committed')return data.handle
 }
}
