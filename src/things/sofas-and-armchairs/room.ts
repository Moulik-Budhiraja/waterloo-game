import {box,origin,type Frame,type Obstacle,type Request} from './index.ts'

// Stand-in for a supplied room. Route evidence can be independently withdrawn.
export function fixture(frame:Frame,tables:Obstacle[]=[],gap=0,exit=true):Request{
 let foot=0
 return {frame,pose:{...origin,center:[4,0,3]},revision:1,permitted:true,room:{
  instance:'living',support:{id:'floor',ancestors:[],pose:origin,gap:p=>p[1]+(foot++===0?gap/1000:0)},
  required:[],connected:true,route:(_id,_socket,dir)=>exit||dir==='entry',
  obstacles:[box('east',7550,4000,900,8000,3000,'path'),box('opening',4000,7775,2200,450,2000,'door'),
   box('north',4000,-50,8000,100,3000),box('west',-50,4000,100,8000,3000),...tables]
 }}
}

// Isolate the QA room from durable city inventory while exercising the real binding.
import {furniture} from '../furniture-asset-contract/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {seating} from './index.ts'
export function furnished(frame:Frame,obstacles:()=>Obstacle[]){
 const api=furniture(new AbortController().signal,{inventory:createInventory(),damage:new DamageModel()})
 const owner=seating(api),request=fixture(frame,obstacles())
 const handle=owner.publish(request,{provider:'soft-seating',key:frame,owner:'player',revision:1,
  place:{city:'Waterloo',level:0,room:'living',anchor:'floor',support:'floor',xyz:request.pose.center,q:request.pose.rotation}},
  {room:()=>fixture(frame,obstacles()).room,dismount:()=>{},ready:id=>!(frame==='futon'&&id==='lie'||frame==='recliner'&&id==='operate')})
 if(!handle)throw Error('Unsupported room')
 return {read:()=>owner.read(handle.id,'player'),seams:()=>owner.crevices(handle.id,'player'),
  dispose(){owner.release(handle);api.clear()}}
}
