import {freeze,exact} from '../localized-text-system/catalogue.ts'
import type {Place} from './index.ts'
import {grounds} from './grounds.ts'

/** Somewhere people play: whose it is, what for, and what stands or is drawn on it. */
export type Surface=Readonly<{id:string,name:string,owner:string,sports:readonly string[]
  /** Goals, posts, hoops, a net, bases and so on. */
  fittings:string
  /** The room it is in, as the building's reference and the level. A surface without one is outdoors. */
  room?:readonly [string,number]
  /** Its boundary. The length runs along the local x axis. */
  place:Place}>

/** How big a game of each sport is, where it does not fill its surface. Some surfaces are smaller, and the game then is too. */
export const sizes:Readonly<Record<string,readonly [number,number]>>={basketball:[28.108,15.075],hockey:[60.96,25.908],volleyball:[18,9],'beach-volleyball':[16,8],
  badminton:[13.4,6.1],pickleball:[13.41,6.1],tennis:[23.77,10.97],squash:[9.75,6.4],dodgeball:[18,9],swimming:[25,17.5],'water-polo':[25,17.5],baseball:[54.9,54.9],softball:[45.7,45.7],
  'slo-pitch':[45.7,45.7],curling:[45.72,5],roundnet:[8,8],football:[100.584,59.436],soccer:[100.584,59.436]}
/** The middle of a surface, as big as the sport needs. A ball diamond keeps the end with the home plate. */
export function placeFor({place:p,fittings}:Surface,sport:string,size=sizes[sport]??[p.length,p.width]):Place{
  const length=Math.min(p.length,size[0]),width=Math.min(p.width,size[1]),back=fittings==='bases'?(p.length-length)/2:0
  return freeze({...p,x:p.x-back*Math.cos(p.yaw),z:p.z+back*Math.sin(p.yaw),length,width})
}
/** Whether a point is on a surface, or within a metre of it. */
export function on({place:p}:Surface,{world,x,y,z}:Pick<Place,'world'|'x'|'y'|'z'>){
  const dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
  return world===p.world&&Math.abs(y-p.y)<3&&Math.abs(dx*c-dz*s)<=p.length/2+1&&Math.abs(dx*s+dz*c)<=p.width/2+1
}
const text=(v:unknown)=>typeof v==='string'&&!!v.trim()&&v.length<=120
export function validSurface(r:Surface){
  return !!r&&typeof r==='object'&&exact(r as object as Record<string,unknown>,['id','name','owner','sports','fittings','place',...(r.room===undefined?[]:['room'])])&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id)&&
    [r.id,r.name,r.owner,r.fittings].every(text)&&Array.isArray(r.sports)&&r.sports.length>0&&r.sports.every(text)&&
    (r.room===undefined||Array.isArray(r.room)&&r.room.length===2&&text(r.room[0])&&Number.isSafeInteger(r.room[1]))
}
export const surface=(id:string)=>{const s=grounds.find(g=>g.id===id);if(!s)throw Error('No surface '+id);return s}
/** The rows of the map, and those that other items add for places they build. */
export function createSurfaces(rows:readonly Surface[]=grounds){
  const all=new Map(rows.map(r=>[r.id,r]))
  return {
    list:(filter:Readonly<{sport?:string,world?:string}>={})=>[...all.values()].filter(r=>(filter.sport===undefined||r.sports.includes(filter.sport))&&(filter.world===undefined||r.place.world===filter.world)),
    /** Every surface under a point. A badminton court lies on a gym's floor, so there can be several. */
    under:(at:Pick<Place,'world'|'x'|'y'|'z'>)=>[...all.values()].filter(r=>on(r,at)),
    has:(id:string)=>all.has(id),
    add(row:Surface){
      all.set(row.id,row)
      return ()=>{if(all.get(row.id)===row)all.delete(row.id)}
    }
  }
}
