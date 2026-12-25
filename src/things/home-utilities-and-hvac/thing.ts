import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {accepts,graph,family,type State,type Graph,type Key} from './index.ts'
import {operator,type Actor} from './operator.ts'
import {mount,stock,type Ticket,type Panel} from './panel.ts'
import * as adapters from './consumers.ts'
import {laboratory} from './qa.ts'
export const labs=new WeakMap<object,ReturnType<typeof laboratory>>()
export default {id:'home-utilities-and-hvac',scope:'world',version:1,accepts,
  requires:['furniture-asset-contract','inventory-and-ownership','damage-model','furniture-interactions','interaction-arbitration',
    'player-activity-state','character-animation','game-clock','weather-system','audio-system'],
  setup(ctx){
    const api=ctx.get<Furniture>('furniture-asset-contract'),clock=ctx.get<GameClock>('game-clock')
    let now=0
    const work=operator(ctx,api,ctx.get('interaction-arbitration'),ctx.physics,{id:'player',p:ctx.player,body:ctx.avatar},()=>now,()=>{})
    const graphs=new Map<string,Graph>(),panels=new Map<string,Panel>(),pending=new Map<string,AbortController>()
    if(accepts(ctx.saved))for(const s of ctx.saved)graphs.set(s.id,graph(s,ctx.checkpoint))
    const save=()=>[...graphs.values()].map(g=>g.read())
    function restore(draft:State[]){for(const s of draft)graphs.get(s.id)?.restore(s)}
    ctx.onCleanup(clock.participate(family,{snapshot:save,nextBoundary:()=>null,reduce:()=>{},validate:accepts,
      advance(from,to,draft:State[]){
        for(const s of draft){const g=graph(s);g.advance(s.time+to-from);Object.assign(s,g.read())}
      },commit:restore,restore}))
    function release(id:string){
      pending.get(id)?.abort();pending.delete(id)
      const p=panels.get(id)
      if(!p)return
      panels.delete(id);p.controls.forEach(work.remove);p.release()
    }
    function suspend(){
      for(const id of [...pending.keys(),...panels.keys()])release(id)
      labs.get(ctx.city.life)?.reset()
    }
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      labs.set(ctx.city.life,laboratory(ctx))
    }
    window.addEventListener('pagehide',suspend,{signal:ctx.signal})
    document.getElementById('scene')?.addEventListener('webglcontextlost',suspend,{signal:ctx.signal})
    ctx.onCleanup(()=>{suspend();work.dispose();labs.delete(ctx.city.life)})
    const service={release,adapters,
      room:(id:string)=>panels.get(id)?.controls[0].t.room().instance,
      audit:(city:string)=>[...panels].filter(([,p])=>p.controls[0].t.city===city).map(([id])=>id).sort(),
      previewLoad:(id:string,...args:Parameters<Graph['previewLoad']>)=>graphs.get(id)?.previewLoad(...args),
      commitLoad:(id:string,...args:Parameters<Graph['commitLoad']>)=>graphs.get(id)?.commitLoad(...args),
      connect:(id:string,...args:Parameters<Graph['connect']>)=>graphs.get(id)?.connect(...args),
      on:(id:string,...args:Parameters<Graph['on']>)=>graphs.get(id)?.on(...args),
      stock:(files:unknown)=>stock(api,files),fit:api.fit,catalogue:()=>api.catalogue({family}),
      async publish(t:Ticket,seed:State){
        if(pending.has(t.id)||panels.has(t.id)||t.id!==seed.id||ctx.signal.aborted)throw Error('Invalid panel publication')
        const g=graphs.get(t.id)??graph(seed,ctx.checkpoint),scope=new AbortController()
        pending.set(t.id,scope)
        try{
          const panel=await mount(api,t,g,scope.signal)
          if(scope.signal.aborted){panel.release();scope.signal.throwIfAborted()}
          panels.set(t.id,panel);graphs.set(t.id,g);panel.controls.forEach(work.add);ctx.checkpoint()
          return g
        }finally{if(pending.get(t.id)===scope)pending.delete(t.id)}
      },
      request(actor:Actor,id:string,key:Key,verb:string,revision:number,serial:number){
        const u=panels.get(id)?.controls.find(p=>p.key===key)
        return u?work.request(actor,u,verb,revision,serial):'missing'
      },
      read(id:string,observer:string){
        const p=panels.get(id)
        if(p&&'condition' in api.read(p.h.id,observer))return graphs.get(id)?.read()
      },
      supply:(id:string,k:Parameters<Graph['supply']>[0])=>graphs.get(id)?.supply(k),
      setSource:(id:string,...args:Parameters<Graph['setSource']>)=>graphs.get(id)?.setSource(...args),
      stats:()=>({installed:graphs.size,local:panels.size,pending:pending.size})}
    return {service,save,update({dt}){work.step(dt*1000,ctx.controls.input);now+=dt*1000}}
  }} satisfies Thing
