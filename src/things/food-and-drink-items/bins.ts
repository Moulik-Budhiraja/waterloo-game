import {InstancedMesh,Matrix4,Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {createResolver} from '../interaction-arbitration/index.ts'
import {action,adapter,space} from '../interaction-arbitration/live.ts'
import type {Journal} from './journal.ts'
import {recipe} from './state.ts'
import {foodName} from './names.ts'
import {ref} from '../localized-text-system/index.ts'

// Furniture's round bin has a 201 mm inner radius and a lip at 0.803 m.
// Until there is a waste owner, give each placed bin a conservative 12 slots.
// Never infer a receptacle from a sign, a similarly coloured mesh or a counter.
export function bins(ctx:Context,journal:Journal){
 const resolver=ctx.get<ReturnType<typeof createResolver>>('interaction-arbitration')
 const inventory=ctx.get<Inventory>('inventory-and-ownership')
 const {city,player:p,rooms}=ctx
 const m=new Matrix4(),aim=new Vector3(),capacity=12
 ctx.onCleanup(resolver.register(adapter('food-bin',()=>{
  const room=rooms.active
  if(!room||city.exchange||city.life.motion||city.life.seat||city.out||city.open||city.drive.car||city.state.data.custody||
   !p.grounded||ctx.controls.arbitration?.qa?.isolated)return []
  const {data}=city.state,held=data.property?.food
  const item=held&&city.life.product?journal.readUnit(held):
   journal.active().find(u=>u.outcome==='shell'&&inventory.get(u.id)?.holder==='player')
  if(!item||['plate','pint'].includes(recipe(item.key).form))return []
  const v=inventory.get(item.id)!
  if(!v||v.sealedBy||item.left&&!v.grip)return []
  const bins=room.group.getObjectByName('bin')
  if(!(bins instanceof InstancedMesh))return []
  const offers=[]
  for(let n=0;n<bins.count;n++){
   bins.getMatrixAt(n,m)
   aim.set(0,.803,0).applyMatrix4(m).applyMatrix4(room.group.matrixWorld)
   const radius=.201*m.getMaxScaleOnAxis()
   if(Math.hypot(v.def.size[0],v.def.size[2])/2000+.004>radius||
    Math.hypot(aim.x-p.x,aim.y-p.y-1.374,aim.z-p.z)>1.2)continue
   const anchor=JSON.stringify(['food-bin',room.l.b.id,room.level,n])
   if(inventory.at(anchor).length>=capacity)continue
   const base={x:aim.x,y:room.y,z:aim.z}
   const label=ref(item.left?'interaction.prompt.discard-food':'interaction.prompt.discard-empty',{food:foodName(item.key)})
   offers.push(action(anchor,'dispose',label,135,
    ()=>rooms.active===room&&!city.exchange&&!city.life.motion&&journal.deposit(item.id,v.revision,anchor,capacity,()=>{
     if(!data.item||!city.life.product)return false
     delete data.item
     city.life.product=undefined;city.life.portions=city.life.hotLines=0
     if(city.life.hands.held)city.life.hands.held.visible=false
     city.state.save()
     return true
    }),{
     revision:JSON.stringify([item.id,v.revision]),space:space(base,1.2,.79,aim.y-room.y,radius)}))
  }
  return offers
 },()=>{})))
}
