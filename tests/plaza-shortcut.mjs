// Stream a small trace before the final rotation. The renderer may be too
// busy to answer a diagnostic evaluate after the deadline.
function observe(){
  const start=performance.now(),body=document.body
  const log=s=>console.debug('phone-travel '+Math.round(performance.now()-start)+'ms '+s)
  log('reducedMotion='+matchMedia('(prefers-reduced-motion: reduce)').matches)
  const cleanup=[]
  for(const type of ['touchstart','touchend','click']){
    const on=e=>{
      const point=e.changedTouches?.[0]??e
      const target=e.target.closest('[data-place]')?.dataset.place||e.target.id||e.target.tagName
      log(type+' '+target+' at '+Math.round(point.clientX)+','+Math.round(point.clientY)+' in '+innerWidth+'x'+innerHeight)
    }
    document.addEventListener(type,on,true)
    cleanup.push(()=>document.removeEventListener(type,on,true))
  }
  // This is an upper bound on animation progress. Holds and loading also
  // produce frames, but each animation step can use at most 65 ms.
  let previous='',last=start,next=1000,frames=0,max=0,capped=0,id
  function state(){
    const value=body.className+' / '+document.querySelector('h1').textContent
    if(value!==previous)log(value)
    previous=value
  }
  const observer=new MutationObserver(state)
  observer.observe(body,{attributes:true,attributeFilter:['class']})
  observer.observe(document.querySelector('h1'),{childList:true,subtree:true,characterData:true})
  state()
  function frame(now){
    const gap=Math.max(0,now-last)
    last=now;frames++;max=Math.max(max,gap);capped+=Math.min(65,gap)
    if(now-start>=next){
      log('frames='+frames+' maxGap='+Math.round(max)+' cappedMs='+Math.round(capped))
      next=now-start+1000
    }
    id=requestAnimationFrame(frame)
  }
  id=requestAnimationFrame(frame)
  function watch(obj,key){
    const original=obj[key],own=Object.hasOwn(obj,key)
    obj[key]=function(...args){
      log(key+' start '+args.filter(Number.isFinite).join(','))
      const result=original.apply(this,args)
      if(result?.then)result.then(()=>log(key+' done'),e=>log(key+' failed '+e))
      else log(key+' done')
      return result
    }
    cleanup.push(()=>{if(own)obj[key]=original;else delete obj[key]})
  }
  // Only QA builds expose these methods. Keep the original promises and receivers.
  if(window.walk){
    watch(walk.terrain,'loadStart')
    watch(walk.p,'teleport')
    watch(walk.renderer,'compileAsync')
  }
  window.stopPhoneTrace=()=>{
    observer.disconnect()
    cancelAnimationFrame(id)
    for(const fn of cleanup)fn()
    delete window.stopPhoneTrace
  }
}

export async function plazaShortcut(p,original,timeout=15000){
  const events=[],errors=[]
  function record(s){
    if(events.length>=32)events.splice(12,1)
    events.push(s.slice(0,240))
  }
  function failure(s){
    if(errors.length<6)errors.push(s.slice(0,240))
  }
  const listeners={
    console:m=>{if(m.type()==='debug'&&m.text().startsWith('phone-travel '))record(m.text().slice(13))},
    pageerror:e=>failure('error '+e),
    requestfailed:r=>failure('failed '+r.url()+' '+r.failure()?.errorText),
    response:r=>{if(r.status()>=400)failure(r.status()+' '+r.url())},
    crash:()=>failure('page crashed')
  }
  for(const [name,fn] of Object.entries(listeners))p.on(name,fn)
  try{
    await p.evaluate(observe)
    await p.setViewportSize(original)
    const deadline=performance.now()+timeout
    const remaining=()=>{
      const ms=Math.ceil(deadline-performance.now())
      if(ms<=0)throw Error('Phone shortcut deadline exceeded')
      return ms
    }
    await p.tap('nav [data-place="1"]',{timeout})
    await p.waitForSelector('#overlay',{state:'hidden',timeout:remaining()})
    await p.waitForFunction(()=>!document.body.matches('.paused,.flying')&&
      document.querySelector('h1').textContent==='University Shops Plaza',null,{timeout:remaining()})
  }catch(error){
    throw new Error('Phone shortcut failed: '+[...events,...errors].join(' | '),{cause:error})
  }finally{
    for(const [name,fn] of Object.entries(listeners))p.off(name,fn)
    // Never wait on the renderer to report a timeout.
    void p.evaluate(()=>window.stopPhoneTrace?.()).catch(()=>{})
  }
}
