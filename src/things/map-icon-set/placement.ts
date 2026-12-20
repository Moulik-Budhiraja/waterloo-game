import {lookup,type Box,type MapId,type MapRecord,type MapView,type Surface} from './index.ts'
import {overlaps} from '../ui-framework/index.ts'

const validId=(id:MapId)=>typeof id==='string'?!!id.trim():Number.isSafeInteger(id)
export function validView(v:MapView){
  return v&&typeof v.project==='function'&&(v.clip==='circle'||v.clip==='rect')&&
    Number.isFinite(v.player?.x)&&Number.isFinite(v.player.z)&&
    (v.selected===undefined||validId(v.selected))&&Array.isArray(v.exclusions)&&
    v.exclusions.every(b=>b&&[b.x,b.y,b.width,b.height].every(Number.isFinite)&&b.width>=0&&b.height>=0)
}

// Deduplicate before checking access. A final denial must suppress an earlier grant.
export function authorized(rows:readonly MapRecord[]){
  const last=new Map<MapId,MapRecord>()
  for(const r of rows)if(r&&validId(r.id))last.set(r.id,r)
  const records:MapRecord[]=[]
  for(const r of last.values()){
    if(r.permitted!==true||!Number.isFinite(r.x)||!Number.isFinite(r.z)||
      typeof r.key!=='string'||typeof r.name!=='string'||!r.name.trim())continue
    records.push(Object.freeze({...r}))
  }
  return Object.freeze(records)
}

export type Mark={record:MapRecord,x:number,y:number,selected:boolean}
const roles=['waypoint','commitment','home','owned-vehicle']
function order(a:MapId,b:MapId){
  if(typeof a!==typeof b)return typeof a==='number'?-1:1
  return a<b?-1:a>b?1:0
}
export function place(surface:Surface,records:readonly MapRecord[],view:MapView){
  const {width:w,height:h,player,selected,clip}=view
  const marks:Mark[]=[]
  if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return marks
  const mini=surface==='mini',size=mini?16:20,r=size/2,limit=mini?4:8
  const candidates=[]
  for(const record of records){
    if(!record.permitted||!lookup(record.key))continue
    const {x,z,role,id}=record
    const point=view.project(x,z)
    const u=Math.round(point.x),v=Math.round(point.y)
    if(!Number.isFinite(u)||!Number.isFinite(v)||u<r+2||v<r+2||w-u<r+2||h-v<r+2)continue
    if(clip==='circle'&&Math.hypot(Math.abs(u-w/2)+r,Math.abs(v-h/2)+r)>Math.min(w,h)/2-2)continue
    const priority=role?roles.indexOf(role):-1
    candidates.push({record,u,v,rank:id===selected?-1:priority<0?roles.length:priority,
      distance:(x-player.x)**2+(z-player.z)**2})
  }
  candidates.sort((a,b)=>a.rank-b.rank||a.distance-b.distance||order(a.record.id,b.record.id))
  const blocked:Box[]=[...view.exclusions]
  for(const {record,u,v} of candidates){
    const box={x:u-r,y:v-r,width:size,height:size}
    if(blocked.some(b=>overlaps(box,b,2)))continue
    marks.push({record,x:u,y:v,selected:record.id===selected})
    blocked.push(box)
    if(marks.length===limit)break
  }
  return marks
}
