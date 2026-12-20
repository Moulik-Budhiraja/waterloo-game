import type {Context} from '../feature-modules/index.ts'
import {key,type Inventory} from '../inventory-and-ownership/index.ts'
import type {createResolver} from '../interaction-arbitration/index.ts'
import {action,adapter,space} from '../interaction-arbitration/live.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {foodSpace} from './live.ts'
import type {Journal} from './journal.ts'
import {recipe} from './state.ts'
import {supports,type Rest} from './placements.ts'

// Only the empty place settings recorded by the furniture builder can be
// targeted. In particular a display plate is never a free meal.
export function tables(ctx:Context,journal:Journal){
 const {city,player:p,rooms}=ctx,{state,life}=city
 const resolver=ctx.get<ReturnType<typeof createResolver>>('interaction-arbitration')
 const inventory=ctx.get<Inventory>('inventory-and-ownership')
 const book=state.data.property!,binding=state.property!
 const busy=()=>city.exchange||life.motion||life.seat||life.reading||city.out||city.open||
  city.drive.car||state.data.custody||!p.grounded||p.swimming||p.mantle||ctx.controls.arbitration?.qa?.isolated
 function target(seat:Rest){
  const room=rooms.active!,{at:[u,h,v],yaw,width,depth}=seat
  const [x,z]=room.world(u,v),y=room.y+h,a=room.yaw+yaw
  if(Math.hypot(p.x-x,p.z-z)>1.2)return
  const anchor=key('food-table',room.l.b.id,room.level,Math.round(u*1000),Math.round(h*1000),Math.round(v*1000))
  const existing=inventory.at(anchor)
  const putting=!!book.food
  if(existing.length!==Number(!putting))return
  const id=book.food??existing[0]?.id
  if(!id)return
  const unit=inventory.get(id),item=putting?state.data.item:book.looseFood?.[id]
  if(!item||!unit||unit.sealedBy||unit.owner!=='player'||item.exchange||item.stolen||
   putting&&(!unit.grip||!life.product)||!putting&&state.data.item)return
  const row=journal.readUnit(id)
  if(!row?.left||row.left!==item.left||row.recipient!==undefined)return
  const [w,t,d]=unit.def.size
  if(w+8>width*1000||d+8>depth*1000)return
  const where=foodSpace(ctx)
  if(!putting&&(!('xyz' in unit.place)||unit.place.support!==anchor||unit.place.room!==where.room||
   unit.place.city!==where.city||unit.place.level!==where.level))return
  const shoulder={x:p.x,y:p.y+1.374,z:p.z},aim={x,y:y+t/2000,z}
  // Sweep the centre and four outer edges to the clear top of the table.
  function reachable(){
   if(Math.hypot(p.x-x,p.y+1.374-aim.y,p.z-z)>1.2)return false
   for(const i of [-1,1])for(const j of [-1,1]){
    const dx=i*(w+8)/2000,dz=j*(d+8)/2000
    if(!clear(ctx.physics,shoulder,{x:x+dx*Math.cos(a)+dz*Math.sin(a),y:y+.005,z:z+dz*Math.cos(a)-dx*Math.sin(a)}))return false
   }
   return true
  }
  if(!reachable())return
  const label=(putting?'Set down ':'Pick up ')+recipe(row.key).name
  return action(anchor,putting?'place':'pickup',label,145,()=>{
   if(busy()||room!==rooms.active||inventory.get(id)!==unit||!reachable()||
    inventory.at(anchor).length!==existing.length)return false
   if(putting){
    if(book.food!==id||state.data.item!==item||!life.product)return false
    if(!binding.dropOrder(id,{...where,anchor,support:anchor,xyz:[x,y,z],q:[0,Math.sin(a/2),0,Math.cos(a/2)]}))return false
    life.product=undefined;life.portions=life.hotLines=0
    if(life.hands.held)life.hands.held.visible=false
    city.activity?.sync('life',{hands:null})
   }else{
    if(state.data.item||book.food||book.looseFood?.[id]!==item||!binding.handling.fit?.(item))return false
    if(!binding.settle('city-property',[{id,kind:'hold',holder:null}],'player',undefined,()=>{
     delete book.looseFood![id]
     book.food=id;state.data.item=item
     life.product=item.type;life.portions=item.left;life.hotLines=row.lines
     state.save();return true
    }))return false
   }
   ctx.checkpoint()
   return true
  },{revision:unit.revision,space:space({x,y:room.y,z},1.2,.79,aim.y-room.y,Math.max(w,d)/2000+.004)})
 }
 ctx.onCleanup(resolver.register(adapter('food-table',()=>{
  const room=rooms.active
  if(!room||busy()||(!book.food&&!book.looseFood))return []
  return (supports.get(room)??[]).flatMap(s=>target(s)??[])
 },()=>{})))
}
