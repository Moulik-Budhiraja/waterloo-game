import {STEEL,type Batch} from './mesh.ts'

// Wall fountain with a bottle filler, on Elkay's LZS8WSLK envelope.
// Width includes the side push bars, depth the one at the front.
export const fixture={width:.4667,depth:.4826,bottom:.318,top:1.31}
export function fountainMass(m:Batch){
  const {width:w,depth:d,top}=fixture
  m.box(0,.502,.107,.447,.368,.214,0xd9d6d1)
  m.box(0,.741,d/2,w,.11,d,0xaeaca4)
  m.box(0,(top+.796)/2,.045,.458,top-.796,.09,0xb4b8b9,STEEL)
}
