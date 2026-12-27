import {controls} from './controls.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import {Vector3} from 'three'
import type {Thing} from '../feature-modules/index.ts'
import type {Furniture,Placement,Providers} from '../furniture-asset-contract/index.ts'
import type {MaterialImpacts} from '../material-impact-sounds/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {bindCase} from './cases.ts'
import {library} from './render.ts'
import {equipment,type Access,type Kind} from './index.ts'

export default {
 id:'tabletop-and-bar-games-equipment',scope:'world',version:1,
 requires:['physics-and-ragdoll','material-library','furniture-asset-contract','asset-pipeline','material-impact-sounds','interaction-arbitration'],
 accepts(value:unknown){return !!value&&typeof value==='object'&&'version' in value&&value.version===1&&'sets' in value&&Array.isArray(value.sets)},
 setup(ctx){
  const service=equipment(ctx.saved,()=>ctx.checkpoint())
  ctx.onCleanup(service.dispose)
  const furniture=ctx.get<Furniture>('furniture-asset-contract')
  const sounds=ctx.get<MaterialImpacts>('material-impact-sounds')
  const frames=new Set<()=>void>()
  async function mount(kind:Kind,placement:Placement,providers:Providers,clear:Access,
   parent=ctx.scene,viewer='player',dark=false){
   const renderer=graphics.get(ctx.gfx)?.renderer
   if(!renderer)throw Error('Missing equipment renderer')
   const art=await library(renderer,ctx.signal)
   const undo:(()=>void)[]=[art.release]
   function release(){while(undo.length)undo.pop()!()}
   try{
    ctx.signal.throwIfAborted()
    const binding=await bindCase(furniture,kind,placement,providers,ctx.signal)
    undo.push(binding.release)
    ctx.signal.throwIfAborted()
    const kit=service.station(binding.id)??service.issue(binding.id,kind,clear)
    kit.setAccess(clear)
    undo.push(()=>{kit.suspend();kit.setAccess(()=>false)})
    const root=art.root
    root.position.fromArray(placement.place.xyz)
    root.quaternion.fromArray(placement.place.q)
    let revision=-1
    function refresh(){
     if(kit.state.revision===revision&&!kit.state.pieces.some(p=>p.moving))return
     art.draw(kit.state,viewer,dark)
     revision=kit.state.revision
    }
    refresh();parent.add(root);frames.add(refresh)
    undo.push(()=>frames.delete(refresh))
    const input=controls(kit,root,binding.generation,()=>{
     const eye=root.worldToLocal(ctx.camera.getWorldPosition(new Vector3()))
     const ray=root.worldToLocal(ctx.camera.getWorldDirection(new Vector3()).add(ctx.camera.getWorldPosition(new Vector3()))).sub(eye)
     if(ray.y>=-1e-6)return
     const y=kind==='dice' ? .132:kind==='deck'?0:.006
     const point=eye.addScaledVector(ray,(y-eye.y)/ray.y)
     if(Math.abs(point.x)>.6||Math.abs(point.z)>.4)return
     return [point.x*1000,y*1000,point.z*1000]
    })
    undo.push(ctx.get<InteractionArbitration>('interaction-arbitration').register(input.provider))
    frames.add(input.update);undo.push(()=>frames.delete(input.update))
    const port=sounds.register(binding.id,binding.generation)
    if(port){
     let serial=0
     undo.push(port.dispose)
     undo.push(kit.physics.on('impact',e=>{
      if(!e.point||!e.normal||!e.b||!e.parts?.length||!e.materials||e.closing===undefined)return
      const {x,y,z}=root.localToWorld(new Vector3(e.point[0],e.point[1]-.76,e.point[2]))
      const normal=new Vector3(...e.normal).transformDirection(root.matrixWorld)
      const piece=kit.state.pieces.find(p=>p.key===e.a.id||p.key===e.b!.id)
      if(piece)port.hit({serial:++serial,actor:e.a.id,pair:e.b.id,parts:e.parts[0],materials:e.materials,
       point:{x,y,z},level:placement.place.level,normal:[normal.x,normal.y,normal.z],time:e.time,
       mass:piece.grams/1000,closing:e.closing})
     }))
    }
    ctx.onCleanup(release)
    return {binding,kit,root,release}
   }catch(error){release();throw error}
  }
  return {service:{...service,mount},save:service.save,update:({dt})=>{
   service.update(dt)
   for(const refresh of frames)refresh()
  }}
 }
} satisfies Thing
