import type {Controller} from './index.ts'
import {ticket} from './adapters.ts'

export const fleetGates=new WeakMap<object,ReturnType<typeof fleetGate>>()
// The scripted shell, petro and outbound curves enter the same intersection
// from three different directions. Their own motion must still stop on amber.
export function fleetGate(c:Controller){
 let active=''
 return (movement:string,remaining:number)=>{
  if(active&&(movement!==active||remaining< -43)){
   c.observe(ticket(c,active,'fleet','fleet'),active,false);active=''
  }
  if(!movement)return false
  if(remaining<0){
   if(!active&&remaining>=-43){
    active=movement
    c.observe(ticket(c,movement,'fleet','fleet'),movement,true)
   }
   return true
  }
  const gate=c.gate(movement,true)
  return gate.walk&&!gate.conflict&&gate.exit
 }
}
