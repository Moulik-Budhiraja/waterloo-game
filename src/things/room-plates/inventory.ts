import {sheetFor,replacements} from './campus.ts'
import type {Room} from '../../room.ts'
import type {BuildingRooms} from '../campus-room-registry/index.ts'
import {dais,hallX,hallZ} from '../../davis-plan.ts'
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
export const westFrames=frames.map(f=>{
  const corridor=f.d===1?'1841E':'1841F',opening=corridor+(f.outer?'-outer':'-inner')
  return Object.freeze({...f,corridor,opening,id:parent+'/1/'+opening+'/corridor',
    door:'osm:node/'+(f.d===1?'2882855507':'2882855585'),support:f.support.replace('1842','1841'),
    x:hallX(f.x,-1),normal:-f.normal})
})
export type Frame=typeof frames[number]|typeof westFrames[number]
export function resolveDoor(r:Room,h:BuildingRooms,f:Frame){
  const side=f.corridor.startsWith('1841')?-1:1
  const [east,south]=r.world(hallX(dais.rear,side),hallZ+f.d*dais.entry)
  const found=h.byDoor(f.door).filter(row=>row.parent===parent&&!row.retired&&row.levels.includes(r.level)&&
    row.doors.some(a=>a.id===f.door&&a.verified&&a.level===r.level&&a.side===f.side&&a.corridor===f.corridor&&
      a.height===0&&a.facing!==null&&Math.abs(a.facing-r.yaw+side*Math.PI/2)<.001&&Math.hypot(a.east-east,a.south-south)<=.001))
  const record=side===1?h.get(hall):h.find('1351',1)
  if(!surveyed(r)||found.length!==1||record.status!=='found'||found[0].id!==record.record.id||!record.record.number||
    record.record.number!==found[0].label||!h.floor(r.level).some(row=>row.id===record.record.id))throw Error('Unmatched '+f.id+' '+f.door)
  return record.record
}

// Opening survey is opt-in. The normal builder does not collect CAD panels.
export type Threshold={origin:'divider'|'cad'|'core'|'office'|'lecture',x:number,z:number,y:number,a:number,
  width:number,caption:string,hinge:number}
export const fieldwork=new WeakSet<Room['gfx']>()
export const thresholds=new WeakMap<Room,Threshold[]>()
export function threshold(r:Room,origin:Threshold['origin'],u:number,h:number,v:number,yaw:number,
  width:number,caption='',hinge=0){
  if(!fieldwork.has(r.gfx))return
  const [x,y,z]=r.m.world(u,h,v),[p,,q]=r.m.world(u+Math.sin(yaw),h,v+Math.cos(yaw))
  let list=thresholds.get(r)
  if(!list)thresholds.set(r,list=[])
  list.push({origin,x,y,z,a:Math.atan2(p-x,q-z),width,caption,hinge})
}
export type Entry={end:number,bg:number,fg:number,width:number,role:'plate'|'label'|'divider',text:string,x:number,y:number,z:number,yaw:number,start:number}
export const candidates=new WeakMap<Room,Entry[]>()
export function record(r:Room,role:Entry['role'],text:string,u:number,h:number,v:number,a:number,bg=0,fg=0,width=0){
  const [x,y,z]=r.m.world(u,h,v),[p,,q]=r.m.world(u+Math.sin(a),h,v+Math.cos(a))
  let entries=candidates.get(r)
  if(!entries)candidates.set(r,entries=[])
  const entry={role,text,x,y,z,yaw:Math.atan2(p-x,q-z),start:r.m.indices.length,end:0,bg,fg,width}
  entries.push(entry)
  return entry
}
type Range={id:string,start:number,end:number}
const ranges=new WeakMap<Room,Range[]>()
export const enabled=new WeakSet<Room['gfx']>()
// The additional survey joins are for the private draft only. Count the
// constructed gaps here, before the builder discards its local transforms.
export const previewFloor=new WeakSet<Room['gfx']>()
export type Opening={ref?:string,name?:string,x:number,z:number,yaw:number,clear:number,
  glazed:boolean,ring:[number,number][],start:number,end:number}
export const openings=new WeakMap<Room,Opening[]>()
export function surveyOpening(r:Room,entry:Omit<Opening,'start'|'end'>,draw:()=>void){
  const start=r.m.indices.length
  draw()
  if(!surveyed(r)||!previewFloor.has(r.gfx))return
  let list=openings.get(r)
  if(!list)openings.set(r,list=[])
  list.push({...entry,start,end:r.m.indices.length})
}
// 1330 is an open area in the registry. It cannot be assigned a room ID.
export function identified(o:Opening){return !!(o.ref||o.name)&&o.ref!=='1330'}
export const fallback=new WeakMap<Room,Mesh>()
export function vestibule(r:Room,emit:()=>void){
  const start=r.m.indices.length
  emit()
  if(!surveyed(r))return
  const c=candidates.get(r)?.at(-1)
  if(!c||c.start<start||c.role!=='plate')return
  const west=c.text==='DC 1351'&&previewFloor.has(r.gfx)
  if(!west&&c.text!=='DC 1350')return
  const f=(west?westFrames:frames).find(f=>Math.abs(c.z-f.frameZ-f.d*.172)<1e-6&&Math.cos(c.yaw)*f.d>.999999&&
    Math.abs(c.x-hallX(44.776,west?-1:1))<1e-6&&Math.abs(c.y-2.59)<1e-6)
  if(!f)return
  let list=ranges.get(r)
  if(!list)ranges.set(r,list=[])
  list.push({id:f.id,start,end:r.m.indices.length})
}

// The light owner sees the original batch first. Move complete decorative
// ranges only. Preserve the hardware, camera, envelope and atlas keys.
export function separate(r:Room,material:Material){
  if(!enabled.has(r.gfx))return
  const draft=previewFloor.has(r.gfx),expected=draft?8:4
  const sheet=sheetFor(r)
  const list=sheet?replacements(sheet,candidates.get(r)??[]):ranges.get(r)?.slice()
  if(!list||!sheet&&(list.length!==expected||new Set(list.map(q=>q.id)).size!==expected))return
  if(draft&&!sheet)for(const entry of openings.get(r)??[]){
    if(entry.end>entry.start&&identified(entry))list.push({...entry,id:entry.ref??entry.name!})
  }
  const m=r.m,b=new Batch(),map=new Map<number,number>()
  for(const {start,end} of list.sort((a,b)=>b.start-a.start)){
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
  // A floor containing only new signage has no legacy triangles.
  const old=b.mesh(material,true)
  old.name=sheet?'campus-original':'dc-1350-original'
  fallback.set(r,old)
  if(list.length)r.group.add(old)
  else r.cleanup.push(()=>old.geometry.dispose())
}
