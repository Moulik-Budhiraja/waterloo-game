import type {Context} from '../feature-modules/index.ts'
import type {createResolver} from '../interaction-arbitration/index.ts'
import {action,adapter,pointKey,space} from '../interaction-arbitration/live.ts'
import {label} from '../localized-text-system/city.ts'
import {legacy} from './catalogue.ts'
import type {Journal} from './journal.ts'
import {recipe} from './state.ts'

// A café that serves meals on its own plates takes them back at the counter,
// out of the player's hands or backpack. Its tables have no tray slots.
export function returns(ctx:Context,journal:Journal){
 const resolver=ctx.get<ReturnType<typeof createResolver>>('interaction-arbitration')
 const {city,player:p,rooms}=ctx,{life,state}=city
 const busy=()=>city.exchange||life.motion||life.seat||life.reading||city.out||city.open||city.drive.car||state.data.custody||
  !p.grounded||p.swimming||p.mantle||ctx.controls.arbitration?.qa?.isolated
 ctx.onCleanup(resolver.register(adapter('food-return',()=>{
  const room=rooms.active
  if(!room||busy())return []
  const {id}=room.l.b,{level}=room,plates=journal.plates(id)
  if(!plates.length)return []
  return (room.activity.points.at(p.x,p.z)??[]).flatMap(q=>{
   if(!q.product||Math.hypot(q.x-p.x,q.z-p.z)>q.radius||
    recipe(legacy(q.product,{id,level,product:q.product,xyz:[q.x,q.y,q.z]}).key).form!=='plate')return []
   // Ahead of buying another meal from the same counter.
   return [action(pointKey(q,'food-return'),'return',label('inventory.food.return-plates'),155,
    ()=>rooms.active===room&&!busy()&&journal.returnPlates(id),
    {revision:JSON.stringify(plates.map(u=>u.id)),space:space(q,q.radius,.79,1.048)})]
  })
 },()=>{})))
}
