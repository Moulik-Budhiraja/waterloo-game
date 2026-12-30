import {itemId,type Change,type Inventory,type Place} from '../inventory-and-ownership/index.ts'
import type {Station} from './fronts.ts'

export function kitchen(inv:Inventory){
  const at=(s:Station):Place=>({anchor:s.key,city:'Waterloo',room:String(s.room.l.b.id),level:s.room.level,
    xyz:[s.x,s.y+1.1,s.z],q:[0,Math.sin(s.a/2),0,Math.cos(s.a/2)]})
  function stock(s:Station){
    inv.register('portion/'+s.key,1,{units:[{key:'cold',owner:'player',permitted:['resident'],
      def:{kind:'ingredient',mass:330,size:[220,110,220]},place:at(s)}]})
  }
  const food=(s:Station)=>inv.at(s.key).find(v=>v.def.kind==='ingredient'||v.def.kind==='meal')
  const held=(actor:string)=>inv.held(actor).find(v=>v.def.kind==='ingredient'&&v.grip)
  function change(actor:string,s:Station,verb:string,expected:string){
    const u=verb==='place'?held(actor):food(s)
    if(!u||u.id!==expected||u.sealedBy||u.holder&&u.holder!==actor)return false
    // A shared pantry portion keeps its household pickup grant after the
    // exchange. Only this kit issues that source, with player as owner.
    const shared=u.def.kind==='meal'&&actor==='resident'&&u.owner==='player'&&
      JSON.parse(u.id)[0].startsWith('portion/')
    if(!shared&&u.owner!==actor&&!u.permitted?.includes(actor))return false
    const producer=JSON.parse(u.id)[0],changes:Change[]=[]
    if(verb==='place'){
      if(food(s))return false
      changes.push({id:u.id,kind:'move',place:at(s)})
    }else if(verb==='cook'){
      if(u.def.kind!=='ingredient')return false
      const id=itemId(producer,'meal',1)
      changes.push({id:u.id,kind:'retire',cause:'cooked',successors:[id]},
        {id,kind:'issue',owner:u.owner,def:{kind:'meal',mass:330,size:[220,110,220],portions:4},place:at(s)})
    }else{
      if(u.def.kind!=='meal'&&inv.held(actor).some(v=>v.grip))return false
      changes.push(u.def.kind==='meal'?{id:u.id,kind:'retire',cause:'life'}:{id:u.id,kind:'hold'})
    }
    const q={actor,producer,changes,serial:inv.serial(producer),expected:{},minute:0}
    const plan=inv.preview(q)
    return plan.status==='valid'&&inv.commit({...q,expected:plan.expected}).status==='committed'
  }
  return {stock,food,held,change}
}
