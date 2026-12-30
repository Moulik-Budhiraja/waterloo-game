// Imported only by the private loopback QA bundle. Rebinds the one production
// Thing on demand, so the original presentation can be compared in place.
export function inject(items){
  if(location.hostname!=='127.0.0.1'||!new URLSearchParams(location.search).has('qa'))return items
  const id='touch-hud-layout',found=items.filter(i=>i.id===id)
  if(found.length!==1)throw Error('Expected one touch layout')
  const [item]=found,live={resize:new Set(),mutation:new Set()}
  for(const [name,set] of [['ResizeObserver',live.resize],['MutationObserver',live.mutation]]){
    const Base=window[name]
    window[name]=class extends Base{
      observe(...a){set.add(this);super.observe(...a)}
      disconnect(){set.delete(this);super.disconnect()}
    }
  }
  return items.map(i=>i!==item?i:{...item,setup(ctx){
    let session
    function off(){
      if(!session)return
      const s=session
      session=undefined
      s.ctrl.abort()
      for(const fn of s.cleanup.reverse())fn()
    }
    function on(fail=false){
      if(session)throw Error('Already bound')
      const s=session={ctrl:new AbortController(),cleanup:[]}
      try{
        s.instance=item.setup({...ctx,signal:s.ctrl.signal,onCleanup:fn=>s.cleanup.push(fn),get(key){
          const service=ctx.get(key)
          return !fail||key!=='ui-framework'?service:{...service,arrange(owner){
            const claim=service.arrange(owner)
            return {...claim,set(...a){claim.set(...a);throw Error('probe rollback')}}
          }}
        }})
      }catch(error){off();throw error}
    }
    on()
    window.touchQa={on,off,read:()=>session?.instance.service.read(),
      subscribe:fn=>session.instance.service.subscribe(fn),register:(...a)=>session.instance.service.register(...a),
      counts:()=>({resize:live.resize.size,mutation:live.mutation.size,owned:document.querySelectorAll('#sprint,#review,#auxiliary,.touch-wheel,.touch-probe,.touch-caption,.touch-note,.touch-resume,.touch-face,.touch-variant').length,
        marked:document.querySelectorAll('.touch-hud,.touch-box,.touch-float,.touch-plain,.touch-compact,.touch-three,.touch-symbol,.touch-timed,.touch-steer').length,
        reserved:Object.keys(ctx.get('ui-framework').read().occupied).filter(k=>k.includes(id)).length}),
      ui:ctx.get('ui-framework'),text:ctx.get('localized-text-system'),readouts:ctx.get('hud-core-readouts')}
    ctx.onCleanup(()=>{off();delete window.touchQa})
    return {service:{read:()=>window.touchQa.read(),subscribe:fn=>window.touchQa.subscribe(fn),register:(...a)=>window.touchQa.register(...a)},update:f=>session?.instance.update?.(f)}
  }})
}
