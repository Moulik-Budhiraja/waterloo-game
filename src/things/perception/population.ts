import type {Floor} from './rooms.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {actors,worlds} from '../resident-model/bodies.ts'
import {links} from '../game-clock/live.ts'
import {path,working} from '../../household.ts'
import {local} from '../../geo.ts'
import {Vector3} from 'three'
import {sample} from '../../paths.ts'
import {terraceActivity} from '../../study-terrace.ts'
import {pickupSpot,steward} from '../../supply.ts'
import {deck} from '../../light-rail.ts'
import {roofs} from '../../road-contact.ts'
import {observer} from './actions.ts'
import type {Pose,Sample} from './senses.ts'
import {range} from './senses.ts'

// Read simulation poses at the occurrence, independently of the crowd's render pool.
// Explicit track readers take precedence over this fallback inventory.
export function population(ctx:Context,r:Residents,floors:Map<string,Floor>){
 const c=ctx.people,homes=links.get(ctx.city)?.homes,traffic=worlds.get(c)?.traffic

 const world='waterloo'
 return (time:number,event?:Sample,only?:string)=>{
  const rows=new Map<string,Pose>(),numbers=new Map<string,number>()
  const near=(x:number,z:number)=>!event||event.points.some(p=>Math.abs(x-p.x)<=40&&Math.abs(z-p.z)<=40)||
   event.sound&&Math.max(Math.abs(x-event.sound.x),Math.abs(z-event.sound.z))<=range(event.sound)
  function add(key:string|number,x:number,z:number,y:number|undefined,yaw?:number,stance?:Pose['stance'],down=false,eye?:Pose['eye'],pitch?:number){
   if(!near(eye?.x??x,eye?.z??z))return
   const id=typeof key==='number'?r.resolve('city',key):key
   if(!id||only&&only!==id)return
   const o=observer(r,id,{x,y:y??ctx.plan.floor(x,z),z,world,yaw,stance,eye,pitch,unconscious:down})
   if(!o)return
   rows.set(id,o)
   if(typeof key==='number')numbers.set(id,key)
  }
  if(event&&event.world!==world)return {rows,numbers}
  const seats=new Map([...c.seats.cells.values()].flat().map(s=>[s.id,s]))
  const absent=new Set<string>()
  for(const path of c.walks.paths){
   if(path.absent){
    const id=r.resolve('city',path.tag)
    if(id)absent.add(id)
    continue
   }
   const m={...path};sample(m,time)
   add(m.tag,m.x,m.z,undefined,m.a)
  }
  for(const s of seats.values()){
   if(s.terrace!==undefined&&!terraceActivity(s.terrace,ctx.clock.current().minute/60))continue
   add(s.id,s.x,s.z,s.y,s.a,s.action==='talk'?undefined:'seated')
  }
  add(steward,pickupSpot.x,pickupSpot.z,undefined,-2.64)
  for(const s of c.riders){
   const {train,part,u,v,driver,heading}=s.seat!,q=train.poses[part]
   if(!q||train.run&&!train.run.active)continue
   const [x,z]=local(q.x,q.z,q.a,u,v)
   add(s.id,x,z,q.y+deck+u*q.grade+(driver?.495:.044),q.a+heading,'seated')
  }
  for(const d of traffic?.cars??[]){
   const [x,z]=local(d.x,d.z,d.a,-.374,.04)
   if(!near(x,z))continue
   add(800000+d.id,x,z,ctx.ground.at(x,z)+.12+(roofs[d.body]-1.46)*.79,d.a,'seated')
  }
  if(homes){
   const {s,town}=homes
   const places=[s.ivo,path[5],path[0],working(s,town.people[3])?{x:508.17,z:-601.53}:{x:462.06,z:-690.17}]
   homes.actors.forEach((a,i)=>{
    const person=town.people[i]
    if(i<2&&working(s,person))return
    const {x,z}=a.group.visible?a.group.position:places[i]
    add(person.id,x,z,ctx.physics.height(x,z),a.group.visible?a.group.rotation.y:i>1?2.06:.4)
   })
  }
  for(const room of floors.values()){
   for(const [i,s] of room.patrons.entries()){
    const [x,z]=s.p
    if(!near(x,z)||s.type==='browse'&&room.barriers.blocked(x,s.base+.11,z,.26,1.43))continue
    const n=s.pickup?c.pickup():s.biryaniTill?c.cashier():undefined
    if((s.pickup||s.biryaniTill)&&!n)continue
    const id=n?(s.pickup?n:9000000000+n):200000+Math.abs(room.id)*149+room.level*8192+i
    add(id,x,z,s.base,s.a+Math.PI,['study','seated','dining'].includes(s.type)?'seated':undefined)
   }
  }
  for(const s of c.selected){
   if(s.route&&(s.route.absent||!s.actor?.person.group.visible))continue
   add(s.id,s.x,s.z,s.y,s.a,s.seat||['study','seated','dining'].includes(s.action)?'seated':undefined)
  }
  // Authored actors can be parented to moving vehicles. Use the bound identity,
  // never the previous occupant of a pooled model or a reflection.
  for(const ref of actors){
   const a=ref.deref(),id=a&&r.forBody(a)
   if(!a||!id||absent.has(id)||a.residentSource?.[0]==='response'||only&&only!==id)continue
   const head=a.bones.Head
   const p=a.group.getWorldPosition(new Vector3()),h=head.getWorldPosition(new Vector3())
   const direction=head.getWorldDirection(new Vector3())
   add(id,p.x,p.z,p.y,Math.atan2(direction.x,direction.z),undefined,false,{x:h.x,y:h.y,z:h.z},-Math.asin(Math.max(-1,Math.min(1,direction.y))))
  }
  for(const s of c.encounters.active.values()){
   const id=r.resolve('city',s.id)
   if(id)rows.delete(id)
   if(!s.fatal)add(s.id,s.x,s.z,s.y,s.a,s.mode==='down'?'prone':undefined,s.mode==='down')
  }
  return {rows,numbers}
 }
}
