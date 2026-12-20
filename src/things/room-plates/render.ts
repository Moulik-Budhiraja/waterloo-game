import {bind,scope} from '../performance-budget/index.ts'
import {sheetFor} from './campus.ts'
import {landing} from './occlusion.ts'
import {placement,hallBatch} from './detail.ts'
import {digests} from './qualified.ts'
import {Group,InstancedMesh,Mesh,MeshStandardMaterial,type WebGLRenderer} from 'three'
import {costFor,loadLevel,partsFor,readAsset,shapesFor,socketsFor} from '../asset-pipeline/index.ts'
import {atlas,imprint} from './print.ts'
import {frames,standard,resolveDoor,previewFloor} from './inventory.ts'
import type {inspectWall} from './contact.ts'
import type {Room} from '../../room.ts'
import type {Context} from '../feature-modules/index.ts'
import type {BuildingRooms} from '../campus-room-registry/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {freeze} from '../placement-data/decode.ts'

export type Library=typeof import('../material-library/index.ts')
import {wayfinding} from './wayfinding.ts'
import type {Substitute} from './maps.ts'
export type Fixture={change?:{epoch:number,display:'2045'|'2045A'|null},wayfinding?:Substitute,degrees?:number,closed?:boolean,display?:'0050'|'3522A'|'1350',tactile?:boolean,noHeader?:boolean,
  fault?:'reverse'|'glass',id?:string}
export type Input={fixture?:Fixture,level?:0|1|2|'auto',revision?:string}
type Model=Awaited<ReturnType<typeof loadLevel>>
export type Environment={ctx:Context,renderer:WebGLRenderer,library:Library,qa:boolean}
export type Kit=Awaited<ReturnType<typeof makeKit>>
const dimensions=[240,122,14,5,4]
// Different layers can start and abort independently during travel. Keep one
// atlas request per renderer until its last reader, including pending readers.
type InkPool={users:number,abort:AbortController,ready:ReturnType<typeof atlas>}
const atlases=new WeakMap<WebGLRenderer,InkPool>()
function sharedInk(renderer:WebGLRenderer,retain:(free:()=>void)=>void){
  let pool=atlases.get(renderer)
  if(!pool){
    const abort=new AbortController()
    pool={users:0,abort,ready:atlas(abort.signal)}
    atlases.set(renderer,pool)
    pool.ready.catch(()=>{if(atlases.get(renderer)===pool)atlases.delete(renderer)})
  }
  const current=pool
  current.users++
  retain(()=>{
    if(--current.users)return
    if(atlases.get(renderer)===current)atlases.delete(renderer)
    current.abort.abort()
    void current.ready.then(t=>t.texture.dispose(),()=>{})
  })
  return current.ready
}
function verify(model:Model){
  const bounds=[Infinity,Infinity,-Infinity,-Infinity]
  model.scene.traverse(o=>{
    if(!(o instanceof Mesh))return
    const uv=o.geometry.getAttribute('uv')
    const p=o.geometry.getAttribute('position')
    if(!uv)throw Error('Missing plate UVs')
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),v=uv.getY(i)
      if(u<0||Math.abs(p.getZ(i)-.019)>.000001)continue
      if(Math.abs((u-.5)*.232-p.getX(i))>.00001||Math.abs((.5-v)*.114-p.getY(i))>.00001)throw Error('Plate UV scale')
      bounds[0]=Math.min(bounds[0],u);bounds[1]=Math.min(bounds[1],v)
      bounds[2]=Math.max(bounds[2],u);bounds[3]=Math.max(bounds[3],v)
    }
  })
  if(bounds.some((v,i)=>Math.abs(v-(i<2?0:1))>.005))throw Error('Plate inset')
}

export async function makeKit(env:Environment,r:Room,check:ReturnType<typeof inspectWall>|undefined,handle:BuildingRooms,
  input:Input,materials:Materials,signal:AbortSignal,retain:(release:()=>void)=>void,retainHandle:typeof retain){
  const {ctx,renderer,library,qa}=env
  const {fixture}=input
  const requested=input.level??(fixture?0:'auto')
  const base=requested==='auto'?0:requested
  const group=new Group()
  const sheet=sheetFor(r)
  group.name=sheet?'Campus floor signs':'DC floor signs'
  retain(()=>group.removeFromParent())
  const response=await fetch('/assets/things/room-plates/plate/manifest.json',{signal})
  if(!response.ok)throw Error('Plate manifest '+response.status)
  const asset=readAsset(await response.json())
  if(asset.item!=='room-plates'||asset.model!=='plate')throw Error('Plate asset identity')
  let canReduce=requested==='auto'&&!fixture&&renderer.domElement.width===1440&&renderer.domElement.height===900&&
    !matchMedia('(pointer:coarse)').matches&&digests.every((sha,i)=>asset.files['printed-l'+i+'.glb'].sha256===sha)
  const models=new Map<string,Model>()
  const text=await sharedInk(renderer,retain)
  signal.throwIfAborted()
  bind('room-plates',text.texture,'ink')
  const rows=[]
  const preview=qa&&previewFloor.has(r.gfx)
  const batch=!sheet&&preview&&(!fixture||fixture.wayfinding)?hallBatch(renderer,retain):undefined
  if(batch)group.add(batch.root)
  let sample:(()=>ReturnType<Library['sampleSurface']>)|undefined
  let bytes=349525,downloads=0,geometry=0
  const change=qa?fixture?.change:undefined
  if(!sheet&&change?.display!==null)for(const f of frames){
    signal.throwIfAborted()
    const record=resolveDoor(r,handle,f)
    const test=qa&&fixture&&(fixture.id??frames[0].id)===f.id?fixture:null
    const mount=check!(f,test?.fault)
    const number=change?.display??test?.display??record.number!
    const header=test?.noHeader||test?.tactile||number.startsWith('DC ')?'':'DC'
    const variant=test?.tactile?'tactile':'printed'
    if(variant==='tactile'&&(number!=='1350'||base!==0))throw Error('Unqualified relief')
    const state={instance:f.id}
    const parts=partsFor(asset,state),sockets=socketsFor(asset,state)
    if(parts.length!==1||sockets.length!==1||sockets[0].id!=='mount'||sockets[0].center.some(x=>x!==0)||
      shapesFor(asset,state).length)throw Error('Invalid mount '+f.id)
    const cost=costFor(asset,variant,base,state,1)
    const medium=costFor(asset,variant,1,state,1)
    const holder=batch?.root??placement(f.opening,renderer)
    if(!batch){
      holder.name=f.id
      holder.position.set(f.x,f.y,f.z)
      holder.rotation.y=f.normal*Math.PI/2
      group.add(holder)
    }
    const ink=test?.tactile?[]:text.compose(header,number)
    for(const level of canReduce?[0,1]:[base]){
      if(batch&&f!==frames[0])break
      const key=variant+'-'+level
      const price=costFor(asset,variant,level,state,1)
      if(!models.has(key)){
        let model:Model
        try{model=await loadLevel(asset,variant,level,signal)}
        catch(error){
          if(level===base||signal.aborted)throw error
          canReduce=false
          continue
        }
        retainHandle(model.release)
        signal.throwIfAborted()
        verify(model)
        models.set(key,model)
        downloads+=price.downloadBytes
        model.scene.traverse(o=>{
          if(!(o instanceof Mesh))return
          geometry+=o.geometry.index.array.byteLength
          for(const k in o.geometry.attributes)geometry+=o.geometry.getAttribute(k).array.byteLength
        })
      }
      const copy=models.get(key)!.scene.clone()
      const plate=batch?batch.pack(copy):copy
      holder.addLevel(plate,level)
      plate.traverse(o=>{
        if(!(o instanceof Mesh))return
        if(o instanceof InstancedMesh)geometry+=o.instanceMatrix.array.byteLength
        const m:MeshStandardMaterial=o.material=o.material.clone()
        const slot=m.name
        retain(()=>m.dispose())
        const substrate=slot==='support'||slot==='fastener'?'metals':'plastics'
        const descriptor={owner:f.id,part:slot,family:library.describe(substrate).family,
          frame:library.plane([0,0,0],[1,0,0],[0,1,0]),metalness:0,
          ...(qa?{wear:'used' as const,seed:12345}:{}),roughness:substrate==='metals'?.52:.46,printed:slot==='raised'?1:0}
        const binding=library.bind(o,descriptor,materials)
        retainHandle(binding.release)
        if(qa&&slot==='insert'&&!sample)sample=()=>library.sampleSurface(descriptor,
          {position:[.091,.032]},[[.001,0],[0,.001]],renderer,materials)
        if(ink.length&&(slot==='insert'||level===2))imprint(m,text.texture,ink,level===2)
        o.receiveShadow=true
        o.castShadow=false
      })
    }
    rows.push(freeze({id:f.id,door:f.door,opening:f.opening,side:f.side,corridor:f.corridor,
      support:f.support,room:change?'private-first':record.id,parent:record.parent,level:r.level,header,number,
      evidence:record.evidence,standard,mount,dimensions,revision:handle.revision+(change?'/'+change.epoch:''),variant,parts,cost,medium,
      accessible:record.doors.find(a=>a.id===f.door)!.accessible,domes:test?.tactile?12:0,raised:!!test?.tactile}))
  }
  const floor=preview||sheet?
    await wayfinding(env,r,handle,group,text,materials,signal,retain,retainHandle,fixture):undefined
  if(sheet&&r.body&&sheet.faces.length<=2&&sheet.faces.every(f=>f.kind==='lift'||f.kind==='plan'))
    landing(group,r.body)
  bytes+=geometry+(floor?.bytes??0)
  geometry+=floor?.geometry??0
  downloads+=floor?.downloads??0
  signal.throwIfAborted()
  renderer.initTexture(text.texture)
  // compileAsync polls setTimeout, which the capture harness deliberately
  // freezes. Poll the same Three programs at render boundaries instead.
  group.traverse(o=>{
    if(o instanceof Mesh)bind('room-plates',o.geometry,'geometry')
    if(o instanceof InstancedMesh)bind('room-plates',o.instanceMatrix,'instances')
  })
  const materialsToCheck=scope('room-plates','compile',()=>renderer.compile(group,ctx.camera,ctx.scene))
  const gl=renderer.getContext()
  while(materialsToCheck.size){
    signal.throwIfAborted()
    for(const m of materialsToCheck){
      const props=renderer.properties.get(m) as {currentProgram:{isReady():boolean,program:WebGLProgram}}
      const program=props.currentProgram
      if(gl.isContextLost())throw Error('Sign context lost')
      if(!program?.isReady())continue
      if(!gl.getProgramParameter(program.program,gl.LINK_STATUS))throw Error('Unlinked plate shader '+m.name)
      materialsToCheck.delete(m)
    }
    if(materialsToCheck.size)await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
  }
  signal.throwIfAborted()
  return {group,floor,batch,rows:[...rows,...floor?.rows??[]],level:requested,bytes,downloads,geometry,sample}
}
