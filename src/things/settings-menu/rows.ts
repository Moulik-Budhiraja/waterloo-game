import type {Change,Option,Preview,Value} from '../../map-settings.ts'
import {ref,type Literal,type Reference,type TextService} from '../localized-text-system/index.ts'

export type Row={
  option:Option,node:HTMLElement,refresh():void,focus():void
  // An outside change to the same setting ends a drag of the old value.
  cancel():boolean,preview():Value|undefined,fail(on:boolean):void,command(name:string):boolean,stop():void
}
export type Host={
  result?(id:string,ok:boolean):void
  text:TextService,active():boolean,opening():number,waiting(id:string):boolean,read(id:string):Value|undefined
  commit(option:Option,value:Value,preview?:Preview):Change
  toggle(option:Option):Change,test(option:Option,wait:boolean):void
  open(option:Option):void,log(type:string,data?:object):void
}
export const nodeId=(id:string)=>'settings-'+id.replace('.','-')
export function make<K extends keyof HTMLElementTagNameMap>(tag:K,id='',kind=''){
  const node=document.createElement(tag)
  if(id)node.id=id
  if(kind)node.className=kind
  return node
}
const say=(text:TextService,field:Reference|Literal)=>'key' in field?text.resolve(field).text:field.literal

export function row(option:Option,host:Host):Row{
  const {text}=host,id=nodeId(option.id)
  const node=make('div','','settings-row'),note=make('small',id+'-note'),later=make('small',id+'-later'),failed=make('small',id+'-failed','settings-failed')
  node.dataset.type=option.type
  note.setAttribute('aria-live','polite');later.setAttribute('aria-live','polite')
  failed.setAttribute('role','status')
  const words=()=>say(text,option.label)
  // A range tells its test tone to wait when more of the same key may follow.
  function change(value:Value,preview?:Preview,wait=false){
    const result=host.commit(option,value,preview)
    settled(result,wait)
    return result
  }
  function settled(result:Change,wait:boolean){
    if(result==='applied'||result==='changed')host.test(option,wait)
    fail(result==='rejected')
    base.refresh()
  }
  function fail(on:boolean){failed.textContent=on?text.resolve(ref('settings-menu.screen.failed')).text:''}
  const blocked=()=>!host.active()||!!option.disabled?.()
  const base:Row={option,node,refresh,focus:()=>{},cancel:()=>false,preview:()=>undefined,fail,command:()=>false,stop(){}}
  let paint=()=>{}
  function refresh(){
    const reason=option.disabled?.()??option.note?.()
    note.textContent=reason?text.resolve(reason).text:''
    note.hidden=!reason
    const waits=host.waiting(option.id)
    later.textContent=waits?text.resolve(ref('settings-menu.reload.note')).text:''
    later.hidden=!waits
    if(failed.textContent)fail(true)
    paint()
  }
  const describe=(n:HTMLElement)=>n.setAttribute('aria-describedby',[note,later,failed].map(p=>p.id).join(' '))

  if(option.type==='toggle'||option.type==='action'||option.type==='page'){
    const button=make('button',id)
    let busy=false
    describe(button)
    if(option.type==='toggle')button.setAttribute('role','switch')
    paint=()=>{
      const label=words()
      if(button.textContent!==label)button.textContent=label
      button.disabled=!!option.disabled?.()
      if(option.type==='toggle')button.setAttribute('aria-checked',String(host.read(option.id)===true))
    }
    button.onclick=()=>{
      if(blocked())return
      if(option.type==='toggle')change(host.read(option.id)!==true)
      else if(option.type==='page')host.open(option)
      else{
        // One run at a time. A press during it is dropped, and an answer that
        // comes after Settings closed changes nothing on screen.
        if(busy)return
        const opening=host.opening()
        const wrong=(error:unknown)=>{
          console.error(option.id,error)
          if(host.active()&&host.opening()===opening){fail(true);host.result?.(option.id,false)}
        }
        const done=()=>{busy=false;button.removeAttribute('aria-busy')}
        fail(false)
        try{
          const success=()=>{if(host.active()&&host.opening()===opening)host.result?.(option.id,true)}
          const work=option.run!()
          if(work){busy=true;button.setAttribute('aria-busy','true');void work.then(success,wrong).finally(done)}
          else success()
        }catch(error){wrong(error)}
      }
    }
    base.focus=()=>button.focus({preventScroll:true})
    node.append(button)
  }else if(option.type==='choice')choice()
  else range()
  node.append(note,later,failed)

  function choice(){
    const name=make('span',id+'-label','settings-label'),group=make('div',id,'settings-choice')
    group.setAttribute('role','radiogroup');group.setAttribute('aria-labelledby',name.id)
    describe(group)
    const buttons=option.choices!.map(c=>{
      const button=make('button',id+'-'+c.value.toLowerCase())
      button.setAttribute('role','radio')
      button.onclick=()=>pick(button)
      return button
    })
    const chosen=()=>Math.max(0,option.choices!.findIndex(c=>c.value===host.read(option.id)))
    function pick(button:HTMLButtonElement){
      const {value}=option.choices![buttons.indexOf(button)]
      if(!blocked()&&!button.disabled&&value!==host.read(option.id))change(value)
    }
    paint=()=>{
      const current=chosen()
      name.textContent=words()
      buttons.forEach((button,i)=>{
        const c=option.choices![i],why=c.disabled?.(),name=say(text,c.label)
        const label=why?name+' · '+text.resolve(why).text:name
        if(button.textContent!==label)button.textContent=label
        if('literal' in c.label&&c.label.lang)button.lang=c.label.lang
        button.disabled=!!option.disabled?.()||!!why
        button.setAttribute('aria-checked',String(i===current))
      })
      // A saved choice that no longer fits must not shut keys out of the row.
      const stop=buttons[current].disabled?buttons.findIndex(b=>!b.disabled):current
      buttons.forEach((button,i)=>{button.tabIndex=i===stop?0:-1})
    }
    base.focus=()=>buttons.find(b=>b.tabIndex===0)?.focus({preventScroll:true})
    base.command=command=>{
      const at=buttons.indexOf(document.activeElement as HTMLButtonElement),step={up:-1,left:-1,down:1,right:1}[command]
      if(at<0||!step)return false
      for(let i=1;i<buttons.length;i++){
        const next=buttons[(at+step*i+buttons.length*i)%buttons.length]
        if(next.disabled)continue
        pick(next);next.focus({preventScroll:true})
        next.scrollIntoView({block:'nearest'})
        break
      }
      return true
    }
    group.append(...buttons)
    node.append(name,group)
  }

  function range(){
    const min=option.min!,max=option.max!,size=option.step!
    const name=make('label',id+'-label','settings-label'),input=make('input',id),value=make('output',id+'-value')
    const less=make('button',id+'-less','settings-step'),more=make('button',id+'-more','settings-step')
    const mute=option.mute&&make('button',id+'-mute','settings-mute')
    if(mute)mute.setAttribute('role','switch')
    input.type='range';input.min=String(min);input.max=String(max);input.step=String(size)
    name.htmlFor=input.id;value.htmlFor.add(input.id)
    describe(input)
    const snap=(n:number)=>Math.min(max,Math.max(min,min+Math.round((n-min)/size)*size))
    const committed=()=>{const v=host.read(option.id);return typeof v==='number'?v:min}
    let drag:{id:number,shown:number,preview?:Preview}|undefined
    // From a press until its pointer has gone, native slider events are stale.
    let contact:AbortController|undefined
    paint=()=>{
      const shown=drag?.shown??committed(),label=words(),readout=option.format?.(shown)??text.format('decimal',shown)
      name.textContent=label
      input.valueAsNumber=shown
      input.setAttribute('aria-valuetext',readout)
      value.value=readout
      input.disabled=!!option.disabled?.()
      for(const [button,key,end] of [[less,'settings-menu.range.less',min],[more,'settings-menu.range.more',max]] as const){
        button.ariaLabel=text.resolve(ref(key,{name:{literal:label}})).text
        const off=input.disabled||committed()===end
        // Keep keyboard focus in the row when its button reaches the end.
        if(off&&document.activeElement===button)input.focus({preventScroll:true})
        button.disabled=off
      }
      if(mute){
        const word=text.resolve(option.mute!.label).text
        if(mute.textContent!==word)mute.textContent=word
        mute.ariaLabel=option.mute!.name()
        mute.disabled=input.disabled
        mute.setAttribute('aria-checked',String(option.mute!.read()))
      }
    }
    function finish(commit:boolean){
      if(!drag)return false
      const {id,shown,preview}=drag
      drag=undefined
      if(input.hasPointerCapture(id))input.releasePointerCapture(id)
      if(commit&&!blocked())change(shown,preview)
      else{preview?.cancel();host.log('cancel',{id:option.id});refresh()}
      return true
    }
    function move(e:PointerEvent){
      if(drag?.id!==e.pointerId)return
      const r=input.getBoundingClientRect()
      const next=snap(min+(max-min)*(e.clientX-r.left-8)/(r.width-16))
      if(next!==drag.shown||!drag.preview){
        drag.shown=next
        drag.preview=option.source?.preview?.(next)
        host.log('preview',{id:option.id,value:next})
      }
      paint()
    }
    input.onpointerdown=e=>{
      e.preventDefault()
      if(contact!==undefined||blocked()||!e.isPrimary||e.button!==0)return
      const pointer=e.pointerId,gone=contact=new AbortController(),{signal}=gone
      const release=()=>{
        gone.abort()
        setTimeout(()=>{if(contact===gone)contact=undefined})
      }
      // Losing the window can swallow the release, even after Escape ended the drag.
      const interrupt=()=>{release();finish(false)}
      window.addEventListener('blur',interrupt,{signal})
      window.addEventListener('pagehide',interrupt,{signal})
      document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()},{signal})
      for(const type of ['pointerup','pointercancel'] as const)window.addEventListener(type,end=>{
        if(end.pointerId===pointer)release()
      },{signal,capture:true})
      input.focus({preventScroll:true})
      input.setPointerCapture(pointer)
      drag={id:pointer,shown:committed()}
      move(e)
    }
    input.onpointermove=move
    input.onpointerup=e=>{if(drag?.id===e.pointerId){move(e);finish(true)}}
    input.onpointercancel=input.onlostpointercapture=e=>{if(drag?.id===e.pointerId)finish(false)}
    input.onblur=()=>{finish(false)}
    // Keys and assistive technology arrive as native input events.
    input.oninput=()=>{
      if(contact===undefined&&!blocked())change(snap(input.valueAsNumber),undefined,true)
      else paint()
    }
    const step=(by:number,wait=false)=>{
      const next=snap(committed()+by*size)
      if(contact===undefined&&!blocked()&&next!==committed())change(next,undefined,wait)
    }
    less.onclick=()=>step(-1)
    more.onclick=()=>step(1)
    if(mute)mute.onclick=()=>{if(contact===undefined&&!blocked())settled(host.toggle(option),false)}
    base.focus=()=>input.focus({preventScroll:true})
    base.cancel=()=>finish(false)
    base.preview=()=>drag?.shown
    base.stop=()=>{contact?.abort();contact=undefined;finish(false)}
    base.command=command=>{
      const by={up:1,right:1,down:-1,left:-1}[command]
      if(document.activeElement!==input||!by)return false
      step(by,true)
      return true
    }
    node.append(name,value,less,input,more,...mute?[mute]:[])
  }
  return base
}
