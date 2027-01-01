import {municipality} from '../held-props-and-grips/municipality.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {carries,type Encounters,type Bag} from '../../encounters.ts'
import type {Physics} from '../../physics.ts'
import {links} from '../game-clock/live.ts'
import {adapters,provider} from './providers.ts'
import {duration as foldDuration} from '../../fold.ts'
import {profiles,key,itemId,type Inventory,type Place,type Change} from './index.ts'

export function clearReach(p:{x:number,y:number,z:number},b:Bag,phys:Physics){
  if(Math.abs(b.y-p.y)>=.65)return false
  const steps=Math.ceil(Math.hypot(b.x-p.x,b.z-p.z)/.04)
  for(let i=1;i<=steps;i++){
    const t=i/steps
    if(phys.blocked(p.x+(b.x-p.x)*t,p.y+.98+(b.y-p.y-.62)*t,p.z+(b.z-p.z)*t,.035,.07))return false
  }
  return true
}
export function satchels(s:Inventory,e:Encounters,minute:()=>number,resolve:(n:number)=>string|undefined,
  room:()=>{city:string,room:string,level:number},clear:(b:Bag)=>boolean){
  const {id,commit,project}=provider(s,'satchels',minute),missing=e.missingBag
  const owners=new Map<number,string>()
  const anchors=new Map<number,Bag>()
  // Draw asks about every visible patron. Keep that path independent of the
  // inventory graph and change the answer only on issue or actual contact.
  const carried=new Map<string,boolean>()
  const grip=(actor:string)=>({actor,slot:'left'})
  function issue(...numbers:number[]){
    const changes:Change[]=[],seen=new Set<string>()
    for(const n of numbers){
      const owner=resolve(n)
      if(!owner||seen.has(owner)||carried.has(owner)||missing?.(n))continue
      seen.add(owner)
      project(changes,owner,owner,profiles.satchel,grip(owner))
    }
    if(!changes.length)return
    if(commit(changes))for(const owner of seen)carried.set(owner,true)
    else if(numbers.length>1)for(const n of numbers)issue(n)
  }
  e.issuedBag=n=>{
    const owner=resolve(n)
    if(owner&&carried.has(owner))return !e.missingBag?.(n)
  }
  e.missingBag=n=>{
    const owner=resolve(n)
    return owner&&carried.has(owner)?!carried.get(owner):!!missing?.(n)
  }
  e.property=(action,b)=>{
    const n=b.id,owner=owners.get(n)??resolve(n)
    if(!owner)return false
    const unit=id(owner),old=s.get(unit),changes:Change[]=[]
    if(!old)project(changes,owner,owner,profiles.satchel,grip(owner))
    let actor='player'
    if(action==='drop'){
      actor=e.carrying===n?'player':owner
      if((old?.holder??owner)!==actor)return false
      const place:Place={...room(),anchor:key('satchel',n),xyz:[b.x,b.y,b.z],q:[0,Math.sin(b.angle/2),0,Math.cos(b.angle/2)]}
      changes.push({id:unit,kind:'drop',place})
    }else if(action==='pickup'){
      if(!old||old.holder||anchors.get(n)!==b||!clear(b))return false
      changes.push({id:unit,kind:'take',case:key(owner,s.serial('satchels')),location:key('satchel',n),place:grip(actor)})
    }else{
      if(old?.holder!=='player'||owner!==resolve(n)||!clear(b))return false
      changes.push({id:unit,kind:'recover',case:old.thefts?.[0],place:grip(owner)})
    }
    if(!commit(changes,actor))return false
    carried.set(owner,action==='return')
    if(action==='drop')anchors.set(n,b)
    else anchors.delete(n)
    if(action==='return')owners.delete(n)
    else owners.set(n,owner)
    return true
  }
  for(const v of s.byProvider('satchels')){
    const p=v.place
    carried.set(v.owner,v.holder===v.owner)
    if(v.holder===v.owner)continue
    const last=s.history(v.id).flatMap(event=>event.terms.changes).reverse().find(c=>c.id===v.id&&c.kind==='drop')?.place
    if(!last||!('anchor' in last))continue
    const n=JSON.parse(last.anchor)[1]
    owners.set(n,v.owner)
    if(v.holder==='player')e.carrying=n
    else if('xyz' in p){
      const b={id:n,x:p.xyz[0],y:p.xyz[1],z:p.xyz[2],angle:2*Math.atan2(p.q[1],p.q[3])}
      e.bags.set(n,b)
      anchors.set(n,b)
    }
  }
  return {issue,stop(){delete e.issuedBag;e.missingBag=missing;e.property=undefined}}
}

export function install(ctx:Context,s:Inventory,r:Residents){
  const {city,people,physics}=ctx,life=city.life,e=people.encounters
  const api=adapters(s,r.minute,(ns,n)=>r.resolve(ns,n)??key(ns,n))
  const bags=satchels(s,e,r.minute,n=>r.resolve('city',n),()=>({city:municipality(ctx.player.x,ctx.player.z),room:physics.current?.b.ref??'exterior',
    level:ctx.rooms.active?.level??0}),b=>!city.satchels.air.has(b.id)&&clearReach(ctx.player,b,physics))
  ctx.onCleanup(bags.stop)
  people.belongings=selected=>{
    const actors=selected.flatMap(v=>r.resolve('city',v.id)??[])
    const arrivals=actors.filter(actor=>!s.get(itemId('resident-model',key('wallet',actor))))
    if(arrivals.length)s.adopt({people:[...new Set(arrivals)],items:[],marks:[]})
    bags.issue(...selected.filter(v=>carries(v,e)).map(v=>v.id))
  }
  ctx.onCleanup(()=>{delete people.belongings})
  people.belongings(people.selected)
  const station=people.station,homes=links.get(city)?.homes,pets=life.pets
  if(station){
    for(const c of station.cases){
      const saved=s.get(itemId('response',c.bag,1))
      if(!saved)api.response(c)
      else if(saved.holder==='player'){
        station.transfer(c,station.player)
        // Only custody saves a case. Without one nobody is looking for the player,
        // but the owner still has to be able to take the bag back.
        if(c.state==='quiet')c.state='closed'
      }
      else if(saved.sealedBy)station.transfer(c,station.officer)
    }
    station.property=api.response
    ctx.onCleanup(()=>{station.property=undefined})
  }
  if(homes){
    const project=()=>api.books(homes.s,homes.s.ground?physics.plan.floor(homes.s.ground.x,homes.s.ground.z):undefined)
    project()
    homes.guard.property=project
    ctx.onCleanup(()=>{homes.guard.property=undefined})
  }
  if(pets){
    api.care(pets.s)
    pets.property=()=>api.care(pets.s)
    ctx.onCleanup(()=>{pets.property=undefined})
  }
  api.restoreLaundry(life.shirt,foldDuration);api.restoreMeal(life.returns,city.state.data)
  life.shirt.changed=()=>api.laundry(life.shirt)
  life.returns.changed=()=>api.changeMeal(life.returns)
  life.looseMeal=()=>api.looseMeal(city.state.data)
  const {handling,settle}=city.state.property!
  handling.exchange={
    fits:(def,place)=>api.canTakeMeal(life.returns,def,place),
    collect(){life.returns.item='meal';life.returns.changed?.()},
    empty:()=>life.emptyMeal()
  }
  ctx.onCleanup(api.watchMealPack(life.returns,()=>city.state.data))
  ctx.onCleanup(()=>{delete life.shirt.changed;delete life.returns.changed;delete life.looseMeal;delete handling.exchange})
  api.city(city.state.data)
  life.hasCourseCopy=api.hasCourseCopy
  life.borrowCourseCopy=api.borrowCourseCopy
  ctx.onCleanup(()=>{delete life.hasCourseCopy;delete life.borrowCourseCopy})
  city.state.fleetTransfer=(next,apply)=>api.fleet(next,settle,apply)
  city.state.cycleTransfer=apply=>api.motorcycle(settle,apply)
  ctx.onCleanup(()=>{delete city.state.fleetTransfer;delete city.state.cycleTransfer})
  city.state.outcome=()=>api.city(city.state.data)
  ctx.onCleanup(()=>{city.state.outcome=undefined})
  return bags
}
