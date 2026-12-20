// Only imported by the loopback QA bundle. Replace the clock and (in the
// synthetic cases) the body source at the boundary of the production adapter.
import {setup} from '../../../src/things/hud-core-readouts/thing.ts'

const owners={stamina:'sprint-and-stamina',wet:'wetness-dirt-and-washing',cold:'weather-body-responses',drunk:'food-and-drink-effects'}
const id='hud-core-readouts'
export function inject(items){
  if(location.hostname!=='127.0.0.1'||!new URLSearchParams(location.search).has('qa'))return items
  const live=['live','clinic'].includes(window.trial)
  let clock,timers,callbacks,source,registrations,off,old,t=0,cancelled=0,revision=0
  function bind(ctx){
    timers=new Set()
    callbacks=new Set()
    registrations=new Set()
    source={hp:100,maximum:100,wounds:0,...window.seedBody}
    clock={now:()=>t,after(ms,fn){
      const task={at:t+ms,fn}
      timers.add(task)
      if(timers.size!==1)throw Error('More than one wakeup')
      return ()=>{if(timers.delete(task)){cancelled++;old=fn}}
    }}
    const damage={
      readBody:key=>key==='player'?{...source,revision,low:source.hp>0&&source.hp<=source.maximum/4,
        state:source.hp?'standing':'down',wounds:Array(source.wounds).fill({})}:undefined,
      subscribe(fn){callbacks.add(fn);return ()=>callbacks.delete(fn)}
    }
    const ui=ctx.get('ui-framework')
    const measured={...ui,register(owner,def){
      const release=ui.register(owner,def)
      registrations.add(def.id)
      return ()=>{registrations.delete(def.id);release()}
    }}
    const instance=setup({...ctx,get:key=>key==='ui-framework'?measured:key==='damage-model'&&!live?damage:ctx.get(key)},clock)
    off=instance.teardown
    return instance
  }
  const probe={
    id:'probe-readouts',requires:[id,'ui-framework','localized-text-system','damage-model','player-activity-state','economy','inventory-and-ownership'],
    setup(ctx){
      const service=ctx.get(id),text=ctx.get('localized-text-system'),ui=ctx.get('ui-framework')
      const activity=ctx.get('player-activity-state'),damage=ctx.get('damage-model')
      const events=[],speech=[],gates=new Map(),handles={}
      const initial={stamina:80,capacity:80,wet:false,cold:false,drunk:false,...window.seedBody}
      const listen=new MutationObserver(changes=>{
        for(const c of changes)if(c.target.classList?.contains('body-message')&&c.target.textContent)speech.push([t,c.target.textContent])
      })
      listen.observe(document.getElementById('hud'),{childList:true,subtree:true})
      ctx.onCleanup(()=>listen.disconnect())
      ctx.onCleanup(service.subscribe(e=>events.push([t,e.reason,e.keys,e.current])))
      const attach=k=>service.attach(owners[k],'body',k)
      const submit=k=>handles[k].publish(revision,k==='stamina'?{current:initial.stamina,maximum:initial.capacity}:initial[k])
      if(!live)for(const k of Object.keys(owners)){
        handles[k]=attach(k)
        if(!submit(k))throw Error(k+' baseline')
      }
      function publish(patch){
        revision++
        Object.assign(initial,patch)
        if(!live){
          Object.assign(source,patch)
          for(const fn of callbacks)fn(['healthChanged','injuryChanged','bodyStateChanged'].map(kind=>({kind,target:'player'})))
          for(const k of Object.keys(owners).reverse())if(!submit(k))throw Error('Rejected '+k)
        }
      }
      function seek(ms){
        if(t>ms)throw Error('Time reversed')
        t=ms
        for(const task of [...timers])if(task.at<=ms&&timers.delete(task))task.fn()
      }
      let previous,preview
      window.probe={
        service,ui,activity,damage,events,speech,seek,publish,
        async flush(){await Promise.resolve();await Promise.resolve()},
        hide(value){
          Object.defineProperty(document,'hidden',{configurable:true,value})
          document.dispatchEvent(new Event('visibilitychange'))
        },
        photo(key){gates.set(key,service.suppress('photo-mode',key))},
        release(key){gates.get(key)()},
        language(on){
          if(on)preview=text.preview({locale:'fr-CA',text:2})
          else preview.cancel()
        },
        replace(){
          previous=handles.stamina;previous.remove()
          handles.stamina=attach('stamina')
          return handles.stamina.publish(0,{current:30,maximum:80})
        },
        late(){old?.();return previous.publish(100,{current:0,maximum:80})},
        fault(){
          const controller=new AbortController()
          let mounted=0,cleanup,thrown=false
          const broken={...ui,register(owner,def){
            if(def.id==='b-balance')throw Error('registration fault')
            const release=ui.register(owner,def)
            mounted++
            return ()=>{release();mounted--}
          }}
          try{
            setup({...ctx,id:'probe-failure',signal:controller.signal,onCleanup(fn){cleanup=fn},
              get:key=>key==='ui-framework'?broken:ctx.get(key)},clock)
          }catch(error){thrown=error.message==='registration fault'}
          const unwound=mounted===0
          controller.abort();cleanup()
          return thrown&&unwound&&mounted===0
        },
        teardown(){off();off()},
        inspect(){
          return {t,snapshot:service.read(),review:service.review(),timers:[...timers].map(v=>v.at),
            cancelled,subscriptions:callbacks.size,registrations:[...registrations],speech:[...speech],changes:events.length}
        }
      }
      return {}
    }
  }
  return [...items.map(item=>item.id===id?{...item,setup:bind}:item),probe]
}
