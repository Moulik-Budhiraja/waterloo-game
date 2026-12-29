import {sites,catalogue} from '../makerspace-equipment/sites.ts'
import {search} from './projects.ts'
import {liveLessons} from './live.ts'
import {controls} from './fixture.ts'
import {Box3,Raycaster,Vector3} from 'three'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {Crafting} from '../crafting-system/index.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Inventory,Data as InventoryData} from '../inventory-and-ownership/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {SaveState} from '../save-state/service.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {space} from '../held-props-and-grips/impact.ts'
import {accepts,createDiscovery,type Perception} from './index.ts'
import {page} from './menu.ts'
const lamp='bike-tail-light'

const id='recipe-discovery',actor='player',owner='inventory-and-ownership'
function setup(ctx:Context){
  ctx.signal.throwIfAborted()
  const c=ctx.get<Crafting>('crafting-system'),inventory=ctx.get<Inventory>(owner),store=ctx.get<SaveState>('save-state')
  const residents=ctx.get<Residents>('resident-model'),activity=ctx.get<PlayerActivity>('player-activity-state')
  const physics=ctx.get<PhysicsService>('physics-and-ragdoll')
  const confirmed=()=>{
    const snap=store.snapshot(owner)
    return snap.status==='empty'?{entries:[]}:snap.status==='durable'?snap.record?.data as InventoryData:undefined
  }
  let menu:ReturnType<typeof page>
  const live=liveLessons(ctx,c,residents,activity)
  const confirmedSocial=()=>{
    const snap=store.snapshot('resident-model')
    if(snap.status==='empty')return []
    if(snap.status==='durable')return (snap.record?.data as ReturnType<Residents['save']>).events
  }
  const runtime=createDiscovery({hosts:live.hosts,confirmedSocial,craft:c,inventory,inspection:()=>menu?.inspection(),minute:residents.minute,actor:a=>a===actor||!!residents.get(a),
    signal:ctx.signal,checkpoint:ctx.checkpoint,saved:accepts(ctx.saved)?ctx.saved:undefined,confirmed,
    protected:!['empty','durable','upgraded','pending'].includes(store.snapshot(id).status)})
  let detached=false
  const d=runtime.service
  ctx.onCleanup(runtime.dispose)
  ctx.onCleanup(store.watch(owner,s=>{if(!detached&&s.status==='durable')runtime.settle()}))
  ctx.onCleanup(store.watch('resident-model',s=>{if(!detached&&s.status==='durable')runtime.settle()},'status'))
  live.attach(runtime)
  menu=page(ctx,c,d,runtime.school!,live.art)
  function advance(dt=0){live.checkLoan();runtime.school!.advance(dt);runtime.library.advance(dt);menu.update(dt)}
  function held():Perception|undefined{
    const selected=inventory.get(inventory.selection(actor))
    if(!selected?.grip||selected.holder!==actor||selected.def.kind!==lamp)return
    // Electronics mounts the three exposed kit pieces together in the actual
    // grip. Ignore identically named room lights and unloaded/invisible kits.
    const group=ctx.scene.children.find(g=>g.visible&&g.children.some(o=>o.visible&&o.name==='switchcap'))
    const body=ctx.avatar.body
    if(!group||!body||body.released)return
    const pieces=group.children.filter(o=>o.visible&&['case','light','switchcap'].includes(o.name))
    if(pieces.length!==3)return
    const eye=body.bones.Head.localToWorld(new Vector3(0,.12,-.10))
    const box=new Box3()
    for(const mesh of pieces)box.expandByObject(mesh)
    const ray=new Raycaster(eye,box.getCenter(new Vector3()).sub(eye).normalize())
    const point=ray.intersectObjects(pieces,false)[0]?.point
    if(!point||!clear(ctx.physics,eye,point))return
    if(physics.ray(eye.toArray(),point.toArray(),{sensors:false,
      test:b=>!(b.owner.startsWith('rig/')&&b.id===actor)&&b.id!==selected.id}).some(hit=>hit.fraction<1-1e-6))return
    const projected=point.clone().project(ctx.camera),here=space(ctx),state=activity.read()
    return {kind:'world',loaded:true,revision:1,front:true,awake:!state.status.down,present:!state.focus&&state.action?.kind!=='travel',
      observer:here,object:here,eye,point,x:projected.x,y:projected.y,depth:-point.clone().applyMatrix4(ctx.camera.matrixWorldInverse).z,
      barrier:'clear'}
  }
  const grip=d.register('electronics-bench',1,[{id:'held',product:lamp,observe:held}])
  if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
    const trace:unknown[]=[]
    ctx.onCleanup(d.subscribe({},e=>trace.push(e)))
    let observation:Perception|undefined
    const preview=()=>(window as unknown as {workbenchQA:{resolveModel:(mode:string)=>void,
      seekPreview:(dt:number)=>{angle:number,held:number,loading:boolean,failed:boolean}}}).workbenchQA
    const source=d.register('fixture',1,[{id:'lens',product:lamp,observe:()=>observation}])
    const qa={...controls(ctx,live,inventory,c),service:d,trace,detach(){menu.close();menu.remove();detached=true;runtime.dispose()},reset(){menu.close();trace.length=0},mount:()=>menu,
      source:(term:string)=>search(c,term).map(p=>({name:p.name,subject:p.routes[0].discipline})),
      page:(state:Partial<typeof live.fixture>)=>Object.assign(live.fixture,state),
      position:()=>sites.flatMap(catalogue).map(({id,city,level,family})=>{
        const station=c.station(id)
        return {id,city,level,family,registered:!!station,actual:station&&[station.place.city,station.place.level,station.family]}
      }),
      // These parts have one geometry at every distance. Never replace the
      // gameplay camera when comparing the full and reduced renderer passes.
      detail:(show=true)=>{live.show(show);return show?live.measure():undefined},
      pin:(station:string,ids:string[])=>d.quote(actor,station,ids),
      present:(yaw:number)=>ctx.controls.arbitration?.present(yaw,true),
      primary:(down:boolean,touch=false)=>ctx.controls.arbitration?.edge('primary',down,touch?'touch':'Mouse0',touch?'touch':'mouse'),
      edge:(down:boolean,touch=false)=>ctx.controls.arbitration?.edge('interact',down,touch?'touch':'KeyE',touch?'touch':'keyboard'),
      advance,sight(view:Perception){observation=view;return source.sight(actor,'lens')},
      injectFault(type:string){if(type==='hold')preview().resolveModel('hold')
        else if(type==='remove')preview().seekPreview(5)},
      restore(){preview().resolveModel('release')},record:runtime.save,
      audit:()=>({...runtime.audit(),...preview().seekPreview(0)})}
    Object.assign(window,{discoveryQA:qa})
    ctx.onCleanup(()=>{Reflect.deleteProperty(window,'discoveryQA')})
  }
  return {service:d,save:()=>detached?ctx.saved??{cursor:0,facts:[]}:runtime.save(),update({dt}:{dt:number}){
    if(detached)return
    if(dt>0&&d.read(actor,lamp)==='hidden'&&inventory.selection(actor)!=='fists')grip.sight(actor,'held')
    advance(dt)
  }}
}
export default {id:'recipe-discovery',scope:'world',version:1,accepts,setup,requires:['crafting-system','relationships','resident-model',
  owner,'audio-system','physics-and-ragdoll','crafting-interface','save-state','interaction-arbitration','player-activity-state','ui-framework']} satisfies Thing
