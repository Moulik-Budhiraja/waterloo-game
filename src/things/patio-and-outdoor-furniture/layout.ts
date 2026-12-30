import {fit,type Definition,type Pose,type Room,type Vec} from '../furniture-asset-contract/index.ts'
import {shapesFor} from '../asset-pipeline/index.ts'
import {matrix} from '../furniture-asset-contract/geometry.ts'
import {Quaternion,Vector3} from 'three'
import {dining} from './catalogue.ts'

export function pose(x=0,y=0,z=0,yaw=0):Pose{
 return {center:[x,y,z],rotation:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]}
}
export type Piece={id:string,definition:Definition,at:Pose}
export function set(table:Definition,sling:Definition):Piece[]{
 const name=table.asset.model.split('-')[0]
 if((name!=='pair'&&name!=='family')||!sling.asset.model.startsWith('sling-'))throw Error('Invalid dining set')
 return [{id:name,definition:table,at:pose()},...dining(name).map(({x,z,yaw},i)=>({
   id:'chair-'+i,definition:sling,at:pose(x/1000,0,z/1000,yaw)
 }))]
}
// The same transformed solids guard every member against the neighbouring pieces.
export function layout(pieces:Piece[],site:Omit<Room,'instance'|'required'>){
 if(new Set(pieces.map(p=>p.id)).size!==pieces.length)throw Error('Duplicate placement')
 const solids=pieces.map(({definition,id,at})=>{
   const m=matrix(site.support.pose).multiply(matrix(at)),q=new Quaternion().setFromRotationMatrix(m)
   return shapesFor(definition.asset,{instance:id}).map(s=>({...s,id:id+'-'+s.part+'-'+s.id,kind:'solid' as const,
     center:new Vector3(...s.center).applyMatrix4(m).toArray() as Vec,
     rotation:q.clone().multiply(new Quaternion(...s.rotation)).toArray() as Pose['rotation']}))
 })
 return pieces.map(({id,definition,at},i)=>fit(definition,at,{...site,instance:id,required:definition.data.points.map(p=>p.id),
   obstacles:[...site.obstacles,...solids.flatMap((s,j)=>i===j?[]:s)]}))
}
export function errorRGB(a:Uint8Array,b:Uint8Array){
 if(a.length!==b.length||!a.length)throw Error('Missing frame')
 let delta=0
 for(let i=0;i<a.length;i++)if(i%4!==3)delta=Math.max(delta,Math.abs(a[i]-b[i]))
 return delta
}
// A candidate is certified only for the sampled view. An unmeasured view keeps full detail.
export function selectLevel(errors:readonly number[]){
 for(const i of [2,1])if(errors[i]>=0&&errors[i]<=1)return i
 return 0
}
