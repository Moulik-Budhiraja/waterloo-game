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
 // Seasonal curves are identical across a species for this snapshot.
 // Individually watered sites still get their own drought calculation.
 const plants:ReturnType<Phenology['plant']>[]=[],stress:number[]=[]
 const vectors=new Float32Array(live.length*2)
 if(live.length)wind.batch(live.flatMap(r=>[r.x,r.hit!.y+.1,r.z]),vectors)
 return live.map((r,i)=>{
  const j=names.indexOf(r.species),key=keys[j],hit=r.hit!
  const plant=plants[j]??=calendar.plant(key,when,{fertility:'fertile'})
  const S=r.liquidMm===undefined&&r.irrigationMm===undefined&&!r.inundated?
   stress[j]??=calendar.ground(key,when).S:
   calendar.ground(key,when,{liquidMm:r.liquidMm,irrigationMm:r.irrigationMm,inundated:r.inundated}).S
  const {recovery,brown,ceiling,collapse}=care?.at(r.owner,r.id,when.instant)??{recovery:1,brown:0,ceiling:Infinity,collapse:false}
  const width=r.size*plant.cover*recovery,scale=width*(1-.25*S),uncut=heights[j]*scale,height=Math.min(uncut,ceiling)
  const coating=layer.sample(hit),snow=r.snowDepthM??coating?.snowDepthM??0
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
