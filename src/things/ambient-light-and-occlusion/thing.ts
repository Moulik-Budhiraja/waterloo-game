import {graphicsDetail} from '../../graphics-quality.ts'
/// <reference lib="es2024.arraybuffer" />
import {fieldDoors,leaves} from './doors.ts'
import {geometryKey} from './geometry-key.ts'
import {referenceCube} from './cube.ts'
import {controls as reflectionControls,replayState} from './diagnostics.ts'
import type {Atmosphere} from '../sky-and-atmosphere/service.ts'
import type {install,Hit} from '../surface-weather-layer/service.ts'
import type {NightLights} from '../night-light-rendering/index.ts'
import {fraction,probeRay,reach,type Cast} from './probe.ts'
import {scenery} from './scenery.ts'
import {transport} from './transport.ts'
import {roles} from '../surface-weather-layer/shader.ts'
import {fleets,travellers} from '../surface-weather-layer/vehicles.ts'
import {links} from '../game-clock/live.ts'
import {detached,layer,type Control} from './fixture.ts'
import * as T from 'three'
import {explicit} from '../material-library/world.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {TimeOfDayLighting} from '../time-of-day-lighting/index.ts'
import {bind,scope,registerCost,startup} from '../performance-budget/index.ts'
import {views,type Draw} from './view.ts'
import {texture,span,type Atlas} from './atlas.ts'
import {bindMaterial,materialBinding,substrates,substrateBytes,uniforms} from './shader.ts'
import {sample} from './read.ts'
import {actors,contactWriter,separation,type Segment} from './motion.ts'
import {request,standby,type Result} from './request.ts'
import {collect} from './triangles.ts'
import {hierarchy} from './trace.ts'
import {eligible,fixed,kindOf,snapshot,type Mesh} from './scene.ts'
import {contact,diffuse,requirePoint,type Point} from './index.ts'

const id='ambient-light-and-occlusion'
const pageRadius=span/2+32
const pawName=/^Paw(?:00[1-3])?$/
const now=()=>Performance.prototype.now.call(performance)
export default {
  id:'ambient-light-and-occlusion',requires:['time-of-day-lighting','material-library','sky-and-atmosphere','surface-weather-layer','night-light-rendering'],
  setup(ctx){
    const renderer=graphics.get(ctx.gfx)?.renderer
    if(!renderer)return {}
    const clock=ctx.get<TimeOfDayLighting>('time-of-day-lighting')
    const atmosphere=ctx.get<Atmosphere['service']>('sky-and-atmosphere')
    const weather=ctx.get<ReturnType<typeof install>['service']>('surface-weather-layer')
    const night=ctx.get<NightLights>('night-light-rendering')
    const recording='__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    const replay=recording?startup(id):undefined
    if(replay?.control)return replay.suppressAmbient({ctx,renderer,registerCost,registerCapture,views,nightLights:night,weather})
    const u=uniforms(),canvas=renderer.domElement
    const releases=new Map<T.Material,()=>void>(),listeners=new Map<string,(revision:number)=>void>()
    let cache:Atlas|undefined,segments:Segment[]=[],dirty=true,closed=false,lost=false,busy=false
    let contacts:ReturnType<typeof contactWriter>|undefined
    const geometry=geometryKey(),localGeometry=geometryKey(),parking=geometryKey()
    let revision=0,commit='',failure='',generation=0,cost=0,peak=0
    let mode='active',debug=0,started=0,fault=''
    let pending:ReturnType<typeof request>|undefined,staged:Result|undefined
    const idle=standby()
    let delayed:(()=>boolean)|undefined
    const parked=new Map<Mesh,number>()
    const moving=new Set<T.Matrix4>(),rolling=new Map<Mesh,Set<number>>()
    let fleetRows:readonly number[]|undefined
    let cast:Cast|undefined,invalidations=0
    let resident:Mesh[]=[],stages:Record<string,number>={}
    let lightRevision=0,finishRevision=0
    ctx.onCleanup(night.subscribe(id,notice=>{lightRevision=notice.revision}))
    ctx.onCleanup(weather.subscribe(id,notice=>{finishRevision=notice.revision}))
    // The worker transfers one private buffer with each lighting page.
    // A replacement has already unpacked its seed before we retire the old
    // texture. Keep it through disposal callbacks and through a failed bake.
    function retire(data?:Uint16Array){
      if(data?.byteLength&&data.buffer instanceof ArrayBuffer&&data.byteLength===data.buffer.byteLength)
        data.buffer.transfer?.(0)
    }
    function discard(){
      if(staged&&staged.page.data!==cache?.data)retire(staged.page.data)
      staged=undefined
    }
    function dropMap(){
      if(!cache)return
      const {map,data}=cache
      map.dispose()
      if(u.ambientMap.value===map)u.ambientMap.value=null
      cache=undefined
      retire(data)
    }
    function cancel(){
      pending?.cancel();pending=undefined;discard();idle.clear()
    }
    function refresh(objects:Mesh[],centre:Point,dynamic:Set<Mesh>){
      discard();failure='';cast=undefined
      const start=now()
      let item:ReturnType<typeof request>
      try{
        const packets=snapshot(objects,centre,pageRadius,parked,dynamic,rolling,true)
        item=pending=request(packets,centre,fault==='stall',pending,idle,!!cache,()=>ctx.player.moving===0)
      }
      catch(error){cancel();throw error}
      started=now()-start
      function publish(result:Result){
        if(item!==pending)return false
        staged=result;pending=undefined
        return true
      }
      item.ready.then(result=>{
        if(!publish(result))retire(result.page.data)
        if(recording&&!delayed&&!closed&&!lost)delayed=()=>publish(result)
      },error=>{
        if(item!==pending)return
        pending=undefined;failure=String(error)
        console.warn(id,failure)
      })
    }
    function check(){
      if(closed||lost||ctx.signal.aborted)throw new DOMException('Ambient stopped','AbortError')
    }
    function bytes(){
      return (cache?.data.byteLength??0)+(u.ambientSoil.value?substrateBytes:0)
    }
    function release(){
      cancel();cast=undefined;resident=[];objects=[];parked.clear();generation++;dirty=true;commit=''
      transient.length=0;trains.clear()
      moving.clear();rolling.clear()
      geometry.clear();localGeometry.clear();parking.clear();fleetRows=undefined
      dropMap();contacts=undefined;segments=[];u.probeDoorCount.value=0
      u.ambientSoil.value?.dispose();u.ambientSoil.value=u.ambientMap.value=null
      for(const free of releases.values())free()
      releases.clear()
    }
    function attach(m:T.Material){
      if(!releases.has(m))attachPermanent(m)
    }
    function attachPermanent(m:T.Material){
      const restore=bindMaterial(m,u,recording,ctx.gfx.air)
      function free(){m.removeEventListener('dispose',free);restore();releases.delete(m)}
      m.addEventListener('dispose',free)
      releases.set(m,free)
    }
    // A nested view bypasses this owner while busy. Reuse the discovery
    // lists across views and classify shared materials once per traversal.
    // Hooks and tracking may change between views, even on the same mesh.
    const panes:Mesh[]=[],vehicles:T.InstancedMesh[]=[],paws:T.Mesh[]=[],people:typeof ctx.avatar[]=[]
    const planes=new Map<T.Material,boolean>(),scoped:(()=>void)[]=[]
    const materials=new WeakMap<T.Material,{
      draw:number,lit:boolean,kind:ReturnType<typeof kindOf>,binding?:ReturnType<typeof materialBinding>
    }>()
    let objects:Mesh[]=[],visible=0,view=0,sheet=false
    // Coaches and train sections share the wall material with buildings.
    // Their direct reflections follow them. They must never become part of
    // the permanent light map, even when stopped at a platform.
    const trains=new Set<T.Object3D>(),transient:Mesh[]=[]
    function inTransit(mesh:Mesh){
      for(let p:T.Object3D|null=mesh;p;p=p.parent)
        if(travellers.has(p)||trains.has(p))return true
      return false
    }
    function forProbes(){return transient.length?resident.concat(transient):resident}
    function substratesReady(){
      if(u.ambientSoil.value)return
      u.ambientSoil.value=substrates(ctx.gfx)
      bind(id,u.ambientSoil.value,'substrates')
    }
    function attachArray(parts:T.Material[]){
      for(const part of parts)if(part instanceof T.MeshLambertMaterial||part instanceof T.MeshPhongMaterial||
        part instanceof T.MeshStandardMaterial)attach(part)
    }
    function permanent(o:T.Object3D){
      if(!(o instanceof T.Mesh)||!o.material)return
      const m=o.material
      if(Array.isArray(m))return attachArray(m)
      if(releases.has(m))return
      const role=roles.get(m)
      if(role==='rail'||(eligible(o)&&!explicit.has(m)&&role!=='ignore'))attach(m)
    }
    function discover(o:T.Object3D){
      if(!sheet){
        const person=actors.get(o)
        if(person)people.push(person)
      }
      if(!(o instanceof T.Mesh))return
      const m=o.material
      if(!m)return
      if(o.userData.contactPlane)planes.set(m,m.colorWrite)
      if(Array.isArray(m)){
        attachArray(m)
        if(!sheet&&eligible(o)&&fixed(o)){
          if(inTransit(o))transient.push(o)
          else objects[visible++]=o
        }
        return
      }
      let info=materials.get(m)
      if(!info){
        info={draw:0,lit:eligible(o),kind:undefined}
        materials.set(m,info)
      }
      if(info.draw!==view){
        info.draw=view
        const role=roles.get(m)
        if(role==='rail')attach(m)
        if(info.lit){
          info.kind=kindOf(o as Mesh)
          if(role!=='ignore'){
            // SurfaceStage checks the identity of an explicit material's
            // hook between views. Restore it before the next discovery.
            if(explicit.has(m)){
              const air=ctx.gfx.air
              if(!info.binding?.matches(air))info.binding=materialBinding(m,u,recording,air)
              scoped.push(info.binding.attach())
            }else{
              info.binding=undefined
              attach(m)
            }
          }
        }
      }
      if(sheet||!info.lit)return
      if(o instanceof T.InstancedMesh&&o.geometry.userData.contactAxle)vehicles.push(o)
      if(pawName.test(o.name))paws.push(o)
      const mesh=o as Mesh,kind=info.kind
      if(!kind||!fixed(mesh))return
      if(inTransit(mesh)){transient.push(mesh);return}
      objects[visible++]=mesh
      if(kind==='door')panes.push(mesh)
      if(kind==='built'&&!mesh.geometry.attributes.bough||kind==='door')geometry.part(mesh,kind==='door')
    }
    const draw:Draw=(world,lens,camera,run,flight)=>{
      if(mode==='control'){
        // Keep the lens on the same pass schedule as the live field.
        // Legacy mode would add a different full-screen obscurance pass.
        const previous=lens.localContacts
        if(cache&&lens.enabled&&!lost)lens.localContacts=true
        try{return run()}finally{lens.localContacts=previous}
      }
      if(busy||closed||lost||mode==='legacy'||!lens.enabled)return run()
      sheet=world!==ctx.scene
      replay?.begin('ambient',[sheet,!!flight])
      view++;visible=0
      const local=lens.localContacts,previous=renderer.getRenderTarget()
      let applied=false
      busy=true
      try{
        try{
          const sample=flight??clock.current()
          if(![...sample.skyRGB,...sample.groundRGB].every(v=>Number.isFinite(v)&&v>=0))throw Error('Invalid hemisphere')
          const p=ctx.player,X=Math.round(p.x/16)*16,Z=Math.round(p.z/16)*16
          if(!sheet){
            geometry.begin(X,Z,ctx.ground.surfaces?.revision)
            if(transient.length)cast=undefined
            transient.length=0;trains.clear()
            const transit=links.get(ctx.city)?.transit
            if(transit)for(const train of transit.trains)trains.add(train.group)
          }
          world.traverseVisible(discover)
          if(fault==='link')throw Error('Rejected reflection program')
          if(fault==='provider')throw Error('Bad ambient provider')
          if(!u.ambientSoil.value){
            substratesReady()
            if(fault==='setup'){release();throw Error('Interrupted after substrates')}
          }
          if(!sheet){
            const dynamic=leaves(panes,p,u)
            const buildingsChanged=dirty||geometry.changed()
            if(buildingsChanged||transient.length)cast=undefined
            const fleet=fleets.get(ctx.ground)
            // Direct probe rays reach beyond the baked page. Rebuild
            // their index whenever the fleet publishes a new placement.
            if(fleetRows!==fleet?.parked){fleetRows=fleet?.parked;cast=undefined}
            parked.clear();moving.clear();rolling.clear()
            // The parking list also contains unattended cars that physics
            // has woken. Keep their current wheel contacts and direct rays,
            // but add them back to the broad field only when they settle.
            if(fleet)ctx.physics?.bodies?.cars?.movingParked(moving)
            parking.begin(X,Z,undefined)
            if(fleet)for(let i=0;i<fleet.parked.length;i++){
              const count=fleet.parked[i]
              if(!count)continue
              let skip:Set<number>|undefined
              if(moving.size)for(let j=0;j<count;j++)
                if(moving.has(fleet.receivers[i][j]))(skip??=new Set()).add(j)
              if(fleet.group.visible)for(let part=0;part<2;part++){
                const m=part?fleet.panes[i]:fleet.bins[i]
                if(m&&eligible(m)&&m.visible){
                  parked.set(m,count);objects[visible++]=m
                  if(skip)rolling.set(m,skip)
                  parking.vehicles(m,count,X,Z,pageRadius,skip)
                }
              }
              if(!fleet.bins[i])parking.parked(i,count)
            }
            objects.length=visible
            const last=resident
            resident=objects;objects=last
            const carsChanged=parking.changed()
            if(buildingsChanged||carsChanged){
              const field=fieldDoors(ctx.sound?.architecture,resident,X,Z,span/2,pageRadius)
              if(buildingsChanged){
                localGeometry.begin(X,Z,ctx.ground.surfaces?.revision)
                for(const m of field){
                  if(parked.has(m))continue
                  const kind=kindOf(m)
                  if(kind==='built'&&!m.geometry.attributes.bough||kind==='door')
                    localGeometry.localPart(m,kind==='door',X,Z,pageRadius)
                }
              }
              if(dirty||carsChanged||localGeometry.changed()){
                scope(id,'surfaces',()=>refresh(field,{x:X,z:Z,y:p.y},dynamic))
                parking.commit();dirty=false
              }
            }
            if(buildingsChanged){geometry.commit();localGeometry.commit()}
          }
          // The sheet is drawn first during an aerial cross-fade. Commit
          // before either pass, so both see the same completed generation.
          if(!dirty&&staged&&staged.page.x===X-span/2&&staged.page.z===Z-span/2){
            const next=texture(staged.page)
            peak=Math.max(peak,bytes()+next.data.byteLength)
            bind(id,next.map,'field')
            dropMap();cache=next
            generation++;cost=staged.elapsed;stages=staged.stages;staged=undefined
          }
          // During a staged jump do not suppress fallback shadows until
          // the destination actually has a compatible contact map.
          if(cache&&p.x>=cache.x&&p.x<cache.x+span&&p.z>=cache.z&&p.z<cache.z+span){
            const touching=graphicsDetail().contacts
            if(!sheet)segments=touching?(contacts??=contactWriter())(cache,people,vehicles,paws,renderer):[]
            u.ambientMap.value=cache.map
            u.ambientOrigin.value.set(cache.x,cache.z)
            u.ambientSky.value.fromArray(sample.skyRGB);u.ambientGround.value.fromArray(sample.groundRGB)
            u.probeLow.value.fromArray(sample.horizonRGB);u.probeHigh.value.fromArray(sample.zenithRGB)
            u.probeY.value=cache.y;u.probeFlash.value=sample.flash;u.probeNight.value=sample.twilight
            u.probeSnow.value=Math.min(1,sample.snowDepthM/.05)
            u.probeSun.value.fromArray(sample.activeDirection)
            u.probeBeam.value.fromArray(sample.D?sample.sunRGB:sample.moonRGB)
            u.ambientMode.value=(mode==='no-contact'||sheet||!touching)?2:1
            u.ambientDebug.value=debug
            lens.localContacts=true
            for(const plane of planes.keys())plane.colorWrite=false
            applied=true
            const key=generation+'/'+sample.revision+'/'+lightRevision+'/'+finishRevision
            if(!flight&&!sheet&&!debug&&key!==commit){
              commit=key;revision++
              for(const fn of [...listeners.values()])try{fn(revision)}catch(e){console.warn(id,e)}
            }
          }
        }catch(e){
          if(failure!==String(e))console.warn(id,'binding',e)
          failure=String(e)
        }
        replay?.end('ambient',applied)
        try{
          if(fault==='draw')throw Error('Interrupted auxiliary view')
          run(applied)
        }catch(e){
          renderer.setRenderTarget(previous)
          throw e
        }
      }finally{
        for(const free of scoped)free()
        if(applied)for(const [plane,flag] of planes)plane.colorWrite=flag
        planes.clear();scoped.length=panes.length=vehicles.length=paws.length=people.length=0
        u.ambientMode.value=u.ambientDebug.value=0
        lens.localContacts=local;busy=false
      }
    }
    function at(point:Point,n:Point){
      check();requirePoint(point);requirePoint(n,true)
      const local=cache&&!dirty?sample(cache,point,n,segments):undefined
      const sky=local?clock.current():clock.at(point)
      const weights=local??{A:1,P:[0,0,0] as const,C:1}
      const region=Math.floor(point.x/256)+'_'+Math.floor(point.z/256)
      return Object.freeze({revision,instant:sky.instant,region,floor:ctx.rooms.active?.level??'ground',
        status:failure?'degraded':local?'ready':'unknown',inferred:local?cache!.inferred:Object.freeze([]),
        A:weights.A,P:Object.freeze(weights.P),L:Object.freeze(diffuse(sky,n.y,weights)),C:weights.C})
    }
    function nearby(p:Point){
      return cache&&!dirty&&p.x>=cache.x&&p.x<cache.x+span&&p.z>=cache.z&&p.z<cache.z+span&&
        p.y>=cache.y-32&&p.y<=cache.y+96
    }
    function provider(p:Point){
      const known=nearby(p)
      if(known&&!cast)cast=scenery(snapshot(forProbes(),{x:cache!.x+span/2,y:cache!.y,z:cache!.z+span/2},reach+span,parked))
      return transport(p,known?clock.current():clock.at(p),atmosphere,night,known?cast:undefined)
    }
    function probe(p:Point,d:Point,r:number){
      check();requirePoint(p);requirePoint(d,true);fraction(r)
      const field=provider(p)
      return Object.freeze({...probeRay(p,d,r,field,64),revision,
        status:failure?'degraded':field.cast?'ready':'unknown'})
    }
    function wetAt(hit:Hit & {normal:Point,direction?:Point,roughness?:number}){
      check();requirePoint(hit);requirePoint(hit.normal,true)
      const direction=hit.direction??hit.normal,r=hit.roughness??.12
      requirePoint(direction,true);fraction(r)
      const deposit=weather.sample(hit)
      const film=deposit?deposit.wetness*(1-.45*deposit.frost)*(1-Math.min(1,deposit.snowDepthM/.05)):0
      const p=new T.Vector3().copy(hit).addScaledVector(new T.Vector3().copy(hit.normal),.002)
      return Object.freeze({...probe(p,direction,r),normal:Object.freeze({x:hit.normal.x,y:hit.normal.y,z:hit.normal.z}),
        film,coatingRevision:deposit?.revision??null})
    }
    function opening(p:Point,n:Point){
      const exterior=at(p,n)
      const eye=new T.Vector3().copy(p).addScaledVector(new T.Vector3().copy(n),.002),ray=probe(eye,n,0)
      const sky=nearby(p)?clock.current():clock.at(p)
      return Object.freeze({...exterior,skyRGB:sky.skyRGB,groundRGB:sky.groundRGB,skyFraction:ray.skyFraction,
        obstruction:ray.part===null?null:Object.freeze({part:ray.part,distance:ray.distance})})
    }
    const service={at,probe,wetAt,opening,invalidate(owner:string,bounds:{min:Point,max:Point}){
      check();requirePoint(bounds.min);requirePoint(bounds.max)
      if(!owner||bounds.min.x>bounds.max.x||bounds.min.y>bounds.max.y||bounds.min.z>bounds.max.z)
        throw RangeError('Invalid ambient bounds')
      invalidations++;dirty=true;cast=undefined;cancel()
    },subscribe(owner:string,fn:(revision:number)=>void){
      check()
      if(!owner||listeners.has(owner)||typeof fn!=='function')throw RangeError('Invalid subscriber')
      listeners.set(owner,fn)
      return ()=>{if(listeners.get(owner)===fn)listeners.delete(owner)}
    }}
    ctx.onCleanup(registerCost(id,{
      cases:['budget-quad','budget-shops'],resources:['substrates','field'],batches:[],
      // Population counts resident resources. The QA byte peak is separate.
      peak:2,
      active:()=>cache?['substrates','field']:u.ambientSoil.value?['substrates']:[],
      control(){
        const previous=mode
        mode='control'
        return ()=>{mode=previous}
      },
      // Lighting has no simulation outputs to feed back to a replay.
      replay(){}
    }))
    function suspend(){lost=true;delayed=undefined;release()}
    function resume(){if(lost&&!closed){lost=false;idle.warm()}}
    canvas.addEventListener('webglcontextlost',suspend,true)
    canvas.addEventListener('webglcontextrestored',resume)
    // A freshly streamed room can appear in a car reflection before the
    // main view, even after the first light map is ready. Share its program
    // with the main view but keep ambientMode off for the cube. Explicit
    // weather bindings still belong to draw().
    draw.prepare=(world,lens)=>{
      if(busy||closed||lost||fault||mode==='control'||mode==='legacy'||!lens.enabled)return
      try{
        substratesReady()
        if(world instanceof T.SkinnedMesh)permanent(world)
        else world.traverseVisible(permanent)
      }catch(e){
        if(failure!==String(e))console.warn(id,'binding',e)
        failure=String(e)
      }
    }
    views.set(ctx.city,draw)
    ctx.onCleanup(()=>{
      closed=true;delayed=undefined
      views.delete(ctx.city);listeners.clear();release()
      canvas.removeEventListener('webglcontextlost',suspend,true)
      canvas.removeEventListener('webglcontextrestored',resume)
    })
    if(recording){
      const {scene}=ctx
      const qa=window as unknown as {__take:{seed:number},courtDetail?:{full:boolean}}
      let restoreDetail:(()=>void)|undefined
      function isolated<R>(fn:()=>R){
        // Three assigns random UUIDs to diagnostic targets and materials.
        const seed=qa.__take.seed
        try{return fn()}finally{qa.__take.seed=seed}
      }
      let fixture:ReturnType<typeof detached>|null=null,inputs:object={}
      const state=()=>({mode,debug,invalidations,lightRevision,finishRevision,indexed:!!cast,fixture,inputs,generation,revision,failure,cost,stages,peak,bytes:bytes(),
        ground:cache?.ground??0,faces:cache?.faces??0,started,pending:!!pending,bindings:releases.size,segments:segments.length,doors:u.probeDoorCount.value})
      const adapter={
        prepare(params:unknown={}){
          const options=params as {mode?:string,debug?:number,control?:Control,fault?:string,retry?:boolean,detail?:string}
          if(!options||!['active','legacy','no-contact'].includes(options.mode??'active')||
            !['automatic','full'].includes(options.detail??'automatic')||
            !Number.isInteger(options.debug??0)||(options.debug??0)<0||(options.debug??0)>14||!['','setup','provider','draw','stall','link'].includes(options.fault??''))
            throw RangeError('Invalid ambient controls')
          fixture=options.control?isolated(()=>detached(renderer,options.control!)):null
          restoreDetail?.();restoreDetail=undefined
          if(options.detail&&qa.courtDetail&&ctx.ground.surfaces){
            const service=qa.courtDetail,ground=ctx.ground.surfaces
            const prior=service.full,terrain=ground.full
            restoreDetail=()=>{service.full=prior;ground.full=terrain}
            service.full=ground.full=options.detail==='full'
          }
          inputs=options
          mode=options.mode??'active';debug=options.debug??0;fault=options.fault??''
          if(fault==='setup')release()
          if(options.retry||fault==='stall'){failure='';dirty=true;cancel()}
          return state()
        },
        async ready(name:string){
          replay?.gate(name)
          const {walk}=window as unknown as {walk:{render():void}}
          walk.render()
          if(pending){await pending.ready.catch(()=>{});walk.render()}
          if(name==='applied'&&!fault&&failure.startsWith('Error: No surface progress')){
            dirty=true
            walk.render()
            if(pending){await pending.ready.catch(()=>{});walk.render()}
          }
          if(name==='failed'&&!failure)throw Error('Missing injected failure')
          if(name==='applied'&&mode!=='legacy'&&(!cache||failure||pending))throw Error(failure||'No surfaces')
          if(renderer.getContext().isContextLost()||renderer.info.programs?.some(p=>!renderer.getContext().getProgramParameter(p.program,renderer.getContext().LINK_STATUS)))throw Error('Program unavailable')
          replay?.applied()
        },
        observe:state,
        dispose(){restoreDetail?.();restoreDetail=undefined;delayed=undefined;mode='active';debug=0;fault='';inputs={};fixture=null;Reflect.deleteProperty(window,'ambientQA')}
      }
      const unregister=registerCapture(id,{...adapter,
        observe:()=>replayState(state()),
        prepare:params=>replayState(adapter.prepare(params))})
      Object.assign(window,{ambientQA:{...service,...adapter,reflectionControls,
        async drain(){
          // Wait only in paused evidence captures. The next normal draw
          // publishes the finished page, just as during play.
          if(pending&&!fault)await pending.ready
        },
        inspect(camera:T.PerspectiveCamera,lens:Parameters<Draw>[1],channel:number,contacts=true,disable=0){
          const saved=debug,previous=mode
          try{
            debug=channel;u.probeDisable.value=disable;mode=contacts?'active':'no-contact'
            let result:Float32Array|undefined
            draw(scene,lens,camera,()=>{result=isolated(()=>layer(renderer,scene,camera,channel>=10))})
            return result
          }finally{debug=saved;mode=previous;u.probeDisable.value=0}
        },
        referenceProbe(point:Point,d:Point,r:number){
          check();requirePoint(point);requirePoint(d,true);fraction(r)
          const field=provider(point)
          // Verify the unfiltered centre using a structurally independent
          // BVH over the nearby triangles and a separately sampled 128-square bilinear cube.
          const result=referenceCube(point,d,r,field)
          const radius=reach,v=new T.Vector3().copy(d)
          const ray=new T.Ray(new T.Vector3().copy(point),v)
          const tree=hierarchy(collect(snapshot(forProbes(),point,radius,parked),point,radius,false,undefined,ray).faces)
          const hit=tree.first(point,v,radius)
          let blocker=hit,skyFraction=1
          while(blocker){
            skyFraction*=blocker.face.transmission
            if(!skyFraction)break
            blocker=tree.first(point,v,radius,blocker.distance+1e-6)
          }
          return {part:hit?.face.part??null,distance:hit?.distance??null,skyFraction,radius,result}
        },
        verifyField(m:T.Material,texture:T.Texture){
          const release=bindMaterial(m,u,true,ctx.gfx.air)
          try{
            const s={...T.ShaderLib.lambert,uniforms:{}} as Parameters<T.Material['onBeforeCompile']>[0]
            m.onBeforeCompile(s,renderer)
            return s.uniforms.maskTex.value===texture&&s.uniforms.ambientMap===u.ambientMap&&
              !!s.uniforms.mlBase&&s.fragmentShader.includes('envLight=probeIncident(')
          }finally{release()}
        },
        inventory(){
          const counts:Record<string,number>={},missing:string[]=[]
          scene.traverseVisible(o=>{
            if(!(o instanceof T.Mesh))return
            for(const m of Array.isArray(o.material)?o.material:[o.material]){
              if(roles.get(m)==='ignore')continue
              if(!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshPhongMaterial||
                m instanceof T.MeshLambertMaterial||roles.get(m)==='rail'))continue
              const key=ctx.gfx.surfaceStage.role(m)??m.type
              counts[key]=(counts[key]??0)+1
              if(!releases.has(m)&&!explicit.has(m))missing.push(m.name||key)
            }
          })
          return {counts,missing,parked:[...parked.values()]}
        },
        reference(point:Point,n:Point){
          check();requirePoint(point);requirePoint(n,true)
          const field=hierarchy(collect(snapshot(resident,point,32,parked,undefined,rolling),point,32).faces)
          const {A,P,rays}=field.trace(point,n)
          const C=contact(Math.min(field.gap(point,n),n.y>.6?separation(point,segments):.24))
          return {A,P,C,inferred:[...new Set(rays.flat().map(hit=>hit.part))]}
        },
        open(p:Point,d:Point){
          check();requirePoint(p);requirePoint(d,true)
          const light=clock.at(p),sky=atmosphere.skyAt(p,[d.x,d.y,d.z])
          return {K:light.skyRGB,rgb:sky.rgb}
        },
        deliverOld(){return delayed?.()},
        stop(){suspend();return state()},restart(){resume();return state()}
      }})
      ctx.onCleanup(()=>{unregister();adapter.dispose()})
    }
    idle.warm()
    return {service:replay?replay.publicAmbient(service):service}
  }
} satisfies Thing
