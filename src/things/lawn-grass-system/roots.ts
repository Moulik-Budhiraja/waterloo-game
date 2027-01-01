import {hash,appendHash} from '../material-library/catalog.ts'

export type Root={x:number,z:number,slot:number,rank:number,azimuth:number,width:number,factor:number,bend:number}
export const bends=[.08,.16,.24]
export const side=.25,columns=4,rows=3,slots=columns*rows

// The first draw of random() in geo.ts, without its closure.
export function first(seed:number){
  let z=seed+0x6D2B79F5
  z=Math.imul(z^(z>>>15),z|1)
  z^=z+Math.imul(z^(z>>>7),z|61)
  return ((z^(z>>>14))>>>0)/4294967296
}
// Every draw has its own seed, so a season, a page or a camera can ask for
// any one of them without moving the rest.
export const seed=(run:string,level:string)=>hash(run,level)
export type Draws=(purpose:string,slot?:number)=>number
export function draws(stem:number,column:number,row:number):Draws{
  const cell=appendHash(appendHash(stem,column),row)
  const each:number[]=[]
  return (purpose,slot)=>first(appendHash(slot===undefined?cell:each[slot]??=appendHash(cell,slot),purpose))
}
// Twelve candidates in four columns and three rows. Quarter turns reflect
// whole subcells, so jitter stays in the half-open cell at exact zero.
export function cell(stem:number,column:number,row:number,draw=draws(stem,column,row)):Root[]{
  const turn=Math.floor(4*draw('turn')),roots:Root[]=[],order:number[]=[]
  for(let slot=0;slot<slots;slot++){
    let c=slot%columns,r=Math.floor(slot/columns),w=columns,h=rows
    if(turn>1){c=columns-1-c;r=rows-1-r}
    if(turn&1){const old=c;c=rows-1-r;r=old;w=rows;h=columns}
    roots.push({slot,rank:0,
      x:(column+(c+draw('east',slot))/w)*side,z:(row+(r+draw('south',slot))/h)*side,
      azimuth:2*Math.PI*draw('azimuth',slot),width:4+4*draw('width',slot),
      factor:.85+.3*draw('height',slot),bend:Math.floor(3*draw('bend',slot))})
    order.push(draw('rank',slot))
  }
  return roots.sort((a,b)=>order[a.slot]-order[b.slot]||a.slot-b.slot).map((r,rank)=>({...r,rank}))
}
