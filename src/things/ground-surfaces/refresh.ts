import type {Terrain} from '../../terrain.ts'
import type {Surfaces} from './index.ts'
import type {BufferGeometry} from 'three'

export type Change={owner:string,id:string,blend?:number}
type Fault='stall'|'missing'|'nonfinite'|'duplicate'
export function stageGround(index:Surfaces,t:Terrain,revision:number,parts:Change[],fault?:Fault){
 if(index.revision!==revision)throw Error('Stale revision')
 const ids=new Set<string>()
 for(const {owner,id,blend} of parts){
  const tag=owner+'/'+id
  if(!owner||!id||ids.has(tag))throw Error('Duplicate or invalid part')
  if(blend!=null&&!(blend>=0&&blend<=1))throw Error('Invalid section')
  ids.add(tag)
 }
 const next=new (index.constructor as typeof Surfaces)()
 next.pages=index.pages;next.ring=index.ring;next.base=index.base;next.overrides=new Map(index.overrides)
 const required=new Set<string>()
 for(const part of parts){
  if(part.blend===undefined)next.overrides.delete(part.id)
  else next.overrides.set(part.id,part.blend)
  const keys=[...next.ring?.tiles??[]].filter(key=>next.ring?.intersects(part.id,key))
  if(!keys.length)throw Error('Unknown run')
  for(const k of keys)required.add(k)
 }
 if(fault==='missing')required.add('missing')
 const entries=new Map<string,{mesh:import('three').Mesh,old:BufferGeometry,g:BufferGeometry}>()
 let closed=false
 function cancel(){
  if(closed)return
  closed=true
  for(const {g} of entries.values())g.dispose()
  entries.clear()
 }
 try{
  for(const {key,mesh} of t.tiles.values()){
   if(!index.tiles.has(key)||!required.has(key))continue
   const [x,z]=key.split('_').map(Number)
   const g=t.shape(x*256,z*256,next)
   entries.set(key,{mesh,old:mesh.geometry,g})
   if(fault==='nonfinite')g.attributes.position.setX(0,NaN)
   if(!g.attributes.position.array.every(Number.isFinite)||!g.index?.array.every(i=>i<g.attributes.position.count))throw Error('Invalid vertex')
   if(!next.tiles.has(key))throw Error('Missing contacts')
  }
  if(!entries.size||entries.size!==required.size)throw Error('Missing neighbour')
 }catch(e){cancel();throw e}
 function commit(){
  if(closed||index.revision!==revision||[...entries].some(([key,{old}])=>t.tiles.get(key)?.mesh.geometry!==old)){
   cancel();throw Error('Retired transaction')
  }
  closed=true
  for(const [key,{mesh,g}] of entries){
   const faces=next.tiles.get(key)!
   mesh.geometry=g;index.tiles.set(key,faces)
   g.addEventListener('dispose',()=>{if(index.tiles.get(key)===faces)index.tiles.delete(key)})
  }
  index.overrides=next.overrides
  index.revision++
  for(const {old} of entries.values())old.dispose()
  entries.clear()
  index.changed([...ids])
 }
 return {commit,cancel}
}

// Standalone recovery fixture. Each attempt owns its staged buffers until
// cancellation or publication. A retired result never touches live buffers.
export class Refresh{
 index:Surfaces
 terrain:Terrain
 pending?:ReturnType<typeof stageGround>
 retired?:ReturnType<typeof stageGround>
 fault?:Fault
 elapsed=0
 blend?:number
 state='ready'
 ready=0
 constructor(index:Surfaces,t:Terrain){this.index=index;this.terrain=t}
 stop(){this.pending?.cancel();this.pending=undefined;this.state='stopped'}
 start(blend?:number){
  this.stop();this.elapsed=0;this.blend=blend
  return this.attempt()
 }
 private attempt(){
  const part={owner:'ground-surfaces',id:'curb-317-0',blend:this.blend}
  try{
   const request=stageGround(this.index,this.terrain,this.index.revision,this.fault==='duplicate'?[part,part]:[part],this.fault)
   if(this.fault==='stall'){this.pending=request;this.state='pending'}
   else {request.commit();this.ready++;this.state='ready'}
  }catch(e){this.state='groundFailed';return {...this.status(),reason:String(e)}}
  return this.status()
 }
 advance(seconds:number){
  if(!Number.isFinite(seconds)||seconds<0)throw Error('Invalid clock')
  const before=this.elapsed
  this.elapsed+=seconds
  if(before<8&&this.elapsed>=8&&this.pending){this.stop();this.state='waiting'}
  if(before<10&&this.elapsed>=10&&this.state==='waiting')this.attempt()
  if(this.elapsed>=18&&this.pending){this.stop();this.state='groundFailed'}
  return this.status()
 }
 cancel(){this.retired=this.pending;this.stop();return this.status()}
 late(){try{this.retired?.commit()}catch{}this.retired=undefined;return this.status()}
 status(){return {revision:this.index.revision,state:this.state,pending:Number(!!this.pending),ready:this.ready}}
}
