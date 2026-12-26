// Only imported by the loopback QA bundle. Replace the clock and (in the
// synthetic cases) the body source at the boundary of the production adapter.
import {cash,bank,limit} from '../../../src/things/economy/ledger.ts'
import {setup} from '../../../src/things/hud-core-readouts/thing.ts'

const owners={stamina:'sprint-and-stamina',wet:'wetness-dirt-and-washing',cold:'weather-body-responses',drunk:'food-and-drink-effects'}
const id='hud-core-readouts'
export function inject(items){
  if(location.hostname!=='127.0.0.1'||!new URLSearchParams(location.search).has('qa'))return items
  if(items.filter(item=>item.id===id).length!==1)throw Error('Expected one shared HUD')
  const live=['live','clinic'].includes(window.trial)
  let clock,timers,callbacks,source,registrations,off,old,t=0,cancelled=0,revision=0
  const fake=['combined','order','hands','cost2','idle2','cost3','idle3'].includes(window.trial)
  const ledgerListeners=new Set(),handListeners=new Set()
  let hand,serial=0
  const book=[{id:cash,cents:4500,revision:1},{id:bank,cents:0,revision:0}]
  const money={
    wallet:()=>structuredClone(book),balance:id=>book.find(r=>r.id===id).cents,statement:()=>[],
    watch(who,fn){ledgerListeners.add(fn);return ()=>ledgerListeners.delete(fn)}
  }
  function send(cashDelta,bankDelta,kind='transfer',sequence=++serial){
    const entries=[]
    for(const [i,delta] of [cashDelta,bankDelta].entries())if(delta){
      const row=book[i],before=row.cents
      if(sequence>=serial){row.cents+=delta;row.revision++}
      entries.push({id:row.id,before:before+Number(kind==='bad'),delta,after:row.cents,revision:row.revision})
    }
    if(kind==='other')entries.push({id:'["player","savings","x"]',delta:100},{id:'["player","till","x"]',delta:-100})
    const receipt={sequence,entries,request:{kind,input:{legs:entries.map(e=>({id:e.id,cents:e.delta}))}}}
    serial=Math.max(sequence,serial)
    for(const fn of ledgerListeners)fn(kind==='saved'?{durability:'durable'}:{receipt})
  }
  function grip(kind){
    hand=kind?{kind,id:kind==='food'?'coffee':'probe',owner:kind==='food'?'life':'bag',hands:1}:undefined
    for(const fn of handListeners)fn()
  }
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
      if(window.failHud&&def.id==='b-balance')throw Error('probe rollback')
      const release=ui.register(owner,def)
      registrations.add(def.id)
      return ()=>{registrations.delete(def.id);release()}
    }}
    const activity=ctx.get('player-activity-state')
    const holding={
      read:()=>({...activity.read(),hands:hand}),
      subscribe(fn){
        let prior=this.read()
        const publish=()=>{
          const previous=prior
          prior={...this.read(),action:window.previewAction??activity.read().action}
          fn({previous,current:prior})
        }
        handListeners.add(publish)
        const off=activity.subscribe(publish)
        return ()=>{handListeners.delete(publish);off()}
      }
    }
    // Count every service listener acquired by this instance, even when the
    // underlying ledger and activity services are live. Keep each generation separate.
    const listeners=new Set()
    window.inspectBindings=()=>({listeners:listeners.size,
      mounts:registrations.size,timers:timers.size,roots:document.querySelectorAll('.body-strip,.money-strip,.body-message,.readout-review').length})
    const instance=setup({...ctx,get(key){
      const api=key==='ui-framework'?measured:key==='damage-model'&&!live?damage:
        fake&&key==='economy'?money:fake&&key==='player-activity-state'?holding:ctx.get(key)
      const method=key==='economy'?'watch':'subscribe'
      function observe(...args){
        const off=api[method](...args)
        const remove=()=>{if(listeners.delete(remove))off()}
        listeners.add(remove)
        return remove
      }
      return new Proxy({}, {get(_,name){
        if(name===method)return observe
        const value=api[name]
        return typeof value==='function'?value.bind(api):value
      }})
    }},clock)
    off=instance.teardown
    return instance
  }
  const probe={
    id:'probe-readouts',requires:[id,'ui-framework','localized-text-system','damage-model','player-activity-state','economy','inventory-and-ownership','map-icon-set','save-state'],
    setup(ctx){
      const service=ctx.get(id),text=ctx.get('localized-text-system'),ui=ctx.get('ui-framework')
      const activity=ctx.get('player-activity-state'),damage=ctx.get('damage-model')
      const ledger=ctx.get('economy'),maps=ctx.get('map-icon-set'),receipts=[]
      ctx.onCleanup(ledger.watch('player',e=>{if(e.receipt)receipts.push(e.receipt.sequence)}))
      const transfer=(serial,n)=>({
        producer:'probe-readouts',serial,actor:'player',reason:'deposit',place:'plaza',instant:Date.parse('2026-12-19T17:00:00Z'),
        legs:[cash,bank].map(id=>({id,cents:id===cash?-n:n,revision:ledger.wallet('player').find(r=>r.id===id).revision}))
      })
      let first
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
      // Two consumers share the exact production API. The first has two
      // independent channels so ties test both owner and local ID order.
      const client=owner=>({open:(key,slot='balance')=>service.attach(owner,key,slot)})
      const sports=client('sports-rules'),table=client('tabletop-minigames')
      const active=new Map()
      const open=key=>(key==='b'?table:sports).open(key,key==='s'||key==='t'?'status':'balance')
      const score=(key,points=key==='c'?7:key==='b'?4:3,team=({a:'Gold',b:'Blue',c:'Reds',s:'Lap',t:'Set'})[key])=>({
        name:text.ref('hud-core-readouts.extension.score',{team:{literal:team,lang:'en-CA'}}),
        value:text.ref('hud-core-readouts.extension.points',{points}),
        fraction:({a:.5,b:1,c:0,s:.5,t:1})[key],
        urgency:key==='c'?'warning':'ordinary',lifetime:'active'
      })
      let previous,preview,reservation,stale
      function scores(order){
        for(const key of order){
          const channel=open(key)
          active.set(key,channel)
          if(!channel.publish(0,score(key)))throw Error('Score rejected')
        }
      }
      function clearScores(){
        for(const handle of active.values())handle.remove()
        active.clear()
      }
      ctx.onCleanup(()=>{reservation?.();clearScores()})
      window.probe={
        service,ui,activity,damage,events,speech,seek,publish,send,grip,receipts,maps,
        save:ctx.get('save-state'),scores,clearScores,
        positions:()=>[cash,bank].map(id=>ledger.wallet('player').find(e=>e.id===id)),
        oldDamage:()=>[...callbacks][0],
        depart(){gates.set('travel',service.suppress('player-activity-state','travel'))},
        remove(key){stale=active.get(key);stale.remove();active.delete(key)},
        clear(key){if(!active.get(key).clear(1))throw Error('Clear rejected')},
        fresh(){
          const a=open('a')
          active.set('a',a)
          if(!a.publish(0,score('a',9)))throw Error('Restart rejected')
        },
        bad(){
          if(stale.publish(2,score('a',1)))throw Error('Stale publication')
          if(stale.publish(3,{...score('a'),icon:'late'}))throw Error('Late icon')
          let rejected=false
          try{open('a')}catch{rejected=true}
          const a=active.get('a')
          if(!rejected||a.publish(1,{...score('a'),icon:'late'}))throw Error('Invalid channel accepted')
          service.subscribe(()=>{throw Error('Broken score observer')})
        },
        literal(){
          const a=active.get('a')
          if(!a.publish(Number.MAX_SAFE_INTEGER,score('a',8,'<b>'))||a.clear(Number.MAX_SAFE_INTEGER+1))
            throw Error('Revision limit')
        },
        reserve(){reservation=ui.reserve('touch-hud-layout','context',ui.read().safe)},
        free(){reservation()},
        loaded(){this.combine();scores('cbast')},
        identical(){
          this.repeat()
          for(const [key,h] of active)if(!h.publish(revision,score(key)))throw Error('Repeat rejected')
        },
        pending(kind){
          window.previewAction=kind?{kind,phase:'planning'}:undefined
          for(const fn of handListeners)fn()
        },
        deposit(serial){
          if(!first)first=transfer(1,125)
          return ledger.transfer(serial===1?first:transfer(serial,4376))
        },
        combine(){grip('food');send(-125,125)},
        repeat(){
          grip('food')
          for(const fn of ledgerListeners)fn({receipt:{sequence:serial}})
        },
        replaceFunds(){send(limit-book[0].cents,-book[1].cents,'open')},
        maximum(){send(-limit,limit)},
        contrast(){maps.setStyle('contrast')},
        failImage(){document.querySelector('.money-strip img').dispatchEvent(new Event('error'))},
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
            cancelled,subscriptions:window.inspectBindings().listeners,registrations:[...registrations],speech:[...speech],changes:events.length}
        }
      }
      return {}
    }
  }
  return [...items.filter(item=>item.id!==owners.stamina).map(item=>item.id===id?{...item,setup:bind}:item),probe]
}
