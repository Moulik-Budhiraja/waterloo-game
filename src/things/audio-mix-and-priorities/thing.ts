import type {SoundAssets} from '../sound-asset-pipeline/index.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import type {TextService} from '../localized-text-system/index.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import type {Snapshot,Ui} from '../ui-framework/index.ts'
import {coreRoutes} from './policy.ts'
import {accepts,Mix,submerged,type Facts} from './index.ts'
import {menu} from './menu.ts'
import {bindQA} from '../../../tools/things/audio-mix-and-priorities/qa.ts'

export default {
  id:'audio-mix-and-priorities',scope:'device',version:1,accepts,
  requires:['audio-system','ui-framework','localized-text-system','phone-network-and-numbers','sound-asset-pipeline'],
  setup(ctx){
    const {sound,player,rooms,controls,city,onCleanup,signal}=ctx
    const audio=ctx.get<AudioService>('audio-system'),ui=ctx.get<Ui>('ui-framework')
    const text=ctx.get<TextService>('localized-text-system'),phone=ctx.get<PhoneNetwork>('phone-network-and-numbers')
    if(sound.service!==audio||sound.beforeMix)throw Error('Audio mix binding')
    const blocking=(s:Snapshot)=>s.capture==='blocking'&&s.owner!=='map'&&s.owner!=='play'
    let modal=blocking(ui.read()),answered=false
    const facts=(paused:boolean):Facts=>{
      const focus=controls.activity?.read().focus
      return {indoors:!!rooms.active,car:!!city.drive.car,call:answered,
        underwater:submerged(player.swimming,player.y+1.6),
        menu:modal||!!focus&&focus.owner!=='map',paused}
    }
    const assets=ctx.get<SoundAssets>('sound-asset-pipeline')
    coreRoutes(assets)
    const service=new Mix(audio,text,ctx.saved,ctx.checkpoint,facts(sound.isPaused),assets)
    onCleanup(()=>service.stop())
    const sample=(paused=sound.isPaused)=>{
      if(!signal.aborted)service.sample(facts(paused),player.y+1.6)
    }
    sample()
    sound.beforeMix=sample
    onCleanup(()=>{if(sound.beforeMix===sample)sound.beforeMix=undefined})
    onCleanup(phone.listenAnswered(state=>{answered=state.connected;sample()}))
    onCleanup(ui.subscribe(({snapshot})=>{modal=blocking(snapshot);sample()}))
    if(controls.activity)onCleanup(controls.activity.subscribe(({previous,current})=>{
      if(previous.focus!==current.focus||previous.support!==current.support)sample()
    }))
    menu(ctx,ui,text,service)
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))
      bindQA(ctx,service,ui,text,sample)
    return {service,save:()=>service.save()}
  }
} satisfies Thing
