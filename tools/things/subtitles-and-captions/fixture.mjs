// Only injected by check.mjs in its private loopback view build.
import {setup} from '../../../src/things/subtitles-and-captions/thing.ts'
import {inject as textFixture} from '../localized-text-system/fixture.mjs'

const id='subtitles-and-captions'
const arrival='subtitles-and-captions.speech.arrival'
let fault
function instrument(ctx){
  const audio=ctx.get('audio-system')
  let deliver,now=0,alarm
  const timer={now:()=>now,after(ms,fn){
    const event=alarm={due:now+ms,fn}
    return ()=>{if(alarm===event)alarm=undefined}
  }}
  const bridge={
    observe(fn){
      deliver=fn
      const off=audio.observe(fn)
      if(fault==='setup'){ctx.onCleanup(off);fault=undefined;throw Error('caption probe setup')}
      return off
    },
    activeCues:()=>audio.activeCues(),
    muted:bus=>!synthetic&&audio.muted(bus)
  }
  let synthetic=false
  const result=setup({...ctx,get:key=>key==='audio-system'?bridge:ctx.get(key)},timer)
  const captions=result.service,leases=new Map(),trace=[]
  ctx.onCleanup(captions.subscribe(event=>trace.push({now,...event})))
  const ui=ctx.get('ui-framework')
  function describe(key,change={}){
    const name=change.name
    const d={addressee:'player',...change}
    if('name' in change)d.name=()=>name
    const lease=captions.attach('probe-ui',key,d)
    leases.set(key,lease)
    return lease
  }
  function snapshot(){
    const q=s=>document.querySelector(s),band=q('#cc-band'),panel=q('#cc-band [data-slot=caption]')
    const box=n=>n?.getBoundingClientRect().toJSON()
    return {now,ready:captions.read().ready,...captions.read(),recent:captions.recent(),
      focus:document.activeElement?.id,shortcut:box(q('#cc-open')),ui:ui.read(),primary:box(q('#primary')),bounds:box(panel),
      text:panel?.innerText,aria:q('.cc-log').innerHTML,lines:[...band.querySelectorAll('article>div')].map(n=>{
        const s=getComputedStyle(n)
        return {text:n.textContent,weight:s.fontWeight,size:s.fontSize,line:s.lineHeight,visible:s.visibility,
          color:s.color,background:getComputedStyle(panel).backgroundColor,rect:box(n),overflow:n.scrollWidth-n.clientWidth,
          tags:[...n.children].map(b=>[b.lang,b.textContent]),recent:n.hasAttribute('data-recent')}
      }),storage:localStorage.getItem('waterloo.thing.1.'+id),pin:!q('#pinTravel').hidden,
      world:walk.ui.trace().filter(e=>e.type==='world'),level:walk.rooms.active?.level,
      offer:q('#act').hidden?null:q('#act').innerText}
  }
  window.captionProbe={
    ready:captions.read().ready,trace:()=>trace.slice(),snapshot,describe,
    clock(ms){
      if(ms<now)throw Error('Time reversed')
      while(alarm&&alarm.due<=ms){
        const event=alarm
        now=event.due;alarm=undefined;event.fn()
      }
      now=ms;walk.ui.seek(ms)
    },
    emit(key,phase='start',change={}){
      if(!leases.has(key))describe(key)
      synthetic=true
      try{deliver({phase,owner:'probe-ui',key,sequence:1,bus:'speech',active:phase!=='end',time:now/1000,
        gain:phase==='end'?0:1,speaker:'private-'+key,language:'en-CA',textKey:arrival,right:0,forward:1,elevation:0,...change})}
      finally{synthetic=false}
    },
    knowledge(key,name,seq=1){return leases.get(key).update(seq,{name:()=>name})},
    interrupt(key,seq=1){return leases.get(key).interrupt(seq,'walked away')},
    fault(kind){
      fault=kind
      if(kind==='revoke'){
        ctx.controls.arbitration.cancel('revoked')
        ctx.hud.lift.sync()
      }
    },
    reset(){
      for(const lease of leases.values())lease.dispose()
      leases.clear()
      captions.configure({speech:false})
      captions.configure({speech:true})
      textProbe.reset()
      trace.length=now=0
    },
    configure:captions.configure,
    settled:()=>textProbe.settled()
  }
  ctx.onCleanup(()=>{delete window.captionProbe})
  return result
}
export function inject(items){
  if(!['localhost','127.0.0.1'].includes(location.hostname)||!new URLSearchParams(location.search).has('qa'))return items
  return textFixture(items).map(item=>item.id===id?{...item,setup:instrument}:item)
}
