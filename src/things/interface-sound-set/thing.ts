import type {Economy} from '../economy/thing.ts'
import {observeWallet} from '../hud-core-readouts/sources.ts'
import type {Connections} from '../../connections.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Ui} from '../ui-framework/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import type {SoundAssets} from '../sound-asset-pipeline/index.ts'
import {InterfaceSounds} from './index.ts'

export function bind(ui:Ui,service:InterfaceSounds,economy?:Economy,city?:Connections){
  const producer=service.attach('ui-framework')
  let id=0
  const release:(()=>void)[]=[producer.dispose]
  const stop=()=>{for(const off of release.splice(0).reverse())off()}
  try{
    const pending=new WeakMap<object,{id:number,token:ReturnType<typeof producer.begin>}>()
    const begin=()=>({id:++id,token:producer.begin(id)})
    release.push(ui.observeResult!(event=>{
      const key=event.transaction
      if(key&&event.phase==='pending'){pending.set(key,begin());return}
      const request=key?pending.get(key):begin()
      if(!request)return
      if(key)pending.delete(key)
      producer.result({...event,token:request.token,visible:true,dedicated:!!event.dedicated,phase:event.phase??'confirmed'})
      producer.end(request.id)
    }))
    if(economy&&city){
      const wallet=service.attach('wallet')
      release.push(wallet.dispose)
      release.push(observeWallet(economy,{money(values,changed,reset){
        if(!changed.length||reset.length)return
        const delta=changed.reduce((n,k)=>n+values[k]!.delta!,0)
        if(!delta)return
        const sequence=values[changed[0]]!.sequence!
        const token=wallet.begin(sequence)
        wallet.result({token,control:'balance',device:'ledger',revision:sequence,visible:city.balanceVisible,
          dedicated:city.reservedPayment,phase:'confirmed',outcome:delta>0?'money-in':'money-out'})
        wallet.end(sequence)
      }}).stop)
    }
    return stop
  }catch(error){stop();throw error}
}

export default {
  id:'interface-sound-set',
  requires:['ui-framework','sound-asset-pipeline','audio-system','economy'],
  setup(ctx){
    const ui=ctx.get<Ui>('ui-framework'),audio=ctx.get<AudioService>('audio-system')
    const assets=ctx.get<SoundAssets>('sound-asset-pipeline'),{sound,signal}=ctx
    const economy=ctx.get<Economy>('economy')
    const service=new InterfaceSounds(audio,assets,()=>!!sound.engine?.active&&sound.engine.ctx.state==='running'&&!signal.aborted)
    ctx.onCleanup(()=>service.dispose())
    ctx.onCleanup(bind(ui,service,economy,ctx.city))
    const interrupt=(away?:boolean)=>service.interrupt(away)
    sound.interfaceGate=interrupt
    ctx.onCleanup(()=>{if(sound.interfaceGate===interrupt)sound.interfaceGate=undefined})
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa={ui,service,economy}
      Object.assign(window,{interfaceProbe:qa})
      ctx.onCleanup(()=>Reflect.deleteProperty(window,'interfaceProbe'))
    }
    return {service}
  }
} satisfies Thing
