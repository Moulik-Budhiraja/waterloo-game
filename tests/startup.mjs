// Stream progress out of the renderer. A timed-out or crashed page may never
// answer a final evaluate(), even when the browser process is still healthy.
function observeLoading(){
  let previous
  const observer=new MutationObserver(()=>{
    const status=document.getElementById('status'),retry=document.getElementById('retry')
    if(!status||!retry)return
    const ready=document.body.classList.contains('ready')
    const state=status.textContent.slice(0,160)+' retryVisible='+!!retry.getClientRects().length+' ready='+ready
    if(state!==previous)console.debug('walk-startup '+state)
    previous=state
    if(ready)observer.disconnect()
  })
  observer.observe(document,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class']})
  document.addEventListener('webglcontextlost',()=>console.debug('walk-startup WebGL context lost'),true)
}

export function startup(page){
  const start=performance.now()
  const elapsed=()=>Math.round(performance.now()-start)
  const pending=new Map(),events=[],errors=[],listeners=[]
  const record=(list,message)=>{
    // Keep the initiating error even if many dependent requests then fail.
    if(list.length===12)list.splice(3,1)
    list.push(elapsed()+'ms '+String(message).slice(0,500))
  }
  const on=(name,fn)=>{
    page.on(name,fn)
    listeners.push(()=>page.off(name,fn))
  }
  on('request',r=>pending.set(r,elapsed()))
  on('requestfinished',r=>pending.delete(r))
  on('requestfailed',r=>{
    pending.delete(r)
    record(errors,'Failed '+r.url()+' '+r.failure()?.errorText)
  })
  on('response',r=>{
    if(r.status()>=400)record(errors,'HTTP '+r.status()+' '+r.statusText()+' '+r.url())
  })
  on('pageerror',e=>record(errors,'Page error '+(e.stack||e)))
  on('crash',()=>record(events,'Page crashed'))
  on('console',m=>{
    if(m.type()==='error')record(errors,'Console '+m.text())
    if(m.type()==='debug'&&m.text().startsWith('walk-startup '))record(events,m.text())
  })
  return {
    install:()=>page.addInitScript(observeLoading),
    mark:message=>record(events,message),
    report(){
      const now=elapsed()
      const outstanding=[]
      for(const [r,time] of pending){
        outstanding.push((now-time)+'ms '+r.url().slice(0,300))
        if(outstanding.length===15)break
      }
      return ['Startup failed after '+now+'ms',...events,...errors,
        'Outstanding requests ('+pending.size+')',...outstanding].join('\n')
    },
    stop(){for(const remove of listeners)remove()}
  }
}
