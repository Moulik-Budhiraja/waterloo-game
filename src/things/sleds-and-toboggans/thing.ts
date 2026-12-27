import {Packing,connect,origin,type Start,type Rider,type Stamp} from './motion.ts'
import {fixture} from './fixture.ts'
import {effects} from './effects.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {GroundMaterials} from '../ground-material-behaviour/thing.ts'
import type {MaterialImpacts} from '../material-impact-sounds/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import {Box3,BoxGeometry,Mesh,MeshStandardMaterial,Ray,Vector3} from 'three'
import type {Thing,Context} from '../feature-modules/index.ts'
import {obstructed} from '../pick-up-and-hold/carry.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {itemId,freeze,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Pickup} from '../pick-up-and-hold/index.ts'
import {space} from '../held-props-and-grips/impact.ts'
import {openMaterials} from '../material-library/index.ts'
import {forms,issuer,model,finish,type Form} from './model.ts'

type PackingReader=(x:number,z:number,level:string)=>{packed:number,pass?:(key:string)=>void}|undefined
type Stock={motion?:Start,stamps?:Stamp[],key:string,form:Form,seed:number,owner:string,xyz:[number,number,number]}
type Load=Awaited<ReturnType<typeof model>>
const vector=(v:unknown,n=3)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite)
const validMotion=(s:Start)=>s&&vector(s.position)&&vector(s.orientation,4)&&Math.hypot(...s.orientation)>0&&
  (s.velocity===undefined||vector(s.velocity))&&(s.spin===undefined||vector(s.spin))&&
  (s.level===undefined||Number.isFinite(s.level))&&(s.sleep===undefined||typeof s.sleep==='boolean')&&
  (s.missing===undefined||Array.isArray(s.missing)&&s.missing.every(p=>['body','handles','runners','yoke'].includes(p)))
const accepts=(v:unknown):v is Stock[]=>Array.isArray(v)&&v.every(r=>r&&forms.includes(r.form)&&
  typeof r.key==='string'&&typeof r.owner==='string'&&Number.isSafeInteger(r.seed)&&r.seed>=0&&r.seed<=4294967295&&
  vector(r.xyz)&&(r.motion===undefined||validMotion(r.motion))&&
  (r.stamps===undefined||Array.isArray(r.stamps)&&r.stamps.every((a:Stamp)=>Array.isArray(a)&&a.length===3&&
    typeof a[0]==='string'&&[1,2].includes(a[1])&&Number.isSafeInteger(a[2]))))

function setup(ctx:Context){
  const physics=ctx.get<PhysicsService>('physics-and-ragdoll')
  const ground=ctx.get<GroundMaterials>('ground-material-behaviour'),audio=ctx.get<AudioService>('audio-system')
  const sounds=ctx.get<MaterialImpacts>('material-impact-sounds')
  const scrape=new Map<string,ReturnType<typeof effects>['scrape']>()
  ctx.onCleanup(sounds.observe(event=>{
    if(event.family!=='scrape'||!['admitted','ended'].includes(event.phase))return
    for(const h of event.handles??[])if(h.owner===issuer)scrape.get(h.id)?.(event.key,event.phase==='admitted')
  }))
  const packing=new Packing()
  const readers=new Set<PackingReader>()
  const reindex=new Map<string,()=>void>()
  const sleeping=new Set<string>()
  const moving=new Map<string,ReturnType<typeof connect>>()
  const cleanup=new Map<string,()=>void>()
  let strip:ReturnType<typeof fixture>|undefined
  const reports:unknown[]=[]
  const stop=(id:string)=>{sleeping.delete(id);cleanup.get(id)?.();cleanup.delete(id);moving.delete(id)}
  function free(id:string,view:Load,r:Stock,start:Start){
    const sim=strip?.sim??physics
    const fx=effects(ctx.scene,audio,id,r.form)
    const motion=connect(sim,id,r.form,view.info,start,packing,(pos,s)=>{
      if(strip)return strip.snow
      const [x,y,z]=pos,location=sim.location(s)
      const roomId=s.support?.body.id.match(/^room\/([^/]+)\//)?.[1]??location?.room
      const stack=roomId?[...ctx.rooms.live.values()].find(v=>String(v.l.b.id)===roomId):undefined
      const room=stack?.layers?.find(v=>v.level===s.level)??stack
      const face={x,y,z,room,part:s.support?.part??'terrain'}
      const level=ctx.ground.surfaces?.contactAt(x,z,y)?.level??'ground',feel=ground.at({...face,level})
      const key=(roomId??'outside')+'/'+s.level+'/'+level
      let map:ReturnType<PackingReader>
      for(const reader of readers)if((map=reader(x,z,key)))break
      return {...feel,...map,level:key,material:ctx.physics.ground!.material(face)}
    },(pos,q)=>{view.root.position.fromArray(pos);view.root.quaternion.fromArray(q)},fx.update,(kind,data)=>{
      if(strip&&['impact','supportLost','detached'].includes(kind))reports.push({kind,data})
      if(kind==='sleep'&&!moving.get(id)?.placed())sleeping.add(id)
      if(kind==='detached'){view.hide((data as {part:string}).part);ctx.checkpoint()}
      notify(kind,id,data)
    })
    moving.set(id,motion);scrape.set(id,fx.scrape)
    cleanup.set(id,()=>{scrape.delete(id);motion.dispose();fx.dispose()})
    for(const part of motion.missing)view.hide(part)
  }
  const pickup=ctx.get<Pickup>('pick-up-and-hold'),inv=ctx.get<Inventory>('inventory-and-ownership')
  const library=ctx.get<{open():ReturnType<typeof openMaterials>}>('material-library')
  const {player:p,scene,camera}=ctx
  const stock=new Map<string,Stock>(),live=new Map<string,Load>(),remove=new Map<string,()=>void>()
  const staged=new Map<string,AbortController>()
  let materials:ReturnType<typeof openMaterials>|undefined,generation=0,revision=0
  let pane:Mesh<BoxGeometry,MeshStandardMaterial>|undefined,fault=0
  const events:{type:string,id:string,time:number,reason:string}[]=[]
  const local=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
  const listeners=new Map<string,Set<(e:unknown)=>void>>()
  const drop=new Map<string,number>(),lift=new Map<string,number>()
  function notify(kind:string,id:string,data?:unknown){
    const e=Object.freeze({kind,id,data,step:(strip?.sim??physics).tick,revision:inv.get(id)?.revision??0,time:p.elapsed})
    for(const fn of listeners.get(kind)??[])try{fn(e)}catch(error){console.warn('Sled observer',error)}
  }
  function clear(id:string){
    stop(id);reindex.delete(id)
    staged.get(id)?.abort();staged.delete(id)
    remove.get(id)?.();remove.delete(id)
    live.get(id)?.dispose();live.delete(id);drop.delete(id);lift.delete(id)
  }
  function read(id:string){
    const unit=inv.get(id),r=stock.get(id),view=live.get(id)
    if(!r||!unit||!view)return null
    return freeze({...r,...moving.get(id)?.read(),xyz:view.root.position.toArray(),q:view.root.quaternion.toArray(),id,...finish(r.seed),
      owner:unit.owner,place:unit.place,revision:unit.revision,grip:unit.grip,parts:view.info.parts.filter(part=>!moving.get(id)?.missing.has(part.id)).map(part=>part.id),
      sockets:view.info.sockets,level:view.level,serial:inv.serial(issuer)})
  }
  async function publish(r:Stock,level=0,delay?:()=>Promise<void>){
    if(!accepts([r]))throw Error('Invalid sled')
    const id=itemId(issuer,r.key)
    staged.get(id)?.abort()
    const controller=new AbortController()
    staged.set(id,controller)
    const signal=AbortSignal.any([controller.signal,ctx.signal])
    let view:Load|undefined
    try{
      materials??=library.open()
      const status=await materials.ready
      if(status.event!=='materialsReady')throw Error(status.reason??'Materials unavailable')
      signal.throwIfAborted()
      view=await model(r.form,r.seed,id,materials,signal,level)
      await delay?.()
      signal.throwIfAborted()
      const {root,info}=view
      // The sheet is thinner than the height variation across a single
      // terrain sample. Rest it on the highest support under its flat area.
      if(r.form==='carpet'&&!inv.get(id)){
        const [x,y,z]=r.xyz
        let height=y
        for(const dx of [-.22,0,.22])for(const dz of [-.33,0,.47]){
          const h=ctx.physics.height(x+dx,z+dz)
          if(Number.isFinite(h)&&h-y<=.015)height=Math.max(height,h)
        }
        r={...r,xyz:[x,height,z]}
      }
      if(!inv.get(id)){
        inv.register(issuer,revision+1,{units:[{key:r.key,owner:r.owner,def:{kind:r.form,size:info.size,mass:info.mass,hands:2,use:issuer},
          place:{...space(ctx),anchor:id,xyz:r.xyz,q:[0,0,0,1]}}]})
        revision++
      }
      const unit=inv.get(id)!
      if(unit.def.kind!==r.form)throw Error('Conflicting sled')
      root.position.fromArray(r.xyz)
      if('xyz' in unit.place){
        root.position.fromArray(unit.place.xyz)
        root.quaternion.fromArray(unit.place.q)
      }
      stop(id)
      if('xyz' in unit.place){
        const initial=strip?.start??r.motion??{position:root.position.toArray(),orientation:root.quaternion.toArray(),level:unit.place.level,sleep:true}
        root.position.fromArray(initial.position);root.quaternion.fromArray(initial.orientation)
        free(id,view,r,initial)
      }
      const panel=()=>pane&&new Box3().setFromObject(pane)
      const attachSource=()=>{
        const gen=++generation
        remove.get(id)?.()
        const off=pickup.register(issuer,gen,[{id,generation:gen,issuer,profile:info.profile,root,
          promptText:'Pick up '+r.form,support:{get top(){return root.position.y},kind:'ground'},revision:()=>inv.get(id)?.revision??-1,
          available:()=>live.has(id)&&!drop.has(id)&&!!moving.get(id)?.canLift(),residual:()=>fault,
          blocked:b=>!!panel()?.intersectsBox(b)||obstructed(ctx,b),arm:(a,b,radius)=>{
            const box=panel()?.expandByScalar(radius)
            if(!box)return false
            const hit=new Ray(a,b.clone().sub(a).normalize()).intersectBox(box,new Vector3())
            return box.containsPoint(a)||!!hit&&hit.distanceTo(a)<=a.distanceTo(b)
          }}])
        remove.set(id,off)
      }
      attachSource();reindex.set(id,attachSource)
      stock.set(id,structuredClone(r));live.get(id)?.dispose()
      live.set(id,view);scene.add(root);view=undefined
      ctx.checkpoint();notify('ready',id)
      return id
    }catch(e){if(!signal.aborted)notify('failed',id);throw e}
    finally{view?.dispose();if(staged.get(id)===controller)staged.delete(id)}
  }
  ctx.onCleanup(inv.bindUse(issuer,id=>{if(pickup.held('player')?.id===id)pickup.release()}))
  ctx.onCleanup(pickup.subscribe({},({type,id,time,reason})=>{
    if(!stock.has(id)&&!staged.has(id))return
    if(local)events.push({type,id,time,reason})
    if(type==='commit'||type==='attach')stop(id)
    if(type==='attach')lift.set(id,reason==='restored'?time-1:time)
    if(type==='release'){drop.set(id,time);lift.delete(id)}
    if(type==='settled'){
      drop.delete(id)
      const v=live.get(id)
      if(v&&!moving.has(id))free(id,v,stock.get(id)!,{position:v.root.position.toArray(),orientation:v.root.quaternion.toArray(),level:space(ctx).level})
    }
    if(type==='commit'||type==='settled'||type==='release'){
      ctx.checkpoint();notify(type==='commit'?'carried':'changed',id)
    }
  }))
  function reset(){
    for(const id of new Set([...staged.keys(),...live.keys()]))clear(id)
    pane?.removeFromParent();pane?.geometry.dispose();pane?.material.dispose();pane=undefined
    strip?.dispose();strip=undefined;reports.length=0;fault=0;events.length=0
  }
  ctx.onCleanup(()=>{reset();readers.clear();listeners.clear();materials?.release()})
  const service={catalogue:()=>Object.freeze([...forms]),read,
    publish:(record:Stock,expected?:number)=>{
      const unit=inv.get(itemId(issuer,record.key))
      if(unit&&expected!==unit.revision)return {reason:'stale'}
      return publish(record)
    },
    packing(reader:PackingReader){readers.add(reader);return ()=>readers.delete(reader)},
    load:(id:string,riders:Rider[],expected:number)=>{
      if(inv.get(id)?.revision!==expected)return {ok:false,reason:'stale'}
      if(riders.some(r=>[...moving.values()].some(m=>m.read().riders.some(o=>o?.actor===r.actor))))return {ok:false,reason:'duplicate'}
      return moving.get(id)?.load(riders)??{ok:false,reason:'unavailable'}
    },
    unload:(id:string,actor:string)=>moving.get(id)?.unload(actor)??{ok:false,reason:'unavailable'},
    detach:(id:string,part:string)=>moving.get(id)?.detach(part)??false,
    place:(actor:string)=>actor==='player'&&live.has(pickup.held(actor)?.id??'')&&pickup.release(),
    on(kind:string,fn:(e:unknown)=>void){
      const set=listeners.get(kind)??new Set()
      listeners.set(kind,set);set.add(fn)
      return ()=>set.delete(fn)
    }}
  if(accepts(ctx.saved)){
    revision=ctx.saved.length
    for(const row of ctx.saved[0]?.stamps??[])packing.cells.set(row[0],row)
    for(const r of ctx.saved){
      stock.set(itemId(issuer,r.key),r)
      void publish(r).catch(e=>{if(!ctx.signal.aborted)console.warn(e)})
    }
  }
  if(local){
    let first=stock.keys().next().value??'',start=p.elapsed
    const walk=()=>(window as unknown as {walk:{update(dt:number,snap?:boolean):void,render():void}}).walk
    const qa={
      async prepare(value:unknown){
        const {form='saucer',glass=false,row=false,level=0,late=false}=value as {form:Form,glass:boolean,row:boolean,level:number,late:boolean}
        reset();start=p.elapsed
        const test=value as {strip?:boolean,grade:number,packed?:number,wall?:string}
        if(test.strip)strip=fixture(scene,test.grade??0,test.packed,test.wall)
        for(const f of row?forms:[form]){
          const x=588.2+(row?forms.indexOf(f)*1.5-2.25:.1),z=172.3-(row?3:.84)
          const r:Stock={key:(row?'row-':'field-')+f,form:f,owner:'player',seed:0,xyz:[x,ctx.physics.height(x,z),z]}
          if(late){
            let resume!:()=>void,decoded!:()=>void
            const gate=new Promise<void>(resolve=>resume=resolve),ready=new Promise<void>(resolve=>decoded=resolve)
            const stale=publish(r,0,()=>{decoded();return gate}).catch(e=>e.name)
            await Promise.race([ready,stale.then(()=>{throw Error('No staged model')})])
            first=await publish(r);resume()
            if(await stale!=='AbortError')throw Error('Stale publication')
          }else first=await publish(r,level===1&&f!=='carpet'?0:level)
        }
        if(glass){
          pane=new Mesh(new BoxGeometry(1,1.5,.01),new MeshStandardMaterial({transparent:true,opacity:.24,color:0xa0ddee}))
          pane.position.set(p.x,p.y+.75,p.z-.42);scene.add(pane)
        }
        walk().update(0,true)
      },
      solve(dt:number){
        const sim=strip!.sim
        for(let left=dt;left>1e-9;left-=1/120)sim.advance(Math.min(left,1/120))
      },
      launch(){
        const m=moving.get(first)!,s=m.state()
        return strip!.sim.impulseAt(m.h,s.position,[0,0,-4*s.mass])
      },
      removeSupport(){strip!.remove()},
      snow(options:object){Object.assign(strip!.snow,options)},
      load(actors:string[]){return service.load(first,actors.map(actor=>({actor,kg:35,clear:true})),inv.get(first)!.revision)},
      detach(){return service.detach(first,'body')},
      result(){
        const m=moving.get(first)!,s=m.state()
        return {...m.read(),position:origin(s),wall:strip!.wall(),reports}
      },
      ready:async()=>{if(!live.size)throw Error('No sled')},
      target:():[number,number,number]=>live.get(first)!.root.position.toArray(),
      observe:()=>({events:events.map(e=>({...e,time:e.time-start})),roots:live.size,feet:[p.x,p.y,p.z],
        held:pickup.held('player'),fits:pickup.fits,unit:read(first),winner:ctx.controls.arbitration?.service.current().interact?.key,
        planned:!!pickup.plan(first),time:p.elapsed-start}),
      dispose:reset,fault:(n:number)=>fault=n,
      aim(){
        const {root,info}=live.get(first)!
        camera.lookAt(root.localToWorld(new Vector3(...info.profile.patches.L.point)))
        camera.updateMatrixWorld()
        ctx.controls.arbitration?.present(0,true)
      },
      detail(level:number){
        live.forEach(v=>v.detail(level===1?32:120))
        return [...live.values()].map(v=>({level:v.level,triangles:v.info.cost[v.level].triangles}))
      },
      tint(n:number){live.forEach(v=>v.tint(n))},
      capture(view:string,hide=false){
        const old=camera.clone()
        try{
          if(view==='W'){camera.position.set(598.2,6.8645,181.3);camera.lookAt(588.2,-1.4355,169.3);camera.fov=60}
          if(view==='F'){camera.position.set(588.2,69.8645,169.3);camera.rotation.set(-Math.PI/2,0,0,'YXZ');camera.fov=55}
          if(view==='close'){const a=live.get(first)!.root.position;camera.position.copy(a).add(new Vector3(.98,.64,-1.18));camera.lookAt(a);camera.fov=44}
          camera.updateProjectionMatrix();camera.updateMatrixWorld()
          live.forEach(v=>v.root.visible=!hide)
          walk().render()
        }finally{live.forEach(v=>v.root.visible=true);camera.copy(old);camera.updateMatrixWorld()}
      }
    }
    Object.assign(window,{sledQA:qa})
    ctx.onCleanup(()=>Reflect.deleteProperty(window,'sledQA'))
    ctx.onCleanup(registerCapture(issuer,qa))
  }
  return {service,save:()=>[...stock.entries()].map(([id,r],i)=>{
    const m=moving.get(id),s=m?.state()
    const motion=s?{position:origin(s),orientation:s.orientation!,velocity:s.velocity,spin:s.spin,level:s.level,
      missing:[...m!.missing],sleep:s.mode==='sleeping'}:undefined
    const {motion:previous,stamps,...base}=r
    return {...base,...(motion?{motion}:{}),...(i?{}:{stamps:[...packing.cells.values()]})}
  }),update(){
    // Pickup indexes the landing pose. Re-index once at the solved resting pose.
    for(const id of sleeping)if(moving.get(id)?.canLift())reindex.get(id)?.()
    sleeping.clear()
    for(const [id,v] of live)if(stock.get(id)?.form==='carpet'){
      const t=drop.get(id)
      const raised=lift.get(id)
      const progress=raised===undefined?0:Math.min(1,Math.max(0,(p.elapsed-raised-.06)/.48))
      v.curl(t===undefined?progress:Math.max(0,1-(p.elapsed-t)/.34))
      const distance=camera.position.distanceTo(v.root.position)
      const pixels=.94*document.getElementById('scene')!.clientHeight/(2*distance*Math.tan(camera.fov*Math.PI/360))
      v.detail(pixels)
    }
  }}
}
export default {id:'sleds-and-toboggans',requires:['material-impact-sounds','audio-system','physics-and-ragdoll','ground-material-behaviour','material-library','pick-up-and-hold','inventory-and-ownership'],scope:'world',version:1,accepts,setup} satisfies Thing
