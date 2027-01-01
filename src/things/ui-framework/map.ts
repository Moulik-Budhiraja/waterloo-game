import type {Context} from '../feature-modules/index.ts'
import {moveCursor,nativeActivation,step,tabIndex} from './index.ts'

export type Press={button:HTMLElement,revision:number,released:boolean}
export function invalidatePresses(presses:Map<number,Press>,revision:number,keep?:HTMLElement){
  if(!keep)presses.clear()
  else for(const [id,p] of presses){
    if(p.button===keep&&p.revision===revision)p.revision++
    else presses.delete(id)
  }
  return revision+1
}

export function bindMap({hud,signal,onCleanup}:Context,node:(id:string)=>HTMLElement,
  invalidate:(keep?:HTMLElement)=>void,emit:(type:string)=>void){
  const overlay=node('overlay'),weather=node('weather'),credit=node('credit'),resume=node('resume')
  const {full,chart}=hud,ring=document.createElement('span')
  const back=node('returnMap'),conditions=node('conditions'),clear=node('clearPin')
  const map=node('map'),pause=node('pause')
  const inert=new Set<HTMLElement>()
  const active=()=>!overlay.hidden
  const editing=()=>!weather.hidden
  let point=[.5,.5],pending=false
  ring.className='ui-cursor'
  ring.hidden=true
  function cursor(){
    ring.style.left=100*point[0]+'%'
    ring.style.top=100*point[1]+'%'
    ring.hidden=false
  }
  function restore(){
    for(const n of inert)n.inert=false
    inert.clear()
    ring.hidden=true
    if(credit.parentNode===overlay)overlay.after(credit)
    chart.inert=overlay.inert=pending=false
  }
  const event:NonNullable<typeof hud.mapEvent>=kind=>{
    if(kind!=='close'&&!active())return
    // A preview replaces Depart's destination, not the canvas under a new press.
    const keep=kind==='pin'&&!pending&&!child&&!editing()&&overlay.contains(full)&&!full.closest('[inert]')
    invalidate(keep?full:undefined)
    if(kind==='open'){
      point=[.5,.5]
      overlay.append(credit)
      for(const n of [...overlay.parentElement!.children,...document.body.children]){
        // A captured mouse is only free here, and the reload button needs it.
        if(n instanceof HTMLElement&&!n.contains(overlay)&&!n.inert&&n.id!=='updated'){n.inert=true;inert.add(n)}
      }
      chart.inert=editing()
      ;(editing()?back:resume).focus({preventScroll:true})
    }else if(kind==='close')restore()
    else if(kind==='travel'){
      overlay.inert=pending=true
    }else if(kind==='cancel'){
      overlay.inert=pending=false
      resume.focus()
    }else if(kind==='failed'){
      overlay.inert=pending=false
      clear.focus()
    }else if(kind==='weather'||kind==='back'){
      if(editing())hud.cancelPreview()
      chart.inert=editing()
      ;(editing()?back:conditions).focus({preventScroll:true})
    }else if(kind==='clear')conditions.focus()
    if(kind==='open'||kind==='close'||kind==='weather'||kind==='back'||kind==='clear'||kind==='failed')
      hud.feedback?.('map',kind,kind==='open'?'map-open':kind==='close'?'map-close':kind==='weather'?'select':kind==='failed'?'error':'back')
    emit(kind==='open'||kind==='close'?kind:'change')
  }
  // Child pages retain the map's press validation and Tab order. The parent
  // keeps its cursor and pin, but cannot take shortcuts through a child.
  let child:{close:()=>void,keys?:(e:KeyboardEvent)=>boolean}|undefined
  function subview(close:()=>void,keys?:(e:KeyboardEvent)=>boolean){
    if(child||!active()||pending||signal.aborted)throw Error('Map unavailable')
    invalidate()
    const own=child={close,keys}
    return ()=>{if(child===own){child=undefined;invalidate()}}
  }
  function goBack(){if(child)child.close();else resume.click()}
  function keyboard(e:KeyboardEvent,code=e.code){
    e.stopImmediatePropagation()
    const target=document.activeElement
    if(pending){e.preventDefault();return}
    if(code==='Tab'){
      e.preventDefault()
      const list=Array.from(overlay.querySelectorAll<HTMLElement>('button,input,a[href],[tabindex]'))
        .filter(n=>n.tabIndex>=0&&!n.matches(':disabled')&&!n.closest('[inert]')&&n.getClientRects().length)
      const index=list.findIndex(n=>n===target)
      list[tabIndex(index,list.length,e.shiftKey)]?.focus()
      return
    }
    if(code==='Escape'||code==='KeyM'){
      e.preventDefault()
      if(!e.repeat)goBack()
      return
    }
    if(target instanceof HTMLInputElement)return
    if(child?.keys?.(e)){e.preventDefault();return}
    const accept=nativeActivation(code)
    if(accept&&target!==full){
      if(e.repeat)e.preventDefault()
      return
    }
    e.preventDefault()
    if(e.repeat||child)return
    if(!editing()&&/^Digit\d$/.test(code)){
      overlay.querySelector<HTMLButtonElement>('nav [data-place="'+((Number(code[5])+9)%10)+'"]')?.click()
    }else if(target===full&&!editing()){
      const r=full.getBoundingClientRect()
      if(!r.width||!r.height)return
      if(accept){
        emit('commit')
        void hud.dropPin(r.x+r.width*point[0],r.y+r.height*point[1])
      }else if(code==='Home'||code.startsWith('Arrow')){
        point=moveCursor(point,r.width,code,e.shiftKey)
        cursor()
      }
    }else if(code.startsWith('Arrow')){
      const grid=target?.closest('nav,#skies')
      if(!grid)return
      const buttons=Array.from(grid.querySelectorAll('button'))
      const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length
      buttons[step(buttons.findIndex(n=>n===target),columns,code,buttons.map(n=>!n.disabled))]?.focus()
    }
  }
  onCleanup(()=>{
    hud.mapEvent=undefined
    restore()
    ring.remove()
    full.removeAttribute('tabindex')
    overlay.removeAttribute('aria-modal')
    if(active())hud.clearPin()
  })
  overlay.setAttribute('aria-modal','true')
  full.tabIndex=0
  // Follow delivered clicks, not cancelled presses. HUD owns the pin request.
  full.addEventListener('click',e=>{
    const r=full.getBoundingClientRect()
    if(!r.width||!r.height)return
    point=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]
  },{capture:true,signal})
  chart.append(ring)
  full.addEventListener('blur',()=>ring.hidden=true,{signal})
  full.addEventListener('focus',()=>{if(full.matches(':focus-visible'))cursor()},{signal})
  overlay.addEventListener('pointerdown',()=>ring.hidden=true,{signal})
  overlay.addEventListener('scroll',()=>invalidate(),{capture:true,signal})
  hud.mapEvent=event
  if(active())event('open')
  return {active,editing,keyboard,subview,back:goBack,owns:(n:Element)=>overlay.contains(n)||n===pause||n===map,
    enabled:(n:Element)=>!pending&&(active()?overlay.contains(n)&&!n.closest('[inert]'):n===pause||n===map)}
}
