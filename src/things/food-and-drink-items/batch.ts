import {BufferAttribute,BufferGeometry,Group,InstancedMesh,Matrix4,Mesh} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import {shareSockets} from '../night-light-rendering/anchors.ts'
import type {Materials} from '../material-library/resources.ts'
import {Generation} from './generation.ts'
import {illustrations,type Display} from './placements.ts'
import {recipe} from './state.ts'
import {serving,type Serving} from './model.ts'
import {displayModels} from './display-models.ts'

export function detail(pixels:number,qualified:readonly number[]=[]){
 if(!Number.isFinite(pixels)||pixels<0)throw Error('extent')
 const eligible=pixels<=12?2:pixels<=64?1:0
 // Approval is per pose. Neither coarse GLB is certified by default.
 return {eligible,level:eligible===2&&qualified.includes(2)?2:eligible&&qualified.includes(1)?1:0}
}

// Each visible finish shares its positions, range, rest frame and lettering
// with the held version. All finishes use the same slot ordering.
export function instances(model:Group,poses:Matrix4[]){
 const group=new Group(),meshes:InstancedMesh[]=[]
 for(const o of model.children){
  if(!(o instanceof Mesh)||!o.visible)continue
  const mesh=new InstancedMesh(o.geometry,o.material,poses.length)
  mesh.name=o.name;mesh.renderOrder=o.renderOrder
  mesh.onBeforeShadow=o.onBeforeShadow;mesh.onAfterShadow=o.onAfterShadow
  mesh.castShadow=o.castShadow;mesh.receiveShadow=o.receiveShadow
  poses.forEach((m,i)=>mesh.setMatrixAt(i,m))
  mesh.computeBoundingSphere()
  group.add(mesh);meshes.push(mesh)
 }
 return {group,release(){
  group.removeFromParent()
  for(const mesh of meshes)mesh.dispose()
  meshes.length=0
 }}
}

function assemble(room:Room,rows:Display[],models:Map<string,Serving>,placements=rows){
 const body=room.body!,idx=body.index!,source=room.group.children.find(o=>o instanceof Mesh&&o.geometry===body)
 if(!(source instanceof Mesh))throw Error('missing room ranges')
 const group=new Group(),batches:ReturnType<typeof instances>[]=[]
 group.name='food-displays'
 const masked=new BufferGeometry()
 // Share the room vertex buffers. Physics, glass, room lights and the
 // camera mesh continue reading their original, unmodified geometry.
 for(const [name,attr] of Object.entries(body.attributes))masked.setAttribute(name,attr)
 shareSockets(body,masked)
 const keep=idx.array.slice(0,idx.count-rows.reduce((n,r)=>n+r.end-r.start,0))
 let at=0,start=0
 for(const r of rows){
  if(r.start<start||r.end<r.start||r.end>idx.count)throw Error('overlapping display ranges')
  keep.set(idx.array.subarray(start,r.start),at)
  at+=r.start-start;start=r.end
 }
 keep.set(idx.array.subarray(start),at)
 masked.setIndex(new BufferAttribute(keep,1))
 for(const [key,model] of models){
  const poses=placements.filter(r=>r.key===key).map(r=>new Matrix4().makeRotationY(r.yaw).setPosition(...r.at))
  if(!poses.length)continue
  const b=instances(model.root,poses)
  batches.push(b);group.add(b.group)
 }
 return {group,install(){
  source.geometry=masked;room.group.add(group)
 },release(){
  if(source.geometry===masked)source.geometry=body
  group.removeFromParent()
  for(const b of batches)b.release()
  for(const name of Object.keys(masked.attributes))masked.deleteAttribute(name)
  masked.dispose()
 }}
}

export function displays(ctx:Context,materials:Materials){
 const acquire=displayModels((key,signal)=>serving(recipe(key),materials,signal))
 const loaded=new Map<Room,{slot:Generation<ReturnType<typeof assemble>>,pending:Promise<unknown>,remove:()=>void}>()
 let time=0,paused=false
 function add(room:Room,rows:Display[],placements=rows){
  // Room-ready observers can render immediately, even while simulation
  // time is frozen. Bound the wait for the first attempt. A retry runs
  // independently over the original geometry and never blocks travel.
  let finish!:()=>void
  const first=new Promise<void>(resolve=>{finish=resolve})
  const timer=setTimeout(finish,8000)
  const settled=()=>{clearTimeout(timer);finish()}
  room.ready=Promise.all([room.ready,first]).then(()=>{})
  const slot=new Generation<ReturnType<typeof assemble>>(notice=>{
   if(notice.event==='retry')settled()
   if(notice.event==='unavailable')console.warn('Food display unavailable',room.l.b.id,notice.reason)
  })
  slot.advance(time)
  const pending=slot.start('room/'+room.l.b.id+'/'+room.level,1,async signal=>{
   const lease=await acquire(new Set(rows.map(r=>r.key)),signal)
   try{
    signal.throwIfAborted()
    const display=assemble(room,rows,lease.models,placements)
    return {...display,release(){display.release();lease.release()}}
   }catch(e){lease.release();throw e}
  }).then(()=>{
   const display=slot.current?.value
   display?.install()
  }).catch(e=>{if(e.name!=='AbortError')console.warn('Food display fallback',e)}).finally(settled)
  function remove(){
   slot.release();settled();loaded.delete(room)
   const index=room.cleanup.indexOf(remove)
   if(index>=0)room.cleanup.splice(index,1)
  }
  loaded.set(room,{slot,pending,remove})
  room.cleanup.push(remove)
 }
 function rendered(room:Room){
  const rows=illustrations.get(room)
  if(!paused&&room.body&&rows?.length&&!loaded.has(room))add(room,rows)
 }
 function update(t:number){
  time=t
  if(paused)return
  for(const first of ctx.rooms.live.values())for(const room of first.layers??[first]){
   const rows=illustrations.get(room)
   if(!rows?.length||!room.group.visible||!room.body)continue
   const old=loaded.get(room)
   if(old)old.slot.advance(time)
   else add(room,rows)
  }
 }
 function pause(value:boolean){
  paused=value
  if(value)for(const entry of loaded.values())entry.remove()
  else update(time)
 }
 ctx.rooms.rendered.add(rendered)
 update(0)
 ctx.onCleanup(()=>{ctx.rooms.rendered.delete(rendered);pause(true)})
 // Replace exactly the right bay's tier in an isolated test room. The
 // original slot ranges remain the mask even when a customer leaves a hole.
 function insert(positions:[number,number,number][]){
  const room=ctx.rooms.active!,rows=illustrations.get(room)!
  if(room.l.b.id!==39606058||!rows)throw Error('not B')
  const match=(row:Display)=>row.kind==='shelf'&&Math.abs(row.at[1]-.95)<.001&&Math.abs(row.at[2]-7.911)<.32
  const ref=rows.find(match)
  if(!ref)throw Error('tier missing')
  loaded.get(room)?.remove()
  add(room,rows,[...rows.filter(r=>!match(r)),...positions.map(at=>({...ref,key:'bottle-1',at}))])
  return loaded.get(room)!.pending
 }
 return {update,pause,insert,visible(value:boolean){
  for(const {slot} of loaded.values())if(slot.current)slot.current.value.group.visible=value
 },async wait(){
  update(time)
  await Promise.all([...loaded.values()].map(r=>r.pending))
  return [...loaded].map(([r,{slot}])=>({id:r.l.b.id,level:r.level,ready:!!slot.current,
   shelf:illustrations.get(r)!.filter(v=>v.kind==='shelf').length,
   table:illustrations.get(r)!.filter(v=>v.kind==='table').length}))
 }}
}
