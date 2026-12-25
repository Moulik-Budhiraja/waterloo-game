import type {ActionPoint} from '../../actions.ts'
import {seatDriver} from './seat.ts'
import type {Person} from '../../people.ts'
import {places,type Furnishing} from '../../arts-furniture.ts'
import {local} from '../../geo.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {createActions,keyOf,type Action,type Placement} from './index.ts'

export const owner='smart-object-actions'
export function benchAction(name:string,stay:number,permit:Action['permit']):Action{
  return {id:owner+'/'+name,stay:[stay,stay],permit,entry:{ms:450,markers:{contact:250}},loop:{ms:1600,markers:{}},exit:{ms:350,markers:{unload:150}}}
}
export function connect(ctx:Context,residents:Residents,extra:Action[]=[],checkpoint:(()=>void|boolean)|null=ctx.checkpoint,gate?:(phase:string)=>boolean){
  const core=createActions(id=>{
    const person=residents.get(id)
    return !!person&&person.death===undefined&&!person.conditions.some(c=>c.key==='unconscious'&&c.end===null)
  },checkpoint?residents:undefined,checkpoint??undefined)
  const pieces=new Map<string,Furnishing>()
  function attachSeat(actor:string,key:string,person:Person){
    const f=pieces.get(key)
    if(!f||!person.body||!person.npc||residents.forBody(person)!==actor||!core.attach)throw Error('Unbound seat actor '+actor)
    const rig=seatDriver(person,f,(x,z)=>ctx.plan.floor(x,z))
    const off=core.attach(actor,{...rig.driver,sample:pose=>pose.offer.key===key&&residents.forBody(person)===actor&&rig.driver.sample(pose)})
    return {...rig,dispose(){off();rig.dispose()}}
  }
  const service={...core,attachSeat}
  const actions=[benchAction('sit',30000,q=>q.hands!==undefined&&Number.isInteger(q.hands)&&q.hands>=0&&q.hands<=2),
    benchAction('read',60000,q=>!!q.book&&q.hands===2),
    benchAction('eat',45000,q=>!!q.portion&&(q.hands===1||q.hands===2)&&q.consume===true),...extra]
  service.define(owner,actions)
  const site=ctx.physics.streetActivity,life=ctx.city.life
  const points=new Map<object,{key:string,id:string}>(),rows=new Map<string,Placement>()
  for(const source of ['furniture','southTables'] as const){
    const furniture=site?.[source]
    if(!furniture)continue
    for(const f of furniture.items){
      if(!f.seats.length)continue
      const slots=f.seats.map((q,i)=>{
        const [x,z]=local(q.x,q.z,f.yaw,0,.8),yaw=f.yaw+Math.PI
        const mark={x,y:ctx.plan.floor(x,z),z,yaw}
        return {id:String(i),frame:{x:q.x,y:q.y,z:q.z,yaw},approaches:{front:mark},exits:[mark],clearance:.247,resources:[]}
      })
      const data={id:f.id,level:0,part:'seat',revision:1,tags:['bench'],slots,verbs:actions.map(a=>a.id)}
      const provider=owner+'/'+source,key=keyOf(provider,data)
      rows.set(key,data);pieces.set(key,f)
      service.place(provider,[data])
      f.seats.forEach((q,i)=>points.set(q,{key,id:String(i)}))
      service.bind(key,1,{
        ready:()=>f.present&&f.timber,
        clear:(ids,_,phase)=>gate?.(phase)!==false&&ids.every(id=>{
          const i=Number(id),q=f.seats[i] as ActionPoint,mark=slots[i].approaches.front
          if(!furniture.surface(f.id,places[i])||q.y<=-9999||life.usable&&!life.usable(q))return false
          if(phase!=='contact'){
            // Test the final 36 cm from the approach to the edge in both directions.
            for(const d of [0,.12,.24,.36]){
              const [x,z]=local(mark.x,mark.z,f.yaw,0,-d)
              if(ctx.physics.blocked(x,ctx.plan.floor(x,z)+.11,z,slots[i].clearance,1.56))return false
            }
          }
          const near=(n:{x:number,y:number,z:number})=>Math.abs(n.y-q.y)<.76&&Math.hypot(n.x-q.x,n.z-q.z)<.494
          if(ctx.people.selected.some(n=>!n.route&&near(n)))return false
          // Dining roles remain assigned when their bodies leave the draw budget.
          const crowd=ctx.people
          return !crowd.seats.at(q.x,q.z)?.some(n=>n.action==='dining'&&near(n)&&!crowd.guidance.has(n.id)&&
            !crowd.encounters.active.has(n.id)&&!crowd.encounters.unavailable?.(n.id)&&(crowd.flee.get(n.id)??0)<=ctx.player.elapsed)
        })
      })
    }
  }
  const bridge={
    free(point:ActionPoint){
      const row=points.get(point)
      return !row||service.free(row.key,[row.id])
    },
    take(point:ActionPoint){
      const row=points.get(point)
      if(row)return service.occupy(row.key,[row.id],'player','life')??false
    }
  }
  life.occupancy=bridge
  return {service,rows,bridge,dispose(){
    if(life.occupancy===bridge)life.occupancy=undefined
    service.stop()
  }}
}
