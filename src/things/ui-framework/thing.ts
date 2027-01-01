import {settingsCommand} from '../../map-settings.ts'
import {copy} from '../localized-text-system/screen.ts'
import {navigate,paint,providers,type Entry} from './panels.ts'
import {menuKey,validItems,type Item} from './index.ts'
import {bindMap,invalidatePresses,type Press} from './map.ts'
import type {Thing} from '../feature-modules/index.ts'
import {nativeActivation,position,overlaps,queue,rise,step,tabIndex,tokens,type Definition,type Model,type Rect,type Ui,type ControlResult} from './index.ts'

const rect=(node:Element):Rect=>{
  const {x,y,width,height}=node.getBoundingClientRect()
  return {x,y,width,height}
}
const key=(owner:string,id:string)=>JSON.stringify([owner,id])
const slots=['menu','map','handset','wheel','preview','status','balance','radar','area','driving','action','notice','caption','route','boundary','stick','look','primary','jump','context','pedal','display']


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
    const phone=ctx.city.panel,bindings=providers(),game=node('game')
    const mounted=[...body.querySelectorAll<HTMLElement>('[data-ui-body]')]
    parts.push(phone,...mounted)
    let modal:Entry|undefined,panel:HTMLElement|undefined,opener:HTMLElement|null=null,pointed:HTMLElement|null=null
    const thumbs=[node('stick'),node('jump')],under=[node('place'),node('map')]
    const qa=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    const logs:unknown[]=[],events=queue(),inert=new Set<HTMLElement>()
    type Fixed={owner:string,safe?:Rect,bounds:Readonly<Record<string,Rect>>}
    let fixed:Fixed|undefined
    const entries=new Map<string,Entry>(),reserved=new Map<string,Rect>()
    let revision=0,serial=0,device='keyboard',offset=0,active:Entry|undefined
    const focus=()=>document.activeElement as HTMLElement|null
    function read(){
      const occupied:Record<string,Rect>={}
      for(const n of parts){
        const b=rect(n)
        if(b.width&&getComputedStyle(n).visibility==='visible')occupied[n.dataset.uiBody??n.id]=b
      }
      for(const [k,v] of [...reserved].sort())occupied[k]={...v}
      for(const [k,v] of entries)if(v.node&&v.node.style.visibility!=='hidden')occupied[k]=rect(v.node)
      const edge=rect(node('pause')),left=rect(node('place')).x
      // The player may switch the small map off. Its corner still anchors the readouts.
      const map=node('map'),off=body.classList.contains('hide-map')&&!map.classList.contains('ui-covered')&&getComputedStyle(map.parentElement!).visibility==='visible'
      const owner=lift!.visible?'lift':body.classList.contains('paused')?'map':ctx.city.open?'phone':modal?.owner??active?.owner??'play'
      return {owner,page:lift!.visible?'stops':owner==='map'?(node('weather').hidden?'map':'weather'):modal?.def.id??(ctx.city.open?phone.dataset.page??phone.getAttribute('aria-label')!:active?.def.id??owner),revision,
        focus:focus()?.dataset.control??focus()?.dataset.stop??focus()?.dataset.place??focus()?.id??'',device,capture:panel||lift!.visible||owner==='map'?'blocking':'controls',
        safe:fixed?.safe?{...fixed.safe}:{x:left,y:edge.y,width:Math.max(0,edge.x+edge.width-left),height:innerHeight-edge.y*2},occupied,radar:occupied.map??(off&&rect(map).width?rect(map):undefined)}
    }
    function emit(type:string){
      const n={type,serial:++serial,snapshot:read()}
      if(qa)logs.push(n)
      events.publish(n)
      bindings.get('sound',type)
    }
    function layout(){
      if(signal.aborted)return
      if(panel){
        const b=rect(panel)
        if(panel.classList.contains('handset')){
          b.x=innerWidth-panel.offsetWidth-parseFloat(getComputedStyle(panel).right)
          b.y=innerHeight-panel.offsetHeight-parseFloat(getComputedStyle(panel).bottom)
          b.width=panel.offsetWidth;b.height=panel.offsetHeight
        }
        for(const n of under)n.classList.toggle('ui-covered',overlaps(rect(n),b,8))
      }else if(lift!.visible){
        const panel=rect(dialog)
        for(const n of under)n.classList.toggle('ui-covered',overlaps(rect(n),panel,8))
      }else if(!prompt.hidden){
        const b=rect(prompt)
        b.y+=offset
        const next=fixed?.safe?0:rise(b,[...thumbs.map(rect).filter(t=>t.width),...reserved.values()])
        if(next!==offset){
          offset=next
          prompt.style.setProperty('--ui-rise',offset+'px')
        }
      }
      const displays=[...entries].filter(([,v])=>v.node&&!v.def.container&&v.def.capture!=='blocking').sort(([a],[b])=>a<b?-1:1)
      if(displays.length){
        const {safe,occupied,radar}=read()
        for(const [k] of displays)delete occupied[k]
        const primary=document.getElementById('primary')
        if(primary?.offsetWidth&&displays.some(([,v])=>v.def.slot==='caption'))occupied.primary=rect(primary)
        const centre={x:innerWidth/2-22,y:innerHeight/2-22,width:44,height:44}
        const taken=[...Object.values(occupied),centre]
        const sizes=displays.map(([,entry])=>rect(entry.node!))
        const placements=displays.map(([,entry],i)=>{
          if(!radar||lift!.visible||panel||body.matches('.paused,.flying'))return
          const action=occupied.act??occupied.primary??{x:0,y:innerHeight-44,width:0,height:0}
          let dest=position(entry.def.slot,sizes[i],safe,taken,radar,action)
          if(!dest&&entry.def.slot==='caption'){
            // At large subtitle sizes the clear strip can span the camera centre.
            // Keep every measured control clear even when the usual gap won't fit.
            const controls=taken.filter(r=>r!==centre)
            for(const gap of [8,4,2,1,0]){
              dest=position('caption',sizes[i],safe,controls,radar,action,gap)
              if(dest)break
            }
          }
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
    const presses=new Map<number,Press>()
    const dismissed=new Set<number>()
    let dismissingMouse:number|undefined
    let space:HTMLButtonElement|undefined
    const cancelSpace=()=>{space?.classList.remove('ui-held');space=undefined}
    const clear=()=>{
      controls.arbitration?.cancel('ui')
      cancelSpace()
      dismissingMouse=undefined
      presses.clear()
      controls.clear()
    }
    function restore(){
      for(const n of inert)n.inert=false
      inert.clear()
      for(const n of under)n.classList.remove('ui-covered')
    }
    const results=new Set<(event:ControlResult)=>void>()
    let hovered:HTMLElement|string|null=null
    let epoch=0
    const accepted=new WeakMap<HTMLElement,{model:Model,value:number|boolean}>()
    const pending=new Map<Entry,()=>void>()
    function publish(event:ControlResult){
      for(const fn of results)try{fn(event)}catch{results.delete(fn)}
    }
    // Capture origin and generation before the command can replace its page.
    function begin(entry:Entry,control:string,policy?:Item['feedback']){
      const transaction={},owner=entry.owner,origin=device,started=epoch
      const end=(outcome:ControlResult['outcome']='cancel',previous?:number|boolean,final?:number|boolean)=>{
        if(pending.get(entry)!==end)return
        pending.delete(entry)
        if(started!==epoch||signal.aborted)outcome='cancel'
        if(policy==='back'&&outcome==='select')outcome='back'
        const dedicated=policy==='dedicated'||policy==='transaction'&&outcome!=='error'
        publish({owner,control,transaction,outcome,previous,final,revision,device:origin,dedicated,phase:outcome==='cancel'?'cancel':'confirmed'})
      }
      pending.set(entry,end)
      publish({owner,control,transaction,outcome:'select',revision,device:origin,phase:'pending'})
      return end
    }
    function feedback(owner:string,control:string,outcome:ControlResult['outcome'],previous?:number|boolean,final?:number|boolean,input=device){
      publish({owner,control,revision,device:input,outcome,previous,final})
    }
    function hover(next:HTMLElement|null,input=device){
      const place=next?.dataset.place
      const identity=place===undefined?next:'place-'+place
      if(next&&identity!==hovered){
        const control=next.dataset.control||next.dataset.stop||next.id||next.dataset.uiBody||next.dataset.command||
          (typeof identity==='string'?identity:'option')
        feedback('navigation',control,'hover',undefined,undefined,input)
      }
      hovered=identity
    }
    function navigation(move:()=>void){
      const before=focus()
      move()
      if(before!==focus())hover(focus())
    }
    function report(outcome:ControlResult['outcome'],button:HTMLElement|null,input=device){
      feedback('lift',button?.dataset.stop||button?.id||'lift',outcome,undefined,undefined,input)
    }
    function dismissLift(){
      if(!lift?.visible)return
      lift.close()
      report('back',null)
    }
    function moved(previous:HTMLElement|null){
      const next=focus()
      if(previous!==next&&next&&dialog.contains(next)){
        hovered=next
        report('hover',next)
      }
    }
    function changed(type:'open'|'close'|'change'){
      if(panel&&type==='change')return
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
      if(type==='close'){hovered=null;restore()}
      if(type==='open'){hovered=focus();report('select',null)}
      layout()
      emit(type)
    }
    function commit(entry:Entry){
      const {def,model,owner}=entry
      if(panel||!model||entry.pending||entry!==active||signal.aborted||lift!.visible||!controls.permits('interact'))return
      entry.pending=true
      const id=serial+1,end=begin(entry,def.id)
      emit('commit')
      const finish=(error=false)=>{
        if(!signal.aborted&&entry.model===model){
          entry.pending=false
          if(error)emit('error')
          end(error||!def.command?'cancel':'select')
        }
      }
      try{
        const result=def.command?.({serial:id,owner,revision:model.revision,control:def.id})
        if(result)result.then(()=>finish(),()=>finish(true))
        else finish()
      }catch{finish(true)}
    }
    function surface(next?:HTMLElement,initial?:HTMLElement){
      if(!panel&&!next)return
      hovered=null
      const opening=!panel
      invalidate()
      if(next){
        if(opening){
          // A mouse click leaves focus on its button, where it would take Space from jumping.
          opener=focus()===pointed?null:focus()
          clear()
          for(const n of [...game.children,...body.children]){
            if(n instanceof HTMLElement&&!n.contains(next)&&!n.inert){n.inert=true;inert.add(n)}
          }
        }
        panel=next
        controls.blocked=true
        body.classList.add('ui-modal')
        next.setAttribute('role','dialog')
        next.setAttribute('aria-modal','true')
        ;(initial??next).focus({preventScroll:!initial})
      }else{
        panel?.removeAttribute('aria-modal')
        panel=undefined
        controls.blocked=false
        body.classList.remove('ui-modal')
        restore()
        ;(opener?.isConnected&&opener.getClientRects().length&&!opener.matches(':disabled')&&!opener.closest('[inert]')?opener:node('scene')).focus({preventScroll:true})
        opener=null
      }
      layout()
      emit(next?opening?'open':'change':'close')
    }
    function phonePage(title?:string){
      if(!title){
        if(panel===phone)surface()
        phone.setAttribute('aria-label',copy('shell.play.dialog'))
        return
      }
      if(modal)remove(modal,'interrupted')
      phone.setAttribute('aria-label',title)
      if(phone.classList.contains('handset')&&!phone.querySelector('.ui-pages')){
        const pages=document.createElement('section')
        pages.className='ui-pages'
        pages.append(...phone.querySelectorAll(':scope > strong,:scope > p,:scope > div'))
        phone.append(pages)
      }
      for(const b of phone.querySelectorAll('div button'))(b as HTMLElement).dataset.control??=b.textContent!
      surface(phone)
    }
    function run(entry:Entry,item:Item,n:HTMLElement,phase='up',point?:number[]){
      const {model,def,owner}=entry
      if(!model||signal.aborted||entry.pending||!n.isConnected||n.closest('[inert]')||n.matches(':disabled')||
        def.capture==='passive'||panel&&!panel.contains(n)||!entry.node?.contains(n))return
      const control=item.id,value=n instanceof HTMLInputElement?n.type==='range'?n.valueAsNumber:n.value:item.type==='toggle'?!item.value:undefined
      entry.pending=true
      const id=serial+1,end=begin(entry,control,item.feedback)
      emit('commit')
      const finish=(error?:unknown)=>{
        if(signal.aborted||entry.model!==model)return
        entry.pending=false
        if(n instanceof HTMLButtonElement)n.disabled=false
        if(item.command||def.command){
          const last=accepted.get(n),previous=last?.model===model?last.value:item.value
          if(error!==undefined)end('error')
          else if(typeof value==='number'||typeof value==='boolean'){
            accepted.set(n,{model,value})
            if(typeof previous==='number'||typeof previous==='boolean')
              end(item.type==='toggle'?'toggle':'slider',previous,value)
          }else if(item.type!=='field'&&phase==='up')end('select')
        }
        end()
        if(error!==undefined){
          if(model.localize)model.localize(textToken,bindings.get)(entry.node!,true)
          else entry.node!.querySelector('output')!.textContent=typeof error==='string'?error:copy('ui-framework.menu.failed')
          emit('error')
        }
      }
      try{
        const result=(item.command??def.command)?.({serial:id,owner,revision:model.revision,control,value,point,device,phase:n instanceof HTMLInputElement?'change':phase})
        if(result){
          if(entry.model===model&&n instanceof HTMLButtonElement)n.disabled=true
          result.then(()=>finish(),err=>finish(err??'Action failed'))
        }else if(entry.model===model)finish()
        else if(!signal.aborted&&phase==='up'&&(item.command||def.command)&&(!item.feedback||item.feedback==='back'))
          feedback(owner,control,item.feedback??'select')
      }catch(error){finish(error)}
    }
    function remove(entry:Entry,reason='removed'){
      pending.get(entry)?.()
      const open=modal===entry
      if(open)modal=undefined
      try{entry.dispose?.()}catch{emit('error')}
      entry.dispose=undefined
      const localized=entry.model?.localize
      entry.model=undefined
      entry.pending=false
      if(entry.node){observer.unobserve(entry.node);entry.node.remove();entry.node=undefined;layout()}
      if(open){
        surface()
        if(reason==='back'||reason==='close')feedback(entry.owner,entry.def.id,'back')
        try{entry.def.close?.(reason)}catch{emit('error')}
      }
      if(active===entry){
        active=undefined;lift!.sync()
        if(localized){prompt.removeAttribute('lang');prompt.removeAttribute('aria-label')}
      }
    }
    const textToken=(token:string)=>bindings.get('text',token,undefined,true)
    const service:Ui={
      mapSubview:(back,keys)=>campus.subview(back,keys),
      refreshText(){
        if(signal.aborted)return
        const patches=[]
        for(const entry of entries.values()){
          const root=entry===active?prompt:entry.node
          const patch=entry.model?.localize?.(textToken,bindings.get)
          if(root&&patch)patches.push(()=>patch(root,!!root.querySelector('output')?.textContent))
        }
        for(const apply of patches)apply()
        if(modal?.model?.localize&&panel?.contains(focus()))focus()?.scrollIntoView({block:'nearest'})
        layout()
      },
      read,tokens:()=>tokens(read().safe),
      feedback,inventory:()=>[...entries.values()].map(({owner,def:{id,capture,kind}})=>({owner,id,capture,kind})),
      observeResult(fn){results.add(fn);return ()=>{results.delete(fn)}},
      subscribe(fn){return signal.aborted?()=>{}:events.subscribe(fn)},
      bind(kind,fn){signal.throwIfAborted();return bindings.bind(kind,fn)},
      reserve(owner,slot,bounds){
        const k=key(owner,slot)
        if(signal.aborted||!owner||!slots.includes(slot)||reserved.has(k)||![bounds.x,bounds.y,bounds.width,bounds.height].every(Number.isFinite)||bounds.width<0||bounds.height<0)throw Error('Invalid UI reservation')
        const value={...bounds}
        reserved.set(k,value);layout()
        return ()=>{if(reserved.get(k)===value){reserved.delete(k);layout()}}
      },
      arrange(owner){
        if(signal.aborted||!owner||fixed)throw Error('Play controls already arranged')
        const own:Fixed={owner,bounds:{}}
        fixed=own
        const keys=()=>new Set(Object.keys(own.bounds).map(slot=>key(owner,slot)))
        const live=()=>fixed===own&&!signal.aborted
        const same=(a:Rect|undefined,b:Rect)=>!!a&&a.x===b.x&&a.y===b.y&&a.width===b.width&&a.height===b.height
        return {
          set(safe,bounds){
            if(!live())return
            const next=Object.entries(bounds),old=keys()
            if([safe,...Object.values(bounds)].some(b=>![b.x,b.y,b.width,b.height].every(Number.isFinite)||b.width<0||b.height<0)||
              next.some(([slot])=>!slots.includes(slot)||reserved.has(key(owner,slot))&&!old.has(key(owner,slot))))throw Error('Invalid UI arrangement')
            if(same(own.safe,safe)&&next.length===old.size&&next.every(([slot,b])=>same(own.bounds[slot],b)))return
            for(const k of old)reserved.delete(k)
            own.safe={...safe};own.bounds=Object.fromEntries(next.map(([slot,b])=>[slot,{...b}]))
            for(const [slot,b] of next)reserved.set(key(owner,slot),{...b})
            layout()
          },
          others(){
            const mine=keys()
            return live()?[...reserved].filter(([k])=>!mine.has(k)).map(([,b])=>({...b})):[]
          },
          release(){
            if(fixed!==own)return
            for(const k of keys())reserved.delete(k)
            fixed=undefined;layout()
          }
        }
      },
      register(owner,def){
        const k=key(owner,def.id)
        if(signal.aborted||!owner.trim()||!def.id.trim()||!def.title.trim()||!slots.includes(def.slot)||entries.has(k)||
          !['prompt','hud','display','map','menu','handset','wheel'].includes(def.kind)||!['passive','controls','blocking'].includes(def.capture)||
          !validItems(def.controls??[])||def.columns!==undefined&&(!Number.isInteger(def.columns)||def.columns<1)||
          def.capture==='blocking'&&(def.container||def.kind==='prompt'))throw Error('Invalid UI registration '+k)
        const entry={owner,def:{...def,controls:def.controls?.map(i=>({...i}))}}
        entries.set(k,entry)
        return ()=>{if(entries.get(k)===entry){entries.delete(k);remove(entry)}}
      },
      present(owner,id,model){
        const entry=entries.get(key(owner,id))
        if(!entry||signal.aborted||entry.model?.revision===model.revision||!model.title.trim()||!validItems(model.items??[])||
          model.progress!==undefined&&!Number.isFinite(model.progress)||model.status&&!['ready','busy','empty','error'].includes(model.status))return false
        if(entry.def.capture==='blocking'&&(panel&&entry!==modal||lift.visible||campus.active()||body.classList.contains('flying')))return false
        if(entry.def.kind==='prompt'&&(panel||campus.active()||lift.visible||active&&active!==entry))return false
        pending.get(entry)?.()
        entry.model={...model,items:model.items?.map(i=>({...i}))};entry.pending=false
        if(entry.def.kind==='prompt'){
          active=entry
          lift.sync(model.title,'',key(owner,id)+JSON.stringify(model.revision))
          if(model.progress!==undefined&&Number.isFinite(model.progress)){
            const bar=document.createElement('progress')
            bar.value=Math.max(0,Math.min(1,model.progress))
            bar.setAttribute('aria-label',model.title)
            prompt.append(bar);layout()
          }
          model.localize?.(textToken,bindings.get)(prompt,false)
        }else{
          const blocking=entry.def.capture==='blocking'
          const {panel:n,initial}=paint(entry,bindings.get,()=>remove(entry,'close'),(item,node)=>run(entry,item,node))
          if(!n.isConnected){(entry.def.container??(blocking?game:root)).append(n);observer.observe(n)}
          if(blocking){modal=entry;surface(n,initial)}
          else {layout();emit('change')}
        }
        return true
      },
      dismiss(owner,id,reason){
        const entry=entries.get(key(owner,id))
        if(signal.aborted||!entry?.model)return false
        remove(entry,reason);return true
      },
      dispatch(command,phase,input,target){
        if(signal.aborted)return 'unhandled'
        if(device!==input){device=input;emit('device')}
        const id=typeof target==='string'?target:target?.id
        const data=typeof target==='object'?target:undefined
        if(phase==='cancel'){invalidate();emit('cancel');return panel||active?'consumed':'unhandled'}
        command=bindings.get('input',command)
        if(panel){
          if(command==='adjust'&&phase==='change'){
            const n=focus()
            if(n instanceof HTMLInputElement&&panel.contains(n)&&!n.disabled&&data?.value!==undefined){
              n.value=String(data.value)
              n.dispatchEvent(new Event('input',{bubbles:true}))
            }
          }else if(command==='point'&&modal&&id){
            const item=(modal.model?.items??modal.def.controls)?.find(i=>i.id===id)
            const n=[...panel.querySelectorAll<HTMLElement>('[data-control]')].find(el=>el.dataset.control===id)
            if(n&&item)run(modal,item,n,phase,data?.point)
          }else if(phase==='down'){
            if(command==='back')modal?remove(modal,'back'):ctx.city.close(true)
            else if(['next','previous','left','right','up','down'].includes(command))navigation(()=>navigate(panel!,['next','previous'].includes(command)?'Tab':'Arrow'+command[0].toUpperCase()+command.slice(1),command==='previous'))
            else if(command==='accept'&&panel.contains(focus()))focus()?.click()
            else [...panel.querySelectorAll<HTMLElement>('[data-control]')].find(n=>n.dataset.control===(id??command))?.click()
          }
          return 'consumed'
        }
        if(campus.active()){
          if(command==='back'&&phase==='down')campus.back()
          else settingsCommand(service,command,phase)
          return 'consumed'
        }
        if(lift.visible){
          if(phase==='down'){
            if(command==='back')dismissLift()
            else if(command==='accept'&&dialog.contains(focus()))focus()?.click()
            else if(['next','previous','left','right','up','down'].includes(command)){
              const previous=focus()
              navigate(dialog,['next','previous'].includes(command)?'Tab':'Arrow'+command[0].toUpperCase()+command.slice(1),command==='previous')
              moved(previous)
            }
          }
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
    const invalidate=(keep?:HTMLElement)=>{cancelSpace();revision=invalidatePresses(presses,revision,keep)}
    const campus=bindMap(ctx,node,invalidate,emit)
    function keyboard(e:KeyboardEvent){
      log(e)
      if(!e.isComposing&&e.repeat&&e.key==='Enter'&&phone.dataset.page==='project-search'&&
        e.target instanceof HTMLInputElement&&phone.contains(e.target))e.preventDefault()
      if(e.isComposing||e.metaKey||e.altKey||e.ctrlKey||
        !campus.active()&&e.code!=='Escape'&&e.code!=='Tab'&&e.target instanceof HTMLElement&&e.target.closest('input,textarea,[contenteditable=true]')){
        e.stopImmediatePropagation();return
      }
      if(e.code==='Tab'||nativeActivation(menuKey(e)))pointed=null
      if(device!=='keyboard'){device='keyboard';emit('device')}
      if(e.code==='Space'&&!e.repeat&&e.target instanceof HTMLButtonElement&&(e.target===prompt||dialog.contains(e.target)||panel?.contains(e.target)||campus.owns(e.target)||owned(e.target))){
        space=e.target
        space.classList.add('ui-held')
      }
      const code=menuKey(e)
      if(campus.active()){if(code==='Tab'||code.startsWith('Arrow'))navigation(()=>campus.keyboard(e,code));else campus.keyboard(e,code);return}
      if(panel){
        if(modal?.def.keys?.(e))return
        e.stopImmediatePropagation()
        if(nativeActivation(code)||e.target instanceof HTMLInputElement&&e.code!=='Escape'&&e.code!=='Tab'){
          if(e.repeat&&e.target instanceof HTMLButtonElement)e.preventDefault()
          return
        }
        e.preventDefault()
        if(e.repeat)return
        if(e.code==='Escape'||panel===phone&&e.code==='KeyP'){modal?remove(modal,'back'):ctx.city.close(true);return}
        if(e.code==='Tab'||e.code.startsWith('Arrow'))navigation(()=>navigate(panel!,e.code,e.shiftKey))
        else if(/^Digit[1-9]$/.test(code))panel.querySelectorAll<HTMLButtonElement>('div button')[+code[5]-1]?.click()
        else if(modal){
          const item=(modal.model?.items??modal.def.controls)?.find(i=>i.binding===e.code)
          if(item)service.dispatch(item.id,'down','keyboard')
        }
        return
      }
      if(e.code==='KeyP'&&!lift!.visible){eat(e);if(!e.repeat)ctx.city.phone();return}
      if(!lift!.visible){
        if(active&&e.code==='KeyE'){eat(e);if(!e.repeat)commit(active)}
        return
      }
      e.stopImmediatePropagation()
      if(nativeActivation(code)){
        if(e.repeat)e.preventDefault()
        return
      }
      e.preventDefault()
      if(e.repeat)return
      if(['KeyE','KeyM','Escape'].includes(e.code)){dismissLift();return}
      const previous=focus(),buttons=[...stops.querySelectorAll('button')]
      if(e.code==='Tab'){
        const list=[node('closeLift'),...buttons.filter(b=>!b.disabled)]
        list[tabIndex(list.indexOf(focus()!),list.length,e.shiftKey)]?.focus()
      }else if(e.code.startsWith('Arrow')){
        const cols=getComputedStyle(stops).gridTemplateColumns.split(' ').length
        buttons[step(buttons.indexOf(focus() as HTMLButtonElement),cols,e.code,buttons.map(b=>!b.disabled))]?.focus()
      }else if(/^Digit\d$/.test(code)){
        const n=code[5]
        ;(buttons.find(b=>b.dataset.stop===n)??(n==='0'&&buttons.find(b=>b.dataset.stop==='10')||undefined))?.click()
      }
      if(e.code==='Tab'||e.code.startsWith('Arrow'))moved(previous)
    }
    const opts={capture:true,signal}
    const owned=(n:HTMLElement)=>phone.contains(n)||!!n.closest('.ui-menu,.ui-value,.ui-display,[data-ui-body]')||n===node('phone')
    const target=(e:Event)=>e.target instanceof Element?e.target.closest<HTMLElement>('button,#full'):null
    node('closeLift').addEventListener('click',()=>{if(!lift.visible)report('back',null)},{signal})
    let mouseX:number|undefined,mouseY:number|undefined
    window.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse')return
      const moved=e.clientX!==mouseX||e.clientY!==mouseY
      mouseX=e.clientX;mouseY=e.clientY
      if(e.buttons||!moved)return
      const b=e.target instanceof Element?e.target.closest<HTMLElement>('button,input,a[href]'):null
      hover(b&&!b.matches(':disabled')&&!b.closest('[inert]')&&(owned(b)||dialog.contains(b)||campus.owns(b)||b===prompt)?b:null,'mouse')
    },opts)
    const lost=()=>{epoch++;hovered=null;for(const cancel of pending.values())cancel()}
    window.addEventListener('blur',lost,{signal})
    window.addEventListener('pagehide',lost,{signal})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)lost()},{signal})
    ctx.city.feedback=feedback
    hud.feedback=feedback
    onCleanup(()=>{lost();results.clear();ctx.city.feedback=hud.feedback=undefined})
    window.addEventListener('pointerdown',e=>{
      log(e)
      if(device!==e.pointerType){device=e.pointerType;emit('device')}
      pointed=target(e)
      dismissed.delete(e.pointerId)
      if(e.pointerType==='mouse')dismissingMouse=undefined
      presses.delete(e.pointerId)
      if(lift.visible&&!dialog.contains(e.target as Node)){
        if(e.pointerType==='mouse')dismissingMouse=e.pointerId
        eat(e);dismissed.add(e.pointerId);dismissLift();return
      }
      const button=target(e)
      if(button&&(owned(button)||button===prompt||dialog.contains(button)||campus.owns(button))&&!button.matches(':disabled'))
        presses.set(e.pointerId,{button,revision,released:false})
    },opts)
    window.addEventListener('pointerup',e=>{
      log(e)
      if(dismissingMouse===e.pointerId)dismissingMouse=undefined
      if(dismissed.has(e.pointerId)){eat(e);return}
      const press=presses.get(e.pointerId)
      if(!press)return
      press.released=press.button.contains(document.elementFromPoint(e.clientX,e.clientY))
    },opts)
    for(const type of ['pointercancel','lostpointercapture'] as const)window.addEventListener(type,e=>{
      if(type==='pointercancel'){
        dismissed.delete(e.pointerId)
        if(dismissingMouse===e.pointerId)dismissingMouse=undefined
      }
      const p=presses.get(e.pointerId)
      if(p&&(type==='pointercancel'||!p.released)){presses.delete(e.pointerId);emit('cancel')}
    },opts)
    window.addEventListener('click',e=>{
      log(e)
      const id=(e as PointerEvent).pointerId
      if(e.detail>0&&dismissed.delete(id)){eat(e);return}
      const button=target(e)
      if(!button||!owned(button)&&button!==prompt&&!dialog.contains(button)&&!campus.owns(button))return
      const p=presses.get(id)
      presses.delete(id)
      if(!button.isConnected||button.matches(':disabled')||
        button.closest('[inert]')||!(owned(button)?!!button.getClientRects().length&&getComputedStyle(button).visibility==='visible':campus.owns(button)?campus.enabled(button):button===prompt?!prompt.hidden&&!lift.visible&&!campus.active():lift.visible)||
        e.detail>0&&(!p?.released||p.button!==button||p.revision!==revision)){eat(e);return}
      if(button===prompt&&!controls.permits('interact')){eat(e);return}
      if(stops.contains(button)&&!lift.allowed()){eat(e);return}
      if(button===prompt&&active){eat(e);commit(active)}
      else if(!button.closest('.ui-menu,.ui-display,.ui-value'))emit('commit')
    },opts)
    window.addEventListener('focusin',e=>{if(panel?.contains(e.target as Node)||dialog.contains(e.target as Node)||e.target instanceof Element&&campus.owns(e.target))emit('focus')},opts)
    window.addEventListener('keyup',e=>{
      log(e)
      if(e.code!=='Space')return
      if(e.target!==space&&e.target instanceof HTMLButtonElement&&
        (dialog.contains(e.target)||owned(e.target)||e.target===prompt||campus.owns(e.target)))eat(e)
      // Tab may have moved focus to a canvas, link or field during the press.
      cancelSpace()
    },opts)
    window.addEventListener('scroll',e=>{if(panel?.contains(e.target as Node))presses.clear()},opts)
    dialog.addEventListener('scroll',()=>presses.clear(),{signal})
    window.addEventListener('mousemove',e=>{
      // The click guard can outlive a touch that produced no click.
      if(dismissingMouse!==undefined&&e.buttons)e.stopImmediatePropagation()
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
      ctx.city.surface=undefined
      if(panel===phone){ctx.city.close();surface();phone.setAttribute('aria-label',copy('shell.play.dialog'))}
      bindings.clear()
      events.clear()
      lift.changed=lift.override=undefined
      if(lift.visible)lift.close()
      restore();clear()
      for(const entry of entries.values())remove(entry)
      entries.clear();reserved.clear();fixed=undefined
      body.classList.remove('ui-ready')
      prompt.style.removeProperty('--ui-rise')
      hud.ui=hud.recordInput=undefined
    })
    if(qa){
      hud.recordInput=kind=>logs.push({type:'world',kind})
      hud.ui={read,trace:()=>structuredClone(logs),resetTrace:()=>{logs.length=0},
        seek(ms){for(const n of [root,dialog,node('phonePanel')])for(const a of n.getAnimations({subtree:true})){a.pause();a.currentTime=ms}}}
    }
    ctx.city.surface=phonePage
    if(ctx.city.open)phonePage(phone.querySelector('strong')?.textContent??copy('shell.play.phone'))
    body.classList.add('ui-ready')
    lift.generation++
    lift.changed=changed
    lift.override=()=>!!active
    if(lift.visible)changed('open')
    else layout()
    return {service}
  }
} satisfies Thing
