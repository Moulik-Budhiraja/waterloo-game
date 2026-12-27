import {Vector3,type Object3D} from 'three'
import {local} from '../../geo.ts'
import type {Thing,Context} from '../feature-modules/index.ts'
import type {Crafting,Evidence} from '../crafting-system/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import type {Equipment,MachineFrame,Process} from '../makerspace-equipment/thing.ts'
import {bed,canonical,drawing,fits,fixture,route,rpc,sample,sheet,top} from './path.ts'
import {profiles,surface} from './surface.ts'
import {chooser,inspector} from './view.ts'

const supported=(id:string)=>id===fixture||id===rpc
const accepts=(v:unknown)=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===0
function setup(ctx:Context){
  const equipment=ctx.get<Equipment>('makerspace-equipment'),craft=ctx.get<Crafting>('crafting-system')
  const inventory=ctx.get<Inventory>('inventory-and-ownership'),resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
  const surfaces=new Map<Object3D,ReturnType<typeof surface>>()
  const stops=new Map<string,string>()
  let templates:Awaited<ReturnType<typeof profiles>>|undefined
  function cutFor(item:string){
    const issue=inventory.history(item).flatMap(e=>e.terms.changes).find(c=>c.id===item&&c.kind==='issue')
    if(!issue?.cause||issue.def?.kind!==drawing.product)return
    try{
      const e=JSON.parse(issue.cause) as Evidence
      if(e.item===item&&e.outcome==='made'&&e.product===drawing.product&&e.route===route&&supported(e.station)&&
         e.used.length===1&&e.drawing===canonical(e.station,e.used[0]))
        return Object.freeze({...drawing,station:e.station,stock:e.used[0],job:e.job,item})
    }catch{return}
  }
  const provider:Process={
    revision:1,
    async prepare(signal){
      if(!templates){
        const model=await profiles(signal)
        ctx.signal.throwIfAborted()
        templates=model
      }
    },
    process({station,product,route:key,units,pinned},site){
      if(product!==drawing.product||key!==route)return
      const stock=inventory.get(units[0]),m=craft.material(drawing.material)
      if(!stock||units.length!==1||stock.def.kind!==drawing.material||stock.def.mass!==700||
         stock.def.size.some((n,i)=>n!==sheet[i])||m?.properties.material!=='acrylic'||m.properties.form!==drawing.material||
         !m.properties.sound)return {reason:'stock'}
      const data=canonical(station,stock.id)
      if(pinned!==undefined&&data!==pinned)return {reason:'inspection'}
      const reason=stops.get(station)
      if(reason)return {reason}
      if(!fits(sheet.slice(0,2),bed)||!fits([drawing.width+10,drawing.depth+10],sheet.slice(0,2)))return {reason:'bed'}
      if(site.hidden.has('guard'))return {reason:'guard'}
      if(site.hidden.has('head'))return {reason:'head'}
      // Capsule strips cover the full gantry and nozzle travel envelope.
      // The housing perimeter is outside both sweeps. Do not consult a
      // different streamed room when an operator leaves a staffed job.
      if(!site.detached){
        const clear=(u:number,v:number,h:number,r:number,height:number)=>{
          const [x,z]=local(site.x,site.z,site.yaw,u,v)
          return !site.room.barriers.blocked(x,site.y+h,z,r,height)
        }
        for(let i=-9;i<=9;i++)if(!clear(i*.05,-.035,1.1025,.076,.033))return {reason:'sweep'}
        if(!clear(0,0,top,.135,.157))return {reason:'sweep'}
      }
      return {drawing:data}
    },
    motion(raw,parts,context){
      if(!context||!templates)return
      const {scene,active,hidden,failed}=context
      let model=surfaces.get(scene)
      const loaded=!!active?.drawing&&active.product===drawing.product
      if(!loaded&&!failed&&active){
        if(model)model.draw(sample(0,false),false,false,false)
        // Other bills retain their own track and never show this blank.
        if(active.product!==drawing.product)parts.get('stock')!.visible=false
        return
      }
      if(!model){model=surface(scene,templates);surfaces.set(scene,model)}
      const frame=raw as MachineFrame
      const visible=!hidden.has('frame')&&!hidden.has('bed')
      const path=sample(failed?30:frame.s,visible&&!hidden.has('head')&&active?.status==='running')
      const {x,z,gain}=path
      parts.get('stock')!.visible=false
      parts.get('head')!.position.set(x,0,z)
      parts.get('bed')!.position.z=z
      frame.tip.copy(scene.localToWorld(new Vector3(x,top,z)))
      Object.assign(frame,{x,z,gain,fraction:path.fraction,glow:path.contact,wisps:path.wisps.length})
      model.draw(path,loaded,failed,visible)
      return {gain}
    },
    release(_parts,scene){surfaces.get(scene)?.dispose();surfaces.delete(scene)}
  }
  for(const id of [fixture,rpc])ctx.onCleanup(equipment.bindProcess('laser-cutter',provider,id))
  const listeners=new Set<(e:Readonly<{type:'cutReady',cut:NonNullable<ReturnType<typeof cutFor>>}>)=>void>()
  ctx.onCleanup(craft.observe(e=>{
    if(e.product!==drawing.product||!e.item||!supported(e.station))return
    const cut=cutFor(e.item)
    if(cut)for(const fn of listeners)try{fn(Object.freeze({type:'cutReady',cut}))}catch(error){console.warn(error)}
  }))
  const service={
    drawings:(_actor:string)=>Object.freeze([drawing]),
    previewCut(actor:string,station:string,slot=1){
      if(!supported(station)||slot!==1||!equipment.read(station,actor))return
      const preview=craft.preview(actor,station,route),stock=preview.units[0]?.id
      return Object.freeze({drawing,bed,sheet,preview,stock,owner:stock&&inventory.get(stock)?.owner})
    },
    cutFor,
    // A room can interlock the cabinet independently of work permission.
    setExtraction(station:string,available:boolean){
      if(!supported(station))return false
      if(available)stops.delete(station);else stops.set(station,'extraction')
      return true
    },
    subscribe(fn:Parameters<typeof listeners.add>[0]){listeners.add(fn);return ()=>listeners.delete(fn)}
  }
  const menu=typeof document==='undefined'?()=>{}:chooser(ctx,resolver,craft,equipment)
  const view=typeof document==='undefined'?{update(){},dispose(){}}:inspector(ctx,resolver,service.previewCut,craft)
  ctx.onCleanup(()=>{view.dispose();listeners.clear();for(const model of surfaces.values())model.dispose();surfaces.clear()})
  if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&'sedraQA' in window){
    Object.assign(window,{cutQA:{service,reset(){stops.clear()},refresh:view.update,
      interlock(reason?:string){service.setExtraction(fixture,!reason)}}})
    ctx.onCleanup(()=>Reflect.deleteProperty(window,'cutQA'))
  }
  // The preset is immutable. Crafting's deposit and the issuance carry all
  // job-specific data, so there is no second mutable job record to reconcile.
  return {service,update(){menu();view.update()},save:()=>({})}
}
export default {id:'laser-cutting-and-cnc',version:1,scope:'world',accepts,
  requires:['makerspace-equipment','crafting-system','inventory-and-ownership','interaction-arbitration','ui-framework'],setup} satisfies Thing
