import {bindMap} from './map.ts'
import type {Thing} from '../feature-modules/index.ts'
import {position,overlaps,queue,rise,step,tokens,type Definition,type Model,type Rect,type Ui} from './index.ts'

const rect=(node:Element):Rect=>{
  const {x,y,width,height}=node.getBoundingClientRect()
  return {x,y,width,height}
}
const key=(owner:string,id:string)=>JSON.stringify([owner,id])
const slots=['status','balance','radar','area','driving','action','notice','caption','route','boundary','stick','look','primary','jump','context','pedal','display']
type Entry={owner:string,def:Definition,model?:Model,node?:HTMLElement,pending?:boolean}

export default {
  id:'ui-framework',
  setup(ctx){
    const {hud,controls,signal,onCleanup}=ctx,lift=hud.lift
    const node=(id:string)=>{
      const n=document.getElementById(id)
      if(!n)throw Error('ui-framework: missing '+id)
      return n
    }
    if(!lift)throw Error('ui-framework: missing elevator')
    const {dialog,prompt,stops}=lift,body=document.body,root=node('hud')
    node('scene');node('closeLift')
    const parts=['place','phone','audio','pause','map','stick','jump','act','credit','help','lift','overlay','chart','travel','weather','pinTravel','resume','conditions','depart','clearPin'].map(node)
    const thumbs=[node('stick'),node('jump')],under=[node('place'),node('map')]
    const qa=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    const logs:unknown[]=[],events=queue(),inert=new Set<HTMLElement>()
    const entries=new Map<string,Entry>(),reserved=new Map<string,Rect>()
    let revision=0,serial=0,device='keyboard',offset=0,active:Entry|undefined
    const focus=()=>document.activeElement as HTMLElement|null
    function read(){
      const occupied:Record<string,Rect>={}
      for(const n of parts){
        const b=rect(n)
        if(b.width&&getComputedStyle(n).visibility==='visible')occupied[n.id]=b
      }
      for(const [k,v] of [...reserved].sort())occupied[k]={...v}
      for(const [k,v] of entries)if(v.node&&v.node.style.visibility!=='hidden')occupied[k]=rect(v.node)
      const edge=rect(node('pause')),left=rect(node('place')).x
      const owner=lift!.visible?'lift':body.classList.contains('paused')?'map':ctx.city.open?'phone':active?.owner??'play'
      return {owner,page:lift!.visible?'stops':owner==='map'?(node('weather').hidden?'map':'weather'):active?.def.id??owner,revision,
        focus:focus()?.dataset.stop??focus()?.dataset.place??focus()?.id??'',device,capture:lift!.visible||owner==='map'?'blocking':'controls',
        safe:{x:left,y:edge.y,width:Math.max(0,edge.x+edge.width-left),height:innerHeight-edge.y*2},occupied}
    }
    function emit(type:string){
      const n={type,serial:++serial,snapshot:read()}
      if(qa)logs.push(n)
      events.publish(n)
    }
    function layout(){
      if(signal.aborted)return
      if(lift!.visible){
        const panel=rect(dialog)
        for(const n of under)n.classList.toggle('ui-covered',overlaps(rect(n),panel,8))
      }else if(!prompt.hidden){
        const b=rect(prompt)
        b.y+=offset
        const next=rise(b,[...thumbs.map(rect).filter(t=>t.width),...reserved.values()])
        if(next!==offset){
          offset=next
          prompt.style.setProperty('--ui-rise',offset+'px')
        }
      }
      const displays=[...entries].filter(([,v])=>v.node).sort(([a],[b])=>a<b?-1:1)
      if(displays.length){
        const {safe,occupied}=read()
        for(const [k] of displays)delete occupied[k]
        const taken=[...Object.values(occupied),{x:innerWidth/2-22,y:innerHeight/2-22,width:44,height:44}]
        const sizes=displays.map(([,entry])=>rect(entry.node!))
        const placements=displays.map(([,entry],i)=>{
          if(!occupied.map||lift!.visible)return
          const dest=position(entry.def.slot,sizes[i],safe,taken,occupied.map,occupied.act??{x:0,y:innerHeight-44,width:0,height:0})
          if(dest)taken.push(dest)
          return dest
        })
        displays.forEach(([,entry],i)=>{
          const dest=placements[i],style=entry.node!.style
          style.visibility=dest?'visible':'hidden'
          if(dest){style.left=dest.x+'px';style.top=dest.y+'px'}
        })
      }
      emit('layout')
    }
    const presses=new Map<number,{button:HTMLElement,revision:number,released:boolean}>()
    const dismissed=new Set<number>()
    let space:HTMLButtonElement|undefined
    const cancelSpace=()=>{space?.classList.remove('ui-held');space=undefined}
    const clear=()=>{
      cancelSpace()
      presses.clear()
      controls.clear()
    }
    function restore(){
      for(const n of inert)n.inert=false
      inert.clear()
      for(const n of under)n.classList.remove('ui-covered')
    }
    function changed(type:'open'|'close'|'change'){
      cancelSpace()
      revision++
      presses.clear()
      if(type==='open'){
        controls.clear()
        for(const n of [...dialog.parentElement!.children,...body.children]){
          if(n instanceof HTMLElement&&!n.contains(dialog)&&!n.inert){n.inert=true;inert.add(n)}
        }
        ;(stops.querySelector<HTMLButtonElement>('.current')??node('closeLift')).focus({preventScroll:true})
      }
      if(type==='close')restore()
      layout()
      emit(type)
    }
    function commit(entry:Entry){
      const {def,model,owner}=entry
      if(!model||entry.pending||entry!==active||signal.aborted||lift!.visible||!controls.permits('interact'))return
      entry.pending=true
      const id=serial+1
      emit('commit')
      const finish=(error=false)=>{
        if(!signal.aborted&&entry.model===model){
          entry.pending=false
          if(error)emit('error')
        }
      }
      try{
        const result=def.command?.({serial:id,owner,revision:model.revision,control:def.id})
        if(result)result.then(()=>finish(),()=>finish(true))
        else finish()
      }catch{finish(true)}
    }
    function remove(entry:Entry){
      entry.model=undefined
      entry.pending=false
      if(entry.node){observer.unobserve(entry.node);entry.node.remove();layout()}
      entry.node=undefined
      if(active===entry){active=undefined;lift!.sync()}
    }
    const service:Ui={
      read,tokens,subscribe:events.subscribe,
      reserve(owner,slot,bounds){
        const k=key(owner,slot)
        if(signal.aborted||!owner||!slots.includes(slot)||reserved.has(k)||![bounds.x,bounds.y,bounds.width,bounds.height].every(Number.isFinite)||bounds.width<0||bounds.height<0)throw Error('Invalid UI reservation')
        const value={...bounds}
        reserved.set(k,value);layout()
        return ()=>{if(reserved.get(k)===value){reserved.delete(k);layout()}}
      },
      register(owner,def){
        const k=key(owner,def.id)
        if(signal.aborted||!owner.trim()||!def.id.trim()||!def.title.trim()||!slots.includes(def.slot)||entries.has(k)||
          !['prompt','hud','display'].includes(def.kind)||!['passive','controls'].includes(def.capture))throw Error('Invalid UI registration '+k)
        const entry={owner,def:{...def}}
        entries.set(k,entry)
        return ()=>{if(entries.get(k)===entry){entries.delete(k);remove(entry)}}
      },
      present(owner,id,model){
        const entry=entries.get(key(owner,id))
        if(!entry||signal.aborted||entry.model?.revision===model.revision||!model.title.trim())return false
        if(entry.def.kind==='prompt'&&(lift.visible||active&&active!==entry))return false
        entry.model={...model};entry.pending=false
        if(entry.def.kind==='prompt'){
          active=entry
          lift.sync(model.title,'',key(owner,id)+JSON.stringify(model.revision))
          if(model.progress!==undefined&&Number.isFinite(model.progress)){
            const bar=document.createElement('progress')
            bar.value=Math.max(0,Math.min(1,model.progress))
            bar.setAttribute('aria-label',model.title)
            prompt.append(bar);layout()
          }
        }else{
          const n=entry.node??document.createElement('div')
          n.className='ui-value'
          n.dataset.slot=entry.def.slot
          n.textContent=model.text??model.title
          if(model.progress!==undefined&&Number.isFinite(model.progress)){
            const bar=document.createElement('progress')
            bar.value=Math.min(1,Math.max(0,model.progress))
            n.append(bar)
          }
          entry.node=n
          if(!n.isConnected){root.append(n);observer.observe(n)}
          layout();emit('change')
        }
        return true
      },
      dismiss(owner,id){
        const entry=entries.get(key(owner,id))
        if(!entry?.model)return false
        remove(entry);return true
      },
      dispatch(command,phase,input){
        if(signal.aborted)return 'unhandled'
        device=input
        if(campus.active()){
          if(command==='back'&&phase==='down')node('resume').click()
          return 'consumed'
        }
        if(lift.visible&&command==='back'){
          if(phase==='down')lift.close()
          return 'consumed'
        }
        if(active&&command===active.def.id&&!lift.visible){
          if(phase==='down')commit(active)
          return 'consumed'
        }
        return 'unhandled'
      }
    }
    const log=(e:Event)=>{
      if(qa)logs.push({type:e.type,source:e.isTrusted?'physical':'synthetic',key:(e as KeyboardEvent).code,
        id:(e.target as HTMLElement)?.id,time:Date.now()})
    }
    function eat(e:Event){e.preventDefault();e.stopImmediatePropagation()}
    const invalidate=()=>{cancelSpace();presses.clear();revision++}
    const campus=bindMap(ctx,node,invalidate,emit)
    function keyboard(e:KeyboardEvent){
      log(e)
      if(e.isComposing||e.metaKey||e.altKey||e.ctrlKey||
        !campus.active()&&e.code!=='Escape'&&e.target instanceof HTMLElement&&e.target.closest('input,textarea,[contenteditable=true]')){
        e.stopImmediatePropagation();return
      }
      device='keyboard'
      if(e.code==='Space'&&!e.repeat&&e.target instanceof HTMLButtonElement&&(e.target===prompt||dialog.contains(e.target)||campus.owns(e.target))){
        space=e.target
        space.classList.add('ui-held')
      }
      if(campus.active()){campus.keyboard(e);return}
      if(!lift!.visible){
        if(active&&e.code==='KeyE'){eat(e);if(!e.repeat)commit(active)}
        return
      }
      e.stopImmediatePropagation()
      if(['Enter','Space'].includes(e.code)){
        if(e.repeat)e.preventDefault()
        return
      }
      e.preventDefault()
      if(e.repeat)return
      if(['KeyE','KeyM','Escape'].includes(e.code)){lift!.close();return}
      const buttons=[...stops.querySelectorAll('button')]
      if(e.code==='Tab'){
        const list=[node('closeLift'),...buttons.filter(b=>!b.disabled)]
        list[(list.indexOf(focus()!)+(e.shiftKey?-1:1)+list.length)%list.length].focus()
      }else if(e.code.startsWith('Arrow')){
        const cols=getComputedStyle(stops).gridTemplateColumns.split(' ').length
        buttons[step(buttons.indexOf(focus() as HTMLButtonElement),cols,e.code,buttons.map(b=>!b.disabled))]?.focus()
      }else if(/^Digit\d$/.test(e.code)){
        const n=e.code[5]
        ;(buttons.find(b=>b.dataset.stop===n)??(n==='0'&&buttons.find(b=>b.dataset.stop==='10')||undefined))?.click()
      }
    }
    const opts={capture:true,signal}
    const target=(e:Event)=>e.target instanceof Element?e.target.closest<HTMLElement>('button,#full'):null
    window.addEventListener('pointerdown',e=>{
      log(e)
      device=e.pointerType
      dismissed.delete(e.pointerId)
      presses.delete(e.pointerId)
      if(lift.visible&&!dialog.contains(e.target as Node)){
        eat(e);dismissed.add(e.pointerId);lift.close();return
      }
      const button=target(e)
      if(button&&(button===prompt||dialog.contains(button)||campus.owns(button))&&!button.matches(':disabled'))
        presses.set(e.pointerId,{button,revision,released:false})
    },opts)
    window.addEventListener('pointerup',e=>{
      log(e)
      if(dismissed.has(e.pointerId)){eat(e);return}
      const press=presses.get(e.pointerId)
      if(!press)return
      press.released=press.button.contains(document.elementFromPoint(e.clientX,e.clientY))
    },opts)
    for(const type of ['pointercancel','lostpointercapture'] as const)window.addEventListener(type,e=>{
      if(type==='pointercancel')dismissed.delete(e.pointerId)
      const p=presses.get(e.pointerId)
      if(p&&(type==='pointercancel'||!p.released)){presses.delete(e.pointerId);emit('cancel')}
    },opts)
    window.addEventListener('click',e=>{
      log(e)
      const id=(e as PointerEvent).pointerId
      if(e.detail>0&&dismissed.delete(id)){eat(e);return}
      const button=target(e)
      if(!button||button!==prompt&&!dialog.contains(button)&&!campus.owns(button))return
      const p=presses.get(id)
      presses.delete(id)
      if(!button.isConnected||button.matches(':disabled')||
        !(campus.owns(button)?campus.enabled(button):button===prompt?!prompt.hidden&&!lift.visible&&!campus.active():lift.visible)||
        e.detail>0&&(!p?.released||p.button!==button||p.revision!==revision)){eat(e);return}
      if(button===prompt&&!controls.permits('interact')){eat(e);return}
      if(stops.contains(button)&&!lift.allowed()){eat(e);return}
      if(button===prompt&&active){eat(e);commit(active)}
      else emit('commit')
    },opts)
    window.addEventListener('focusin',e=>{if(dialog.contains(e.target as Node)||e.target instanceof Element&&campus.owns(e.target))emit('focus')},opts)
    window.addEventListener('keyup',e=>{
      log(e)
      if(e.code==='Space'&&e.target instanceof HTMLButtonElement&&(dialog.contains(e.target)||e.target===prompt||campus.owns(e.target))){
        if(e.target!==space)eat(e)
        cancelSpace()
      }
    },opts)
    dialog.addEventListener('scroll',()=>presses.clear(),{signal})
    window.addEventListener('mousemove',e=>{
      if(dismissed.size&&e.buttons)e.stopImmediatePropagation()
    },opts)
    window.addEventListener('blur',clear,{signal})
    window.addEventListener('pagehide',clear,{signal})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()},{signal})
    window.addEventListener('resize',layout,{signal})
    document.fonts.addEventListener('loadingdone',layout,{signal})
    const observer=new ResizeObserver(layout)
    onCleanup(()=>observer.disconnect())
    for(const part of parts)observer.observe(part)
    onCleanup(controls.installFilter(keyboard))
    onCleanup(()=>{
      events.clear()
      lift.changed=lift.override=undefined
      if(lift.visible)lift.close()
      restore();clear()
      for(const entry of entries.values())remove(entry)
      entries.clear();reserved.clear()
      body.classList.remove('ui-ready')
      prompt.style.removeProperty('--ui-rise')
      hud.ui=hud.recordInput=undefined
    })
    if(qa){
      hud.recordInput=kind=>logs.push({type:'world',kind})
      hud.ui={read,trace:()=>structuredClone(logs),resetTrace:()=>{logs.length=0},
        seek(ms){for(const n of [root,dialog,node('phonePanel')])for(const a of n.getAnimations({subtree:true})){a.pause();a.currentTime=ms}}}
    }
    body.classList.add('ui-ready')
    lift.generation++
    lift.changed=changed
    lift.override=()=>!!active
    if(lift.visible)changed('open')
    else layout()
    return {service}
  }
} satisfies Thing
