import {Terrain} from '../../terrain.ts'
import type {Campus} from '../../data.ts'
import {Surfaces} from '../ground-surfaces/index.ts'
import type {Atlas} from '../ground-surfaces/atlas.ts'
import type {AreaKey} from '../world-streaming/index.ts'
import type {LocalGround} from '../world-streaming/ground.ts'
import {fit,page,resolve,survey,ringTrials,type Trial} from './sites.ts'

// Hold detached survey snapshots, never live leases. Build exact triangle
// sheets on demand for the root and its neighbours, including across seams.
export async function scan(active:Surfaces,data:Campus,reverse=false){
 const stream=active.world!,keys=Object.keys(active.manifest!.pages).sort() as AreaKey[]
 if(reverse)keys.reverse()
 const initial=stream.stats().handles,base=Object.create(active.base!) as LocalGround
 base.pages=new Map()
 const index=base.surfaces=new Surfaces()
 index.ring=active.ring;index.base=base
 const terrain=new Terrain(data,base,active.terrain!.gfx)
 for(const key of keys){
  const ticket=stream.previewPage(key)
  try{
   await ticket.staged
   const plan=ticket.sample(key,'ground-surfaces') as Atlas
   const grid=ticket.sample(key,'ground') as ReturnType<typeof import('../world-streaming/ground.ts').grid>
   if(!plan||!grid)throw Error('Missing preview '+key)
   base.pages.set(key,grid);index.pages.set(key,plan)
  }finally{ticket.cancel()}
 }
 const meshes=new Map<string,ReturnType<Terrain['shape']>>()
 const groundAt=index.groundAt.bind(index)
 index.groundAt=(x,z,level)=>{
  const k=page(x,z)
  if(!meshes.has(k)&&index.pages.has(k)){
   if(meshes.size>=12){
    const oldest=meshes.keys().next().value!
    meshes.get(oldest)!.dispose();meshes.delete(oldest)
   }
   const [i,j]=k.split('_').map(Number)
   meshes.set(k,terrain.shape(i*256,j*256))
  }
  return groundAt(x,z,level)
 }
 try{
  const compile=survey(data),rows:Trial[]=[]
  for(const k of keys){
   for(const row of compile(index,[k])){
    const hit=row.reason??fit(row,index.groundAt)
    if(typeof hit==='string')row.reason=hit==='pending'?'unavailable support':hit
    else row.fitHit=hit
    rows.push(row)
   }
  }
  // Survey outlines may extend beyond the available ground manifest. Count
  // those inputs once, without inventing support at the map boundary.
  const outside=(trials:Trial[],run:string)=>{
   for(const r of trials)if(!index.pages.has(page(r.x,r.z)))rows.push({...r,run,reason:'outside manifest'})
  }
  for(const [i,line] of (data.streetPlan?.curbs??[]).entries())outside(ringTrials(line),String(i))
  for(const street of data.streets)if(street.type==='fence')
   for(const side of [-1,1])outside(ringTrials(street.p,17,side),'fence')
  const totals:Record<string,number>={},roots:string[]=[]
  const add=(key:string)=>totals[key]=(totals[key]??0)+1
  const results=resolve(rows,index.groundAt)
  for(const r of results){
   add(r.reason);add(r.habitat+'/'+r.reason)
   if(r.reason==='occupied'){
    roots.push(r.id);add((r.municipality??'Waterloo')+'/'+r.habitat+'/'+r.regime+'/'+r.species)
   }
  }
  return {pages:keys.length,handles:stream.stats().handles-initial,totals,roots:roots.sort(),
   pavement:data.areas.filter(a=>['parking','paved'].includes(a.type)).length,patches:data.streetPlan?.patches.length,
   duplicateInputs:rows.length-results.length,inputs:rows.length,raw:rows.filter(r=>r.run==='fence'||r.run&&/^\d+$/.test(r.run)).length,
   generated:rows.filter(r=>r.run&&r.run!=='fence'&&!/^\d+$/.test(r.run)).length}
 }finally{
  for(const g of meshes.values())g.dispose()
  index.pages.clear();base.pages.clear()
 }
}
