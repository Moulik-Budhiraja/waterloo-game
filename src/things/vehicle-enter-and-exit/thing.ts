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
    type Branch=Action&{rear?:()=>void}
    let selected:Branch|undefined
    const cancel=()=>{selected=undefined;service.cancel(true)}
    window.addEventListener('blur',cancel,{signal})
    window.addEventListener('pagehide',cancel,{signal})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()},{signal})
    document.getElementById('act')?.addEventListener('pointercancel',cancel,{signal})
    const interrupt=controls.cancelPassage=()=>service.cancelFromJump()
    ctx.onCleanup(()=>{if(controls.cancelPassage===interrupt)controls.cancelPassage=undefined})
    ctx.onCleanup(()=>{cancel();service.releaseForTravel();service.clearFixture();if(city.passage===service)city.passage=undefined})
    ctx.onCleanup(resolver.register({
      id:ctx.id,
      query(){
        const list:Action[]=[]
        if(!city.canApproach?.()||controls.arbitration?.qa?.isolated)return list
        city.drive.nearby(player,undefined,car=>{
          const rear=service.preview(car,true),front=service.preview(car),q=front??rear
          if(!q)return
          const label=q.unsupported?service.words('Missing step','Marche manquante'):q.sign<0?service.words('Get in as driver','Prendre le volant'):service.words('Get in as passenger','Monter côté passager')
          const offer:Branch=action(q.key,'enter',ref('interaction.action.original',{action:literal(rear?label+service.words(' · Hold for rear',' · Maintenir pour l’arrière'):label)}),180,()=>front&&!front.unsupported?city.vehicle(car,front):city.notify(ref('cabins.notice.stop-where-there-is-room-by-a-door',{})),{
            generation:q.generation,revision:[q.revision,q.sign,q.locked,rear?.id,rear?.locked].join('/'),intent:'enter',context:{owner:'transport',target:q.key},
            policy:{duration:.35,on:'crossing',tap:true},space:{...space(car,2.41,.54,1,.484,q.grip),path:[{...q.landing,y:q.landing.y+1.374}]}})
          if(rear)offer.rear=()=>city.vehicle(car,rear)
          list.push(offer)
        })
        return list
      },
      begin(_,offer){selected=offer as Branch;return 'pending'},
      hold(h,_,crossed){
        if(!crossed)return
        const rear=selected?.rear
        selected=undefined
        if(rear){h.report('finish');rear();controls.afterAction?.();return}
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
