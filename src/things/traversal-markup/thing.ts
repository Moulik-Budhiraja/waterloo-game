import {registerCapture} from '../capture-harness/thing.ts'
import type {Thing} from '../feature-modules/index.ts'
import {extract,type Profile,type Correction} from './index.ts'
import {authored} from './authored.ts'

import {TraversalService} from './service.ts'
import {install} from './providers.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'

import {live} from './diagnostic.ts'
export default {
  id:'traversal-markup',
  requires:['asset-pipeline','placement-data','physics-and-ragdoll'],
  setup(ctx){
    const service=new TraversalService(ctx.get<PhysicsService>('physics-and-ragdoll'))
    ctx.onCleanup(()=>service.stop())
    install(service,ctx.physics,ctx.signal,ctx.city.life)
    if(typeof window==='undefined'||!('__take' in window)||!['localhost','127.0.0.1'].includes(location.hostname)||
      !new URLSearchParams(location.search).has('qa'))return {service}
    let result:unknown=null,place='',operation=''
    const qa=live(ctx,service)
    const unregister=registerCapture(ctx.id,{
      async prepare(params,seed){
        const input=params as {case:number,operation:string,profiles:Profile[],layers?:Correction[][],examples:Parameters<typeof authored>[0][]}
        if(seed!==17||![1,2,3,4,5,6,7].includes(input.case)||!input.operation)throw Error('invalid diagnostic')
        place=input.case%2?'court':'steps'
        operation=input.operation
        result=input.case>=5?await qa.run(input.case,operation):{marks:input.profiles.map(p=>extract(p,p.source,input.layers)),examples:input.examples.map(authored)}
        return {place,operation,seed,result}
      },
      async ready(name){if(!result||(name!==place&&name!==operation))throw Error('unprepared operation')},
      target(name){
        if(name==='bench'||name==='court')return [19,6.1905,73]
        if(name==='steps')return [-8,6,58]
        throw Error('unknown focus')
      },
      observe(){
        if(!result)return null
        const {calls,triangles,textures}=(window as unknown as {walk:{info():Record<string,number>}}).walk.info()
        return {place,operation,result,visits:service.visits,pending:service.loads.pending,calls,triangles,textures}
      },
      dispose(){qa.dispose();result=null;unregister()}
    })
    ctx.onCleanup(unregister)
    return {service}
  }
} satisfies Thing
