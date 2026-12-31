import type {Care} from './care.ts'
import type {Phenology,Snapshot} from '../seasonal-phenology/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import type {WindField} from '../wind-field/index.ts'
import {names,owner,type Root} from './sites.ts'

export const heights=[.14,.23,.15,.65,.75]
export const keys=['dandelion','plantain',owner+'/large-crabgrass','thistle','wayside-chicory']
export const annual={key:'large-crabgrass',base:'crabgrass',form:'annual',name:'Large crabgrass',
 B:[5,24],F:[7,1],C:[9,20],P:[10,5],E:[10,15],
 provenance:{growth:'Inferred late annual',colour:'Annual',shedding:'Annual',flowers:'Crabgrass',release:'Crabgrass'}} as const
export function bend(height:number,x:number,z:number,h=1){
 const k=.08*height*h*h/Math.max(10,Math.hypot(x,z))
 return [k*x,k*z]
}
export function state(calendar:Phenology,when:Snapshot,layer:SurfaceWeather,wind:WindField,rows:Root[],care?:Care){
 const live=rows.filter(r=>r.hit&&r.reason==='occupied')
 const vectors=new Float32Array(live.length*2)
 if(live.length){
  const points=new Array<number>(live.length*3)
  for(let i=0;i<live.length;i++){
   const r=live[i]
   points[i*3]=r.x;points[i*3+1]=r.hit!.y+.1;points[i*3+2]=r.z
  }
  wind.batch(points,vectors)
 }
 // Share the growth and city water estimate for one species within
 // this batch. Site overrides and older snapshots require a fresh read.
 // A contact callback may publish a new calendar between two roots.
 const common:{plant:ReturnType<Phenology['plant']>,S:number}[]=[]
 function growth(r:Root,j:number,key:string){
  const {liquidMm,irrigationMm,inundated}=r
  const natural=liquidMm===undefined&&irrigationMm===undefined&&inundated===undefined
  if(natural&&common[j]&&when===calendar.current())return common[j]
  const plant=calendar.plant(key,when,{fertility:'fertile'})
  const {S}=calendar.ground(key,when,{liquidMm,irrigationMm,inundated})
  const value={plant,S}
  if(natural&&when===calendar.current())common[j]=value
  return value
 }
 return live.map((r,i)=>{
  const j=names.indexOf(r.species),key=keys[j],hit=r.hit!
  const {plant,S}=growth(r,j,key)
  const {recovery,brown,ceiling,collapse}=care?.at(r.owner,r.id,when.instant)??{recovery:1,brown:0,ceiling:Infinity,collapse:false}
  const width=r.size*plant.cover*recovery,scale=width*(1-.25*S),uncut=heights[j]*scale,height=Math.min(uncut,ceiling)
  const coating=layer.coating?layer.coating(hit):layer.sample(hit),snow=r.snowDepthM??coating?.snowDepthM??0
  const vector=r.tuple?[vectors[i*2],vectors[i*2+1]]:wind.sample({x:r.x,y:hit.y+.1,z:r.z}).wind
  const release=recovery===1&&!collapse?plant.release:0
  const head=collapse||height<uncut||!height?'closed':r.heads<release?'seed':plant.flower>0&&j===2?'fan':
   plant.showy&&r.heads<plant.flower*recovery?'flower':'closed'
  return {id:r.id,group:r.group,x:r.x,y:hit.y,z:r.z,normal:hit.normal,turn:r.turn,scale,width,height,
   dry:plant.K+(1-plant.K)*.6*S,S,snow,wet:coating?.wetness??0,frost:Math.max(coating?.ice??0,coating?.frost??0),
   brown,recovery,collapse,tip:bend(uncut,vector[0],vector[1]),head,visible:!r.inundated&&height>snow,cover:plant.cover,flower:plant.flower,release}
 })
}
export type Pose=ReturnType<typeof state>[number]
