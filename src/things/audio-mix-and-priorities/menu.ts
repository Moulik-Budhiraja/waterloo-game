import {mapSettings,settings,type Option,type Value} from '../../map-settings.ts'
import type {Ui} from '../ui-framework/index.ts'
import type {Context} from '../feature-modules/index.ts'
import {ref,type TextService} from '../localized-text-system/index.ts'
import {channels,gain,type Channel,type Mix,type Patch,type Preview} from './index.ts'

// Each commit reads the mix again, because its rows hold the revision they
// were read at.
export function levels(ui:Ui,text:TextService,mix:Mix,record:string){
  const id=(key:Channel)=>record+'.'+key,listeners=new Set<()=>void>()
  const options=channels.map((key,i):Option=>{
    const now=()=>mix.settings().rows[i],kept=()=>mix.save()[key]
    return {
      id:id(key),section:'audio',order:10+i,type:'range',min:0,max:100,step:1,default:100,
      label:ref(`audio-mix-and-priorities.level.${key}`),format:value=>text.format('percent',value/100),
      source:{record,read:()=>kept().percent,commit:value=>now().commit(Number(value)),
        preview:value=>now().preview(Number(value)),subscribe(fn){listeners.add(fn);return ()=>{listeners.delete(fn)}}},
      mute:{label:ref('audio-mix-and-priorities.menu.mute'),name:()=>now().muteName,read:()=>kept().muted,toggle:()=>now().toggle()},
      test(){
        const all=mix.save()
        return gain(all.master)*(key==='master'?1:gain(all[key]))
      }
    }
  })
  const rows=settings(ui).register(record,options,values=>{
    const patch:Patch={}
    for(const key of channels){
      const next=values[id(key)] as {value:Value,muted:boolean}|undefined
      if(next)patch[key]={percent:Number(next.value),muted:next.muted}
    }
    return mix.configure(patch)
  })
  return {remove:rows.remove,changed(){for(const fn of [...listeners])fn()}}
}

// The page below is the fallback, shown only when the settings menu cannot start.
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
  const rows=levels(ui,text,mix,ctx.id)
  ctx.onCleanup(rows.remove)
  let revision=mix.read().revision
  ctx.onCleanup(mix.subscribe(state=>{
    if(state.revision!==revision){revision=state.revision;rows.changed()}
    if(pointer&&pointer.revision!==state.revision)cancel()
    else if(active())refresh()
  }))
  ctx.onCleanup(text.subscribe(refresh))
  ctx.onCleanup(mapSettings(ui).section({entry,page,cancel,command,open(){
    refresh();page.scrollTop=0;fields[0].input.focus({preventScroll:true})
  }}))
}
