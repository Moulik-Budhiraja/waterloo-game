import {verbs} from './french.ts'
import {tracks} from './tracks.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {Inspection,Workstations} from '../crafting-system/thing.ts'
import type {Materials} from '../crafting-materials/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Ui,Item} from '../ui-framework/index.ts'
import {catalogue,publications,type Change,type Snapshot,type Subpage} from './index.ts'
import {bill,reason,type Words} from './bill.ts'
import {graphics} from '../material-library/bridge.ts'
import {modelKey} from './model.ts'
import {inspection} from './preview.ts'
import {machine,type Printer} from './printer.ts'
import {selectors} from './selector.ts'
import {style} from './style.ts'
import {copy} from '../localized-text-system/screen.ts'

const owner='crafting-interface',actor='player',menu='designs'
function setup(ctx:Context){
  const c=ctx.get<Workstations>('crafting-system'),ui=ctx.get<Ui>('ui-framework')
  const materials=ctx.get<Materials>('crafting-materials'),residents=ctx.get<Residents>('resident-model')
  const {signal,onCleanup}=ctx
  const t:Words=(en,fr)=>document.documentElement.lang==='fr-CA'?fr:en
  const printer=ctx.get<Printer>('3d-printing')
  const running=(id:string)=>machine(c,printer,id,t)
  const title=()=>copy('crafting-interface.menu.title')
  let session=0,revision=0,point:Inspection|undefined,panel:HTMLElement|undefined
  let selected='',method='',expanded='',query='',message='',signature='',review='',confirmed=false,painting=false
  let opener:(()=>void)|undefined
  let working='',jobStation:string|undefined,verb:string|undefined,phase='',sequence=0,progress=''
  let subpage:Subpage|undefined
  const pins=new Map<string,Record<string,string>>()
  // A method keeps its control even when a stock change moves it up or down.
  const methodId=(route:string)=>'method-'+encodeURIComponent(route)
  const read=():Snapshot=>{
    const print=!working&&c.machines(point?.station).find(m=>m.actor===actor&&!!c.station(m.station))
    return Object.freeze({session,revision,station:point?.station??jobStation??(print?print.station:undefined),focus:point?ui.read().focus:'',
      status:print?'running':point?confirmed?'selected':'inspecting':working?'attended':'closed',
      row:selected||undefined,phase:print?print.status:phase||undefined})
  }
  const events=publications(read)
  const work=tracks(c,ctx.scene,events.adapters,ctx)
  onCleanup(work.dispose)
  const preview=inspection(graphics.get(ctx.gfx)?.renderer,t,()=>paint('selection'),()=>events.emit('previewReady'))
  onCleanup(preview.reset)
  onCleanup(events.dispose)
  const css=document.createElement('style')
  css.textContent=style
  document.head.append(css)
  onCleanup(()=>css.remove())
  const focus=(id:string)=>[...panel?.querySelectorAll<HTMLElement>('[data-control]')??[]].find(n=>n.dataset.control===id)?.focus()
  function leave(){
    if(!point)return
    subpage?.leave();subpage=undefined
    preview.reset()
    point=panel=opener=undefined
    selected=method=expanded=query=message=signature=''
    pins.clear();confirmed=false
    events.emit('closed')
  }
  function close(){ui.dismiss(owner,menu);leave()}
  onCleanup(ui.register(owner,{id:menu,title:title(),kind:'menu',slot:'menu',capture:'blocking',close:leave,
    keys(e){
      if(e.code!=='Escape'||!subpage&&!opener)return false
      e.preventDefault();e.stopImmediatePropagation()
      if(!e.repeat){
        if(subpage)back()
        else if(opener){const restore=opener;close();restore()}
      }
      return true
    }}))
  onCleanup(ui.register(owner,{id:'job',title:title(),kind:'hud',slot:'action',capture:'passive'}))
  function back(){
    if(!subpage)return
    subpage.leave();subpage=undefined
    paint('selection',selected?'result-'+selected:'parts')
  }
  // The extension uses this same blocking entry, station lease and menu session.
  function enter(page:Subpage){
    if(!point||subpage||!point.valid())return
    preview.reset()
    const sides=panel?.querySelector('.workbench-sides')
    if(sides)sides.replaceWith(...sides.children)
    const detail=panel?.querySelector('.workbench-detail')
    if(detail){panel?.querySelector('.ui-list')?.append(...detail.children);detail.remove()}
    panel?.classList.remove('workbench','pair')
    subpage=page
    page.open(point,{back,dismiss:close,present:model=>subpage===page&&ui.present(owner,menu,{...model,revision:++revision})})
  }
  function choose(key:string){
    if(selected===key)return
    selected=key;method=expanded=message='';confirmed=false
  }
  function snapshot(){
    const station=point!.station
    const rows=catalogue(c,station,query,copy('crafting-interface.menu.unidentified'),pins,preview.handles(),document.documentElement.lang==='fr-CA')
    const row=rows.find(r=>r.key===selected)??rows[0]
    choose(row?.key??'')
    const current=row?.methods.find(p=>p.route===method)??row?.methods[0]
    if(current?.route!==method){confirmed=false;method=current?.route??'';expanded=''}
    const exact=pins.get(method)??{}
    if(method)pins.set(method,exact)
    const detail=current&&bill(c,materials,station,current,exact,expanded,t,events.adapters(),printer,residents)
    const serial=c.nextStart(actor)
    // Touch HUD reservations are hidden behind a blocking dialog. Use
    // the same actual insets as its CSS for the two-column breakpoint.
    const room=getComputedStyle(document.documentElement).getPropertyValue('--workbench-space')
    const pair=!!row&&innerWidth>=820&&(parseFloat(room)||ui.tokens().safe?.width||innerWidth-24)>=796
    const key=JSON.stringify([serial,rows,detail?.signature,document.documentElement.lang,pair])
    return {rows,row,current,detail,key,serial,pair}
  }
  function activate(){
    const at=point
    if(!at||!confirmed)return
    if(!at.valid()){close();events.emit('refused');return}
    const before=signature,{key,current,detail,serial}=snapshot()
    if(key!==before||!confirmed||!current?.plan||detail?.problem){
      message=reason('stale',t);paint('refused');return
    }
    const saved={selected,method,query,expanded,pins:[...pins] as const}
    close()
    const answer=detail?.matching&&at.valid()?materials.confirm(detail.matching,serial):at.confirm(current.plan,serial)
    if(answer.status==='started'||answer.status==='duplicate')return
    if(at.valid()){
      point=at;session++;selected=saved.selected;method=saved.method;query=saved.query;expanded=saved.expanded
      for(const [route,values] of saved.pins)pins.set(route,values)
      message=reason(answer.reason??'stale',t);confirmed=true
      paint('refused')
    }else events.emit('refused')
  }
  function paint(change:Change,move?:string){
    if(!point||painting||subpage||signal.aborted)return
    if(!point.valid()){close();return}
    const print=running(point.station)
    if(print){
      if(change==='changed'&&signature===print.signature){
        const n=panel?.querySelector<HTMLElement>('[data-control=remaining]')
        if(n&&n.textContent!==print.detail){n.textContent=print.detail;n.setAttribute('aria-label',print.detail)}
        return
      }
      preview.reset();selected=method='';confirmed=false;signature=print.signature
      const at=point
      const shown=ui.present(owner,menu,{revision:++revision,title:title(),items:[
        {id:'state',type:'heading',label:print.status},
        {id:'remaining',type:'text',label:print.detail},
        {id:'cancel-job',label:copy('crafting-interface.job.cancel'),command:()=>{
          if(point!==at||!at.valid()||running(at.station)?.signature!==print.signature){close();return}
          close();c.cancel(print.job.id)
        }}],localize:()=>root=>{panel=root;root.classList.add('workbench')}})
      if(shown)events.emit(change);else leave()
      return
    }
    const priorMethod=method
    const {rows,row,current,detail,key,pair,serial}=snapshot()
    if(change==='changed'&&signature===key)return
    const nextReview=JSON.stringify([serial,detail?.review])
    if(change==='changed'&&nextReview!==review)message=priorMethod&&current?reason('stale',t):''
    review=nextReview
    signature=key
    const items:Item[]=[{id:'search',type:'field',label:copy('crafting-interface.menu.search'),value:query,
      command:e=>{query=String(e.value??'');message='';paint('selection','search')}}]
    for(const adapter of events.adapters())if(adapter.inspect)items.push(...adapter.inspect(current?.product,enter))
    let section=''
    const rowId=(key:string)=>'result-'+key
    for(const r of rows){
      if(section!==r.section){
        section=r.section
        items.push({id:'section-'+section,type:'heading',label:section==='Seen'?copy('crafting-interface.menu.seen'):section==='Ready'?copy('crafting-interface.menu.ready'):copy('crafting-interface.menu.missing')})
      }
      items.push({id:rowId(r.key),label:r.name+(r.methods.length?'\n'+r.ready+' / '+r.methods.length+copy(r.ready===1?'crafting-interface.menu.single':'crafting-interface.menu.count'):''),
        command:()=>{choose(r.key);paint('selection',r.methods.length?methodId(r.methods.find(p=>p.route===method)?.route??r.methods[0].route):rowId(r.key))}})
    }
    if(!rows.length)items.push({id:'empty',type:'text',label:copy('crafting-interface.menu.empty')})
    const summary=(item:Item)=>item.id==='tools'||item.id==='output'
    if(pair&&detail)items.push(...detail.items.filter(summary))
    const split=items.length
    if(row)items.push({id:'result',type:'heading',label:row.name})
    const model=current&&events.adapters().map(a=>a.model?.(current.product,current.route)).find(Boolean)
    items.push(...preview.show(row?.section==='Seen'?row.outline:model??(current&&modelKey(current.product,current.route)),detail?.colour))
    if(message&&row)items.push({id:'notice',type:'text',label:message})
    if(current&&detail){
      for(const p of row.methods){
        items.push({id:methodId(p.route),label:(confirmed&&p.route===method?'✓ ':'')+p.method+'\n'+reason(p.reason,t),
          command:()=>{
            if(method!==p.route)expanded=''
            method=p.route;message='';confirmed=true;paint('selection',p.plan?'start':methodId(p.route))
          }})
      }
      for(const item of detail.items){
        if(pair&&summary(item))continue
        const action=detail.actions.get(item.id)
        if(action)item.command=()=>{action();message='';paint('selection')}
        if(item.id.startsWith('slot-')){
          const slot=c.requirement(actor,method)!.slots[Number(item.id.slice(5))].id
          item.command=()=>{expanded=expanded===slot?'':slot;paint('selection',item.id)}
        }
        items.push(item)
      }
      const hint=copy('crafting-interface.menu.method')
      items.push({id:'start',label:confirmed||detail.problem?current.verb:current.verb+' · '+hint,
        disabled:!confirmed?hint:detail.problem,command:activate})
      items.push({id:'back',label:copy('crafting-interface.menu.back'),feedback:'back',
        command:()=>{
          if(opener){const back=opener;close();back();return}
          confirmed=false;expanded='';paint('selection',rowId(row.key))
        }})
    }
    painting=true
    try{
      const sides=panel?.querySelector('.workbench-sides')
      if(sides)sides.replaceWith(...sides.children)
      const prior=panel?.querySelector<HTMLElement>('.workbench-detail')
      const grid=panel?.querySelector<HTMLElement>('.ui-list')
      const top=grid?.scrollTop??0,right=prior?.scrollTop??0
      const old=(document.activeElement as HTMLElement)?.dataset.control
      // Ui diffs its flat list by control id. Return both panes to that list before diffing.
      if(prior&&grid){grid.append(...prior.children);prior.remove()}
      const shown=ui.present(owner,menu,{revision:++revision,title:title(),items,selected:row&&rowId(row.key),
        preview:row&&preview.preview(row.name),
        localize:()=>root=>{
          panel=root
          root.classList.add('workbench');root.classList.toggle('pair',pair)
          const list=root.querySelector<HTMLElement>('div.ui-list')!
          const input=list.querySelector('input')!
          input.placeholder=copy('crafting-interface.menu.placeholder')
          if(pair&&!root.querySelector('.workbench-detail')){
            const aside=document.createElement('div')
            aside.className='ui-list workbench-detail'
            aside.append(...[...list.children].slice(split))
            root.append(aside);aside.scrollTop=right
          }
          const mount=root.querySelector('aside')
          if(mount)root.querySelector('[data-control=result]')?.after(mount)
          const previous=root.querySelector('[data-control=previous]')
          if(previous){
            const group=document.createElement('div')
            group.className='workbench-sides'
            previous.before(group)
            for(const id of ['previous','play','next'])group.append(root.querySelector('[data-control='+id+']')!)
          }
          list.scrollTop=top
          for(const n of root.querySelectorAll('.chosen'))n.classList.remove('chosen')
          if(current)root.querySelector('[data-control="'+methodId(current.route)+'"]')?.classList.add('chosen')
          for(const n of root.querySelectorAll('[data-control^="slot-"]'))n.classList.toggle('changed',!!message)
          const notice=root.querySelector('[data-control="notice"]')
          if(notice)notice.setAttribute('role','status')
          root.querySelector('output')?.setAttribute('role',notice?'none':'status')
        }})
      if(!shown){leave();return}
      const next=move??old
      if(next)focus(next)
      if(next==='start'&&detail?.problem&&current)focus(methodId(current.route))
      if(change==='opened'&&row)focus(rowId(row.key))
      events.emit(change)
    }finally{painting=false}
  }
  function update({dt=0}={}){
    work.draw()
    if(point)try{paint('changed')}catch{close();events.emit('refused')}
    if(point)preview.tick(dt)
    if(!working){
      // When there is no offer, the printer itself already announces progress.
      const offer=ctx.controls.arbitration?.service.current().interact
      const id=offer?.key.startsWith('crafting-system/')&&offer.verb==='inspect'&&decodeURIComponent(offer.key.split('/')[1])
      const print=!point&&id&&running(id)
      if(print){
        const value=print.status+' · '+print.detail
        if(value!==progress)ui.present(owner,'job',{title:value,revision:++revision,progress:print.job.progress})
        progress=value
      }else if(progress){ui.dismiss(owner,'job');progress=''}
      return
    }
    const job=c.job(working)
    if(!job)return
    const doing=verb?t(verb,verbs[verb]??verb):copy('crafting-interface.job.trial')
    const value=doing+(phase==='recover'&&jobStation&&c.station(jobStation)?.family==='3d-printer'&&c.machines(jobStation).some(j=>j.id===working)?copy('crafting-interface.job.deposited'):phase==='recover'?copy('crafting-interface.job.recovery'):'')+' · '+job.remaining.toLocaleString(t('en-CA','fr-CA'),{minimumFractionDigits:1,maximumFractionDigits:1})+' s'
    if(progress===value)return
    progress=value
    ui.present(owner,'job',{title:value,revision:++revision,progress:job.progress})
  }
  onCleanup(c.subscribe({actor},e=>{
    if(e.sequence<=sequence||!e.job)return
    sequence=e.sequence
    if(e.type==='started'&&e.route){
      working=e.job;phase=e.type;jobStation=e.station
      const [id,key]=JSON.parse(e.route)
      verb=c.requirement(actor,e.route)?.known==='known'?c.result(id)?.routes.find(r=>r.id===key)?.verb:undefined
      events.emit('started')
    }else if(e.job===working){
      phase=e.type
      if(e.type==='finish'||e.type==='cancel'){
        working=progress=phase='';jobStation=undefined
        ui.dismiss(owner,'job')
      }
      events.emit('changed')
    }else if(['running','paused','resumed','clearance','cancel','result'].includes(e.type)&&e.station&&c.station(e.station))events.emit('changed')
  }))
  // Ui also offers numeric shortcuts by calling button.click(). An irreversible
  // operation accepts only the native click from pointer, keyboard or accessibility.
  window.addEventListener('click',e=>{
    if(!point||!(e.target instanceof HTMLElement)||!panel?.contains(e.target)||!['start','cancel-job','attempt','study'].includes(e.target.dataset.control??''))return
    if(!e.isTrusted||e.button!==0||!e.detail&&(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)){
      e.preventDefault();e.stopImmediatePropagation()
    }
  },{signal,capture:true})
  window.addEventListener('focusin',e=>{
    if(painting||!point||!(e.target instanceof HTMLElement)||!panel?.contains(e.target))return
    const id=e.target.dataset.control
    // A pointer focus precedes its click. Repainting here would invalidate that press.
    if(id?.startsWith('result-')&&!e.target.matches(':active')&&id.slice(7)!==selected){
      choose(id.slice(7));paint('selection',id)
    }
  },{signal})
  window.addEventListener('blur',close,{signal})
  window.addEventListener('pagehide',close,{signal})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)close()},{signal})
  function open(at:Inspection){
    if(point||signal.aborted)return
    point=at;session++
    const preferred=c.selection(actor,at.station)
    if(preferred){selected=JSON.parse(preferred)[0];method=preferred}
    try{paint('opened')}catch{close();events.emit('refused')}
  }
  onCleanup(c.bindWorkbench({inspect:title,open,change:update}))
  selectors.set(c,(station,handle,back)=>{
    const s=c.station(station)
    if(!s||signal.aborted||point)return false
    function valid(){
      if(signal.aborted||c.station(station)!==s)return false
      const {x,y,z}=ctx.player
      const live=ctx.controls.arbitration?.service.resolve({...handle.view,feet:{x,y,z}}).interact
      const a=c.availability(actor,station)
      return !!(a?.open&&a.permitted&&live?.key===handle.winner.key&&live.owner===handle.winner.owner)
    }
    queueMicrotask(()=>{
      if(point||!valid())return
      opener=back
      open({station,valid,confirm:(plan,serial)=>valid()&&plan.station===station&&plan.actor===actor&&serial===c.nextStart(actor)?
        c.start(plan,serial):{status:'refused',reason:'stale'}})
    })
    return true
  })
  onCleanup(()=>selectors.delete(c))
  onCleanup(close)
  if(['localhost','127.0.0.1'].includes(location.hostname)&&location.search.includes('qa')){
    Object.assign(window,{workbenchQA:{service:events.service,update,track:work.draw,tools:async()=>{await work.ready()},audit:()=>({tracks:work.count(),preview:preview.qa.seekPreview(0)}),...preview.qa}})
    onCleanup(()=>Reflect.deleteProperty(window,'workbenchQA'))
  }
  return {service:events.service,update}
}
export default {id:'crafting-interface',requires:['crafting-system','crafting-materials','ui-framework','3d-printing','resident-model'],setup} satisfies Thing
