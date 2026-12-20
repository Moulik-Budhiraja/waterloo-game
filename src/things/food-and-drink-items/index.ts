import {freeze} from '../inventory-and-ownership/graph.ts'
import {families,physical,recipes,type Recipe} from './catalogue.ts'
import {Generation,type Notice} from './generation.ts'
import {profile} from './grip.ts'
import type {Serving} from './model.ts'
export * from './catalogue.ts'

type Listener=(e:Notice)=>void
type Load=(r:Recipe,signal:AbortSignal)=>Promise<Serving>
type Registration={revision:number,rows:Recipe[]}
export class FoodItems {
 private sources=new Map<string,Registration>()
 private listeners=new Set<Listener>()
 private slots=new Map<string,Generation<Serving>>()
 private time=0
 private generation=0
 private load:Load
 constructor(load:Load){
  this.load=load
  this.register('waterloo',1,recipes)
 }
 register(source:string,revision:number,rows:Recipe[]){
  const old=this.sources.get(source)
  if(!source||!Number.isSafeInteger(revision)||revision<1||old&&revision<old.revision)throw Error('revision')
  const keys=new Set<string>()
  for(const row of rows){
   if(!row.key||keys.has(row.key)||!families.some(a=>a[0].form===row.form))throw Error('definition')
   physical(row,row.count)
   keys.add(row.key)
  }
  for(const [id,set] of this.sources)if(id!==source&&set.rows.some(row=>keys.has(row.key)))throw Error('duplicate')
  const value=freeze({revision,rows:structuredClone(rows)})
  if(old?.revision===revision&&JSON.stringify(old)!==JSON.stringify(value))throw Error('conflict')
  const next=old?.revision===revision?old:value
  if(old&&old!==next)old.rows.forEach(row=>this.release(row.key))
  this.sources.set(source,next)
  return ()=>{
   if(this.sources.get(source)!==next)return
   this.sources.delete(source)
   next.rows.forEach(row=>this.release(row.key))
  }
 }
 catalogue(filter:{form?:string}={}){
  return freeze([...this.sources.values()].flatMap(v=>v.rows).filter(r=>!filter.form||filter.form===r.form)
   .sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0))
 }
 definition(key:string){return this.catalogue().find(r=>r.key===key)}
 grip(key:string,left?:number){const r=this.definition(key);return r&&freeze(profile(r,left??r.count))}
 support(key:string){return this.current(key)?.value.support}
 sockets(key:string){return this.current(key)?.value.sockets??[]}
 shapes(key:string){return this.current(key)?.value.shapes??[]}
 parts(key:string){return this.slots.get(key)?.current?.value.parts??[]}
 subscribe(filter:{key?:string},listener:Listener){
  const fn=(e:Notice)=>{if(!filter.key||filter.key===e.key)listener(e)}
  this.listeners.add(fn)
  return ()=>{this.listeners.delete(fn)}
 }
 ready(key:string,revision:number,load=this.load){
  const recipe=this.definition(key)
  if(!recipe||recipe.revision!==revision)return Promise.reject(Error('missing revision'))
  let slot=this.slots.get(key)
  if(!slot){
   slot=new Generation(e=>{for(const fn of [...this.listeners])try{fn(freeze(e))}catch{/* isolated observer */}},()=>++this.generation)
   slot.advance(this.time);this.slots.set(key,slot)
  }
  return slot.start(key,revision,signal=>load(recipe,signal))
 }
 current(key:string){return this.slots.get(key)?.current}
 advance(time:number){
  if(!Number.isFinite(time)||time<this.time)throw Error('clock')
  this.time=time
  for(const slot of this.slots.values())slot.advance(time)
 }
 release(key:string){
  const slot=this.slots.get(key)
  this.slots.delete(key);slot?.release()
 }
 dispose(){
  for(const key of [...this.slots.keys()])this.release(key)
  this.listeners.clear()
 }
}
