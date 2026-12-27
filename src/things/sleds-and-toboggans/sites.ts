import type {Form} from './model.ts'
export type Point=[number,number,number]
export type Bay={id:string,xyz:Point,yaw:number,length:number,width:number,height:number,approach:number,
  slope:number,supported:boolean,clear:()=>boolean}
export type Site={city:string,building:string,room:string,level:number,revision:number,owners:string[],
  existing?:string,open:()=>boolean,accept:(actor:string)=>boolean}
export type Hill={city:string,id:string,level:number,open:boolean|undefined,approaches:Point[][],
  launch:Point[],returns:Point[],snow:(x:number,z:number)=>number,pass?:(key:string)=>void}
const mix:Form[]=['saucer','saucer','saucer','toboggan','toboggan','carpet','carpet','wood']
export const key=(s:Pick<Site,'city'|'building'>)=>s.city+'/'+s.building
export function allocation(city:string,building:string){
  let seed=2166136261
  if(/^-?\d+$/.test(building))seed=Number(BigInt.asUintN(32,BigInt(building.replace(/^-/,''))))
  else for(const b of new TextEncoder().encode(city+'/'+building))seed=Math.imul(seed^b,16777619)>>>0
  return {seed,form:mix[seed&31] as Form|undefined}
}
export function usable(b:Bay){
  return b.xyz.length===3&&b.xyz.every(Number.isFinite)&&Number.isFinite(b.yaw)&&b.supported&&Math.abs(b.slope)<=.02&&
    b.length>=1.30&&b.width>=.75&&b.height>=.25&&b.approach>=.9&&b.clear()
}
export function planGarage(site:Site,bays:Bay[],prior?:string){
  const {seed,form}=allocation(site.city,site.building),owner=site.owners.filter(o=>site.accept(o)).sort()[0]
  const bay=bays.filter(usable).sort((a,b)=>a.id.localeCompare(b.id))[0]
  const reason=prior||site.existing?'already supplied':!bays.length?'missing geometry':!owner?'unauthorized':
    !form?'empty':!bay?'blocked':'accepted'
  return Object.freeze({key:key(site),revision:site.revision,room:site.room,owner,seed,form,bay:bay?.id,reason})
}
export function inside(poly:Point[],x:number,z:number){
  let hit=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,,b]=poly[i],[c,,d]=poly[j]
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
  }
  return hit
}
export function route(h:Hill){
  const ready=h.launch.length>=3&&h.returns.length>=3&&h.approaches.some(path=>path.length>=2)
  return {ready,scheduled:ready&&h.open===true&&h.launch.every(([x,,z])=>h.snow(x,z)>0)}
}
