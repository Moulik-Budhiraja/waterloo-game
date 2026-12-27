import {probe} from './probe.ts'
import * as T from 'three'
import type {Rect} from '../../geo.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {Phenology} from '../seasonal-phenology/index.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import type {WindField} from '../wind-field/index.ts'
import {partKey,type Part,type Detail} from '../level-of-detail/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {graphics} from '../material-library/bridge.ts'
import {owner,resolve,survey,type Root,type Site,type Draws} from './sites.ts'
import {annual,state,type Pose} from './season.ts'
import {batch,load,url,type Art,type Library} from './art.ts'
import {generations} from './loader.ts'
import {seams} from './seams.ts'

export default {
 id:'weeds-and-volunteer-plants',
 requires:['ground-surfaces','seasonal-phenology','wind-field','surface-weather-layer','material-library','world-streaming','level-of-detail'],
 setup(ctx){
  if(!ctx.ground.surfaces||!graphics.has(ctx.gfx))return {}
  const ground=ctx.get<Surfaces>('ground-surfaces'),calendar=ctx.get<Phenology>('seasonal-phenology')
  const wind=ctx.get<WindField>('wind-field'),layer=ctx.get<SurfaceWeather>('surface-weather-layer')
  const lib=ctx.get<Library>('material-library'),stream=ctx.get<WorldStreaming>('world-streaming')
  const detail=ctx.get<Detail>('level-of-detail')
  ctx.onCleanup(calendar.register(owner,[annual]))
  const materials=lib.open()
  ctx.onCleanup(materials.release)
  const group=new T.Group(),mask={value:false}
  group.name=owner
  ctx.scene.add(group)
  const proposals=survey(ctx.plan.data),records=new Map<string,{revision:number,sites:Site[]}>()
  const batches=new Map<string,ReturnType<typeof batch>>()
  const registrations=new Map<string,()=>void>()
  function register(key:string,list:Pose[],b:ReturnType<typeof batch>){
   const box=new T.Box3()
   for(const p of list)box.expandByPoint(new T.Vector3(p.x,p.y,p.z))
   box.expandByScalar(.9)
   const cost=b.cost(ctx.camera.position)
   const part:Part={area:stream.key(list[0].x,list[0].z),owner,instance:key,part:'crown',variant:key,
    revision,bounds:box,transform:new T.Matrix4(),bindings:b.mesh.material,passes:['eye','shadow','reflection'],
    levels:[{level:0,draws:1,bytes:cost.bytes,triangles:cost.triangles,missing:0,limit:Infinity,proof:()=>true}],
    batch:key,apply(){}}
   const remove=detail.registerPart(part)
   registrations.set(key,remove)
   return partKey(part)
  }
  let clearSeams=()=>{},ledger:Root[]=[],production:Root[]=[],poses:Pose[]=[],revision=0
  let dirty=true,tiles='',art:Art|null=null,fixtures:Site[]|null=null,draws:Record<string,Draws>={}
  let mode='auto',sampleTime:number|undefined
  const query=(x:number,z:number)=>ground.groundAt(x,z)
  function invalidate(){dirty=true;group.visible=false;clearSeams();clearSeams=()=>{}}
  function refit(){
   const stamp=[...ground.tiles.keys()].sort().join('/')+':'+[...ground.terrain?.tiles.keys()??[]].sort().join('/')
   if(dirty||tiles!==stamp){
    clearSeams()
    const all=proposals(ground)
    for(const entry of records.values())all.push(...entry.sites)
    production=resolve(all,query)
    clearSeams=seams(ground,production)
    tiles=stamp;dirty=false;revision++
   }
   if(!fixtures){ledger=production;return}
   const anchor=query(80.23,-301)
   const detached=fixtures.some(r=>r.detached)
   const rows=resolve(fixtures,detached?(x,z)=>anchor&&({...anchor,x,z,normal:new T.Vector3(0,1,0),slope:0,
    code:3,part:'fixture'}):query,draws)
   ledger=[...rows,...production.filter(r=>!fixtures!.some(f=>Math.hypot(f.x-r.x,f.z-r.z)<2))]
  }
  function clear(){
   for(const remove of registrations.values())remove()
   registrations.clear()
   for(const b of batches.values())b.dispose()
   batches.clear()
  }
  function update(){
   refit()
   group.visible=!!art&&mode!=='off'
   const when=sampleTime===undefined?calendar.current():calendar.at(sampleTime)
   poses=state(calendar,when,layer,wind,ledger)
   if(!art)return
   const groups=new Map<string,Pose[]>()
   for(const p of poses)if(p.visible){
    const list=groups.get(p.group)??[]
    list.push(p);groups.set(p.group,list)
   }
   for(const [key,b] of batches)if(!groups.has(key)){registrations.get(key)?.();registrations.delete(key);b.dispose();batches.delete(key)}
   for(const [key,list] of groups){
    let b=batches.get(key)
    if(!b||b.capacity<list.length){
     registrations.get(key)?.();b?.dispose()
     b=batch(key,art.parts.get(key)!,list.length,materials,lib,()=>mode==='full'||detail.full,mask)
     batches.set(key,b);group.add(b.mesh)
    }
    b.update(list)
    if(!registrations.has(key))register(key,list,b)
   }
  }
  const loader=generations<Art>(url,next=>{clear();art=next;if(next)update()})
  const restart=()=>loader.restart(async signal=>{
   const status=await materials.ready
   signal.throwIfAborted()
   if(!materials.pack)throw Error(status.reason??'vegetation material')
   return load(signal)
  })
  ctx.onCleanup(()=>{loader.stop();clearSeams();group.removeFromParent()})
  ctx.onCleanup(ground.groundChanged(invalidate))
  ctx.onCleanup(stream.register({id:owner,layer:'props',stage(page,signal){
   signal.throwIfAborted()
   let live=false
   function drop(){if(live){live=false;invalidate()}}
   return {publish(){live=true;invalidate()},rollback:drop,dispose:drop,
    snapshot:()=>live?production.filter(r=>r.page===page.key).map(r=>r.id):[]}
  }}))
  ctx.onCleanup(stream.on('ready',()=>{invalidate();update()}))
  const canvas=graphics.get(ctx.gfx)!.renderer.domElement
  const restore=()=>{void restart()}
  canvas.addEventListener('webglcontextrestored',restore)
  ctx.onCleanup(()=>canvas.removeEventListener('webglcontextrestored',restore))
  void restart()
  const service={
   roots([a,b,c,d]:Rect,level='ground',instant=calendar.current().instant){
    refit()
    const rows=ledger.filter(r=>level==='ground'&&r.x>=a&&r.z>=b&&r.x<c&&r.z<d).sort((a,b)=>a.id<b.id?-1:1)
    const samples=new Map(state(calendar,calendar.at(instant),layer,wind,rows).map(p=>[p.id,p]))
    let available=level==='ground'
    for(let x=Math.floor(a/256);x<Math.ceil(c/256);x++)for(let z=Math.floor(b/256);z<Math.ceil(d/256);z++)
     if(!ground.tiles.has(x+'_'+z))available=false
    return structuredClone({available,revision,rows:rows.map(r=>({...r,pose:samples.get(r.id)??null,
     provenance:r.tuple?'inferred':'supplied',care:'tended'}))})
   },
   setSites(source:string,version:number,sites:Site[]){
    if(!source||!Number.isInteger(version)||version<=(records.get(source)?.revision??-1)||
     sites.some(r=>!r.id||![r.x,r.z].every(Number.isFinite)))throw Error('Invalid planting survey')
    const entry={revision:version,sites:structuredClone(sites)}
    records.set(source,entry);invalidate()
    return ()=>{if(records.get(source)===entry){records.delete(source);invalidate()}}
   },restart
  }
  if(['localhost','127.0.0.1'].includes(location.hostname)&&'__take' in window){
   const stats=()=>{
    const costs=[...batches.values()].map(b=>b.cost(ctx.camera.position))
    return {revision,mode,...loader.stats(),poses,bytes:costs.reduce((s,c)=>s+c.bytes,0),
     calls:group.visible?costs.length:0,triangles:group.visible?costs.reduce((s,c)=>s+c.triangles,0):0,
     individual:costs.reduce((s,c)=>s+c.individual,0),materials:materials.stats(),
     ring:production.filter(r=>r.interval!==undefined).map(r=>[r.interval,r.reason,r.x,r.z,r.hit?.y??null]),
     openings:production.filter(r=>r.path).length,groups:[...batches.keys()]}
   }
   const reset=()=>{fixtures=null;draws={};sampleTime=undefined;mode='auto';update()}
   let late:((a:Art)=>void)|undefined
   const qa={
    prepare(_params:unknown,seed:number){reset();return {revision,seed}},
    async ready(){await loader.settled;await ground.groundReady([...ground.tiles.keys()],ground.revision);update()},
    sweep:(reverse=false)=>probe(graphics.get(ctx.gfx)!.renderer,group,ctx.camera,v=>{mode=v},mask,reverse),
    observe:stats,stats,reset,lockActors:()=>Reflect.get(window,'walk').freeze(),
    sites(rows:Site[]){fixtures=rows;revision++;update();return ledger.slice(0,rows.length)},
    draws(values:Record<string,Draws>){draws=values;revision++;update();return stats()},
    mode(value:string){mode=value;update()},
    sample(instant?:number,site?:Site){
     if(site&&fixtures)fixtures=fixtures.map(r=>r.id===site.id?{...r,...site}:r)
     sampleTime=instant;update();return poses
    },
    async fault(stage:string,elapsed?:number){
     if(elapsed!==undefined)Reflect.get(window,'__take').advance(Math.round(elapsed*60))
     if(stage==='cancel')loader.cancel()
     if(stage==='stop')loader.stop()
     if(stage==='stall')void loader.restart(()=>new Promise(resolve=>{late=resolve}))
     if(stage==='late'&&late){late(await load(ctx.signal));late=undefined}
     return loader.stats()
    },
    restart,dispose(){late=undefined;if(!ctx.signal.aborted)reset()}
   }
   Object.assign(window,{volunteers:qa})
   ctx.onCleanup(registerCapture(owner,qa))
   ctx.onCleanup(()=>Reflect.deleteProperty(window,'volunteers'))
  }
  return {service,update}
 }
} satisfies Thing
