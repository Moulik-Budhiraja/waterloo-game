import type {Person} from '../../people.ts'
import type {ActionPoint} from '../../actions.ts'
import {seatLift} from '../../study-terrace.ts'
import {owns} from '../character-animation/layers.ts'
import {boards,supports} from '../sit-anywhere/bench.ts'
import {tracks} from './tracks.ts'
import {fit} from './solve.ts'
import {Vector3} from 'three'
import {pads,unload} from './pads.ts'

export function classify(q:ActionPoint){
  if(q.slide||q.motion==='piano')return {source:'controller',profile:0}
  if(q.aisle)return {source:'aisle',profile:8}
  const owner=supports.get(q)
  if(owner)return {source:'support',profile:({backed:2,backless:2,stool:3,desk:9,flip:1,low:7,ground:11})[owner.profile]}
  if(boards.has(q))return {source:'board',profile:2}
  return {source:'inferred',profile:q.left||q.right||q.radius===1.334?2:1}
}

// Only import already committed holds. Leave approaches, transfer roots,
// work hands and boarding to the owner that supplied the seat.
export const worlds=new WeakSet<object>()
export function importSeat(a:Person,profile:number,time:number,terrace=false){
  unload(a)
  const b=a.body
  if(!profile||!b||b.released||b.controlled||owns(b,'Hips')||owns(b,'Spine')||owns(b,'ThighL')||owns(b,'ThighR'))return
  let parent=a.group.parent
  while(parent&&!worlds.has(parent))parent=parent.parent
  if(!parent)return
  const vehicle=profile===8||profile===10
  const track=tracks.find(t=>t.number===profile&&t.variant===(vehicle?b.seed&1:0))
  if(!track)return
  if(vehicle){
    // Local frame, feet and wrist targets are owned by the cab.
    a.bones.Spine.rotation.x=-track.keys[3][2]*Math.PI/180
    return
  }
  const y=a.group.position.y
  // Study and dining author the entire upper body against stationary props.
  // Fit their trousers without moving the desk, wrist or shoulder frames.
  if(terrace||profile===9){
    const seat=a.group.localToWorld(new Vector3(0,(.461+(terrace?seatLift:0))/a.group.scale.y,.03))
    pads(a,seat,new Vector3(0,1,0),1,.3)
    return
  }
  fit(a,track,{height:y+.461,floor:()=>y},450,time*1000,3)
}
