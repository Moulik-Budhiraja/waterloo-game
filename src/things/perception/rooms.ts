import type {Room} from '../../room.ts'
import type {Context} from '../feature-modules/index.ts'
import {local,inRing,bounds,type Pt} from '../../geo.ts'

// Retain simulation surfaces and slots across render eviction. No scene nodes,
// geometry buffers, textures or callbacks into an unloaded Room are retained.
function floorData(room:Room){
 const {origin,yaw,outer,holes,floorVoids,y,h,barriers,sight,level,patrons}=room
 const id=room.l.b.id
 const rect=bounds(outer.map(([x,z])=>local(...origin,yaw,x,z)))
 function toRoom(p:Pt){return local(0,0,-yaw,p[0]-origin[0],p[1]-origin[1])}
 function contains(x:number,z:number){
  return inRing(x,z,outer)&&!holes.some(r=>inRing(x,z,r))
 }
 return {id,level,rect,barriers,sight,y,h,patrons,toRoom,contains,floorVoids,bounds:room.bounds}
}
export type Floor=ReturnType<typeof floorData>
export function interiors(ctx:Context){
 const floors=new Map<string,Floor>(),seen=new WeakSet<Room>()
 function refresh(){
  for(const r of ctx.rooms.live.values())for(const room of r.layers??[r]){
   if(seen.has(room))continue
   seen.add(room)
   for(const [i,s] of room.patrons.entries()){
    if(s.pickup||s.biryaniTill)continue
    const id=200000+Math.abs(room.l.b.id)*149+room.level*8192+i
    ctx.people?.residentPatron?.(id,room.l.b.id,room.level,i,s.type)
   }
   floors.set(room.l.b.id+'/'+room.level,floorData(room))
  }
  return floors
 }
 return {refresh,floors}
}
