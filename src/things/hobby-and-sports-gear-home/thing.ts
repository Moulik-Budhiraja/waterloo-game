import {voice} from './sound.ts'
import type {AudioService} from '../audio-system/index.ts'
import {controls} from './controls.ts'
import {activities,accepts,type Saved} from './activity.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {item,install,candidate,type Data} from './index.ts'
import {model} from './render.ts'
import {fixture} from './fixture.ts'

export default {
  id:'hobby-and-sports-gear-home',scope:'world',version:1,accepts,
  requires:['furniture-asset-contract','inventory-and-ownership','material-library','interaction-arbitration','player-activity-state','audio-system'],
  setup(ctx){
    const f=ctx.get<Furniture>('furniture-asset-contract')
    const inventory=ctx.get<Inventory>('inventory-and-ownership')
    let pending:Promise<Data>|undefined
    function ready(){
      ctx.signal.throwIfAborted()
      return pending??=fetch('/assets/things/'+item+'/catalogue.json',{signal:ctx.signal})
        .then(r=>r.json()).then(data=>{ctx.signal.throwIfAborted();install(f,data);return data})
        .catch(e=>{pending=undefined;throw e})
    }
    const actions=activities(f,inventory,ctx.saved as Saved,ctx.checkpoint)
    ctx.onCleanup(actions.stop)
    if(typeof window!=='undefined')window.addEventListener('pagehide',actions.suspend,{signal:ctx.signal})
    const input=controls(actions,ctx.get('interaction-arbitration'),ctx.get('player-activity-state'))
    ctx.onCleanup(input.dispose)
    const service={...actions,voice:voice.bind(null,ctx.get<AudioService>('audio-system')),project:input.project,ready,catalogue:(filter?:Parameters<Furniture['catalogue']>[0])=>
      f.catalogue(filter).filter(d=>d.asset.item===item),candidate:candidate.bind(null,f),model}
    if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      let frame=0
      const connect=()=>{
        if(ctx.signal.aborted)return
        const w=(window as any).walk
        if(!w){frame=requestAnimationFrame(connect);return}
        const qa=fixture(w,ctx,f,inventory,ready)
        w.gearQA=qa
        ctx.onCleanup(()=>{qa.release();if(w.gearQA===qa)delete w.gearQA})
      }
      connect();ctx.onCleanup(()=>cancelAnimationFrame(frame))
    }
    return {service,save:actions.save,update:frame=>{input.step();actions.update(frame.dt)}}
  }
} satisfies Thing
