import {homes,homeEntries} from '../../city-homes.ts'
import {municipality} from '../held-props-and-grips/municipality.ts'
import {fitContact} from '../character-animation/hands.ts'
import {bounds,blend,transport,patchFrame} from '../held-props-and-grips/profiles.ts'
import {extraction} from '../pick-up-and-hold/geometry.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Request} from '../inventory-and-ownership/index.ts'
import {planGarage,usable,inside,route,key,type Bay,type Site,type Hill,type Point} from './sites.ts'
import {Matrix4,Quaternion} from 'three'
import {Packing,connect,origin,type Start,type Rider,type Stamp} from './motion.ts'
import {fixture} from './fixture.ts'
import {effects} from './effects.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {GroundMaterials} from '../ground-material-behaviour/thing.ts'
import type {MaterialImpacts} from '../material-impact-sounds/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import {Box3,BoxGeometry,Mesh,MeshStandardMaterial,Ray,Vector3} from 'three'
import type {Thing,Context} from '../feature-modules/index.ts'
import {ref} from '../localized-text-system/index.ts'
import {obstructed} from '../pick-up-and-hold/carry.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {itemId,freeze,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Pickup} from '../pick-up-and-hold/index.ts'
import {fitTrace} from '../pick-up-and-hold/qa.ts'
import {space} from '../held-props-and-grips/impact.ts'
import {openMaterials} from '../material-library/index.ts'
import {forms,issuer,model,finish,type Form} from './model.ts'

type PackingReader=(x:number,z:number,level:string)=>{packed:number,pass?:(key:string)=>void}|undefined
type Stock={pendingRiders?:string[],custodyRevision?:number,home?:string,storage?:string,slot?:string,yaw?:number,providerRevision?:number,where?:ReturnType<typeof space>,motion?:Start,stamps?:Stamp[],key:string,form:Form,seed:number,owner:string,xyz:[number,number,number]}
type Load=Awaited<ReturnType<typeof model>>
const vector=(v:unknown,n=3)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite)
const validMotion=(s:Start)=>s&&vector(s.position)&&vector(s.orientation,4)&&Math.hypot(...s.orientation)>0&&
  (s.velocity===undefined||vector(s.velocity))&&(s.spin===undefined||vector(s.spin))&&
  (s.level===undefined||Number.isFinite(s.level))&&(s.sleep===undefined||typeof s.sleep==='boolean')&&
  (s.missing===undefined||Array.isArray(s.missing)&&s.missing.every(p=>['body','handles','runners','yoke'].includes(p)))
const accepts=(v:unknown):v is Stock[]=>Array.isArray(v)&&v.every(r=>r&&forms.includes(r.form)&&
  typeof r.key==='string'&&typeof r.owner==='string'&&Number.isSafeInteger(r.seed)&&r.seed>=0&&r.seed<=4294967295&&
  (r.pendingRiders===undefined||Array.isArray(r.pendingRiders)&&r.pendingRiders.length<=2&&
    r.pendingRiders.every((a:unknown)=>typeof a==='string'&&a.length))&&
  (r.custodyRevision===undefined||Number.isSafeInteger(r.custodyRevision))&&
  [r.home,r.storage,r.slot].every(k=>k===undefined||typeof k==='string'&&k.length>0)&&
  (r.providerRevision===undefined||Number.isSafeInteger(r.providerRevision))&&
  (r.yaw===undefined||Number.isFinite(r.yaw))&&
  (!r.storage||r.slot&&r.where)&&(r.where===undefined||r.where&&typeof r.where.city==='string'&&
    typeof r.where.room==='string'&&Number.isFinite(r.where.level))&&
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
  let stress:PhysicsService|undefined
  const surfaces:Mesh<BoxGeometry,MeshStandardMaterial>[]=[]
  const reports:unknown[]=[]
  const stop=(id:string)=>{sleeping.delete(id);cleanup.get(id)?.();cleanup.delete(id);moving.delete(id)}
  function free(id:string,view:Load,r:Stock,start:Start){
    const sim=stress??strip?.sim??physics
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
      const hill=[...hills.values()].find(h=>h.level===s.level&&h.city===municipality(x,z)&&
        (inside(h.launch,x,z)||inside(h.returns,x,z)))
      const depth=hill?.snow(x,z)
      const snow=depth!==undefined&&Number.isFinite(depth)&&depth>=0?
        {snowDepthM:depth,cover:Math.min(1,depth/.03),pass:hill?.pass}:undefined
      return {...feel,...snow,...map,level:key,material:ctx.physics.ground!.material(face)}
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
  const sites=new Map<string,{site:Site,bays:Bay[],plan:ReturnType<typeof planGarage>}>()
  const hills=new Map<string,Hill>()
  const home=(k:string)=>[...stock].find(([,r])=>r.home===k)?.[0]
  const occupied=(k:string,b:string)=>[...stock.values()].some(r=>r.storage===k&&r.slot===b)
  const flights=new Map<string,{from:Matrix4,to:Matrix4,start:number}>()
  type Hands={actor:string,feet:()=>Point,pose:()=>Matrix4,clear:()=>boolean}
  const residents=new Map<string,Hands>()
  const people=ctx.get<Residents>('resident-model')
  const minute=()=>people.minute()
  function garage(site:Site,bays:Bay[]){
    const k=key(site),prior=sites.get(k)
    if(prior&&prior.site.revision>site.revision)return prior.plan
    const plan=planGarage(site,bays,home(k))
    sites.set(k,{site,bays,plan})
    for(const [id,r] of stock)if(r.storage===k&&!live.has(id)&&!staged.has(id)){
      const matches=()=>sites.get(k)?.site===site&&site.level===r.where?.level&&site.room===r.where.room&&
        bays.some(b=>b.id===r.slot&&usable(b)&&new Vector3(...r.xyz).distanceTo(new Vector3(...b.xyz))<=Math.hypot(b.width,b.length)/2)
      if(matches())void publish(r,0,async()=>{if(!matches())throw Error('Garage changed')}).catch(()=>{})
    }
    return plan
  }
  function removeGarage(k:string,rev:number){
    const entry=sites.get(k)
    if(!entry||entry.site.revision!==rev)return false
    sites.delete(k)
    staged.get(itemId(issuer,'garage/'+k))?.abort()
    for(const [id,r] of stock)if(r.storage===k){clear(id);notify('removed',id)}
    return true
  }
  async function issue(plan:ReturnType<typeof planGarage>,rev?:number,delay?:()=>Promise<void>){
    const e=sites.get(plan.key)
    const valid=()=>e&&sites.get(plan.key)===e&&e.plan===plan&&plan.revision===rev&&rev===e.site.revision&&
      !home(plan.key)&&!e.site.existing&&e.site.accept(plan.owner)&&!occupied(plan.key,plan.bay!)
    const bay=e?.bays.find(b=>b.id===plan.bay)
    if(!e||!valid()||!bay||!usable(bay)||!plan.form||plan.reason!=='accepted')return {reason:'unavailable'}
    try{
      return await publish({key:'garage/'+plan.key,home:plan.key,storage:plan.key,slot:bay.id,providerRevision:rev,
        form:plan.form,owner:plan.owner,seed:plan.seed,xyz:bay.xyz,yaw:plan.form==='saucer'?0:bay.yaw,
        where:{city:e.site.city,room:e.site.room,level:e.site.level}},0,async()=>{
        await delay?.()
        if(!valid()||!usable(bay))throw Error('revoked')
      })
    }catch{return {reason:'revoked'}}
  }
  function audit(city?:string){
    const rows=new Map<string,ReturnType<typeof planGarage>>()
    for(const {b,edges} of ctx.plan.layouts)if(b.city&&homes.has(b.city.style)&&edges.some(edge=>homeEntries(b,edge).some(d=>d.garage))){
      const town=municipality(...b.p[0])
      if(city&&town!==city)continue
      const s={city:town,building:String(b.id),room:'exterior',level:0,revision:0,owners:[],open:()=>false,accept:()=>false}
      rows.set(key(s),planGarage(s,[]))
    }
    for(const [k,e] of sites)if(!city||city===e.site.city)rows.set(k,planGarage(e.site,e.bays,home(k)))
    const count=Math.max(106,stock.size)
    return freeze({rows:[...rows.values()].sort((a,b)=>a.key.localeCompare(b.key)),count,triangles:count*6080,draws:count*12,
      missing:['garage-and-workshop-interiors','detached-garages','hills-and-slopes','sledding','mclennan-park','chicopee-ski-and-summer-resort']})
  }
  function registerHill(h:Hill){
    const name=h.city+'/'+h.id
    hills.set(name,h)
    return {read(){
      const available:string[]=[],carried:string[]=[],bounds:Point[][]=[]
      for(const [id,v] of live){
        const unit=inv.get(id)!,{x,z}=v.root.position
        if(!inside(h.launch,x,z)&&!inside(h.returns,x,z))continue
        if('xyz' in unit.place&&(unit.place.city!==h.city||unit.place.level!==h.level))continue
        if(unit.grip)carried.push(id)
        else if(!stock.get(id)?.storage&&moving.get(id)?.canLift())available.push(id)
        const box=new Box3().setFromObject(v.root)
        bounds.push([box.min.toArray(),box.max.toArray()])
      }
      return freeze({...route(h),available,carried,bounds,open:h.open})
    },remove(){if(hills.get(name)===h)hills.delete(name)}}
  }
  function commit(req:Request){
    const preview=inv.preview(req)
    return preview.status==='valid'&&inv.commit({...req,expected:preview.expected}).status==='committed'
  }
  function lifted(id:string){
    const r=stock.get(id)!
    delete r.storage;delete r.slot;delete r.motion;delete r.pendingRiders
    stop(id)
  }
  function carry(actor:Hands|string,id:string,expected:number){
    const u=inv.get(id),v=live.get(id),r=stock.get(id)
    if(!u||u.revision!==expected||!v||!r)return {reason:'stale'}
    if(typeof actor!=='string'&&actor.actor===u.holder&&u.grip===2&&!residents.has(id)&&actor.clear()){
      residents.set(id,actor);lift.set(id,p.elapsed-1);return {ok:true}
    }
    if(typeof actor==='string')return actor==='player'&&pickup.plan(id)?{ok:true,action:'interact'}:{reason:'unavailable'}
    const a=actor.actor,[x,y,z]=actor.feet(),site=r.storage?sites.get(r.storage)?.site:undefined
    if(a!==u.owner||u.holder||inv.held(a).some(w=>w.grip)||!moving.get(id)?.canLift()||
      (site&&(!site.open()||!site.accept(a)))||!actor.clear()||Math.abs(v.root.position.y-y)>=.65||
      Math.hypot(x-v.root.position.x,z-v.root.position.z)>.94||
      !extraction(v.info.profile,v.root.matrixWorld,actor.pose(),false,b=>obstructed(ctx,b)))return {reason:'blocked'}
    if(!commit({actor:a,producer:issuer,minute:minute(),serial:inv.serial(issuer),expected:{[id]:expected},
      changes:[{kind:'hold',holder:null,id}]}))return {reason:'custody'}
    lifted(id);residents.set(id,actor);lift.set(id,p.elapsed);ctx.checkpoint();notify('carried',id)
    return {ok:true}
  }
  function storeResting(id:string){
    const unit=inv.get(id),v=live.get(id),r=stock.get(id)
    if(!unit||!v||!r||r.storage||!('xyz' in unit.place)||!moving.get(id)?.canLift())return
    const pos=v.root.position
    for(const [k,{site,bays}] of sites){
      if(!site.accept(unit.owner)||unit.place.city!==site.city||unit.place.level!==site.level||unit.place.room!==site.room)continue
      for(const b of bays){
        if(Math.abs(b.xyz[1]-pos.y)>.012||!usable(b)||occupied(k,b.id))continue
        const local=new Matrix4().makeRotationY(b.yaw).setPosition(...b.xyz).invert()
        const box=bounds(v.info.profile,local.multiply(v.root.matrixWorld))
        if(box.min.x< -b.width/2||box.max.x>b.width/2||box.min.z< -b.length/2||box.max.z>b.length/2||box.max.y>b.height)continue
        const xyz=pos.toArray(),q=v.root.quaternion.toArray()
        const where={city:site.city,room:site.room,level:site.level}
        if(!commit({actor:unit.owner,producer:issuer,minute:minute(),serial:inv.serial(issuer),expected:{[id]:unit.revision},
          changes:[{kind:'settle',id,holder:null,place:{...where,anchor:id,xyz,q}}]}))return
        Object.assign(r,{storage:k,slot:b.id,xyz,where,providerRevision:site.revision})
        ctx.checkpoint();notify('stored',id)
        return
      }
    }
  }
  function place(actor:string,target?:string){
    const id=actor==='player'?pickup.held(actor)?.id:[...residents].find(([,a])=>a.actor===actor)?.[0]
    if(!id||!live.has(id))return false
    const u=inv.get(id)!,v=live.get(id)!,r=stock.get(id)!
    const [x,y,z]=residents.get(id)?.feet()??[p.x,p.y,p.z]
    if(u.holder!==actor||actor==='player'&&!p.grounded)return false
    const ray=new Ray(camera.position,camera.getWorldDirection(new Vector3()))
    for(const [k,{site,bays}] of sites){
      if(target&&target!==k||!site.open()||!site.accept(actor))continue
      if(actor==='player'&&(site.level!==space(ctx).level||site.room!==space(ctx).room||site.city!==space(ctx).city))continue
      for(const b of bays){
        const dest=new Vector3(...b.xyz)
        if(Math.hypot(dest.x-x,dest.z-z)>.94||Math.abs(dest.y-y)>=.65||!target&&ray.distanceToPoint(dest)>.375)continue
        if(!usable(b)||occupied(k,b.id))continue
        const to=new Matrix4().makeRotationY(r.form==='saucer'?0:b.yaw).setPosition(dest),from=v.root.matrixWorld.clone()
        if(!extraction(v.info.profile,to,from,false,box=>obstructed(ctx,box)))continue
        const where={city:site.city,room:site.room,level:site.level}
        if(!commit({actor,producer:issuer,minute:minute(),serial:inv.serial(issuer),expected:{[id]:u.revision},
          changes:[{kind:'drop',id,holder:actor,place:{...where,anchor:id,xyz:b.xyz,q:new Quaternion().setFromRotationMatrix(to).toArray()}}]}))return false
        Object.assign(r,{storage:k,slot:b.id,xyz:b.xyz,yaw:r.form==='saucer'?0:b.yaw,where,providerRevision:site.revision})
        residents.delete(id);lift.delete(id);drop.set(id,p.elapsed)
        flights.set(id,{from,to,start:p.elapsed});ctx.checkpoint();notify('changed',id)
        return true
      }
    }
    return actor==='player'&&pickup.release()
  }
  function clear(id:string){
    flights.delete(id);residents.delete(id);stop(id);reindex.delete(id)
    staged.get(id)?.abort();staged.delete(id)
    remove.get(id)?.();remove.delete(id)
    live.get(id)?.dispose();live.delete(id);drop.delete(id);lift.delete(id)
  }
  function read(id:string){
    const unit=inv.get(id),r=stock.get(id),view=live.get(id)
    if(!r||!unit||!view)return null
    return freeze({...r,...moving.get(id)?.read(),xyz:view.root.position.toArray(),q:view.root.quaternion.toArray(),id,...finish(r.seed),
      owner:unit.owner,place:unit.place,revision:unit.revision,grip:unit.grip,parts:view.info.parts.filter(part=>!moving.get(id)?.missing.has(part.id)).map(part=>part.id),
      sockets:view.info.sockets,grips:structuredClone(view.info.profile.patches),detail:view.level,level:'level' in unit.place?unit.place.level:space(ctx).level,serial:inv.serial(issuer)})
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
      if(!r.storage&&r.form==='carpet'&&!inv.get(id)){
        const [x,y,z]=r.xyz
        let height=y
        for(const dx of [-.22,0,.22])for(const dz of [-.33,0,.47]){
          const h=ctx.physics.height(x+dx,z+dz)
          if(Number.isFinite(h)&&h-y<=.015)height=Math.max(height,h)
        }
        r={...r,xyz:[x,height,z]}
      }
      if(staged.get(id)!==controller)throw Error('Stale load')
      if(!inv.get(id)){
        inv.register(issuer,revision+1,{units:[{key:r.key,owner:r.owner,def:{kind:r.form,size:info.size,mass:info.mass,hands:2,use:issuer},
          place:{...(r.where??space(ctx)),anchor:id,xyz:r.xyz,q:[0,Math.sin((r.yaw??0)/2),0,Math.cos((r.yaw??0)/2)]}}]})
        revision++
      }
      const unit=inv.get(id)!
      if(r.custodyRevision!==undefined&&unit.revision!==r.custodyRevision){
        r={...r};delete r.motion;delete r.pendingRiders
      }
      if(unit.grip&&r.storage){r={...r};delete r.storage;delete r.slot;delete r.motion}
      if(unit.def.kind!==r.form)throw Error('Conflicting sled')
      root.position.fromArray(r.xyz)
      if('xyz' in unit.place){
        root.position.fromArray(unit.place.xyz)
        root.quaternion.fromArray(unit.place.q)
      }
      stop(id)
      if('xyz' in unit.place){
        const initial=strip?.start??(r.storage?undefined:r.motion)??{position:root.position.toArray(),orientation:root.quaternion.toArray(),level:unit.place.level,sleep:true}
        root.position.fromArray(initial.position);root.quaternion.fromArray(initial.orientation)
        free(id,view,r,initial)
      }
      const panel=()=>pane&&new Box3().setFromObject(pane)
      const attachSource=()=>{
        const gen=++generation
        remove.get(id)?.()
        const off=pickup.register(issuer,gen,[{id,generation:gen,issuer,profile:info.profile,root,
          promptText:ref('interaction.prompt.pick-up-sled',{form:r.form}),support:{get top(){return root.position.y},kind:'ground'},revision:()=>inv.get(id)?.revision??-1,
          available:()=>{const k=stock.get(id)?.storage;return (!k||!!sites.get(k)?.site.open())&&live.has(id)&&!drop.has(id)&&!!moving.get(id)?.canLift()},residual:()=>fault,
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
  ctx.onCleanup(inv.bindUse(issuer,id=>{if(pickup.held('player')?.id===id)place('player')}))
  ctx.onCleanup(pickup.subscribe({},({type,id,time,reason})=>{
    if(!stock.has(id)&&!staged.has(id))return
    if(local)events.push({type,id,time,reason})
    if(type==='commit'||type==='attach')lifted(id)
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
    for(const m of surfaces.splice(0)){m.removeFromParent();m.geometry.dispose();m.material.dispose()}
    stress?.dispose();stress=undefined
    pane?.removeFromParent();pane?.geometry.dispose();pane?.material.dispose();pane=undefined
    strip?.dispose();strip=undefined;reports.length=0;fault=0;events.length=0
  }
  ctx.onCleanup(()=>{reset();readers.clear();listeners.clear();materials?.release()})
  const service={catalogue:()=>Object.freeze([...forms]),read,
    planGarage:garage,registerHill,removeGarage,audit,carry,place,
    publish:(record:Stock|ReturnType<typeof planGarage>,expected?:number)=>{
      if('reason' in record)return issue(record,expected)
      const unit=inv.get(itemId(issuer,record.key))
      if(unit&&expected!==unit.revision)return {reason:'stale'}
      return publish(record)
    },
    packing(reader:PackingReader){readers.add(reader);return ()=>readers.delete(reader)},
    load:(id:string,riders:Rider[],expected:number)=>{
      if(inv.get(id)?.revision!==expected)return {ok:false,reason:'stale'}
      if(stock.get(id)?.storage)return {ok:false,reason:'stored'}
      if(riders.some(r=>[...moving.values()].some(m=>m.read().riders.some(o=>o?.actor===r.actor))))return {ok:false,reason:'duplicate'}
      const result=moving.get(id)?.load(riders)??{ok:false,reason:'unavailable'}
      if(result.ok){delete stock.get(id)!.pendingRiders;ctx.checkpoint();notify('changed',id)}
      return result
    },
    unload(id:string,actor:string){
      const result=moving.get(id)?.unload(actor)??{ok:false,reason:'unavailable'}
      if(result.ok){ctx.checkpoint();notify('changed',id)}
      return result
    },
    detach:(id:string,part:string)=>moving.get(id)?.detach(part)??false,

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
      if(!r.storage||inv.get(itemId(issuer,r.key))?.grip)void publish(r).catch(e=>{if(!ctx.signal.aborted)console.warn(e)})
    }
  }
  if(local){
    let first=stock.keys().next().value??'',start=p.elapsed
    const walk=()=>(window as unknown as {walk:{update(dt:number,snap?:boolean):void,render():void}}).walk
    const qa={
      async garage(resident=false,closed=false){
        start=p.elapsed
        if(!surfaces.length){
          function floor(x:number,y:number,z:number,w:number,d:number,angle=0){
            const mesh=new Mesh(new BoxGeometry(w,.06,d),new MeshStandardMaterial({color:0xc3c1b9,roughness:.9}))
            mesh.position.set(x,y-.03,z);mesh.rotation.x=angle;mesh.receiveShadow=true
            surfaces.push(mesh);scene.add(mesh)
          }
          floor(589.2,p.y,172,4.5,1.65)
          floor(590.2,p.y+.20,170.3,1.35,4*Math.hypot(1,.1),Math.atan(.1))
        }
        const a=resident?people.walletOwners().find(id=>id!=='player')!:'player'
        const site:Site={...space(ctx),building:'0',revision:1,owners:[a],accept:id=>id===a,open:()=>!closed}
        const bay:Bay={id:'floor',xyz:[588.2,p.y,171.6],yaw:Math.PI/2,length:1.3,width:.75,height:.25,approach:.9,slope:0,supported:true,clear:()=>true}
        const plan=garage(site,[bay])
        first=home(plan.key)??await issue(plan,1) as string
        if(!live.has(first)&&stock.has(first)){
          // Wait for the site's own generation to materialize the saved stock.
          await new Promise<void>((resolve,reject)=>{
            const finish=()=>{ready();failed()}
            const ready=service.on('ready',()=>{finish();resolve()})
            const failed=service.on('failed',()=>{finish();reject(Error('Stock restore failed'))})
          })
        }
        if(closed){
          pane=new Mesh(new BoxGeometry(1.5,1.8,.02),new MeshStandardMaterial({color:0x547384}))
          pane.position.set(p.x,p.y+.9,p.z-.32);scene.add(pane)
        }
        walk().update(0,true)
        return {plan,first,a}
      },
      async stream(){
        const plans=[]
        for(const city of ['Waterloo','Kitchener'])for(let i=0;i<32;i++){
          const site:Site={city,building:String(32+i),room:'exterior',level:0,revision:1,owners:['player'],open:()=>true,accept:()=>true}
          const x=581+i*2,z=city==='Waterloo'?155:152
          const bay:Bay={id:'floor',xyz:[x,ctx.physics.height(x,z),z],yaw:0,length:1.3,width:.75,height:.25,approach:.9,slope:0,supported:true,clear:()=>true}
          garage(site,[bay])
          const plan=garage(site,[bay])
          if(plan.form)plans.push(plan)
          if(i===7)bay.supported=false
        }
        const ids=[]
        for(const plan of plans){
          const result=await service.publish(plan,1)
          if(typeof result==='string')ids.push(result)
        }
        const tray=ids.map(read).find(r=>r?.form==='toboggan')!
        const seats=tray.seats
        for(const plan of plans)removeGarage(plan.key,1)
        return {ids,seats,roots:live.size}
      },
      async stale(){
        const site:Site={...space(ctx),building:'64',revision:1,owners:['player'],open:()=>true,accept:()=>true}
        const bay:Bay={id:'floor',xyz:[588.2,p.y,171.6],yaw:0,length:1.3,width:.75,height:.25,approach:.9,slope:0,supported:true,clear:()=>true}
        const plan=garage(site,[bay])
        const result=await issue(plan,1,async()=>{removeGarage(plan.key,1)})
        return {result,roots:live.size,stock:home(plan.key)}
      },
      resident(){
        const a=inv.get(first)!.owner,profile=live.get(first)!.info.profile
        return carry({actor:a,feet:()=>[p.x,p.y,p.z],clear:()=>true,pose:()=>{
          const body=ctx.avatar.body!,frame=transport(body,profile,'R')
          for(const side of ['L','R'] as const)fitContact(body,{side,socket:'palm',object:first,part:profile.patches[side].part,
            revision:generation,level:String(space(ctx).level),frame,local:patchFrame(body,side,profile.patches[side])})
          return frame
        }},first,inv.get(first)!.revision)
      },
      returnTest(mode:string){
        const e=sites.get(stock.get(first)!.home!)!,bay=e.bays[0],actor=inv.get(first)!.owner
        const prior=e.site.open
        if(mode==='occupied')bay.clear=()=>false
        if(mode==='cancel')e.site.open=()=>false
        const result=place(actor,key(e.site))
        e.site.open=prior;bay.clear=()=>true
        return {result,roots:live.size,holder:inv.get(first)?.holder}
      },
      facades(rows:{city:string,building:string}[]){
        for(const s of rows)garage({...s,room:'exterior',level:0,revision:0,owners:[],open:()=>false,accept:()=>false},[])
      },
      cover(reverse=false){
        const rows=audit().rows
        const candidates=reverse?[...rows].reverse():rows
        const eligible=candidates.filter(r=>r.form).map(r=>r.key).sort()
        const tests=['Waterloo','Kitchener'].flatMap(city=>Array.from({length:32},(_,i)=>({city,building:String(i)})))
        const plans=new Map<string,ReturnType<typeof planGarage>>()
        for(const s of reverse?tests.reverse():tests)for(const door of [1,2]){
          const site={...s,room:'test',level:0,revision:door,owners:['player'],open:()=>true,accept:()=>true}
          const b:Bay={id:'bay',xyz:[0,0,0],yaw:0,length:1.3,width:.75,height:.25,approach:.9,slope:0,supported:true,clear:()=>true}
          plans.set(key(s),planGarage(site,[b]))
        }
        const proposed=[...plans.values()].filter(p=>p.form)
        const poly:Point[]=[[587,0,170],[591,0,170],[591,0,173],[587,0,173]]
        const hill:Hill={city:'Waterloo',id:'hill',level:0,open:true,approaches:[poly],launch:poly,returns:poly,snow:()=>.05}
        const h=registerHill(hill),open=h.read();hill.open=false
        const closed=h.read();h.remove()
        return {rows,eligible,mix:forms.map(f=>proposed.filter(p=>p.form===f).length),open,closed,missing:audit().missing}
      },
      async grid(n:number){
        reset()
        if(n)stress=new PhysicsService()
        const mix=audit().rows.filter(r=>r.reason==="missing geometry").flatMap(r=>r.form?[r.form]:[])
        for(let i=0;i<n;i++){
          const x=588.2+(n===4?1.5*i-2.25:i%11-5),z=172.3+(n===4?-3:-11.5+1.3*Math.floor(i/11))
          first=await publish({form:n===4?forms[i]:mix[i],key:'grid-'+n+'-'+i,owner:'player',seed:i,xyz:[x,ctx.physics.height(x,z),z]})
        }
        return {size:live.size,bodies:moving.size,stats:materials?.stats(),formats:materials?.pack?.arrays.map(t=>t.format)}
      },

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
    ctx.onCleanup(registerCapture(issuer,{
      async prepare(value){await qa.prepare(value);return {id:first}},
      ready:qa.ready,target:qa.target,dispose:qa.dispose,
      observe(){
        const v=qa.observe(),s=v.unit
        const unit=s?.body?{...s,body:{...s.body,persistenceOwner:s.body.persistenceOwner??null,support:s.body.support??null},
          frame:s.frame?{...s.frame,support:s.frame.support??null}:null,
          seats:s.seats?.map(seat=>({...seat,actor:seat.actor??null}))??[]}:s
        return {...v,unit,held:v.held??null,winner:v.winner??null,fits:v.fits.map(fitTrace)}
      }
    }))
  }
  return {service,save:()=>[...stock.entries()].map(([id,r],i)=>{
    const m=moving.get(id),s=m?.state()
    const motion=s&&!r.storage?{position:origin(s),orientation:s.orientation!,velocity:s.velocity,spin:s.spin,level:s.level,
      missing:[...m!.missing],sleep:s.mode==='sleeping'}:undefined
    const {motion:previous,stamps,...base}=r
    // The ride owner must confirm live actors and clearance again before
    // applying their mass. Never reconstruct a passenger from a name alone.
    const pendingRiders=r.pendingRiders??m?.read().riders.flatMap(a=>a?[a.actor]:[])??[]
    const unit=inv.get(id)
    return {...base,...(unit?{custodyRevision:unit.revision}:{}),...(pendingRiders.length?{pendingRiders}:{}),
      ...(motion?{motion}:{}),...(i?{}:{stamps:[...packing.cells.values()]})}
  }),update(){
    for(const [id,a] of residents){
      const v=live.get(id)!
      if(a.clear())a.pose().decompose(v.root.position,v.root.quaternion,v.root.scale)
    }
    for(const [id,f] of flights){
      const v=live.get(id)!,r=stock.get(id)!,t=Math.min(1,(p.elapsed-f.start)/.34)
      blend(f.from,f.to,t).decompose(v.root.position,v.root.quaternion,v.root.scale)
      if(t>=1-1e-8){
        flights.delete(id);drop.delete(id)
        free(id,v,r,{position:v.root.position.toArray(),orientation:v.root.quaternion.toArray(),level:r.where!.level,sleep:true})
        reindex.get(id)?.();ctx.checkpoint();notify('stored',id)
      }
    }
    // Pickup indexes the landing pose. Re-index once at the solved resting pose.
    for(const id of sleeping)if(moving.get(id)?.canLift()){storeResting(id);reindex.get(id)?.()}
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
export default {id:'sleds-and-toboggans',requires:['resident-model','material-impact-sounds','audio-system','physics-and-ragdoll','ground-material-behaviour','material-library','pick-up-and-hold','inventory-and-ownership'],scope:'world',version:1,accepts,setup} satisfies Thing
