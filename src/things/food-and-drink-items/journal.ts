import type {Item} from '../../city-state.ts'
import type {ActionPoint} from '../../actions.ts'
import {check,freeze,itemId,key,type Change,type Inventory,type Place,type Request,type View} from '../inventory-and-ownership/index.ts'
import type {Binding,Book} from '../inventory-and-ownership/city.ts'
import {legacy,type VenuePoint} from './catalogue.ts'
import {directPlate} from './containers.ts'
import {advance,condition,consume,create,decode,definition,edible,encode,loadOf,recipe,snapshot,
 type Food,type Motion,type Dose,type Exposure,type RecordChange,type Snapshot} from './state.ts'

const source='city-property',player='player',shop='food-counter'
const packed={parent:itemId(source,'pack'),slot:'main'}
const right=(actor:string)=>({actor,slot:'right'})
// Where an empty waits for a cleaner: bins, café tables, the ground after a
// drop or a throw, and the empties residents hand back.
const swept=['food-bin','food-table','food-returns','waste','throws'].map(k=>'["'+k+'",')
// A plate remembers the counter that served it. Older food has no counter.
function venue(u:Food){
 try{return JSON.parse(u.source)[0] as unknown}catch{return}
}
export const interval=(n:number)=>3+n%7*.625
export type Verb='issue'|'open'|'cook'|'pass'|'place'|'portion'|'discard'|'spill'|'retire'|'expose'|'season'|'impact'
export type Command={producer:string,serial:number,actor:string,verb:Verb,id:string,revision:number,
 to?:Place,recipient?:string,resident?:number,key?:string,ingredients?:{id:string,revision:number,portions:number}[],
 quality?:string,deadline?:number,batch?:string,intervals?:Exposure[],count?:number}
export type Contact={clear:boolean,consent?:boolean,level?:boolean,distance?:number,gap?:number,
 elapsed?:number,capacity?:number,opening?:number[],corners?:number[],upright?:boolean,confirmed?:boolean}
export type Provider={allows:(q:Readonly<Command>,contact?:Contact)=>boolean}
type Token=Readonly<{generation:number}>
type Plan={q:Command,terms:string,generation:number,expected:Map<string,View|undefined>}
type Result={ok:boolean,reason?:string,sequence:number,changed:string[],durable:boolean}
// Property insertion order can change on transport and on replay.
const canonical=(value:unknown)=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
 ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
type Apply=()=>boolean
type Env={inventory:Inventory,book:Book,binding:Binding,now:()=>number,minute?:()=>number,save:Apply,checkpoint:()=>void,
 durable:()=>boolean,serve?:(id:string,item:Item)=>boolean,publish?:(u:Food,dose?:Dose)=>void}
export class Journal {
 private env:Env
 private units=new Map<string,Food>()
 private doses=new Map<string,Dose>()
 private timers=new Map<string,number>()
 private providers=new Map<string,Provider>()
 private generations=new Map<string,number>()
 private queue=new Map<Token,Plan>()
 private completed=new WeakMap<Token,{evidence:string,result:Result}>()
 private outcomes=new Map<string,{terms:string,evidence:string,result:Result}>()
 private serials=new Map<string,number>()
 private busy=false
 private through=0
 private highWater=new Map<string,number>()
 private disputed=false
 private packRevision?:number
 constructor(env:Env,saved?:Snapshot){
  this.env=env
  // The city receipts and Inventory have already reconciled. A snapshot is
  // only a cache. A missing tail is replayed without firing a second effect.
  try{
   for(const request of env.book.receipts){
    const changes=this.read(request.changes)
    if(!changes.length)continue
    check(env.inventory.history(changes[0].unit.id).some(e=>e.producer===request.producer&&e.serial===request.serial),'unconfirmed')
    this.apply(changes)
   }
   if(saved){
    for(const [id,time] of saved.highWater??[]){
     const u=this.units.get(id)
     if(u?.left&&u.cursor<=time)this.highWater.set(id,time)
    }
    check(saved.through<=this.through,'future')
    for(const [id,t] of saved.timers){
     const at=saved.units.find(x=>x.id===id),u=this.units.get(id)
     if(u?.left&&u.recipient!==undefined&&at?.left===u.left&&at.recipient===u.recipient)this.timers.set(id,t)
    }
    if(saved.through===this.through){
     check(saved.units.length===this.units.size&&saved.doses.length===this.doses.size)
     for(const u of saved.units)check(canonical(this.units.get(u.id))===canonical(u))
     for(const d of saved.doses)check(canonical(this.doses.get(d.key))===canonical(d))
    }
   }
   for(const u of this.units.values()){
    const v=env.inventory.get(u.id)
    if(u.successor||['retired','ingredient'].includes(u.outcome??'')){check(!v);continue}
    check(v&&v.def.mass===loadOf(u).gross&&(v.def.portions??0)===u.left&&decode(v.def.condition)?.unit.id===u.id,'contradiction')
   }
  }catch{this.disputed=true}
 }
 get revision(){return this.through}
 get blocked(){return this.disputed}
 save():Snapshot{
  check(!this.disputed,'disputed food history')
  return {through:this.through,highWater:[...this.highWater],units:[...this.units.values()].sort((a,b)=>a.id<b.id?-1:1),
   doses:[...this.doses.values()],timers:[...this.timers]}
 }
 private read(changes:Change[]){
  return changes.flatMap(c=>{
   const record=decode(c.def?.condition??c.cause)
   if(!record)return []
   check(record.unit.id===c.id)
   return [record]
  })
 }
 private apply(changes:RecordChange[]){
  this.through++
  for(const change of changes){
   const {unit,dose,command}=change
   this.units.set(unit.id,freeze(unit))
   if(!unit.left)this.highWater.delete(unit.id)
   else this.highWater.set(unit.id,Math.max(unit.cursor,this.highWater.get(unit.id)??0))
   if(unit.recipient!==undefined&&unit.left){
    if(dose||!this.timers.has(unit.id))this.timers.set(unit.id,interval(unit.recipient))
   }else this.timers.delete(unit.id)
   if(dose){
    check(!this.doses.has(dose.key),'repeated dose')
    this.doses.set(dose.key,freeze(dose))
   }
   if(command){
    check(command.serial===this.sequence(command.producer),'receipt gap')
    this.serials.set(command.producer,command.serial)
    this.outcomes.set(key(command.producer,command.serial),{terms:command.terms,evidence:command.evidence,result:this.result(changes.map(c=>c.unit.id))})
   }

  }
 }
 private result(changed:string[],reason?:string):Result{
  return freeze({ok:!reason,sequence:this.through,changed,durable:!reason&&this.env.durable(),...(reason?{reason}:{})})
 }
 private write(changes:Change[],actor:string,commit=this.env.save,sale?:Request['sale']){
  if(this.busy||this.disputed)return false
  const records=this.read(changes)
  this.busy=true
  try{
   const ok=this.env.binding.settle(source,changes,actor,sale,()=>{
    if(!commit())return false
    this.apply(records)
    return true
   })
   if(!ok)return false
   this.env.checkpoint()
   for(const {unit,dose} of records)this.env.publish?.(unit,dose)
   return true
  }finally{this.busy=false}
 }
 private stowDish(){
  const {inventory,binding}=this.env,revision=inventory.get(packed.parent)?.revision
  // Recovering the pack or freeing space in it changes its revision. Retry
  // outside Inventory dispatch, leaving the dish in hand if it still won't fit.
  if(revision===this.packRevision)return
  this.packRevision=revision
  if(!binding.storage())return
  for(const v of inventory.held(player)){
   const u=this.units.get(v.id)
   if(v.grip&&!v.sealedBy&&u?.outcome==='dirty')
    this.write([{...this.update(u,v),place:packed}],player)
  }
 }
 observe(instant=this.env.now()){
  this.stowDish()
  if(Number.isSafeInteger(instant))for(const [id,t] of this.highWater)if(t<instant)this.highWater.set(id,instant)
 }
 readUnit(id:string,now=this.env.now()){
  const u=this.units.get(id)
  if(this.disputed||!u)return
  const until=Math.max(this.highWater.get(id)??u.cursor,now)
  if(u.left)this.highWater.set(id,until)
  return freeze(advance(u,[{until}]))
 }
 view(observer:string,id:string){
  const i=this.env.inventory,v=i.view(observer,id),u=this.readUnit(id)
  if(v&&u)return freeze({...snapshot(u),...v,revision:i.get(id)!.revision,actions:v.actions.filter(a=>a!=='use'||edible(u))})
 }
 dose(id:string,index:number){return this.disputed?undefined:this.doses.get(key(id,index))}
 active(){return this.disputed?[]:[...this.units.values()].filter(u=>!u.successor&&this.env.inventory.get(u.id)).sort((a,b)=>a.id<b.id?-1:1)}
 sequence(owner:string){return (this.serials.get(owner)??0)+1}
 private serial(){return this.env.inventory.serial(source)}
 next(){return itemId(source,key('order',this.serial()),1)}
 private legacyUnit(id:string,item:Item,point?:VenuePoint){
  const row=legacy(item.type,point,!!item.refill)
  const u=create(id,recipe(row.key),this.env.now(),point?key(point.id,point.level,...point.xyz,item.type):item.type,this.serial(),row.count)
  u.inferred=row.inferred;u.left=item.left;u.opened=item.left<row.count
  return u
 }
 adopt(id:string,item:Item){
  if(this.units.has(id))return
  const v=this.env.inventory.get(id)
  if(!v||v.def.condition||v.def.use!=='life'||v.def.portions!==item.left||v.def.kind!==item.type)return
  const u=this.legacyUnit(id,item)
  return this.write([this.update(u,v)],player)
 }
 private orderDefinition(id:string,item:Item,point?:VenuePoint){
  return definition({version:1,unit:this.legacyUnit(id,item,point)},item.type,'life',item.refill)
 }
 canTake(item:Item,price:number,point?:VenuePoint){
  return !this.busy&&!this.disputed&&price*100===legacy(item.type,point).cents&&
   this.env.binding.canTake(item,this.orderDefinition(this.next(),item,point))
 }
 order(item:Item,price:number,commit:Apply,collect:boolean,point?:VenuePoint){
  const {book,binding}=this.env
  if(book.food||this.disputed||price*100!==legacy(item.type,point,!!item.refill).cents)return false
  const direct=collect&&!!binding.handling.fit
  if(direct?!binding.handling.fit!(item):!binding.storage())return false
  const id=this.next(),paid=!item.refill&&!item.stolen
  const place=direct?right(player):packed
  const changes:Change[]=[{kind:'issue',id,def:this.orderDefinition(id,item,point),
   owner:item.refill?player:shop,place:item.refill?place:{anchor:shop,offsite:true}}]
  // Fill an empty bottle the player already has before handing out another.
  const bottle=item.refill&&this.empties().find(u=>recipe(u.key).form==='bottle'&&this.env.inventory.get(u.id)!.owner===player)
  if(bottle)changes.unshift(this.clear(bottle,id))
  if(item.stolen)changes.push({kind:'take',id,case:id,location:shop,place})
  if(paid)changes.push({kind:'sell',id,place})
  return this.write(changes,paid?shop:player,()=>{
   book.food=id
   if(commit())return true
   delete book.food;return false
  },paid?{seller:shop,buyer:player,currency:'CAD',cents:price*100}:undefined)
 }
 private update(unit:Food,v:View,extra:Partial<RecordChange>={}):Change{
  return {kind:'update',id:unit.id,def:definition({version:1,unit,...extra},v.def.kind,v.def.use,v.def.refill)}
 }
 private aside(recipient:string,held:readonly View[]):Place{
  const bag=held.find(x=>x.owner===recipient&&x.def.kind==='satchel'&&x.grip&&!x.sealedBy)
  return bag?{parent:bag.id,slot:'main'}:{actor:recipient,slot:'left'}
 }
 private setAside(u:Food,v:View,place:Place):Change{
  // No fork is needed after a meal ends, even if some food has spoiled.
  // Leave the uneaten payload on the dish and detach the eating pose.
  const {recipient,...rest}=u,change=this.update(rest,v)
  return {...change,place,def:{...change.def!,hands:1}}
 }
 restoreCarry(){
  this.stowDish()
  // Older receipts moved a spent plate to the left without releasing the fork.
  for(const u of this.active()){
   if(!u.left||u.recipient!==undefined||recipe(u.key).form!=='plate'||edible(u))continue
   const v=this.env.inventory.get(u.id)!
   if(v.grip===2&&v.owner===v.holder&&v.owner!==player&&'actor' in v.place&&v.place.slot==='left')
    this.write([this.setAside(u,v,v.place)],v.owner)
  }
 }
 private clearHands(recipient:string,both:boolean){
  const held=this.env.inventory.held(recipient),aside=this.aside(recipient,held)
  const leftFree=!held.some(v=>'actor' in v.place&&v.place.slot==='left')
  const changes:Change[]=[]
  for(const v of held){
   if(v.owner!==recipient||!v.grip||v.sealedBy||!('actor' in v.place)||!both&&v.place.slot!=='right')continue
   const u=this.units.get(v.id)
   if(u?.outcome!=='shell'&&u?.outcome!=='dirty')continue
   // With no bag or free side hand the resident returns the empty. Keep
   // its identity and title, and only move it if the whole exchange fits.
   const place:Place='parent' in aside||!both&&leftFree?aside:{anchor:key('food-returns',recipient),offsite:true}
   changes.push(u.outcome==='dirty'?this.setAside(u,v,place):{kind:'stow',id:v.id,place})
  }
  return changes
 }
 canReceive(n:number,recipient:string){
  if(this.disputed)return false
  const {inventory,book}=this.env
  const fits=(changes:Change[])=>inventory.preview({producer:source,serial:this.serial(),actor:player,
   minute:0,expected:{},changes}).status==='valid'
  const v=book.food?inventory.get(book.food):undefined,u=v&&this.units.get(v.id)
  // A customer who can take a sandwich may not have both hands for a plate.
  if(v?.grip&&v.holder===player&&v.owner===player&&!v.def.refill&&u&&!u.opened&&edible(u))
   return fits(this.handoff(u,v,n,recipient))
  const id=this.next(),unit=this.legacyUnit(id,{type:'meal',left:legacy('meal').count,stolen:false})
  const def=definition({version:1,unit},'meal','life')
  return fits([...this.clearHands(recipient,def.hands===2),{kind:'issue',id,owner:recipient,place:right(recipient),def}])
 }
 private handoff(u:Food,v:View,n:number,recipient:string,extra:Partial<RecordChange>={}):Change[]{
  const changes=this.clearHands(recipient,v.def.hands===2)
  changes.push(this.update({...u,recipient:n},v,extra),{kind:'give',id:u.id,recipient,place:right(recipient)})
  return changes
 }
 give(n:number,recipient:string,commit:Apply){
  const {book,inventory}=this.env,id=book.food
  if(!id)return false
  const u=this.readUnit(id),v=inventory.get(id)
  if(!u||!v?.grip||v.holder!==player||!edible(u)||u.recipient!==undefined)return false
  return this.write(this.handoff(u,v,n,recipient),player,()=>{
   delete book.food
   if(commit())return true
   book.food=id;return false
  })
 }
 private finish(u:Food,v:View,reason:'consumed'|'spent'|'spilled',extra:Partial<RecordChange>,landing?:Place):Change[]{
  const r=recipe(u.key),loss=loadOf(u).remaining
  const empty:Food={...u,left:0,opened:true,...(loss?{loss}:{}),...(landing?{landing}:{})}
  delete empty.flight
  const place=landing??(v.holder===player&&v.grip&&this.env.binding.storage()?packed:v.place)
  if(r.form==='plate'||r.form==='pint')
   return [{...this.update({...empty,outcome:'dirty'},v,extra),place}]
  const id=itemId(source,key('residue',u.id),1)
  const end:Food={...empty,outcome:reason,successor:id}
  const shell:Food={...empty,id,from:u.id,outcome:'shell',...(v.thefts?{stolen:v.thefts}:{})}
  // Loss belongs to the incident on the predecessor. The linked shell
  // carries just the tare, never a second copy of the lost contents.
  delete shell.loss
  delete shell.recipient
  return [{kind:'retire',id:u.id,cause:encode({version:1,unit:end,...extra}),successors:[id]},
   {kind:'issue',id,owner:v.owner,place,...(v.thefts?.length?{claims:v.thefts}:{}),def:definition({version:1,unit:shell},'empty-'+r.form)}]
 }
 private finalServing(next:Food,v:View,dose:Dose,minute:number){
  const {inventory,book}=this.env
  const changes=this.finish(next,v,'consumed',{dose})
  const request={producer:source,serial:this.serial(),actor:player,minute,expected:{},changes}
  const result=inventory.preview(request)
  const capacity=result.status==='refused'&&result.reason==='capacity'
  // Only a failed attempt to pack a paid plate can leave it in the same
  // hands for table placement. Never retry a refused settlement or dose.
  if(capacity&&changes.length===1&&changes[0].place===packed&&book.food===v.id&&
   dose.actor===player&&dose.index===next.count&&directPlate(inventory,v,next)){
   const held=[{...changes[0],place:v.place}]
   if(inventory.preview({...request,changes:held}).status==='valid')return {changes:held,capacity:false}
  }
  return {changes,capacity}
 }
 needsContainerSpace(id:string,revision:number,minute:number){
  const {inventory,book}=this.env,unit=this.units.get(id),v=inventory.get(id)
  if(this.busy||this.disputed||book.food!==id||unit?.left!==1||v?.revision!==revision||!v.grip||v.holder!==player||v.sealedBy)return false
  // Preview without advancing the journal's exposure high-water mark.
  const u=advance(unit,[{until:Math.max(this.highWater.get(id)??unit.cursor,this.env.now())}])
  if(!edible(u))return false
  const {next,dose}=consume(u,player)
  return this.finalServing(next,v,dose,minute).capacity
 }
 bite(id:string,revision:number,actor:string,commit=this.env.save){
  const u=this.readUnit(id),v=this.env.inventory.get(id)
  if(!u||!edible(u)||v?.revision!==revision||!v.grip||v.holder!==actor||v.sealedBy)return false
  const {next,dose}=consume(u,actor)
  const changes=next.left?[this.update(next,v,{dose})]:actor===player?
   this.finalServing(next,v,dose,this.env.minute?.()??Math.floor(next.cursor/60000)).changes:
   this.finish(next,v,'consumed',{dose})
  return this.write(changes,actor,commit)
 }
 season(id:string){
  const u=this.readUnit(id),v=this.env.inventory.get(id)
  if(!u||!edible(u)||!v?.grip||v.holder!==player||!['takeout-1','takeout-2','takeout-3'].includes(u.key)||u.left!==4||u.lines>=10)return false
  return this.write([this.update({...u,lines:u.lines+1},v)],player)
 }
 private carried(outcome:Food['outcome']){
  return this.active().filter(u=>{
   const v=this.env.inventory.get(u.id)!
   return u.outcome===outcome&&v.holder===player&&!v.sealedBy
  })
 }
 empties(){return this.carried('shell')}
 // Only the café that served a plate takes it back.
 plates(building?:number){
  return this.carried('dirty').filter(u=>recipe(u.key).form==='plate'&&(building===undefined||venue(u)===building))
 }
 // Anything left inside goes with the container.
 private clear(u:Food,successor?:string):Change{
  const loss=loadOf(u).remaining
  const unit:Food={...u,left:0,outcome:'retired',...(loss?{loss}:{}),...(successor?{successor}:{})}
  return {kind:'retire',id:u.id,cause:encode({version:1,unit}),...(successor?{successors:[successor]}:{})}
 }
 // Until there is a dishwashing service, a returned plate leaves the city.
 returnPlates(building:number){
  const plates=this.plates(building)
  return !!plates.length&&this.write(plates.map(u=>this.clear(u)),player)
 }
 // One clear spot for each empty, nearest first. Any without a spot stay carried.
 dropEmpties(spots:Extract<Place,{xyz:number[]}>[]){
  const changes=this.empties().slice(0,spots.length).map((u,n):Change=>
   ({kind:'drop',id:u.id,holder:player,place:{...spots[n],anchor:key('waste',u.from??u.id)}}))
  if(!changes.length||this.busy||!this.env.binding.settle(source,changes,player,undefined,this.env.save))return false
  this.env.checkpoint()
  return true
 }
 // Until there is a waste service, cleaners take whatever was left before
 // this minute. The rule reads only the last inventory event, so a long skip
 // ends the same way as each day played through, and an idle day writes nothing.
 collect(before:number){
  const {inventory}=this.env
  const left=this.active().filter(u=>{
   const v=inventory.get(u.id)!,{place}=v
   return ['discarded','shell','dirty'].includes(u.outcome??'')&&!v.sealedBy&&'anchor' in place&&
    swept.some(k=>place.anchor.startsWith(k))&&inventory.history(u.id).at(-1)!.minute<before
  })
  return !left.length||this.write(left.map(u=>this.clear(u)),'cleaning')
 }
 remaining(id:string){return this.timers.get(id)}
 eat(id:string,dt:number,running:boolean){
  const t=this.timers.get(id),v=this.env.inventory.get(id)
  if(t===undefined||!v?.grip||!v.holder||!running||!Number.isFinite(dt)||dt<=0)return
  const u=this.readUnit(id)
  if(!u||!edible(u)){
   // A meal may have expired while its recipient was away or fleeing.
   // Keep the same remainder and stop the meal only if it can be put away.
   if(u&&u.recipient!==undefined&&v.owner===v.holder){
    const place=this.aside(v.holder,this.env.inventory.held(v.holder))
    const changes='actor' in place?this.clearHands(v.holder,true):[]
    this.write([...changes,this.setAside(u,v,place)],v.holder)
   }
   return
  }
  if(t>dt+1e-9){this.timers.set(id,t-dt);return}
  if(!this.bite(id,v.revision,v.holder))return
  const next=this.timers.get(id)
  if(next!==undefined)this.timers.set(id,Math.max(0,next-Math.max(0,dt-t)))
 }
 expose(id:string,intervals:Exposure[]){
  const u=this.units.get(id),v=this.env.inventory.get(id)
  if(!u?.left||!v||!intervals.length||u.outcome)return false
  const next=advance(u,intervals)
  if(next.cursor===u.cursor&&next.recalled===u.recalled)return true
  return this.write([this.update(next,v)],v.holder??v.owner)
 }
 deposit(id:string,revision:number,anchor:string,capacity:number,release?:Apply){
  const {inventory:i,book}=this.env,u=this.readUnit(id),v=i.get(id)
  if(!u||v?.revision!==revision||v.holder!==player||v.sealedBy||!Number.isSafeInteger(capacity)||
   i.at(anchor).length>=capacity||['plate','pint'].includes(recipe(u.key).form))return false
  const serving=book.food===id&&!!v.grip&&!!u.left
  if(serving?!release:u.outcome!=='shell')return false
  return this.write([{...this.update({...u,outcome:'discarded'},v),place:{anchor,offsite:true}}],player,()=>{
   if(!serving)return this.env.save()
   delete book.food
   if(release!())return true
   book.food=id;return false
  })
 }
 launch(flight:Motion,commit:Apply){
  const {id}=flight,{book,inventory}=this.env,u=this.readUnit(id),v=inventory.get(id)
  if(id!==book.food||!u?.left||!v?.grip||v.holder!==player)return false
  return this.write([this.update({...u,flight},v),{id,kind:'throw',place:{anchor:'food-projectile',offsite:true}}],player,commit)
 }
 impact(id:string,place:Place){
  const u=this.readUnit(id),v=this.env.inventory.get(id)
  if(!u||!v||!u.left||!('anchor' in v.place)||v.place.anchor!=='food-projectile')return false
  return this.write(this.finish(u,v,'spent',{},place),player,()=>{
   delete this.env.book.projectile
   return this.env.save()
  })
 }
 attach(owner:string,provider:Provider){
  check(!this.providers.has(owner)&&owner.length>0,'owner')
  this.providers.set(owner,provider)
  this.generations.set(owner,(this.generations.get(owner)??0)+1)
  return ()=>{
   if(this.providers.get(owner)!==provider)return
   this.providers.delete(owner)
   for(const [token,p] of this.queue)if(p.q.producer===owner)this.queue.delete(token)
  }
 }
 preview(input:Command){
  const q=freeze(structuredClone(input)),provider=this.providers.get(q.producer)
  if(!provider||this.busy||this.disputed)return
  const terms=canonical(q),prior=this.outcomes.get(key(q.producer,q.serial))
  if(prior?prior.terms!==terms:q.serial!==(this.serials.get(q.producer)??0)+1||!provider.allows(q))return
  const expected=new Map([q.id,...q.ingredients?.map(i=>i.id)??[]].map(id=>[id,this.env.inventory.get(id)]))
  if(!prior&&((expected.get(q.id)?.revision??0)!==q.revision||q.ingredients?.some(i=>expected.get(i.id)?.revision!==i.revision)))return
  const plan={q,terms,generation:this.generations.get(q.producer)!,expected}
  // Keep ownership checks and the expected graph private. A caller receives
  // an opaque, single-use identity and cannot replace a stale precondition.
  const token=Object.freeze({generation:plan.generation})
  this.queue.set(token,plan)
  return token
 }
 cancel(token:Token){this.queue.delete(token)}
 contact(token:Token,input:Contact):Result{
  if(this.busy||this.disputed)return this.result([],'unavailable')
  const e=freeze(structuredClone(input)),evidence=canonical(e),done=this.completed.get(token)
  if(done)return done.evidence===evidence?done.result:this.result([],'changed contact')
  const plan=this.queue.get(token)
  if(!plan)return this.result([],'cancelled')
  this.queue.delete(token)
  const {q,terms,generation,expected}=plan,provider=this.providers.get(q.producer)
  const prior=this.outcomes.get(key(q.producer,q.serial))
  if(prior)return prior.terms===terms&&prior.evidence===evidence?prior.result:this.result([],'changed contact')
  if(!provider||generation!==this.generations.get(q.producer)||q.serial!==(this.serials.get(q.producer)??0)+1||
    !e.clear||e.level===false||!provider.allows(q,e)||[...expected].some(([id,v])=>this.env.inventory.get(id)!==v))
   return this.result([],'stale or blocked')
  try{
   const extra={command:{producer:q.producer,serial:q.serial,terms,evidence}}
   const changes=this.prepareFoodChange(q,e,extra)
   const output=changes.find(c=>c.id===q.id&&c.kind==='issue')
   const held=output?.place&&'actor' in output.place&&output.place.actor===player&&output.place.slot==='right'
   const commit=held&&this.env.serve&&output?.def?.use==='food'
    ?()=>this.env.serve!(q.id,{type:output.def!.kind as Item['type'],left:output.def!.portions!,stolen:false,prepared:true})
    :this.env.save
   if(!this.write(changes,q.actor,commit))return this.result([],'inventory')
   const result=this.outcomes.get(key(q.producer,q.serial))!.result
   this.completed.set(token,{evidence,result})
   return result
  }catch(error){return this.result([],String(error))}
 }
 private prepareFoodChange(q:Command,e:Contact,extra:Partial<RecordChange>):Change[]{
  const {id,actor,verb,to}=q,{inventory:i,book}=this.env
  const v=i.get(id),now=this.env.now()
  const u=verb==='expose'?this.units.get(id):this.readUnit(id,now)
  const outputs:Change[]=[]
  if(verb==='issue'||verb==='cook'){
   const r=recipe(q.key!)
   check(!to||!('actor' in to)||to.actor===actor,'actor')
   check(!to||!('parent' in to)||i.get(to.parent)?.holder===actor,'destination')
   // Washing belongs to the dish owner. Never refill a dirty assembly
   // or reset its dose indices by issuing another batch under the same ID.
   check(r&&q.batch&&!v&&id===this.next()&&to,'output')
   const prepared=create(id,r,now,q.producer,this.serial(),q.count)
   prepared.batch=q.batch
   if(q.deadline!==undefined){check(Number.isSafeInteger(q.deadline)&&q.deadline>now);prepared.deadline=q.deadline}
   if(verb==='cook'){
    check(!r.raw&&q.quality&&q.ingredients?.length,'recipe')
    prepared.quality=q.quality;prepared.opened=true
    const inputs=new Set<string>()
    for(const input of q.ingredients){
     const food=this.readUnit(input.id,now),unit=i.get(input.id)
     check(food&&unit&&unit.holder===actor&&unit.owner===actor&&!unit.sealedBy&&
      input.id!==id&&!inputs.has(input.id)&&input.id!==book.food&&['fresh','fading'].includes(condition(food))&&
      Number.isSafeInteger(input.portions)&&input.portions>0&&input.portions<=food.left,'ingredient')
     inputs.add(input.id)
     const rest={...food,left:food.left-input.portions,opened:true}
     if(rest.left)outputs.push(this.update(rest,unit))
     else outputs.push(...this.finish(rest,unit,'consumed',{}))
    }
    prepared.ingredients=[...inputs]
   }
   const kind=r.drink?'drink':r.form==='takeout'&&r.variant<3?(['rocks','sticks','half'] as const)[r.variant]:
    r.form==='slice'?'pizza':r.form==='burger'?'burger':r.form==='bowl'?'bowl':r.effect==='meal'?'meal':'snack'
   const def=definition({version:1,unit:prepared,...extra},kind,r.raw?undefined:'food')
   outputs.push({kind:'issue',id,owner:actor,place:to,def})
   if('actor' in to&&to.actor===actor&&to.slot==='right')outputs.push({kind:'hold',id})
   return outputs
  }
  check(u&&v&&v.revision===q.revision&&id!==book.food&&!v.sealedBy,'unavailable')
  if(verb==='expose')return [this.update(advance(u,q.intervals??[]),v,extra)]
  if(verb==='spill'||verb==='impact'){
   check(e.confirmed&&u.left&&to&&'xyz' in to&&(verb==='impact'||u.opened),'impact')
   return this.finish(u,v,verb==='spill'?'spilled':'spent',extra,to)
  }
  check(v.holder===actor&&v.owner===actor&&u.outcome!=='discarded','holder')
  if(verb==='discard'||verb==='place'){
   check(to&&Number.isFinite(e.distance)&&e.distance!>=0&&e.distance!<=1.2,'reach')
   if(verb==='discard'){
    check('anchor' in to&&Number.isSafeInteger(e.capacity)&&(e.capacity??0)>0&&e.opening?.length===3&&v.def.size.every((n,j)=>n<=e.opening![j])&&
     u.outcome!=='dirty'&&!['pint','plate'].includes(recipe(u.key).form),'bin')
   }else check(e.upright&&e.corners?.length===4&&e.corners.every(h=>Math.abs(h)<=.001),'support')
   return [{...this.update(verb==='discard'?{...u,outcome:'discarded'}:u,v,extra),place:to}]
  }
  if(verb==='retire'){
   check(e.confirmed)
   return [{kind:'retire',id,cause:encode({version:1,unit:{...u,outcome:'retired'},...extra})}]
  }
  check(edible(u)&&v.grip,'unusable')
  if(verb==='pass'){
   check(e.consent&&e.level&&e.elapsed!>=1.55&&e.gap!>=0&&e.gap!<.055&&e.distance!>=0&&e.distance!<=1.13&&
    q.recipient&&Number.isSafeInteger(q.resident)&&q.resident!>=0,'contact')
   return this.handoff(u,v,q.resident!,q.recipient,extra)
  }
  if(verb==='open'){
   check(!u.opened&&u.left===u.count)
   return [this.update({...u,opened:true},v,extra)]
  }
  check(verb==='portion'&&e.elapsed!>1.48,'marker')
  const {next,dose}=consume(u,actor)
  return next.left?[this.update(next,v,{dose,...extra})]:this.finish(next,v,'consumed',{dose,...extra})
 }
}
export type CityFood={
 canReceive:(resident:number)=>boolean
 canTake:(item:Item,price:number,point?:ActionPoint)=>boolean
 order:(item:Item,price:number,commit:Apply,collect:boolean,point?:ActionPoint)=>boolean
 give:(id:number,commit:Apply)=>boolean
 expired:()=>boolean
 offer:(id:number,item:Item)=>boolean
 stamp:()=>string|undefined
 inspect:()=>string|undefined
 gesture:()=>{valid:()=>boolean,commit:Apply}|undefined
 season:Apply
 meal:(resident:number,dt:number,eating:boolean)=>{left:number,time:number,lines:number}|undefined
 launch:(mesh:import('three').Mesh,velocity:import('three').Vector3)=>boolean
 flying:()=>boolean
 impact:(xyz:number[])=>void
 empties:()=>number
 dropEmpties:Apply
}
