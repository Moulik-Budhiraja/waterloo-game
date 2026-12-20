import type {Room} from '../../room.ts'
import type {BuildingRooms} from '../campus-room-registry/index.ts'
import {dais,hallZ} from '../../davis-plan.ts'
import {Batch} from '../../mesh.ts'
import type {Material,Mesh} from 'three'

export const parent='campus-building-registry/places/uw-451a9e7c-9d83-48c3-b6b4-ac090b915b40'
export const hall='room-000044'
export const standard=Object.freeze({
  checked:'2026-12-20',scope:'DC',substrate:'coated backing, matte plastic insert',
  source:'https://uwaterloo.ca/facilities/policies-guidelines/interior-signage',
  plan:'https://www2.cms.math.ca/Events/winter17/DC-floor1.pdf',
  observed:'April 2016 floor 1, 1842E/F to 1350. DC trim in davis-halls.ts and backing in room.ts.',
  chosen:'240 × 122 mm, 14 + 5 mm, #45484a / #263548 / #fffaf0. Return locations fitted to game walls.',
  raised:'unknown',braille:'unknown'
})
export function surveyed(r:Room){return r.l.b.id===43250595&&r.l.b.ref==='DC'&&r.level===1}

// Two *thresholds* in the registry. Each corridor has two successive frames
// before the turn into the hall. The other raw OSM marks are not entrances.
export const frames=([1,-1] as const).flatMap(d=>[true,false].map(outer=>{
  const corridor=d===1?'1842E':'1842F'
  const opening=corridor+'-'+(outer?'outer':'inner')
  const frameZ=hallZ+d*(outer?6.55:4.512)
  return Object.freeze({
    id:parent+'/1/'+opening+'/corridor',opening,corridor,d,outer,frameZ,
    door:'osm:node/'+(d===1?'2882855664':'2882855737'),
    support:'dc-1/'+corridor+(outer?'/hall-return':'/booth-return'),
    x:outer?dais.rear-.073:43.774+.073,z:frameZ+d*.46,
    y:1.53,normal:outer?-1:1,side:'corridor'
  })
}))
export type Frame=typeof frames[number]
export function resolveDoor(r:Room,h:BuildingRooms,f:Frame){
  const [east,south]=r.world(dais.rear,hallZ+f.d*dais.entry)
  const found=h.byDoor(f.door).filter(row=>row.parent===parent&&!row.retired&&row.levels.includes(r.level)&&
    row.doors.some(a=>a.id===f.door&&a.verified&&a.level===r.level&&a.side===f.side&&a.corridor===f.corridor&&
      a.height===0&&a.facing!==null&&Math.abs(a.facing-r.yaw+Math.PI/2)<.001&&Math.hypot(a.east-east,a.south-south)<=.001))
  const record=h.get(hall)
  if(!surveyed(r)||found.length!==1||found[0].id!==hall||record.status!=='found'||!record.record.number||
    record.record.number!==found[0].label||!h.floor(r.level).some(row=>row.id===hall))throw Error('Unmatched '+f.id+' '+f.door)
  return record.record
}

type Entry={role:'plate'|'label'|'divider',text:string,x:number,y:number,z:number,yaw:number,start:number}
export const candidates=new WeakMap<Room,Entry[]>()
export function record(r:Room,role:Entry['role'],text:string,u:number,h:number,v:number,a:number){
  const [x,y,z]=r.m.world(u,h,v),[p,,q]=r.m.world(u+Math.sin(a),h,v+Math.cos(a))
  let entries=candidates.get(r)
  if(!entries)candidates.set(r,entries=[])
  entries.push({role,text,x,y,z,yaw:Math.atan2(p-x,q-z),start:r.m.indices.length})
}
type Range={id:string,start:number,end:number}
const ranges=new WeakMap<Room,Range[]>()
export const enabled=new WeakSet<Room['gfx']>()
export const fallback=new WeakMap<Room,Mesh>()
export function vestibule(r:Room,emit:()=>void){
  const start=r.m.indices.length
  emit()
  if(!surveyed(r))return
  const c=candidates.get(r)?.at(-1)
  if(!c||c.start<start||c.role!=='plate'||c.text!=='DC 1350')return
  const f=frames.find(f=>Math.abs(c.z-f.frameZ-f.d*.172)<1e-6&&Math.cos(c.yaw)*f.d>.999999&&
    Math.abs(c.x-44.776)<1e-6&&Math.abs(c.y-2.59)<1e-6)
  if(!f)return
  let list=ranges.get(r)
  if(!list)ranges.set(r,list=[])
  list.push({id:f.id,start,end:r.m.indices.length})
}

// The light owner sees the original batch first. Move just the four complete
// decorative ranges. Preserve the hardware, camera, envelope and atlas keys.
export function separate(r:Room,material:Material){
  if(!enabled.has(r.gfx))return
  const list=ranges.get(r)
  if(!list||list.length!==4||new Set(list.map(q=>q.id)).size!==4)return
  const m=r.m,b=new Batch(),map=new Map<number,number>()
  for(const {start,end} of list.reverse()){
    for(const i of m.indices.splice(start,end-start)){
      if(!map.has(i)){
        map.set(i,b.kinds.length)
        for(const key of ['positions','colors','normals'] as const)b[key].push(...m[key].slice(3*i,3*i+3))
        b.kinds.push(m.kinds[i])
        b.uvs.push(m.uvs[2*i],m.uvs[2*i+1])
      }
      b.indices.push(map.get(i)!)
    }
  }
  const old=b.mesh(material,true)
  old.name='dc-1350-original'
  fallback.set(r,old)
  r.group.add(old)
}
