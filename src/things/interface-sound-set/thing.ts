import type {Thing} from '../feature-modules/index.ts'
import type {Ui} from '../ui-framework/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import type {SoundAssets} from '../sound-asset-pipeline/index.ts'
import {InterfaceSounds} from './index.ts'

export function bind(ui:Ui,service:InterfaceSounds){
  const producer=service.attach('ui-framework')
  let id=0
  const off=ui.observeResult!(event=>{
    const token=producer.begin(++id)
    producer.result({...event,token,visible:true,dedicated:false,phase:'confirmed'})
    producer.end(id)
  })
  return ()=>{off();producer.dispose()}
}

export default {
  id:'interface-sound-set',
  requires:['ui-framework','sound-asset-pipeline','audio-system','economy'],
  setup(ctx){
    const ui=ctx.get<Ui>('ui-framework'),audio=ctx.get<AudioService>('audio-system')
    const assets=ctx.get<SoundAssets>('sound-asset-pipeline'),{sound,signal}=ctx
    ctx.get('economy')
    const service=new InterfaceSounds(audio,assets,()=>!!sound.engine?.active&&sound.engine.ctx.state==='running'&&!signal.aborted)
    ctx.onCleanup(()=>service.dispose())
    ctx.onCleanup(bind(ui,service))
    const interrupt=(away?:boolean)=>service.interrupt(away)
    sound.interfaceGate=interrupt
    ctx.onCleanup(()=>{if(sound.interfaceGate===interrupt)sound.interfaceGate=undefined})
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa={ui,service}
      Object.assign(window,{interfaceProbe:qa})
      ctx.onCleanup(()=>Reflect.deleteProperty(window,'interfaceProbe'))
    }
    return {service}
  }
} satisfies Thing
