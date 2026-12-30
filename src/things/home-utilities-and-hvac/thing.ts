import {plan,cohort,reservations} from './planning.ts'
import {page} from './pages.ts'
import type {BuildingClassification} from '../building-classification/index.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {WeatherSystem} from '../weather-system/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {accepts,graph,family,type State,type Graph,type Key} from './index.ts'
import {operator,type Actor} from './operator.ts'
import {mount,stock,type Ticket,type Panel} from './panel.ts'
import * as adapters from './consumers.ts'
import {install,stockEquipment,type Equipment} from './equipment.ts'
import {fitBay,type Button} from './climate.ts'
import {pool,spread} from './pool.ts'
import {laboratory} from './qa.ts'
export const labs=new WeakMap<object,ReturnType<typeof laboratory>>()
export default {id:'home-utilities-and-hvac',scope:'world',version:1,accepts,
  requires:['building-classification','world-streaming','furniture-asset-contract','inventory-and-ownership','damage-model','furniture-interactions','interaction-arbitration',
    'player-activity-state','character-animation','game-clock','weather-system','audio-system'],
  setup(ctx){
    const api=ctx.get<Furniture>('furniture-asset-contract'),clock=ctx.get<GameClock>('game-clock')
    const weather=ctx.get<WeatherSystem>('weather-system')
    const buildings=ctx.get<BuildingClassification>('building-classification'),stream=ctx.get<WorldStreaming>('world-streaming')
    const hosts=reservations(ctx.signal)
    function coverage(city?:string){
      const rows=(stream.current()?.keys??[]).flatMap(key=>buildings.inArea(key)??[])
      return cohort(rows.filter(r=>!city||r.city===city))
    }
    let now=0
    const work=operator(ctx,api,ctx.get('interaction-arbitration'),ctx.physics,{id:'player',p:ctx.player,body:ctx.avatar},()=>now,()=>{})
    const graphs=new Map<string,Graph>(),panels=new Map<string,Panel>(),pending=new Map<string,AbortController>()
    const machines=new Map<string,Awaited<ReturnType<typeof install>>>()
    if(accepts(ctx.saved))for(const s of ctx.saved)graphs.set(s.id,graph(s,ctx.checkpoint))
    const save=()=>[...graphs.values()].map(g=>g.read())
    function restore(draft:State[]){for(const s of draft)graphs.get(s.id)?.restore(s)}
    ctx.onCleanup(clock.participate(family,{snapshot:save,nextBoundary:()=>null,reduce:()=>{},validate:accepts,
      advance(from,to,draft:State[]){
        for(const s of draft){
          const g=graph(s)
          // Sample the effective weather at the beginning of each commissioned minute.
          let elapsed=s.climate?.elapsed??0
          for(let t=from;t<to;){
            if((s.climate&&!elapsed)||s.water?.pit){
              const sample=weather.effectiveAt(t,weather.snapshotOverrides())
              if(s.climate&&!elapsed)g.outdoor(sample.celsius)
              g.liquid(sample.precipitation==='snow'?0:sample.rateMmH)
            }
            const dt=Math.min(to-t,s.climate||s.water?.pit?60000-elapsed:Infinity)
            t+=dt;g.advance(s.time+(t-from));elapsed=0
          }
          Object.assign(s,g.read())
        }
      },commit:restore,restore}))
    function release(id:string){
      pending.get(id)?.abort();pending.delete(id)
      const p=panels.get(id)??machines.get(id)
      if(!p)return
      machines.delete(id)
      panels.delete(id);p.controls.forEach(work.remove);p.release()
    }
    function suspend(){
      hosts.release()
      for(const id of [...pending.keys(),...panels.keys(),...machines.keys()])release(id)
      labs.get(ctx.city.life)?.reset()
    }
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      labs.set(ctx.city.life,laboratory(ctx))
    }
    window.addEventListener('pagehide',suspend,{signal:ctx.signal})
    document.getElementById('scene')?.addEventListener('webglcontextlost',suspend,{signal:ctx.signal})
    ctx.onCleanup(()=>{suspend();work.dispose();labs.delete(ctx.city.life)})
    const service={release,adapters,pool,spread,page,coverage,hosts,
      plan:(b:Parameters<typeof plan>[0],units:string[],rooms:Parameters<typeof plan>[2],services:Parameters<typeof plan>[3],seed?:typeof import('./planning.ts').draw)=>
        plan(b,units,rooms,services,seed,api.fit),prepare:hosts.prepare,
      room:(id:string)=>panels.get(id)?.controls[0].t.room().instance??machines.get(id)?.room().instance,
      audit:(city:string)=>[...panels].filter(([,p])=>p.controls[0].t.city===city).map(([id])=>id).sort(),
      previewLoad:(id:string,...args:Parameters<Graph['previewLoad']>)=>graphs.get(id)?.previewLoad(...args),
      commitLoad:(id:string,...args:Parameters<Graph['commitLoad']>)=>graphs.get(id)?.commitLoad(...args),
      connect:(id:string,...args:Parameters<Graph['connect']>)=>graphs.get(id)?.connect(...args),
      on:(id:string,...args:Parameters<Graph['on']>)=>graphs.get(id)?.on(...args),
      stock:(files:unknown)=>stock(api,files),fit:api.fit,catalogue:()=>api.catalogue({family}),
      fitBay,stockEquipment:(model:Equipment['model'],files:unknown)=>stockEquipment(api,model,files),
      async equipment(panel:string,t:Equipment){
        const g=graphs.get(panel)
        if(!g||pending.has(t.id)||machines.has(t.id)||panels.has(t.id)||ctx.signal.aborted)throw Error('Invalid equipment publication')
        const scope=new AbortController()
        pending.set(t.id,scope)
        try{
          const m=await install(api,t,g,scope.signal)
          if(scope.signal.aborted){m.release();scope.signal.throwIfAborted()}
          machines.set(t.id,m);m.controls.forEach(work.add);ctx.checkpoint()
          return m.h.id
        }finally{if(pending.get(t.id)===scope)pending.delete(t.id)}
      },
      async publish(t:Ticket,seed:State){
        if(pending.has(t.id)||panels.has(t.id)||machines.has(t.id)||t.id!==seed.id||ctx.signal.aborted)throw Error('Invalid panel publication')
        const g=graphs.get(t.id)??graph(seed,ctx.checkpoint),scope=new AbortController()
        pending.set(t.id,scope)
        try{
          const panel=await mount(api,t,g,scope.signal)
          if(scope.signal.aborted){panel.release();scope.signal.throwIfAborted()}
          panels.set(t.id,panel);graphs.set(t.id,g);panel.controls.forEach(work.add);ctx.checkpoint()
          return g
        }finally{if(pending.get(t.id)===scope)pending.delete(t.id)}
      },
      request(actor:Actor,id:string,key:Key|Button,verb:string,revision:number,serial:number){
        const u=(panels.get(id)??machines.get(id))?.controls.find(p=>p.key===key)
        return u?work.request(actor,u,verb,revision,serial):'missing'
      },
      read(id:string,observer:string){
        const p=panels.get(id)
        if(p&&'condition' in api.read(p.h.id,observer))return graphs.get(id)?.read()
      },
      draw:(id:string,...args:Parameters<Graph['draw']>)=>graphs.get(id)?.draw(...args),
      supply:(id:string,k:Parameters<Graph['supply']>[0])=>graphs.get(id)?.supply(k),
      setSource:(id:string,...args:Parameters<Graph['setSource']>)=>graphs.get(id)?.setSource(...args),
      stats:()=>({installed:graphs.size,equipment:machines.size,local:panels.size,pending:pending.size})}
    return {service,save,update({dt}){work.step(dt*1000,ctx.controls.input);now+=dt*1000}}
  }} satisfies Thing
