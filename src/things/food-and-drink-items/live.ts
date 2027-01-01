import type {ActionPoint,Product} from '../../actions.ts'
import {sources} from './coverage.ts'
import {tables} from './tables.ts'
import {Mesh,Vector3} from 'three'
import {Gestures} from '../../gestures.ts'
import type {Context} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {SaveState} from '../save-state/service.ts'
import {key,type Inventory,type Place} from '../inventory-and-ownership/index.ts'
import {space} from '../held-props-and-grips/impact.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {Journal,interval,type CityFood} from './journal.ts'
import {condition,edible,recipe,type Motion,type Snapshot} from './state.ts'
import type {FoodItems} from './index.ts'
import {bins} from './bins.ts'
import {returns} from './returns.ts'
import {fixed} from '../localized-text-system/screen.ts'

// Let an external motion owner use the same atomic city receipts and spent
// packaging as the legacy projectile, without borrowing its one flight slot.
export const motionOwners=new WeakMap<Context['city'],Pick<Journal,'launch'|'impact'|'active'>>()

export function foodSpace(ctx:Context){
 const where=space(ctx),room=ctx.rooms.active
 // Two unlabelled buildings can share the fallback ref 'exterior'.
 if(room)where.room=key('building',room.l.b.id)
 return where
}

export function install(ctx:Context,service:FoodItems){
 const {city,player:p,rooms,avatar}=ctx,{state,life}=city,d=state.data
 const i=ctx.get<Inventory>('inventory-and-ownership'),clock=ctx.get<GameClock>('game-clock')
 const residents=ctx.get<Residents>('resident-model'),store=ctx.get<SaveState>('save-state')
 const binding=state.property,book=d.property
 if(!binding||!book)return
 for(const [name,points] of sources())service.importOffers(name,points)
 const visited=new WeakSet<NonNullable<typeof rooms.active>>()
 function survey(){
  for(const active of rooms.live.values())for(const room of active.layers??[active]){
   if(visited.has(room))continue
   visited.add(room)
   const id=room.l.b.id,level=room.level
   const points=[...new Set([...room.activity.points.cells.values()].flat())]
   service.importOffers(JSON.stringify([id,level]),points.flatMap(q=>q.product?[{id,level,product:q.product,xyz:[q.x,q.y,q.z]}]:[]))
  }
 }
 const now=()=>clock.now().instant
 let cleaned:number|undefined,tried:number|undefined
 // Cleaners come at midnight. After a refused write, try again a minute later.
 function clean(){
  const {date,dayKey}=clock.now()
  if(dayKey===undefined||dayKey===cleaned)return
  const minute=residents.minute()
  if(minute===tried)return
  tried=minute
  if(journal.collect(Math.floor(clock.serviceInstant(date,0)/60000)))cleaned=dayKey
 }
 // Spots around the feet with room for a cup or a closed box, working outwards.
 function spots(count:number){
  const phys=ctx.physics,where=foodSpace(ctx),found:Extract<Place,{xyz:number[]}>[]=[]
  const lying=journal.active().flatMap(u=>{
   const {place}=i.get(u.id)!
   return 'xyz' in place?[place.xyz]:[]
  })
  for(let n=6;n<66&&found.length<count;n++){
   const r=.15*Math.sqrt(n),a=p.heading+n*2.39996
   const x=p.x+r*Math.sin(a),z=p.z+r*Math.cos(a),y=phys.current?phys.height(x,z):phys.plan.floor(x,z)
   if(!Number.isFinite(y)||Math.abs(p.y-y)>.21||phys.wet(x,z)||phys.blocked(x,y+.08,z,.12,.2)||
    lying.some(([u,h,v])=>Math.abs(h-y)<.5&&Math.hypot(u-x,v-z)<.25)||
    !clear(phys,{x:p.x,y:p.y+.6,z:p.z},{x,y:y+.1,z}))continue
   lying.push([x,y,z])
   found.push({...where,anchor:'waste',xyz:[x,y,z],q:[0,0,0,1]})
  }
  return found
 }
 const current=()=>book.food
 const journal=new Journal({inventory:i,binding,book,now,minute:()=>residents.minute(),checkpoint:ctx.checkpoint,
  save:()=>{state.save();return true},
  durable:()=>store.snapshot('inventory-and-ownership').status==='durable',
  serve(id,item){
   if(d.item||book.food||d.custody||city.out||city.drive.car||life.motion||life.reading||
    !binding.handling.fit?.(item))return false
   book.food=id;d.item=item;life.product=item.type;life.portions=item.left;life.hotLines=0
   state.save()
   return true
  },
  publish:(u,dose)=>service.publish(u,dose)
 },ctx.saved as Snapshot)
 service.bind(journal)
 journal.restoreCarry()
 motionOwners.set(city,journal)
 ctx.onCleanup(()=>motionOwners.delete(city))
 bins(ctx,journal)
 tables(ctx,journal)
 returns(ctx,journal)
 if(book.food&&d.item&&!d.item.exchange){
  if(life.returns.item==='meal'&&d.item.type==='meal'&&!life.looseMeal?.()&&!i.get(book.food)?.def.condition)d.item.exchange=true
  else journal.adopt(book.food,d.item)
 }
 for(const [id,item] of Object.entries(book.looseFood??{}))if(!item.exchange)journal.adopt(id,item)
 ctx.onCleanup(i.bindUse('food',id=>{
  const resolver=ctx.controls.arbitration
  if(!resolver||id!==current()||!life.product||life.motion||resolver.service.current().primary?.verb!=='eat')return
  resolver.edge('primary',true,'Mouse0','mouse')
  resolver.edge('primary',false,'Mouse0','mouse')
 }))
 const received=new Map<number,string>()
 const project=()=>{
  for(const u of journal.active()){
   if(u.recipient===undefined||!u.left)continue
   const n=u.recipient,v=i.get(u.id)
   if(!v?.grip||!v.holder||!['life','food'].includes(v.def.use??''))continue
   received.set(n,u.id)
   if(!city.meals.has(n)){
    const period=interval(n)
    city.meals.set(n,{hands:new Gestures(),type:v.def.kind as NonNullable<typeof life.product>,
     start:p.elapsed-period+(journal.remaining(u.id)??period),interval:period})
   }
  }
  const id=current(),u=id&&journal.readUnit(id)
  if(u&&d.item&&i.get(u.id)?.grip&&!life.product){
   life.product=d.item.type;life.portions=u.left
  }
  if(u&&life.product)life.hotLines=u.lines
 }
 project()
 let flight=journal.active().find(u=>u.flight&&!('solver' in u.flight))?.flight
 if(flight){
  const saved=(ctx.saved as Snapshot|undefined)?.flight
  if(saved?.id===flight.id)flight=saved
  const kind=i.get(flight.id)!.def.kind as NonNullable<typeof life.product>
  const mesh=new Mesh().copy(life.hands.model(kind),false)
  mesh.position.fromArray(flight.xyz);mesh.quaternion.fromArray(flight.q)
  mesh.visible=false;ctx.scene.add(mesh)
  city.projectile={mesh,v:new Vector3(...flight.velocity),end:p.elapsed+flight.remaining}
 }
 // Pending city writes are deliberately absent from Inventory.save().
 // Keep their effects in this session until the same serial reconciles.
 let confirmed=ctx.saved as Snapshot|undefined
 function save(){
  const receipt=book!.receipts.at(-1)
  if(receipt&&!i.save().entries.some(e=>'request' in e&&e.request.producer===receipt.producer&&e.request.serial===receipt.serial))
   return confirmed??{through:0,units:[],timers:[],doses:[]}
  const data=journal.save(),air=city.projectile
  if(air&&flight&&journal.readUnit(flight.id)?.flight)data.flight={...flight,xyz:air.mesh.position.toArray(),
   velocity:air.v.toArray(),q:air.mesh.quaternion.toArray(),remaining:Math.max(0,air.end-p.elapsed)}
  confirmed=data
  return data
 }
 const exchange=(q?:ActionPoint)=>q?.renisonLunch&&life.takeawayOpen()&&life.returns.item==='renison-token'
 const venue=(product:Product,q?:ActionPoint)=>q?{id:rooms.active?.l.b.id??0,level:rooms.active?.level??0,
  product,xyz:[q.x,q.y,q.z]}:undefined
 const food:CityFood={
  canTake(item,price,q){
   if(exchange(q))return binding.canTake({...item,exchange:true})
   const point=venue(item.type,q)
   return !(point&&service.counters.bound(point))&&journal.canTake(item,price,point)
  },
  order(item,price,apply,collect,q){
   // Renison's vessel still includes the entire payload in its 650 g
   // definition. Leave this exchange with its original issuer.
   if(exchange(q)){
    item.exchange=true
    return binding.order(item,price,apply,false,collect)
   }
   const point=venue(item.type,q)
   if(point&&service.counters.bound(point))return false
   const ok=journal.order(item,price,apply,collect,point)
   if(ok&&d.supply)state.outcome?.()
   return ok
  },
  expired(){
   const id=current(),u=id&&journal.readUnit(id)
   return !!u&&!edible(u)
  },
  canReceive:n=>!city.meals.has(n)&&journal.canReceive(n,residents.resolve('city',n)??key('city',n)),
  offer(n,item){
   const id=current(),u=id&&journal.readUnit(id)
   return !!u&&edible(u)&&!item.stolen&&!item.refill&&item.left===u.left&&!city.meals.has(n)
  },
  give(n,apply){
   const id=current(),item=d.item
   if(!id||!item||!food.offer(n,item))return false
   const u=journal.readUnit(id)!
   if(u.opened&&d.work?.kind==='lunch'&&d.work.customer.id===n)return false
   const ok=journal.give(n,residents.resolve('city',n)??key('city',n),apply)
   if(ok)received.set(n,id)
   return ok
  },
  meal(n,dt,running){
   const id=received.get(n)
   if(!id)return
   journal.eat(id,dt,running)
   const after=journal.readUnit(id)
   if(!after?.left||after.recipient!==n){received.delete(n);return {left:0,time:0,lines:0}}
   return {left:after.left,time:edible(after)?interval(n)-(journal.remaining(id)??0):2,lines:after.lines}
  },
  stamp(){
   const id=current(),v=id&&i.get(id)
   return v&&v.grip&&v.holder==='player'&&!v.sealedBy?key(v.id,v.revision):undefined
  },
  inspect(){
   const id=current(),v=id&&journal.view('player',id)
   if(!v)return
   return recipe(v.key).name+' · '+v.left+'/'+v.count+' · '+v.condition+
    (v.deadline!==undefined?' · '+new Date(v.deadline).toISOString():'')
  },
  gesture(){
   const id=current(),item=d.item,seat=life.seat,body=avatar.body,room=rooms.active
   if(!id||!item)return
   const v=i.get(id),left=item.left
   if(!v)return
   let failed=false
   const valid=()=>{
    if(failed)return false
    const u=journal.readUnit(id)
    failed=!(u&&edible(u)&&u.left===left&&i.get(id)===v&&v.grip&&v.holder==='player'&&!v.sealedBy&&
     current()===id&&item===d.item&&item.left===left&&life.portions===left&&life.product===item.type&&
     !d.custody&&!city.out&&!city.drive.car&&life.seat===seat&&p.grounded&&!p.swimming&&!p.mantle&&
     rooms.active===room&&avatar.body===body&&!body?.controlled&&
     !ctx.physics.blocked(p.x,p.y+(seat?1.04:1.43),p.z,.09,.16,'arm'))
    return !failed
   }
   if(!valid())return
   if(left===1&&journal.needsContainerSpace(id,v.revision,residents.minute())){
    city.notify(journal.empties().length?fixed('inventory.food.empties-space'):
     journal.plates().length?fixed('inventory.food.plates-space'):fixed('inventory.food.container-space'))
    return
   }
   return {valid,commit(){
    if(!valid()||p.elapsed-life.started<=1.48)return false
    return journal.bite(id,v.revision,'player',()=>{
     // Both compatibility readers must have the new count before publication.
     life.portions=item.left=left-1
     if(!item.left){delete book.food;delete d.item}
     state.save()
     return true
    })
   }}
  },
  season:()=>!!book.food&&journal.season(book.food),
  launch(mesh,v){
   const id=book.food
   if(!id||flight)return false
   if(d.item?.exchange)return binding.launch()
   const next:Motion={id,...foodSpace(ctx),xyz:mesh.position.toArray(),q:mesh.quaternion.toArray(),velocity:v.toArray(),remaining:3}
   const launched=journal.launch(next,()=>{
    delete book.food;delete d.item
    state.save();return true
   })
   if(launched)flight=next
   return launched
  },
  flying(){
   const where=foodSpace(ctx)
   return !flight||flight.room===where.room&&flight.level===where.level&&flight.city===where.city
  },
  impact(xyz){
   const id=flight?.id
   if(!id){if(book.projectile)binding.impact();return}
   const [x,y,z]=xyz,ground=ctx.physics.height(x,z)
   const place:Place={city:flight!.city,room:flight!.room,level:flight!.level,anchor:key('waste',id),
    xyz:[x,food.flying()&&Number.isFinite(ground)?ground:y,z],q:[0,0,0,1]}
   if(journal.impact(id,place))flight=undefined
  },
  empties:()=>journal.empties().length,
  dropEmpties:()=>journal.dropEmpties(spots(journal.empties().length))
 }
 state.food=food;life.seasonOrder=food.season
 life.canConsume=()=>{
  const id=current(),u=id&&journal.readUnit(id)
  return (!!d.item?.exchange||!!u&&edible(u))&&!!food.stamp()
 }
 ctx.onCleanup(()=>{
  if(flight){city.projectile?.mesh.removeFromParent();delete city.projectile}
  delete state.food;delete life.seasonOrder;delete life.canConsume
  for(const n of received.keys()){
   city.meals.get(n)?.hands.held?.removeFromParent()
   city.meals.delete(n)
  }
 })
 return {journal,project,received,food,save,survey,clean}
}
export type Live=NonNullable<ReturnType<typeof install>>
