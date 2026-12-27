import {bootstrap,sessions} from '../world-streaming/ground.ts'
import {footprint} from '../../layout.ts'
import {storeys} from '../../room.ts'
import type {Thing} from '../feature-modules/index.ts'

type Adapter={
  prepare?(params:unknown,seed:number):unknown
  ready?(name:string):Promise<void>
  target?(name:string):[number,number,number]
  observe?(tick:number):unknown
  dispose?():void
}
const adapters=new Map<string,Adapter>()
export function registerCapture(id:string,adapter:Adapter){
  if(!/^[a-z0-9-]{1,64}$/.test(id)||adapters.has(id))throw Error('Invalid or duplicate capture id '+id)
  adapters.set(id,adapter)
  return ()=>{if(adapters.get(id)===adapter)adapters.delete(id)}
}
function checked(id:string,value:unknown){
  const data=JSON.stringify(value,(key,v)=>{
    if(typeof v==='number'&&!Number.isFinite(v)||['undefined','function','symbol'].includes(typeof v))
      throw Error('Invalid capture observation for '+id+(key?' at '+key:''))
    return v
  })
  return JSON.parse(data)
}
function dispose(){
  const list=[...adapters.values()].reverse()
  adapters.clear()
  const errors=[]
  for(const adapter of list)try{adapter.dispose?.()}catch(e){errors.push(e)}
  if(errors.length)throw new AggregateError(errors,'Capture disposal failed')
}
export default {
  id:'capture-harness',
  setup(ctx){
    if(!['127.0.0.1','localhost'].includes(location.hostname)||!new URLSearchParams(location.search).has('qa')||!('__take' in window))return {}
    let updates=0
    const api={
      observer:bootstrap,
      async region(){
        const session=sessions.get(ctx.plan)
        if(session)await session.move(ctx.player)
      },
      level(name:string){
        const {player:p,rooms,plan,physics}=ctx
        if(name==='ground'){
          if(rooms.active&&!rooms.active.ground)throw Error('No ground surface here')
          return
        }
        const choices=plan.layouts.filter(l=>footprint(l.b,p.x,p.z)&&storeys(l).some(n=>String(n)===name))
        if(choices.length!==1)throw Error('Unresolved or ambiguous level '+name)
        rooms.enter(rooms.load(choices[0],Number(name)))
        p.teleport(p.x,physics.height(p.x,p.z),p.z,p.heading)
      },
      async prepare(fixtures:Record<string,unknown>,seed:number){
        const resolved=Object.create(null)
        for(const id of Object.keys(fixtures).sort()){
          const adapter=adapters.get(id)
          if(!adapter?.prepare)throw Error('Missing fixture '+id)
          resolved[id]=checked(id,await adapter.prepare(fixtures[id],seed))
        }
        return resolved
      },
      async ready(wait:string[]){
        for(const gate of wait)if(gate.includes('/')){
          const [id,name]=gate.split('/'),adapter=adapters.get(id)
          if(!adapter?.ready)throw Error('Missing readiness '+gate)
          await adapter.ready(name)
        }
      },
      target(path:string){
        const [id,name]=path.split('/'),point=adapters.get(id)?.target?.(name)
        if(!point||point.length!==3||!point.every(Number.isFinite))throw Error('Missing target '+path)
        return point
      },
      observe(tick:number){
        const observations=Object.create(null),events=[]
        for(const [id,a] of adapters)if(a.observe){
          const state=checked(id,a.observe(tick))
          observations[id]=state
          for(const event of state?.events??[])events.push({id,event})
        }
        return {updates,observations,events}
      },dispose
    }
    Object.assign(window,{capture:api})
    ctx.onCleanup(()=>{Reflect.deleteProperty(window,'capture');dispose()})
    return {update(){updates++}}
  }
} satisfies Thing
