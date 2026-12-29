import {venues} from './venues.ts'
import {carriage} from './carriage.ts'
import {pieces} from './pieces.ts'
import {Vector3,type Object3D} from 'three'
import {local} from '../../geo.ts'
import type {Thing,Context} from '../feature-modules/index.ts'
import type {Crafting,Evidence} from '../crafting-system/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import type {Equipment,MachineFrame,Process} from '../makerspace-equipment/thing.ts'
import {canonical,drawing,fits,route,sample,sheet,top} from './path.ts'
import {decode,design,fixture,key,layout,product,recipe,stations,stocks,router,options,compatible,result as outputKind,invalid,jig,panel,type Design,type Loop} from './stencil.ts'
import {library,accepts,owner} from './library.ts'
import {insert,upgrade} from './insert.ts'
import {profiles,surface} from './surface.ts'
import {inspector} from './view.ts'
import {chooser} from './editor.ts'

function setup(ctx:Context){
  const equipment=ctx.get<Equipment>('makerspace-equipment'),craft=ctx.get<Crafting>('crafting-system')
  const inventory=ctx.get<Inventory>('inventory-and-ownership'),resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
  const surfaces=new Map<Object3D,ReturnType<typeof surface>>()
  const carriages=new WeakMap<Object3D,ReturnType<typeof carriage>>()
  const stops=new Map<string,string>()
  let templates:Awaited<ReturnType<typeof profiles>>|undefined
  ctx.onCleanup(craft.registerRecipes(owner,1,[recipe(craft)]))
  function cutFor(item:string){
    const issue=inventory.history(item).flatMap(e=>e.terms.changes).find(c=>c.id===item&&c.kind==='issue')
    if(!issue?.cause)return
    try{
      const e=JSON.parse(issue.cause) as Evidence
      if(e.item!==item||e.outcome!=='made'||e.product!==issue.def?.kind||!stations.includes(e.station)||e.used.length!==1)return
      if(e.product===drawing.product&&e.route===route&&e.drawing===canonical(e.station,e.used[0]))
        return Object.freeze({...drawing,station:e.station,stock:e.used[0],job:e.job,item})
      if([product,jig,panel].includes(e.product)&&e.drawing){
        const shape=decode(e.drawing,e.station,e.used[0],e.route)
        if(shape?.product===e.product)return Object.freeze({...shape,job:e.job,item})
      }
    }catch{return}
  }
  type Notice=Readonly<{type:'cutReady',cut:NonNullable<ReturnType<typeof cutFor>>}|{type:'drawingSaved',actor:string,drawing:Design}>
  const listeners=new Set<(e:Notice)=>void>()
  let delivering=false
  function publish(event:Notice){
    delivering=true
    try{for(const fn of [...listeners])if(listeners.has(fn))try{fn(Object.freeze(event))}catch(error){console.warn(error)}}
    finally{delivering=false}
  }
  function issued(item:string){
    const cut=cutFor(item)
    return cut&&cut.product!==drawing.product?cut as Design:undefined
  }
  function stencil(item:string){
    const cut=cutFor(item)
    return cut?.product===product?cut as Design:undefined
  }
  const book=library(ctx,craft,inventory,stencil,(actor,drawing)=>publish({type:'drawingSaved',actor,drawing}))
  const venue=venues(ctx,equipment,craft,book)
  const provider:Process={
    revision:1,insert,upgrade:(provider,id)=>upgrade(inventory,provider,id),
    async prepare(signal){
      if(!templates){
        const model=await profiles(signal)
        ctx.signal.throwIfAborted()
        templates=model
      }
    },
    process({actor,station,product:kind,route:bill,units,pinned,loaded},site){
      const scraper=kind===drawing.product&&bill===route
      const s=scraper?stocks[1]:options.find(s=>key(s)===bill)
      const {bed,feed,variant}=layout(station)
      const cnc=router(station),shelf=craft.station(station)?.output
      const bin=shelf&&inventory.get(shelf.unit)?.def.bins?.[shelf.slot]
      for(const unit of units){
        const reason=venue.restrict(station,actor,inventory.get(unit)?.def.kind??'',!!loaded)
        if(reason)return {reason}
      }
      const finished=craft.result(kind)
      if(finished&&bin&&[bin.opening,bin.inside].some(b=>!fits([...finished.def.size].sort((a,b)=>b-a),[...b].sort((a,b)=>b-a))))return {reason:'output'}
      if(!s){
        if(kind===product)return {reason:'inspection'}
        // Keep the owner's track for other bills, but never exceed physical travel.
        if(units.some(id=>{
          const medium=options.find(t=>compatible(station,t)&&t.material===inventory.get(id)?.def.kind)
          return !medium||medium.id==='card'&&variant!=='cph'
        }))return {reason:'material'}
        if(units.some(id=>{
          const v=inventory.get(id)
          return !v||!fits(v.def.size,feed)||!fits(v.def.size.slice(0,2),bed.slice(0,2))
        }))return {reason:'bed'}
        return
      }
      if(!compatible(station,s))return {reason:'material'}
      const stock=inventory.get(units[0]),m=craft.material(s.material)
      if(!stock||units.length!==1||stock.def.kind!==s.material||stock.def.mass!==s.mass||
         stock.def.size.some((n,i)=>n!==s.size[i])||m?.properties.material!==s.type||m.properties.form!==s.material||
         !m.properties.sound)return {reason:'stock'}
      const shape=scraper?drawing:pinned===undefined?book.current(actor,station,s):decode(pinned,station,stock.id,bill)
      if(!shape)return {reason:'inspection'}
      const data=JSON.stringify({...shape,station,stock:stock.id})
      if(pinned!==undefined&&data!==pinned)return {reason:'inspection'}
      const reason=stops.get(station)
      if(reason)return {reason}
      if(!fits(s.size,feed)||!fits(s.size.slice(0,2),bed.slice(0,2))||!fits([shape.width+(cnc?24:10),shape.depth+(cnc?24:10)],s.size.slice(0,2))||
        s.id==='card'&&variant!=='cph')return {reason:'bed'}
      if(site.hidden.has('guard'))return {reason:'guard'}
      if(site.hidden.has('head'))return {reason:'head'}
      if(!site.detached){
        const clear=(u:number,v:number,h:number,r:number,height:number)=>{
          const [x,z]=local(site.x,site.z,site.yaw,u,v)
          return !site.room.barriers.blocked(x,site.y+h,z,r,height)
        }
        if(cnc){
          const origin=variant==='compact'?0:.16
          const w=shape.width/2000,d=shape.depth/2000
          for(let i=-Math.ceil(w/.075);i<=Math.ceil(w/.075);i++)
            for(let j=-Math.ceil(d/.075);j<=Math.ceil(d/.075);j++)
              if(!clear(i*.075,origin+j*.075,.976,.096,origin?.774:.574))return {reason:'sweep'}
          const span=origin?.92:.47
          for(let i=-span;i<=span;i+=.1)
            if(!clear(i,origin-.16,1.20,.115,.22))return {reason:'sweep'}
          return {drawing:data}
        }
        const count=variant==='cph'?12:variant==='rpc-long'?10:9
        for(let i=-count;i<=count;i++)if(!clear(i*.05,-.035,1.1025,.076,.033))return {reason:'sweep'}
        if(!clear(0,0,top,.135,.157))return {reason:'sweep'}
      }
      return {drawing:data}
    },
    motion(raw,parts,context){
      if(!context||!templates)return
      const {scene,active,hidden,failed,id,output,result}=context
      let model=surfaces.get(scene)
      if(!model){model=surface(scene,templates);surfaces.set(scene,model)}
      if(router(id)){
        let move=carriages.get(scene)
        if(!move){move=carriage(parts,model);carriages.set(scene,move)}
        return move(raw as MachineFrame,context,issued)
      }
      const loaded=!!active?.drawing
      if(!loaded&&!failed&&active){
        model.draw(sample(0,false),false,false,false)
        if(active.product!==drawing.product)parts.get('stock')!.visible=false
        return
      }
      const frame=raw as MachineFrame
      const visible=!hidden.has('frame')&&!hidden.has('bed')
      const shelf=output&&result===product?stencil(output):undefined
      const shape=active?.product===product&&active.drawing?decode(active.drawing,id):shelf
      if(active?.product===product&&!shape){
        parts.get('stock')!.visible=false
        model.draw(sample(0,false),false,false,false)
        return {gain:0}
      }
      const s=stocks.find(s=>s.material===shape?.material)
      const running=visible&&!hidden.has('head')&&!hidden.has('guard')&&active?.status==='running'
      const path=sample(failed||shelf?30:frame.s,running,shape?.opening,s)
      const {x,y,z,gain}=path
      parts.get('stock')!.visible=false
      parts.get('head')!.position.set(x,y-top+.0025,z)
      parts.get('bed')!.position.z=z
      frame.tip.copy(scene.localToWorld(new Vector3(x,y,z)))
      Object.assign(frame,{x,z,gain,fraction:path.fraction,opened:path.opened,glow:path.contact,wisps:path.wisps.length})
      model.draw(path,loaded,failed,visible,!!shelf&&!hidden.has('shelves'))
      return {gain}
    },
    release(_parts,scene){surfaces.get(scene)?.dispose();surfaces.delete(scene)}
  }
  for(const id of stations)ctx.onCleanup(equipment.bindProcess(router(id)?'cnc-router':'laser-cutter',provider,id))
  ctx.onCleanup(craft.observe(e=>{
    if(!e.item||!stations.includes(e.station))return
    const cut=cutFor(e.item)
    if(cut)publish({type:'cutReady',cut})
  }))
  const service={...venue.service,
    drawings:book.drawings,registerBoard:book.registerBoard,
    saveDrawing(actor:string,station:string,material:string,opening:Loop,replace?:number){
      if(delivering||!equipment.read(station,actor)?.permitted)return
      const s=options.find(s=>s.id===material&&compatible(station,s))
      if(s)return book.saveDrawing(actor,station,s,opening,replace)
    },
    selectDrawing(actor:string,station:string,slot:number,material:string){
      if(delivering||!equipment.read(station,actor)?.permitted)return
      const d=book.slot(actor,slot),s=options.find(s=>s.id===material&&compatible(station,s))
      if(!s||!d)return
      const selected=book.select(actor,station,s,d.opening,slot)
      if(selected)craft.select(actor,station,key(s))
      return selected
    },
    previewCut(actor:string,station:string,slot?:number,material?:string){
      if(!stations.includes(station)||!equipment.read(station,actor))return
      const saved=slot&&book.slot(actor,slot)
      if(slot!==undefined&&!saved)return
      const s=options.find(s=>compatible(station,s)&&(material?s.id===material:saved?outputKind(s)===saved.product&&
        (saved.route===s.id||saved.product!==product||router(station)):s.id===jig))
      if(saved&&(!s||outputKind(s)!==saved.product||invalid(s,saved.opening)))return
      if(material&&!s)return
      const d=s&&saved?design(station,s,saved.opening,{slot:saved.slot!,revision:saved.revision!}):s?book.current(actor,station,s):undefined
      const preview=s&&d?book.preview(actor,station,s,d):craft.preview(actor,station,route),stock=preview.units[0]?.id
      return Object.freeze({drawing:d??drawing,bed:Object.freeze(layout(station).bed),sheet:s?Object.freeze([...s.size]):sheet,preview,stock,owner:stock&&inventory.get(stock)?.owner})
    },
    cutFor,
    setExtraction(station:string,available:boolean){
      if(delivering||!stations.includes(station))return false
      if(available)stops.delete(station);else stops.set(station,'extraction')
      return true
    },
    subscribe(fn:Parameters<typeof listeners.add>[0]){listeners.add(fn);return ()=>listeners.delete(fn)}
  }
  const menu=typeof document==='undefined'?()=>{}:chooser(ctx,resolver,craft,equipment,book,inventory,venue)
  const view=typeof document==='undefined'?{update(){},dispose(){}}:inspector(ctx,resolver,service.previewCut,craft)
  const carry=pieces(ctx,inventory,issued,()=>provider.prepare!(ctx.signal),()=>templates)
  ctx.onCleanup(()=>{view.dispose();listeners.clear();for(const model of surfaces.values())model.dispose();surfaces.clear()})
  if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&'sedraQA' in window){
    Object.assign(window,{cutQA:{service,book,stocks,reset(){stops.clear()},refresh(){menu();view.update();carry()},
      interlock(reason?:string,station=fixture){if(reason)stops.set(station,reason);else stops.delete(station)}}})
    ctx.onCleanup(()=>Reflect.deleteProperty(window,'cutQA'))
  }
  return {service,update(){menu();view.update();carry()},save:book.save}
}
export default {id:'laser-cutting-and-cnc',version:1,scope:'world',accepts,
  requires:['makerspace-equipment','crafting-system','inventory-and-ownership','interaction-arbitration','ui-framework','save-state','resident-model'],setup} satisfies Thing
