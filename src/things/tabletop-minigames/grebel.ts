import type {Room} from '../../room.ts'
import type {ActionPoint} from '../../actions.ts'
import {grebel} from '../../west-grebel-plan.ts'
import type {Patch} from './patch.ts'

// The Games Lounge counter on the second floor of Conrad Grebel, in the room's own
// metres. Its six stools face the window wall. See games() in west-grebel-games.ts.
export const level=2,stools=6
const spacing=.886,first=-49.696,row=6.307,top=1.0675,edge=6.6325,inset=.02,size=.24
const stool=(i:number)=>first+spacing*i
export const isLounge=(room:Room|undefined):room is Room=>room?.l.b.id===grebel&&room.level===level
// Two neighbours share a game.
export const pairs=Array.from({length:stools-1},(_,i)=>[i,i+1] as const)

// A sitter faces the counter along +z, so their right is the room's -x.
export function patch(room:Room,i:number):Patch{
  const y=room.y+top,at=(x:number,z:number)=>{const [u,v]=room.world(x,z);return {x:u,y,z:v}}
  const corner=at(stool(i)+size/2,edge+inset),right=at(stool(i)-size/2,edge+inset),far=at(stool(i)+size/2,edge+inset+size)
  return {corner,across:{x:right.x-corner.x,y:0,z:right.z-corner.z},away:{x:far.x-corner.x,y:0,z:far.z-corner.z}}
}
// The seat the room's builder registered, never a copy of it.
export function seat(room:Room,i:number):ActionPoint|undefined{
  const [x,z]=room.world(stool(i),row)
  return room.activity.points.at(x,z)?.find(q=>q.seat!==undefined&&Math.hypot(q.x-x,q.z-z)<.01)
}
// Clear floor one step behind a stool, where its sitter comes from.
export function behind(room:Room,i:number){
  const [x,z]=room.world(stool(i),row-.732)
  return {x,y:room.y,z}
}
