import {census,consumers} from './coverage.ts'
import type {VenuePoint} from './catalogue.ts'
import {counters,retail} from './retail.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'
import {families,physical,recipes,type Recipe} from './catalogue.ts'
import {Generation,type Notice} from './generation.ts'
import {profile} from './grip.ts'
import type {Serving} from './model.ts'
import type {Journal,Command,Contact,Provider} from './journal.ts'
import type {Food,Dose,Exposure} from './state.ts'
export * from './catalogue.ts'

type Listener=(e:Notice)=>void
type Load=(r:Recipe,signal:AbortSignal)=>Promise<Serving>
type Registration={revision:number,rows:Recipe[]}
export class FoodItems {
 readonly counters=counters()
 readonly retail=retail
 private offers=new Map<string,VenuePoint[]>()
 importOffers(source:string,points:VenuePoint[]){
  const next=structuredClone(points)
  census(next,[],[])
  this.offers.set(source,next)
  return ()=>{if(this.offers.get(source)===next)this.offers.delete(source)}
 }
 audit(city?:string){
  const rows=census([...this.offers.values()].flat())
  return !city?rows:freeze({...rows,offers:rows.offers.filter(r=>r.city===city),economy:rows.economy.filter(r=>r.city===city)})
 }
 private clients=new Set<()=>void>()
 consumer(owner:typeof consumers[number],provider:Provider){
  if(!consumers.includes(owner)||!this.journal)throw Error('missing provider')
  const stop=this.journal.attach(owner,provider)
  let active=true
  const tokens=new WeakSet<NonNullable<ReturnType<Journal['preview']>>>()
  const subscriptions=new Set<()=>void>()
  const release=()=>{
   if(!active)return
   active=false;stop();this.clients.delete(release)
   for(const off of subscriptions)off()
   subscriptions.clear()
  }
  this.clients.add(release)
  return {
   catalogue:(filter?:{form?:string})=>active?this.catalogue(filter):[],
   view:(observer:string,id:string)=>active?this.view(observer,id):undefined,
   preview:(command:Omit<Command,'producer'>)=>{
    if(!active)return
    const token=this.preview({...command,producer:owner})
    if(token)tokens.add(token)
    return token
   },
   contact:(token:NonNullable<ReturnType<Journal['preview']>>,e:Contact)=>{
    if(!active||!tokens.has(token))return
    return this.contact(token,e)
   },
   cancel:(token:NonNullable<ReturnType<Journal['preview']>>)=>{if(active&&tokens.delete(token))this.cancel(token)},
   subscribe:(filter:{key?:string,id?:string},listener:Listener)=>{
    if(!active)throw Error('released')
    const off=this.subscribe(filter,listener)
    subscriptions.add(off)
    return ()=>{off();subscriptions.delete(off)}
   },
   release
  }
 }
 private journal?:Journal
 bind(journal:Journal){
  for(const release of this.clients)release()
  this.journal=journal
 }
 view(observer:string,id:string){return this.journal?.view(observer,id)}
 dose(id:string,index:number){return this.journal?.dose(id,index)}
 attach(owner:string,provider:Provider){return this.journal?.attach(owner,provider)}
 next(){return this.journal?.next()}
 serial(owner:string){return this.journal?.sequence(owner)}
 preview(q:Command){return this.journal?.preview(q)}
 cancel(token:NonNullable<ReturnType<Journal['preview']>>){this.journal?.cancel(token)}
 contact(token:NonNullable<ReturnType<Journal['preview']>>,e:Contact){return this.journal?.contact(token,e)}
 expose(id:string,intervals:Exposure[]){return this.journal?.expose(id,intervals)}
 publish(unit:Food,dose?:Dose){
  const emit=(event:string,portion?:Dose)=>{
   const notice=freeze({event,key:unit.key,id:unit.id,sequence:this.journal?.revision,
    generation:this.generation,time:this.time,...(portion?{dose:portion}:{})})
   for(const fn of [...this.listeners])try{fn(notice)}catch{/* isolated observer */}
  }
  // The final dose belongs only to the portion event. Creating the shell
  // is a separate change, never another emptied serving or another dose.
  if(dose)emit('portion',dose)
  if(unit.outcome==='discarded'||unit.outcome==='retired')emit('disposed')
  else if(unit.outcome&&unit.outcome!=='shell')emit('emptied')
  else if(!dose)emit('changed')
 }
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
 grip(key:string,left?:number){
  const u=this.journal?.readUnit(key),r=this.definition(u?.key??key)
  return r&&freeze(profile(r,left??(u?Math.ceil(r.count*u.left/u.count):r.count)))
 }
 support(key:string){return this.current(key)?.value.support}
 sockets(key:string){return this.current(key)?.value.sockets??[]}
 shapes(key:string){return this.current(key)?.value.shapes??[]}
 parts(key:string){return this.slots.get(key)?.current?.value.parts??[]}
 subscribe(filter:{key?:string,id?:string},listener:Listener){
  const fn=(e:Notice)=>{if((!filter.key||filter.key===e.key)&&(!filter.id||filter.id===(e.id??e.key)))listener(e)}
  this.listeners.add(fn)
  return ()=>{this.listeners.delete(fn)}
 }
 ready(key:string,revision:number,load=this.load){
  const recipe=this.definition(this.journal?.readUnit(key)?.key??key)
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
  for(const release of this.clients)release()
  for(const key of [...this.slots.keys()])this.release(key)
  this.journal=undefined
  this.listeners.clear();this.offers.clear()
 }
}
