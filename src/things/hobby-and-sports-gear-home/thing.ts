import {allocation} from './allocation.ts'
import {coverage} from './programme.ts'
import {trials} from './coverage-trials.ts'
import type {HomeStorage} from '../storage-and-shelving-home/index.ts'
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
import {unpack} from '../placement-data/packed.ts'

export default {
  id:'hobby-and-sports-gear-home',scope:'world',version:1,accepts,
  requires:['furniture-asset-contract','inventory-and-ownership','material-library','interaction-arbitration','player-activity-state','audio-system','personality-traits','resident-model','storage-and-shelving-home'],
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
    const plans=coverage(ctx.get('resident-model'),ctx.get('personality-traits'),inventory,()=>f.catalogue().filter(d=>d.asset.item===item))
    const storage=ctx.get<{open:()=>Promise<ReturnType<typeof HomeStorage>>}>('storage-and-shelving-home')
    // Resolve unloaded addresses only on a whole-map audit. Keep ordinary
    // room startup independent of the city footprint archive.
    let addresses:Promise<Record<number,string>>|undefined
    async function readCities(){
      const root='/assets/things/building-classification/placements/footprints/'
      async function read(file:string){
        const r=await fetch(root+file,{signal:ctx.signal})
        if(!r.ok)throw Error('Missing building page '+file)
        const data=await r.json()
        return data.packed===1?unpack(data):data
      }
      const cities:Record<number,string>={}
      const {cells}=await read('manifest.json')
      for(const cell of cells){
        const {rows}=await read(cell.file)
        for(const row of rows){
          const match=row.id.match(/\/campus-(-?\d+)$/)
          if(match)cities[Number(match[1])]=row.city
        }
      }
      ctx.signal.throwIfAborted()
      return cities
    }
    async function audit(city:string,units?:Parameters<typeof plans.audit>[1]){
      await ready()
      if(!units){
        addresses??=readCities().catch(error=>{addresses=undefined;throw error})
        units=plans.homes(await addresses)
      }
      ctx.signal.throwIfAborted()
      return plans.audit(city,units)
    }
    const service={...actions,...plans,audit,allocation:allocation.bind(null,f),voice:voice.bind(null,ctx.get<AudioService>('audio-system')),project:input.project,ready,catalogue:(filter?:Parameters<Furniture['catalogue']>[0])=>
      f.catalogue(filter).filter(d=>d.asset.item===item),candidate:candidate.bind(null,f),model}
    if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      let frame=0
      const connect=()=>{
        if(ctx.signal.aborted)return
        const w=(window as any).walk
        if(!w){frame=requestAnimationFrame(connect);return}
        const qa=fixture(w,ctx,f,inventory,ready)
        w.gearQA=Object.assign(qa,{audit,coverage:async(cities:Record<number,string>)=>{
          await ready()
          return trials(plans,f,await storage.open(),cities)
        }})
        ctx.onCleanup(()=>{qa.release();if(w.gearQA===qa)delete w.gearQA})
      }
      connect();ctx.onCleanup(()=>cancelAnimationFrame(frame))
    }
    return {service,save:actions.save,update:frame=>{input.step();actions.update(frame.dt)}}
  }
} satisfies Thing
