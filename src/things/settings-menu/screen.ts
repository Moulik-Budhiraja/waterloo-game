import {mapSettings,placeOpener,sections,type Option,type Registry,type Section} from '../../map-settings.ts'
import type {Context} from '../feature-modules/index.ts'
import type {SaveState} from '../save-state/service.ts'
import {ref,type TextService,type StaticKey} from '../localized-text-system/index.ts'
import type {Ui} from '../ui-framework/index.ts'
import {make,nodeId,row,type Row} from './rows.ts'
import {sample} from './sample.ts'
import {attach,check,recorder} from './qa.ts'

const titles:Record<Section,StaticKey>={
  display:'settings-menu.section.display',graphics:'settings-menu.section.graphics',
  audio:'audio-mix-and-priorities.menu.title',controls:'settings-menu.section.controls',
  gameplay:'settings-menu.section.gameplay',accessibility:'subtitles-and-captions.menu.accessibility',
  language:'settings-menu.section.language'
}
const trouble=['corrupt','newer','unsupported','migration-failed'],unsaved=['pending','unavailable','conflict']
const steps:Record<string,string>={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Home:'home',End:'end'}
// Kept until the page is reloaded, including across a restart of the features.
let last:Section='display'

export function screen(ctx:Context,ui:Ui,text:TextService,saves:SaveState,options:Registry,undo:(fn:()=>void)=>void){
  const log=recorder(ctx.city),bridge=mapSettings(ui)
  const overlay=document.getElementById('overlay')!,resume=document.getElementById('resume')!
  const opener=make('button','settings-open'),page=make('section','settings-page'),card=make('section','settings-card')
  const frame=make('div','settings-frame'),heading=make('h2','settings-heading'),close=make('button','settings-back')
  const list=make('div','settings-tabs'),body=make('div','settings-body'),status=make('p','settings-status')
  const sub=make('section','settings-sub'),reset=make('button','settings-reset')
  opener.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM10 2.5h4l.6 2.7 1.7.9 2.6-.9 2 3.5-2 1.9v2.8l2 1.9-2 3.5-2.6-.9-1.7.9-.6 2.7h-4l-.6-2.7-1.7-.9-2.6.9-2-3.5 2-1.9v-2.8l-2-1.9 2-3.5 2.6.9 1.7-.9z"/></svg>'
  page.hidden=sub.hidden=true
  page.setAttribute('role','dialog');page.setAttribute('aria-modal','true')
  list.setAttribute('role','tablist')
  status.setAttribute('role','status')
  const rows=new Map<string,Row>()
  const tabs={} as Record<Section,HTMLButtonElement>,panels={} as Record<Section,HTMLElement>
  const empty={} as Record<Section,HTMLElement>
  for(const id of sections){
    const tab=tabs[id]=make('button','settings-tab-'+id),panel=panels[id]=make('section','settings-panel-'+id,'settings-panel')
    tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panel.id)
    panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id)
    tab.onclick=()=>{if(back)select(id)}
    empty[id]=make('p','','settings-empty')
    panel.append(empty[id])
    list.append(tab);body.append(panel)
  }
  body.append(sub)
  // Tab order: section, its rows, Back, then round to the section again.
  frame.append(heading,list,status,body,close)
  card.append(frame);page.append(card)
  const example=sample(text,options)
  panels.accessibility.append(example.node,reset)

  let back:(()=>void)|undefined,current=last,opening=0
  let leaf:{option:Option,close:()=>void}|undefined
  const locked=new Set<HTMLElement>()
  const wording=(key:StaticKey)=>text.resolve(ref(key)).text
  const host={text,active:()=>!!back&&!ctx.signal.aborted,read:options.value,open:enter,log,
    commit(...[option,value,preview]:[Option,Parameters<Registry['commit']>[1],Parameters<Registry['commit']>[2]?]){
      const result=options.commit(option.id,value,preview)
      log('commit',{id:option.id,value,result})
      return result
    }}

  // Rows come and go with their owners. Leave every other node in place.
  function sync(){
    const live=new Set<string>()
    for(const id of sections){
      let after:HTMLElement|undefined=id==='accessibility'?example.node:empty[id]
      const wanted=options.options(id)
      for(const option of wanted){
        live.add(option.id)
        let entry=rows.get(option.id)
        if(entry?.option!==option){
          if(entry)drop(entry)
          rows.set(option.id,entry=row(option,host))
          after.after(entry.node)
        }
        after=entry.node
      }
    }
    for(const [id,entry] of rows)if(!live.has(id))drop(entry)
    refresh()
  }
  function drop(entry:Row){
    const focused=entry.node.contains(document.activeElement)||leaf?.option===entry.option
    if(leaf?.option===entry.option)leave(false)
    entry.stop()
    entry.node.remove()
    rows.delete(entry.option.id)
    if(focused&&back)tabs[current].focus({preventScroll:true})
  }
  const records=(id:Section)=>new Set([...options.options(id).filter(o=>o.source||o.apply).map(o=>o.source?.record??ctx.id),
    ...id==='audio'?['audio-mix-and-priorities']:[]])
  function storage(){
    const states=[...records(current)].map(id=>saves.snapshot(id).status)
    const key=states.some(s=>trouble.includes(s))?'settings-menu.screen.unread':
      states.some(s=>unsaved.includes(s))?'settings-menu.screen.unsaved':undefined
    const line=key?wording(key):''
    if(status.textContent!==line)status.textContent=line
    status.hidden=!key
  }
  function refresh(){
    const mix=bridge.current(),title=wording('settings-menu.screen.title')
    opener.ariaLabel=opener.title=list.ariaLabel=title
    heading.textContent=leaf?text.resolve(leaf.option.label).text:wording(titles[current])
    // A page names the dialog. Otherwise the selected section already does.
    if(leaf||mix){page.removeAttribute('aria-label');page.setAttribute('aria-labelledby',heading.id)}
    else{page.removeAttribute('aria-labelledby');page.ariaLabel=title}
    close.textContent=wording('ui-framework.menu.back')
    reset.textContent=wording('subtitles-and-captions.menu.reset')
    for(const id of sections){
      const tab=tabs[id],name=wording(titles[id]),on=id===current
      if(tab.textContent!==name)tab.textContent=name
      tab.setAttribute('aria-selected',String(on))
      tab.tabIndex=on?0:-1
      panels[id].hidden=!on||!!leaf||!!mix
      empty[id].textContent=wording('settings-menu.screen.empty')
      // The present Audio entry is a button of its own, not a row.
      empty[id].hidden=!!panels[id].querySelector('.settings-row,button')
    }
    sub.hidden=!leaf
    sub.ariaLabel=heading.textContent
    for(const entry of rows.values())entry.refresh()
    const altered=options.altered('accessibility').length
    if(!altered&&document.activeElement===reset)rows.get(options.options('accessibility')[0]?.id)?.focus()
    reset.disabled=!altered
    example.refresh()
    storage()
    placeOpener(opener)
  }
  const cancel=()=>[...rows.values()].map(r=>r.cancel()).some(Boolean)
  const cancelMix=()=>{
    if(!dragging)return false
    dragging=undefined
    bridge.current()?.cancel()
    return true
  }

  function select(id:Section){
    cancel();leave(false);bridge.back(false)
    const moved=current!==id
    current=last=id
    refresh()
    if(moved)panels[id].scrollTop=0
    tabs[id].focus({preventScroll:true})
    tabs[id].scrollIntoView({block:'nearest',inline:'nearest'})
    log('section',{id})
  }
  function enter(option:Option){
    if(leaf||!option.page)return
    cancel()
    const release=option.page(sub)
    leaf={option,close:release}
    refresh()
    sub.scrollTop=0
    const inner=[...sub.querySelectorAll<HTMLElement>('button,input,a[href],[tabindex]')].find(n=>n.tabIndex>=0)
    sub.tabIndex=inner?-1:0
    ;(inner??sub).focus({preventScroll:true})
    log('page',{id:option.id})
  }
  function leave(focus=true){
    if(!leaf)return false
    const {option,close}=leaf
    leaf=undefined
    try{close()}finally{sub.replaceChildren()}
    refresh()
    if(focus)rows.get(option.id)?.focus()
    return true
  }

  function open(){
    if(back||overlay.hidden||ctx.signal.aborted)return
    let release:(()=>void)|undefined
    try{
      check('subview')
      release=ui.mapSubview(escape,keys)
      for(const node of overlay.children){
        if(node instanceof HTMLElement&&node!==page&&!node.inert){node.inert=true;locked.add(node)}
      }
      check('build')
      back=release
      document.body.classList.add('settings-review')
      page.hidden=false
      opening++
      select(current)
      log('open',{opening})
    }catch(error){
      // The map refuses a second child or a trip under way. That is ordinary.
      if(release||!(error instanceof Error&&error.message==='Map unavailable'))console.error('settings-menu open',error)
      back=release
      dismiss()
    }
  }
  function dismiss(){
    if(!back)return
    cancel();cancelMix();leave(false);bridge.back(false)
    back();back=undefined
    page.hidden=true
    document.body.classList.remove('settings-review')
    for(const n of locked)n.inert=false
    locked.clear()
    if(!overlay.hidden)opener.focus({preventScroll:true})
    log('close',{opening})
  }
  // A pointer cannot press Back during its own drag, so only keys cancel one.
  function previous(){
    cancel();cancelMix()
    if(!leave()&&!bridge.back())dismiss()
  }
  function escape(){if(!cancel()&&!cancelMix())previous()}

  function command(name:string){
    if(!back)return false
    const focus=document.activeElement as HTMLElement|null
    const at=sections.findIndex(id=>tabs[id]===focus)
    if(at>=0){
      const next={up:at-1,left:at-1,down:at+1,right:at+1,home:0,end:sections.length-1}[name]
      if(next===undefined)return false
      select(sections[(next+sections.length)%sections.length])
      return true
    }
    if([...rows.values()].some(r=>r.node.contains(focus)&&r.command(name)))return true
    // Pages without their own controls scroll.
    const by={up:-44,down:44,home:-1e6,end:1e6}[name]
    if(leaf&&focus&&sub.contains(focus)&&by&&!(focus instanceof HTMLButtonElement)){focus.scrollBy(0,by);return true}
    return false
  }
  function keys(e:KeyboardEvent){
    const name=steps[e.code]
    return !!name&&(e.repeat||command(name))
  }
  // Commands from other devices. Back already reaches escape through the map.
  function device(name:string,phase:string){
    if(!back)return false
    if(bridge.current()&&!tabs[current].contains(document.activeElement)&&!['next','previous'].includes(name))return false
    if(phase!=='down')return true
    if(name==='next'||name==='previous'){
      const stops=[...page.querySelectorAll<HTMLElement>('button,input,a[href],[tabindex]')]
        .filter(n=>n.tabIndex>=0&&!n.matches(':disabled')&&n.getClientRects().length)
      const at=stops.indexOf(document.activeElement as HTMLElement)
      stops[(at+(name==='next'?1:-1)+stops.length)%stops.length]?.focus()
    }else if(name==='accept'){
      const n=document.activeElement
      if(n instanceof HTMLButtonElement&&page.contains(n))n.click()
    }else command(name)
    return true
  }

  opener.onclick=open
  close.onclick=previous
  reset.onclick=()=>{
    if(!back)return
    cancel()
    const failed=options.defaults('accessibility')
    log('defaults',{section:'accessibility',failed})
    refresh()
  }
  // The present Audio page keeps its own drag. Follow it only so that Escape
  // cancels it first, as it does for the rows here.
  let dragging:number|undefined
  const signal=ctx.signal
  body.addEventListener('pointerdown',e=>{
    if(bridge.current()&&e.target instanceof HTMLInputElement)dragging??=e.pointerId
  },{signal})
  for(const type of ['pointerup','pointercancel'] as const)
    window.addEventListener(type,e=>{if(e.pointerId===dragging)dragging=undefined},{signal})
  window.addEventListener('blur',()=>{cancel()},{signal})
  window.addEventListener('pagehide',()=>{cancel()},{signal})
  window.addEventListener('resize',()=>{
    cancel()
    if(cancelMix())refresh()
    placeOpener(opener)
    if(back)tabs[current].scrollIntoView({block:'nearest',inline:'nearest'})
  },{signal})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()},{signal})

  return {command:device,
    // Everything here is ready before the fallback's opener leaves the map.
    install(bind:ReturnType<ReturnType<typeof mapSettings>['takeHost']>['host']){
      resume.after(opener);overlay.append(page)
      undo(()=>{dismiss();opener.remove();page.remove()})
      undo(bind({controls:panels.audio,card:body,refresh}))
      undo(options.watch(notice=>{
        if(notice.type==='rows')sync()
        else{
          if(notice.type==='value'){
            rows.get(notice.id)?.cancel()
            log('value',{id:notice.id,value:notice.value})
          }
          if(back)refresh()
        }
      }))
      undo(()=>{for(const entry of [...rows.values()])drop(entry)})
      sync()
      const watched=new Set(sections.flatMap(id=>[...records(id)]).concat(ctx.id,'subtitles-and-captions','localized-text-system'))
      for(const id of watched)undo(saves.watch(id,()=>{if(back)storage()}))
      const observer=new ResizeObserver(()=>placeOpener(opener))
      undo(()=>observer.disconnect())
      for(const id of ['resume','chart','place','travel','weather'])observer.observe(document.getElementById(id)!)
      undo(ui.subscribe(({type,snapshot})=>{
        if(type==='close'&&back&&overlay.hidden)dismiss()
        if(type==='open'&&snapshot.owner==='map')refresh()
      }))
      undo(text.subscribe((_,roles)=>{if(back||roles.includes('locale'))refresh()}))
      undo(attach(ctx.city,{registry:options,capture:saves.capture,
        reset(){cancel()},
        storage:()=>Object.fromEntries([...watched].map(id=>[id,saves.snapshot(id).status])),
        read(){
          const all=sections.flatMap(options.options)
          return {open:!!back,section:current,page:leaf?.option.id??(bridge.current()?'audio':null),
            focus:document.activeElement?.id??'',opening,
            values:Object.fromEntries(all.filter(o=>o.source||o.apply).map(o=>[o.id,options.value(o.id)])),
            previews:Object.fromEntries([...rows.values()].flatMap(r=>r.preview()===undefined?[]:[[r.option.id,r.preview()]])),
            revisions:{'localized-text-system':text.read().revision},
            sections:Object.fromEntries(sections.map(id=>[id,options.options(id).map(o=>nodeId(o.id))]))}
        }}))
    }}
}
