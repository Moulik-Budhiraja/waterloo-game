import {buildNow} from '../../mesh.ts'
import {groundGrades} from '../../ground-grades.ts'
import type {Campus} from '../../data.ts'
import {LocalGround} from '../world-streaming/ground.ts'
import type {AreaKey} from '../world-streaming/index.ts'
import {Atlas} from './atlas.ts'
import {Surfaces} from './index.ts'
import {buildTile} from './tile.ts'
import {packTile,type Setup,type TileRequest} from './transfer.ts'

// The ground a worker needs, and nothing it can change. It compiles each
// page alone, exactly as world streaming stages one on the main thread.
export function tileBuilder({queries,streets,curbs,props}:Setup){
 const base=new LocalGround(queries)
 const {ring}=new Surfaces({streets,areas:[],streetPlan:{curbs}} as unknown as Campus,base)
 base.grade(Object.values(groundGrades(base,props)).flat())
 const cover=new Uint8Array(0)
 return ({key,plan,splits,height}:TileRequest)=>{
  const surfaces=new Surfaces(),page=new Atlas(key,plan,splits),[i,j]=key.split('_').map(Number)
  const ground:LocalGround=Object.create(base)
  ground.pages=new Map([[key as AreaKey,{height,cover}]])
  surfaces.ring=ring;surfaces.base=ground;surfaces.pages.set(key,page)
  const g=buildNow(buildTile(ground,256*i,256*j,surfaces))
  return packTile(g,surfaces.tiles.get(key)!,page.parts)
 }
}
