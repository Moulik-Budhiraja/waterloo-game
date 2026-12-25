import {ref,literal} from '../localized-text-system/index.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {createResolver,Handle} from '../interaction-arbitration/index.ts'
import {action,space,type Action} from '../interaction-arbitration/live.ts'
import {Entry} from './entry.ts'

export default {
  id:'vehicle-enter-and-exit',
  requires:['interaction-arbitration','vehicle-framework','player-activity-state','third-person-camera','character-animation','player-controller','vehicle-catalogue','localized-text-system'],
  setup(ctx){
    const {city,controls,player,signal}=ctx
    const resolver=ctx.get<ReturnType<typeof createResolver>>('interaction-arbitration')
    for(const id of ['third-person-camera','character-animation','player-controller','vehicle-catalogue'])ctx.get(id)
    const service=city.passage=new Entry(ctx)
    let selected:Action|undefined
    const cancel=()=>{selected=undefined;service.cancel(true)}
    window.addEventListener('blur',cancel,{signal})
    window.addEventListener('pagehide',cancel,{signal})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()},{signal})
    document.getElementById('act')?.addEventListener('pointercancel',cancel,{signal})
    window.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&service.active)service.cancel()},{signal})
    ctx.onCleanup(()=>{cancel();service.releaseForTravel();if(city.passage===service)city.passage=undefined})
    ctx.onCleanup(resolver.register({
      id:ctx.id,
      query(){
        const list:Action[]=[]
        if(!city.canApproach?.()||controls.arbitration?.qa?.isolated)return list
        city.drive.nearby(player,undefined,car=>{
          const q=service.preview(car)
          if(!q)return
          const label=q.sign<0?service.words('Get in as driver','Prendre le volant'):service.words('Get in as passenger','Monter côté passager')
          list.push(action(q.key,'enter',ref('interaction.action.original',{action:literal(label)}),180,()=>city.vehicle(car,q),{
            generation:q.generation,revision:[q.revision,q.sign,q.locked].join('/'),intent:'enter',context:{owner:'transport',target:q.key},
            policy:{duration:.35,on:'crossing',tap:true},space:{...space(car,2.41,.54,1,.484,q.grip),path:[{...q.landing,y:q.landing.y+1.374}]}}))
        })
        return list
      },
      begin(_,offer){selected=offer as Action;return 'pending'},
      hold(h,_,crossed){
        if(!crossed)return
        selected=undefined
        city.notify(ref('interaction.action.original',{action:literal(service.words('No rear seat','Aucune place arrière'))}))
        h.report('miss','no rear seat');h.report('finish')
      },
      release(h:Handle,_,tap){
        const offer=selected
        selected=undefined
        if(!tap||!offer)return
        h.report('finish')
        offer.run(h)
        controls.afterAction?.()
      },
      cancel(){selected=undefined}
    }))
    ctx.onCleanup(service.residents.dispose)
    return {service,update:({dt})=>service.residents.step(dt)}
  }
} satisfies Thing
