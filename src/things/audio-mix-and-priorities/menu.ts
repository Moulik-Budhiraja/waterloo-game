import {mapSettings} from '../../map-settings.ts'
import type {Ui} from '../ui-framework/index.ts'
import type {Context} from '../feature-modules/index.ts'
import type {TextService} from '../localized-text-system/index.ts'
import {channels,type Mix,type Preview} from './index.ts'

export function menu(ctx:Context,ui:Ui,text:TextService,mix:Mix){
  const make=<K extends keyof HTMLElementTagNameMap>(tag:K,id:string)=>{
    const node=document.createElement(tag)
    node.id='mix-'+id
    return node
  }
  const entry=make('button','open'),page=make('section','page'),reset=make('button','reset')
  page.hidden=true
  const active=()=>!page.hidden&&!ctx.signal.aborted
  let pointer:{id:number,input:HTMLInputElement,revision:number}|undefined
  let lease:Preview|undefined,model=mix.settings()
  function finish(commit:boolean){
    const capture=pointer,current=lease
    lease=pointer=undefined
    if(capture?.input.hasPointerCapture(capture.id))capture.input.releasePointerCapture(capture.id)
    if(commit&&active())current?.confirm()
    else current?.cancel()
    refresh()
  }
  const cancel=()=>finish(false)
  const fields=channels.map((key,i)=>{
    const line=make('div',key+'-row'),input=make('input',key),name=make('label',key+'-name')
    const value=make('output',key+'-value'),mute=make('button',key+'-mute')
    input.type='range';input.min='0';input.max='100';input.step='1'
    name.htmlFor=input.id
    value.htmlFor.add(input.id)
    mute.setAttribute('role','switch')
    const row=()=>model.rows[i]
    const owned=(e:PointerEvent)=>pointer?.id===e.pointerId&&pointer.input===input
    // Keep drag samples bound to their initiating pointer. A cancelled native
    // drag can otherwise send a final change after the menu was dismissed.
    const move=(e:PointerEvent)=>{
      if(!owned(e)||!active())return
      const r=input.getBoundingClientRect()
      input.valueAsNumber=Math.round(100*(e.clientX-r.left-8)/(r.width-16))
      input.dispatchEvent(new Event('input',{bubbles:true}))
    }
    input.onpointerdown=e=>{
      e.preventDefault()
      if(pointer||!active()||!e.isPrimary||e.button!==0)return
      input.focus({preventScroll:true})
      input.setPointerCapture(e.pointerId)
      pointer={id:e.pointerId,input,revision:model.revision}
      move(e)
    }
    input.onpointermove=move
    input.onpointerup=e=>{if(owned(e)){move(e);finish(true)}}
    input.onpointercancel=input.onlostpointercapture=e=>{if(owned(e))cancel()}
    input.onblur=()=>{if(pointer?.input===input||lease&&!pointer)cancel()}
    input.oninput=e=>{
      if(!active()||pointer&&pointer.input!==input)return
      if(!pointer&&e.isTrusted)row().commit(input.valueAsNumber)
      else lease=row().preview(input.valueAsNumber)
    }
    input.onchange=()=>{if(lease&&!pointer&&document.activeElement===input)finish(true)}
    mute.onclick=()=>{if(active()&&!pointer)row().toggle()}
    line.append(name,input,value,mute)
    page.append(line)
    return {name,input,value,mute}
  })
  function refresh(){
    model=mix.settings()
    entry.textContent=model.title
    reset.textContent=model.resetTitle
    model.rows.forEach((row,i)=>{
      const {name,input,value,mute}=fields[i]
      name.textContent=row.name
      input.valueAsNumber=row.percent
      input.setAttribute('aria-valuetext',row.display)
      value.value=row.display
      mute.textContent=model.mute
      mute.ariaLabel=row.muteName
      mute.setAttribute('aria-checked',String(row.muted))
    })
  }
  reset.onclick=()=>{if(active()){cancel();mix.reset()}}
  page.append(reset)
  function command(command:string,phase:string){
    if(!active()||pointer||phase!=='down')return
    const target=document.activeElement
    if(command==='accept'&&target instanceof HTMLButtonElement&&page.contains(target))target.click()
    if(command!=='left'&&command!=='right')return
    const row=fields.findIndex(f=>f.input===target)
    if(row<0)return
    const input=fields[row].input
    if(command==='left')input.stepDown()
    else input.stepUp()
    model.rows[row].commit(input.valueAsNumber)
  }
  refresh()
  const options={signal:ctx.signal}
  window.addEventListener('blur',cancel,options)
  window.addEventListener('pagehide',cancel,options)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()},options)
  ctx.onCleanup(mix.subscribe(state=>{
    if(pointer&&pointer.revision!==state.revision)cancel()
    else if(active())refresh()
  }))
  ctx.onCleanup(text.subscribe(refresh))
  ctx.onCleanup(mapSettings(ui).section({entry,page,cancel,command,open(){
    refresh();page.scrollTop=0;fields[0].input.focus({preventScroll:true})
  }}))
}
