import type {Thing} from '../feature-modules/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {FoodItems} from './index.ts'
import {finishes,serving} from './model.ts'
import {lab} from './lab.ts'

export default {
 id:'food-and-drink-items',
 requires:['inventory-and-ownership','material-library','game-clock','save-state','held-props-and-grips'],
 setup(ctx){
  const materials=ctx.get<{open():Materials}>('material-library').open()
  ctx.onCleanup(()=>materials.release())
  ctx.onCleanup(finishes())
  const service=new FoodItems((r,signal)=>serving(r,materials,signal))
  ctx.onCleanup(()=>service.dispose())
  if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const foodLab=lab(ctx,materials)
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
  return {service,update({dt}){service.advance(elapsed+=dt)}}
 }
} satisfies Thing
