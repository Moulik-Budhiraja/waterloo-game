import {budget} from './budget.ts'
import {detail,displays} from './batch.ts'
import {illustrations,supports} from './placements.ts'
import {branchLab} from './branch.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {FoodItems} from './index.ts'
import {finishes,serving} from './model.ts'
import {lab} from './lab.ts'
import {itemId} from '../inventory-and-ownership/index.ts'
import {accepts} from './state.ts'
import {install} from './live.ts'
import {drawings} from './draw.ts'

export default {
 id:'food-and-drink-items',version:1,scope:'world',accepts,
 requires:['inventory-and-ownership','material-library','game-clock','save-state','held-props-and-grips','resident-model','interaction-arbitration'],
 setup(ctx){
  const materials=ctx.get<{open():Materials}>('material-library').open()
  ctx.onCleanup(()=>materials.release())
  ctx.onCleanup(finishes())
  const service=new FoodItems((r,signal)=>serving(r,materials,signal))
  ctx.onCleanup(()=>service.dispose())
  const rooms=displays(ctx,materials)
  const live=install(ctx,service),draw=live&&drawings(ctx,service,live)
  if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const foodLab=lab(ctx,materials)
   const {reset,dispose}=foodLab
   Object.assign(foodLab,{detail,budget:(carton:string)=>{
    const renderer=(window as unknown as {walk:{renderer:import('three').WebGLRenderer}}).walk.renderer
    return budget(renderer,materials,ctx.signal,carton)
   },snack:()=>{
    const rows=illustrations.get(ctx.rooms.active!)??[]
    const facing=rows.filter(v=>v.key.startsWith('foil-')&&v.at[1]>.8&&v.at[1]<1.4)
    const {at:[x,y,z],yaw}=facing[Math.floor(facing.length/2)]
    return [x+.71*Math.sin(yaw),y+.154,z+.71*Math.cos(yaw),x,y+.1,z,50]
   },tables:()=>{
    const room=ctx.rooms.active!
    return (supports.get(room)??[]).map(({at:[u,h,v]})=>{
     const [x,z]=room.world(u,v)
     return {x,y:room.y+h,z}
    })
   }})
   foodLab.dispose=()=>{dispose();if(!ctx.signal.aborted)rooms.pause(false)}
   foodLab.reset=()=>{rooms.pause(true);return reset()}
   Object.assign(foodLab,{census:()=>{live?.survey();return service.audit()},branch:branchLab(ctx),insert:rooms.insert,displays:rooms.wait,show:rooms.visible,resume:()=>rooms.pause(false)})
   if(live){
    // The provider is only available inside a local QA page. Its fixtures
    // stand in for callers without a kitchen or waste implementation.
    const owner='food-lab'
    ctx.onCleanup(live.journal.attach(owner,{allows:q=>q.actor==='player'}))
    Object.assign(foodLab,{
     fixture:()=>({producer:owner,serial:live.journal.sequence(owner),id:live.journal.next(),
      actor:'player',revision:0,pack:{parent:itemId('city-property','pack'),slot:'main'}}),
     preview:service.preview.bind(service),contact:service.contact.bind(service),interval:service.expose.bind(service),
     receipt:()=>live.journal.save(),restart:async()=>{
      const {things}=(window as unknown as {walk:{things:{flush():void,stop():void,restart():Promise<void>}}}).walk
      things.flush();things.stop();await things.restart()
     },
     inspect:service.view.bind(service),drawUnit:draw?.draw,wait:draw?.wait,
     dose:service.dose.bind(service)
    })
   }
   Object.assign(window,{foodLab})
   ctx.onCleanup(()=>{foodLab.dispose();Reflect.deleteProperty(window,'foodLab')})
   if('__take' in window){
    let key='',left=0
    ctx.onCleanup(registerCapture(ctx.id,{
     prepare(input){
      const config=input as {key:string,left:number}
      key=config.key;left=config.left
      return {key,left}
     },
     async ready(){
      foodLab.reset()
      await ctx.rooms.active?.ready;ctx.signal.throwIfAborted()
      await foodLab.stage(key,'cooler');ctx.signal.throwIfAborted()
      await foodLab.pose(left)
     },
     target:()=>foodLab.target()!,observe:foodLab.trace,dispose:foodLab.dispose
    }))
   }
  }
  let elapsed=0
  return {service,save:live?.save,update({dt}){
   service.advance(elapsed+=dt);rooms.update(elapsed);live?.survey();live?.journal.observe();live?.clean();draw?.draw()
  }}
 }
} satisfies Thing
