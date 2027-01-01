import type {Scene,Object3D} from 'three'
import type {Crowd} from '../../crowd.ts'
import type {Person} from '../../people.ts'
import type {Stroll} from '../../paths.ts'
import {firstName,type CityState} from '../../city-state.ts'
import type {Residents} from './index.ts'
import {actors,worlds,type Source} from './bodies.ts'
import {steward} from '../../supply.ts'

export function walkKey(m:Pick<Stroll,'path'|'companionSeed'>){
  return JSON.stringify([m.companionSeed??0,...m.path.flatMap(([x,z])=>[Math.round(x*100),Math.round(z*100)])])
}
export function patron(r:Residents,n:number,building:number,level:number,slot:number,action:string){
  const id=r.role('patron',JSON.stringify([building,level,slot]),firstName(n),action==='counter'?'shop':'office',n)
  r.alias(n,id)
  return id
}
export function identify(r:Residents,[ns,k,name,duty,home]:Source){
  if(ns==='player')return
  if(ns==='town')return r.resolve(ns,k)
  if(ns==='city'&&typeof k==='number')return r.resolve(ns,k)??r.role(ns,k,firstName(k),'office',k)
  return r.role(ns,k,name,duty,undefined,home,ns==='care'?'["care-household"]':undefined)
}
export function catalogue(r:Residents,c:Crowd){
  const slots=new Map<string,number>()
  function add(n:number,ns:string,k:string,duty='office'){
    const base=ns+k,slot=slots.get(base)??0
    slots.set(base,slot+1)
    r.alias(n,r.role(ns,JSON.stringify([k,slot]),firstName(n),duty,n))
  }
  for(const m of c.walks.paths){
    const k=walkKey(m),slot=(m as Stroll&{identity?:{slot:number}}).identity?.slot
    if(slot===undefined)add(m.tag,'walk',k)
    else r.alias(m.tag,r.role('walk',JSON.stringify([k,slot]),firstName(m.tag),'office',m.tag))
  }
  const seats=new Map([...c.seats.cells.values()].flat().map(q=>[q.id,q]))
  for(const q of seats.values())add(q.id,'seat',JSON.stringify([q.x,q.z,q.a,q.terrace??null]))
  for(const q of c.riders){
    const {train,part,u,v,driver}=q.seat!
    add(q.id,'train',JSON.stringify([train.dir,part,u,v]),driver?'driver':'office')
  }
  for(const [n,id] of [[54,'p0054'],[26,'p0026'],[18,'p0018'],[21,'p0021']] as const)r.alias(9000000000+n,id)
  for(const n of [9000000001,steward])add(n,'staff',String(n),'shop')
  identify(r,['care','Mina','Mina','student'])
  identify(r,['care','Jules','Jules'])
}
const driverSlots=new WeakMap<object,number>()
export function sources(r:Residents,c:Crowd,scene:Scene,city:CityState){
  catalogue(r,c)
  c.residentRole=(n,ns,k,slot)=>r.alias(n,r.role(ns,JSON.stringify([k,slot]),firstName(n),'office',n))
  const world=worlds.get(c)
  const held=new Map<Person,{id:string,release:()=>void}>()
  const installed=new WeakMap<Person,{source:Source,id?:string}>()
  const spawn=(driver:{id:number})=>{
    const n=800000+driver.id,previous=driverSlots.get(driver)
    const id=r.driver(n,previous)
    if(previous===undefined)delete city.data.people[n]
    driverSlots.set(driver,JSON.parse(id)[1])
  }
  if(world){
    // A surviving city receipt may predate the restored resident checkpoint.
    // Reserve those spawn numbers before this navigation assigns any cars.
    for(const receipt of city.data.incidents??[]){
      for(const [n,id] of Object.entries(receipt.participants??{})){
        if(typeof id!=='string'||!/^\["traffic",[1-9]\d*\]$/.test(id))continue
        const slot=JSON.parse(id)[1]
        if(Number.isSafeInteger(slot)&&Number.isSafeInteger(+n)&&+n>=800000)r.driver(+n,slot)
      }
    }
    for(const name of ['Mina','Jules'] as const){
      const id=r.resolve('care',name)!
      r.project(id,'care',()=>({...world.care.people[name],revision:world.care.revision,
        ...(name==='Mina'?{pets:world.care.pets}:{} )}))
    }
    for(const d of world.traffic.cars)spawn(d)
    world.traffic.residentSpawn=spawn
  }
  if(c.encounters)c.encounters.missingBag=n=>{
    const id=r.resolve('city',n),status=id&&r.fact(id,'city','satchel')
    return status==='dropped'||status==='taken'
  }
  c.residentPatron=(...args)=>patron(r,...args)
  function sync(){
    const next=new Map<Person,string>()
    for(const ref of actors){
      const a=ref.deref()
      if(!a){actors.delete(ref);continue}
      let node:Object3D|null=a.group
      let visible=true
      while(node&&node!==scene){visible&&=node.visible;node=node.parent}
      if(node!==scene)continue
      const source=a.residentSource!,previous=installed.get(a)
      const id=source[0]!=='city'&&previous?.source===source?previous.id:identify(r,source)
      if(previous?.id!==id||previous?.source!==source)installed.set(a,{source,id})
      const trip=id&&c.errands?.get(id)
      if(trip!==undefined&&(source[0]!=='city'||source[1]!==trip))a.group.visible=false
      else if(id&&visible)next.set(a,id)
    }
    // Resolve competing roles before releasing anyone, so a stale release
    // cannot detach the incoming driver or a returning appointment.
    const winners=new Map<string,Person>()
    const rank=(a:Person)=>{
      const [ns,k]=a.residentSource!
      const priority=ns==='city'&&!c.encounters?.active.has(Number(k))?2:ns==='city'?0:1
      return priority+JSON.stringify(a.residentSource)
    }
    for(const [a,id] of next){
      const incumbent=winners.get(id)
      if(!incumbent){winners.set(id,a);continue}
      const winner=rank(a)<rank(incumbent)?a:incumbent
      const loser=winner===a?incumbent:a
      loser.group.visible=false
      next.delete(loser)
      winners.set(id,winner)
    }
    for(const [a,h] of held)if(next.get(a)!==h.id){h.release();held.delete(a)}
    for(const [a,id] of next){
      if(held.has(a)&&r.forBody(a)===id)continue
      const state=r.current(id)
      if(r.get(id)?.death!==undefined||state?.present||state?.absent){a.group.visible=false;continue}
      held.set(a,{id,release:r.bind(id,JSON.stringify(a.residentSource),a)})
    }
  }
  if(world)world.sync=sync
  function observe(enabled:boolean){
    if(world)world.sync=enabled?sync:undefined
    if(enabled)sync()
    else {for(const h of held.values())h.release();held.clear()}
  }
  return {sync,observe,stop(){
    if(world){world.sync=undefined;world.traffic.residentSpawn=undefined}
    if(c.encounters)c.encounters.missingBag=undefined
    c.residentRole=undefined
    c.residentPatron=undefined
    for(const h of held.values())h.release()
    held.clear()
  }}
}
