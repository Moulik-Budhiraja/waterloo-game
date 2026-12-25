import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {item,install,candidate,type Data} from './index.ts'
import {model} from './render.ts'
import {fixture} from './fixture.ts'

export default {
  id:'hobby-and-sports-gear-home',scope:'world',
  requires:['furniture-asset-contract','inventory-and-ownership','material-library'],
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
    const service={ready,catalogue:(filter?:Parameters<Furniture['catalogue']>[0])=>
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
    return {service}
  }
} satisfies Thing
