import {mapSettings,placeOpener,sections,validId,type Option,type Registry,type Restored,type Section} from '../../map-settings.ts'
import type {Context} from '../feature-modules/index.ts'
import type {SaveState} from '../save-state/service.ts'
import {ref,type TextService,type StaticKey} from '../localized-text-system/index.ts'
import {tabIndex,type Ui} from '../ui-framework/index.ts'
import {make,nodeId,row,type Row} from './rows.ts'
import {sample} from './sample.ts'
import {displays,hintSample,worldWindow,type Display} from './display.ts'
import {phoneSample} from './gameplay.ts'
import {player} from './tone.ts'
import {attach,check,recorder} from './qa.ts'

const titles:Record<Section,StaticKey>={
  display:'settings-menu.section.display',graphics:'settings-menu.section.graphics',
  audio:'audio-mix-and-priorities.menu.title',controls:'settings-menu.section.controls',
  gameplay:'settings-menu.section.gameplay',accessibility:'subtitles-and-captions.menu.accessibility',
  language:'settings-menu.section.language'
}
// What a host other than the map gets. It passes on the keys and the back
// command it receives, and escape() says whether there was anything to do.
export type Mounted={keys(e:KeyboardEvent):boolean,escape():boolean,remove():void}
export type Mount=(container:HTMLElement,by:{back?:()=>void,only?:readonly string[]})=>Mounted
const trouble=['corrupt','newer','unsupported','migration-failed'],kept=['durable','upgraded'],unsaved=['pending','unavailable','conflict']
const steps:Record<string,string>={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Home:'home',End:'end'}
// Kept until the page is reloaded, including across a restart of the features.
let last:Section='display'

export function screen(ctx:Context,ui:Ui,text:TextService,saves:SaveState,options:Registry,
  extra:{display():Display|undefined,leave():void},undo:(fn:()=>void)=>void){
  const log=recorder(ctx.city),bridge=mapSettings(ui)
  const overlay=document.getElementById('overlay')!,resume=document.getElementById('resume')!
  const opener=make('button','settings-open'),page=make('section','settings-page'),card=make('section','settings-card')
  const frame=make('div','settings-frame'),heading=make('h2','settings-heading'),close=make('button','settings-back')
  const list=make('div','settings-tabs'),body=make('div','settings-body'),status=make('p','settings-status')
  const sub=make('section','settings-sub'),foot=make('div','settings-foot'),reset=make('button','settings-reset'),revert=make('button','settings-undo')
  const again=make('button','settings-reload'),alone=make('section','settings-chosen','settings-panel')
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
  body.append(alone,sub)
  alone.hidden=true
  foot.append(reset,revert,again)
  // Tab order: section, its rows, Restore defaults, Undo, Back, then round to the section again.
  frame.append(heading,list,status,body,close)
  card.append(frame);page.append(card)
  const example=sample(text,options),phone=phoneSample()
  panels.accessibility.prepend(example.node)
  const strip=hintSample(text,options.value),quiet=make('p','settings-quiet','settings-empty')
  panels.display.prepend(strip.node);panels.audio.prepend(quiet)
  let world:ReturnType<typeof worldWindow>|undefined
  const tones=player(()=>!!back&&ctx.sound.enabled)

  let back:(()=>void)|undefined,current=last,opening=0,opened=false
  let leaf:{option:Option,close:()=>void}|undefined
  // Another host's container. With chosen options, their rows are shown alone.
  let held:{back?:()=>void,only?:readonly string[]}|undefined
  const panel=()=>held?.only?alone:panels[current]
  const showing=()=>held?.only?held.only.flatMap(id=>options.find(id)??[]):options.options(current)
  const pictured=()=>!held?.only&&showing().some(o=>o.preview==='world')
  const locked=new Set<HTMLElement>()
  // What the last Restore defaults in this section replaced. Any later change
  // there, another section or leaving the screen ends the offer.
  let restored:Restored|undefined,restoring=false
  const wording=(key:StaticKey)=>text.resolve(ref(key)).text
  const host={text,result:(id:string,ok:boolean)=>ui.feedback?.('settings',id,ok?'select':'error'),active:()=>!!back&&!ctx.signal.aborted,opening:()=>opening,waiting:(id:string)=>options.waiting().includes(id),read:options.value,open:enter,log,
    commit(...[option,value,preview]:[Option,Parameters<Registry['commit']>[1],Parameters<Registry['commit']>[2]?]){
      const previous=options.value(option.id)
      const result=options.commit(option.id,value,preview)
      if(result==='rejected')ui.feedback?.('settings',option.id,'error')
      else if(result!=='unchanged'&&!option.test){
        if(typeof previous==='number'&&typeof value==='number')ui.feedback?.('settings',option.id,'slider',previous,value)
        else if(typeof previous==='boolean'&&typeof value==='boolean')ui.feedback?.('settings',option.id,'toggle',previous,value)
        else ui.feedback?.('settings',option.id,'select')
      }
      log('commit',{id:option.id,value,result})
      return result
    },
    toggle(option:Option){
      const result=options.mute(option.id)
      log('mute',{id:option.id,muted:option.mute?.read(),result})
      return result
    },
    test(option:Option,wait:boolean){if(option.test)tones.play(option.id,option.test(),wait)}}

  // The rows in view and where they stand, so a change of size or of rows can
  // put the first of them back. At the top there is nothing to keep.
  type Spot={node:HTMLElement,top:number,height:number}[]
  let spot:Spot=[]
  function look():Spot{
    const view=panel()
    if(!back||leaf||view.scrollTop<=0)return []
    const {top}=view.getBoundingClientRect()
    return [...view.querySelectorAll<HTMLElement>('.settings-row')].map(node=>({node,r:node.getBoundingClientRect()}))
      .filter(({r})=>r.bottom>top+1).map(({node,r})=>({node,top:r.top-top,height:r.height}))
  }
  function settle(from:Spot){
    const view=panel(),first=from.find(e=>view.contains(e.node))
    if(!back||leaf||!first)return
    const r=first.node.getBoundingClientRect(),want=first.top<0?first.top/first.height*r.height:first.top
    view.scrollTop+=r.top-view.getBoundingClientRect().top-want
    spot=look()
  }
  // Where focus goes when its row has left or can no longer be used.
  const inView=()=>[...panel().querySelectorAll<HTMLElement>('.settings-row')].flatMap(n=>[...rows.values()].find(r=>r.node===n)??[])
  function face(row:Row){row.focus();row.node.scrollIntoView({block:'nearest'})}
  function nearest(order:readonly Row[],at:number){
    const next=[...order.slice(at),...order.slice(0,at).reverse()].find(r=>rows.get(r.option.id)===r&&!r.option.disabled?.())
    if(next)face(next)
    else if(held?.only)again.focus({preventScroll:true})
    else tabs[current].focus({preventScroll:true})
  }

  // Rows come and go with their owners. Leave every other node in place.
  function sync(){
    const from=look(),order=inView(),only=held?.only
    const at=order.findIndex(r=>r.node.contains(document.activeElement)||leaf?.option===r.option)
    const groups=[...only?[{after:alone,list:showing()}]:[],
      ...sections.map(id=>({after:empty[id],list:options.options(id).filter(o=>!only?.includes(o.id))}))]
    const live=new Set(groups.flatMap(g=>g.list))
    for(const entry of [...rows.values()])if(!live.has(entry.option))drop(entry)
    for(const {after,list} of groups){
      let last=after
      for(const option of list){
        let entry=rows.get(option.id)
        if(!entry){
          rows.set(option.id,entry=row(option,host))
          // Beside its choice, since the top of the section may be out of sight.
          if(option.id==='settings-menu.reduce-motion')entry.node.querySelector('.settings-label')!.after(phone.node)
        }
        if(last===alone){if(alone.firstElementChild!==entry.node)alone.prepend(entry.node)}
        else if(last.nextElementSibling!==entry.node)last.after(entry.node)
        last=entry.node
      }
    }
    for(const id of sections.flatMap(id=>[...records(options.options(id))]))watch(id)
    refresh()
    if(back&&at>=0&&rows.get(order[at].option.id)!==order[at])nearest(order,at)
    settle(from)
    if(back&&pictured()&&world&&!world.drawn())world.request()
  }
  function drop(entry:Row){
    if(leaf?.option===entry.option)leave(false)
    entry.stop()
    entry.node.remove()
    rows.delete(entry.option.id)
  }
  // The world window comes with its host, and stands in the section that asks for it.
  function picture(){
    const from=extra.display()
    world?.forget()
    world?.node.remove()
    world=from&&worldWindow(from,ctx.gfx.finishes)
  }
  const keeper=(o:Option)=>o.source?.record??ctx.id
  const records=(list:readonly Option[])=>new Set(list.filter(o=>o.source||o.apply).map(keeper))
  const watched=new Map<string,()=>void>()
  function watch(id:string){if(!watched.has(id))watched.set(id,saves.watch(id,()=>{if(back)storage()}))}
  function storage(){
    const states=[...records(showing())].map(id=>saves.snapshot(id).status)
    const key=states.some(s=>trouble.includes(s))?'settings-menu.screen.unread':
      states.some(s=>unsaved.includes(s))?'settings-menu.screen.unsaved':undefined
    const line=key?wording(key):''
    if(status.textContent!==line)status.textContent=line
    status.hidden=!key
  }
  function refresh(){
    const title=wording('settings-menu.screen.title')
    opener.ariaLabel=opener.title=list.ariaLabel=title
    heading.textContent=leaf?text.resolve(leaf.option.label).text:wording(titles[current])
    // A page names the dialog. Otherwise the selected section already does.
    if(leaf){page.removeAttribute('aria-label');page.setAttribute('aria-labelledby',heading.id)}
    else{page.removeAttribute('aria-labelledby');page.ariaLabel=title}
    close.textContent=wording('ui-framework.menu.back')
    reset.textContent=wording('subtitles-and-captions.menu.reset')
    for(const id of sections){
      const tab=tabs[id],name=wording(titles[id]),on=id===current
      if(tab.textContent!==name)tab.textContent=name
      tab.setAttribute('aria-selected',String(on))
      tab.tabIndex=on?0:-1
      panels[id].hidden=!on||!!leaf||!!held?.only
      empty[id].textContent=wording('settings-menu.screen.empty')
      empty[id].hidden=!!panels[id].querySelector('.settings-row')
    }
    alone.hidden=!held?.only||!!leaf
    list.hidden=!!held?.only
    heading.hidden=close.hidden=!!held?.only&&!leaf
    sub.hidden=!leaf
    sub.ariaLabel=heading.textContent
    const at=document.activeElement
    for(const {id} of showing())rows.get(id)?.refresh()
    if(at?.matches(':disabled')){
      const order=inView(),i=order.findIndex(r=>r.node.contains(at))
      if(i>=0)nearest(order,i)
    }
    if(foot.parentNode!==panel())panel().append(foot)
    again.textContent=wording('settings-menu.reload.now')
    const waits=showing().some(o=>options.waiting().includes(o.id))
    if(!waits&&document.activeElement===again)rows.get(showing()[0]?.id)?.focus()
    again.hidden=!waits
    reset.hidden=!!held?.only
    foot.hidden=!!held?.only&&!waits
    revert.textContent=wording('settings-menu.screen.undo')
    // The two buttons hand focus to each other, then to the first row. Wait for
    // the whole change, because each option reports its own part of it.
    if(!restoring){
      const altered=options.altered(current).length,held=document.activeElement
      reset.disabled=!altered
      revert.hidden=!restored
      if(held===reset&&!altered||held===revert&&!restored){
        if(restored)revert.focus({preventScroll:true})
        else if(altered)reset.focus({preventScroll:true})
        else rows.get(options.options(current)[0]?.id)?.focus()
      }
    }
    if(current==='accessibility')example.refresh()
    if(current==='display')strip.refresh()
    if(world){
      const {node}=world
      node.hidden=!pictured()
      if(!node.hidden&&node.parentNode!==panel())panel().prepend(node)
    }
    quiet.textContent=wording('settings-menu.audio.quiet')
    quiet.hidden=ctx.sound.enabled
    storage()
    placeOpener(opener)
  }
  const cancel=()=>[...rows.values()].map(r=>r.cancel()).some(Boolean)

  function select(id:Section){
    cancel();leave(false)
    const moved=current!==id,shown=moved||opened
    if(shown){restored=undefined;phone.clear()}
    opened=false
    current=last=id
    refresh()
    if(moved)ui.feedback?.('settings',id,'select')
    if(moved){panels[id].scrollTop=0;spot=[]}
    if(shown){tones.stop();strip.play();world?.forget()}
    if(shown&&pictured())world?.request()
    tabs[id].focus({preventScroll:true})
    tabs[id].scrollIntoView({block:'nearest',inline:'nearest'})
    log('section',{id})
  }
  function enter(option:Option){
    if(leaf||!option.page)return
    cancel()
    let release:()=>void
    try{release=option.page(sub)}catch(error){
      console.error(option.id,error)
      sub.replaceChildren()
      rows.get(option.id)?.fail(true)
      return
    }
    leaf={option,close:release}
    ui.feedback?.('settings',option.id,'select')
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
    try{close()}catch(error){console.error(option.id,error)}
    sub.replaceChildren()
    refresh()
    const own=rows.get(option.id)
    if(focus&&own)face(own)
    return true
  }

  function open(){
    if(back||held||overlay.hidden||ctx.signal.aborted)return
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
      show()
    }catch(error){
      // The map refuses a second child or a trip under way. That is ordinary.
      if(release||!(error instanceof Error&&error.message==='Map unavailable'))console.error('settings-menu open',error)
      back=release
      dismiss()
    }
  }
  function show(){
    page.hidden=false
    opening++;opened=true
    for(const entry of rows.values())entry.fail(false)
    if(held?.only){sync();showing().map(o=>rows.get(o.id)).find(r=>r&&!r.option.disabled?.())?.focus()}
    else select(current)
    ui.feedback?.('settings','open','select')
    log('open',{opening,mounted:!!held})
  }
  // The same screen in another host's container, or a few of its rows alone.
  const mount:Mount=(container,{back:leave,only})=>{
    if(ctx.signal.aborted)throw Error('Settings unavailable')
    if(back||held)throw Error('Settings already open')
    if(!(container instanceof HTMLElement)||page.contains(container)||only&&(!only.length||new Set(only).size!==only.length||!only.every(validId)))
      throw Error('Invalid settings mount')
    const own=held={back:leave,only:only&&[...only]}
    try{
      check('build')
      back=()=>{}
      frameAs('group')
      opener.hidden=true
      container.append(page)
      show()
    }catch(error){dismiss();throw error}
    const mine=()=>held===own&&!!back
    return {keys:e=>mine()&&keys(e),escape:()=>mine()&&escape(),remove(){if(held===own)dismiss()}}
  }
  function frameAs(role:'dialog'|'group'){
    page.setAttribute('role',role)
    if(role==='dialog')page.setAttribute('aria-modal','true');else page.removeAttribute('aria-modal')
    page.classList.toggle('settings-mounted',!!held)
    page.classList.toggle('settings-alone',!!held?.only)
  }
  function dismiss(){
    if(!back){
      // A mount that failed before it was shown.
      if(held){held=undefined;frameAs('dialog')}
      return
    }
    cancel();leave(false)
    tones.close();strip.play();world?.forget();extra.leave()
    back();back=undefined
    restored=undefined;phone.clear()
    page.hidden=true
    spot=[]
    if(held){
      const {only}=held
      held=undefined
      frameAs('dialog')
      opener.hidden=false
      overlay.append(page)
      // Chosen rows go back to their own sections.
      if(only&&!ctx.signal.aborted)sync()
      placeOpener(opener)
      log('close',{opening})
      return
    }
    document.body.classList.remove('settings-review')
    for(const n of locked)n.inert=false
    locked.clear()
    if(!overlay.hidden)opener.focus({preventScroll:true})
    log('close',{opening})
  }
  // A pointer cannot press Back during its own drag, so only keys cancel one.
  function previous(){
    cancel()
    if(leave()){ui.feedback?.('settings','page','back');return true}
    if(!held)dismiss()
    else if(held.back)held.back()
    else return false
    ui.feedback?.('settings','close','back')
    return true
  }
  function escape(){return cancel()||previous()}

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
    if(phase!=='down')return true
    if(name==='next'||name==='previous'){
      const stops=[...page.querySelectorAll<HTMLElement>('button,input,a[href],[tabindex]')]
        .filter(n=>n.tabIndex>=0&&!n.matches(':disabled')&&n.getClientRects().length)
      const at=stops.indexOf(document.activeElement as HTMLElement)
      stops[tabIndex(at,stops.length,name==='previous')]?.focus()
    }else if(name==='accept'){
      const n=document.activeElement
      if(n instanceof HTMLButtonElement&&page.contains(n))n.click()
    }else command(name)
    return true
  }

  opener.onclick=open
  close.onclick=()=>{previous()}
  // Hosts that own the keyboard pass keys on. In a plain container they arrive
  // here, and none of them may also reach the street.
  page.addEventListener('keydown',e=>{
    if(!held||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return
    if(e.code==='Escape'){
      if(!e.repeat&&!escape())return
      e.preventDefault()
    }else if(e.target instanceof HTMLInputElement){/* Its own keys. */}
    else if(keys(e)||e.repeat&&(e.code==='Enter'||e.code==='Space'))e.preventDefault()
    e.stopPropagation()
  },{signal:ctx.signal})
  function restore(run:()=>string[]){
    restoring=true
    let failed:string[]
    try{failed=run()}finally{restoring=false}
    for(const {id} of options.options(current))rows.get(id)?.fail(failed.includes(id))
    refresh()
    return failed
  }
  reset.onclick=()=>{
    if(!back)return
    cancel();tones.stop()
    const failed=restore(()=>{
      const result=options.defaults(current)
      restored=result.changed.length?result:undefined
      return result.failed
    })
    if(failed.length||restored)ui.feedback?.('settings','defaults',failed.length?'error':'select')
    log('defaults',{section:current,failed})
  }
  revert.onclick=()=>{
    if(!back||!restored)return
    cancel();tones.stop()
    const {undo}=restored
    restored=undefined
    const failed=restore(undo)
    ui.feedback?.('settings','undo',failed.length?'error':'back')
    log('undo',{section:current,failed})
  }
  again.onclick=()=>{
    if(!back)return
    cancel();tones.stop()
    const waits=showing().filter(o=>options.waiting().includes(o.id))
    if(!waits.length)return
    options.save()
    const safe=[...records(waits)].every(id=>kept.includes(saves.snapshot(id).status))
    ui.feedback?.('settings','reload',safe?'select':'error')
    log('reload',{safe})
    storage()
    if(safe)location.reload()
  }
  const signal=ctx.signal
  window.addEventListener('blur',()=>{cancel()},{signal})
  window.addEventListener('pagehide',()=>{cancel();tones.stop()},{signal})
  window.addEventListener('resize',()=>{
    cancel()
    placeOpener(opener)
    if(!back)return
    // A new size changes which choices fit, and clears the drawn picture.
    refresh()
    settle(spot)
    if(pictured())world?.request()
    tabs[current].scrollIntoView({block:'nearest',inline:'nearest'})
  },{signal})
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();tones.stop()}},{signal})

  for(const view of [...Object.values(panels),alone])view.addEventListener('scroll',()=>{if(view===panel())spot=look()},{signal,passive:true})

  return {command:device,mount,
    // Everything here is ready before the fallback's opener leaves the map.
    install(){
      resume.after(opener);overlay.append(page)
      undo(()=>{dismiss();opener.remove();page.remove()})
      undo(bridge.takeSection())
      undo(options.view(()=>{if(back&&pictured())world?.draw()}))
      undo(options.watch(notice=>{
        if(notice.type==='rows'){
          if(!restored?.changed.some(options.has))restored=undefined
          sync()
        }
        else{
          if(notice.type==='value'){
            rows.get(notice.id)?.cancel()
            if(!restoring&&showing().some(o=>o.id===notice.id))restored=undefined
            if(back&&notice.id==='settings-menu.reduce-motion')phone.play()
            if(back&&current==='display'&&notice.id==='settings-menu.hints')strip.play(notice.value)
            log('value',{id:notice.id,value:notice.value})
          }
          if(back)refresh()
        }
      }))
      undo(()=>{for(const entry of [...rows.values()])drop(entry)})
      undo(()=>{for(const release of watched.values())release()})
      for(const id of [ctx.id,'audio-mix-and-priorities','subtitles-and-captions','localized-text-system'])watch(id)
      picture()
      undo(displays.watch(ctx.city,()=>{picture();sync()}))
      sync()
      const observer=new ResizeObserver(()=>placeOpener(opener)),room=new ResizeObserver(()=>{if(back)settle(spot)})
      undo(()=>{observer.disconnect();room.disconnect()})
      // A container can change size when the window does not.
      room.observe(card)
      for(const id of ['resume','chart','place','travel','weather'])observer.observe(document.getElementById(id)!)
      undo(ui.subscribe(({type,snapshot})=>{
        if(type==='close'&&held){cancel();tones.stop()}
        else if(type==='close'&&back&&overlay.hidden)dismiss()
        if(type==='open'&&snapshot.owner==='map')refresh()
      }))
      undo(text.subscribe((_,roles)=>{if(back||roles.includes('locale'))refresh()}))
      undo(attach(ctx.city,{registry:options,capture:saves.capture,
        reset(){cancel()},mount:(container,back)=>mount(container,{back}),mountOptions:(container,only)=>mount(container,{only}),
        renders:()=>world?.renders(),tones:tones.heard,
        storage:()=>Object.fromEntries([...watched.keys()].map(id=>[id,saves.snapshot(id).status])),
        read(){
          const all=sections.flatMap(options.options)
          return {open:!!back,section:current,page:leaf?.option.id??null,mounted:!!held,waiting:options.waiting(),
            focus:document.activeElement?.id??'',opening,
            values:Object.fromEntries(all.filter(o=>o.source||o.apply).map(o=>[o.id,options.value(o.id)])),
            muted:Object.fromEntries(all.filter(o=>o.mute).map(o=>[o.id,o.mute!.read()])),
            previews:Object.fromEntries([...rows.values()].flatMap(r=>r.preview()===undefined?[]:[[r.option.id,r.preview()]])),
            revisions:{'localized-text-system':text.read().revision},
            sections:Object.fromEntries(sections.map(id=>[id,options.options(id).map(o=>nodeId(o.id))]))}
        }}))
    }}
}
