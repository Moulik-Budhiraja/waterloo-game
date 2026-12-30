import {overlaps,type Ui} from './things/ui-framework/index.ts'
import type {Literal,Reference} from './things/localized-text-system/index.ts'

// Owners share settings here without depending on the settings menu or on each
// other's saved state. Without that menu, one map subview hosts the section.
type Page={
  entry:HTMLButtonElement
  page:HTMLElement
  open():void
  cancel():void
  command(command:string,phase:string):void
}
// place() takes a fallback host's own opener and page in or out of the document.
type Host={controls:HTMLElement,card:HTMLElement,refresh():void,place?(on:boolean):void}
type Command=(command:string,phase:string)=>boolean
type Slot={host?:Host,section?:Page,active?:Page,taken?:symbol,lease?:{command?:Command},fallback?:Host}
const slots=new WeakMap<Ui,Slot>()
export function mapSettings(ui:Ui){
  const slot:Slot=slots.get(ui)??{}
  slots.set(ui,slot)
  function back(focus=true){
    const {active,host}=slot
    if(!active||!host)return false
    slot.active=undefined
    active.cancel()
    active.page.hidden=true
    host.controls.hidden=false
    host.refresh()
    if(focus)active.entry.focus()
    return true
  }
  function detach(){
    back(false)
    const s=slot.section
    if(s){s.entry.onclick=null;s.entry.remove();s.page.remove()}
  }
  function attach(){
    const {host,section}=slot
    if(!host||!section||slot.taken)return
    host.controls.append(section.entry)
    host.card.append(section.page)
    section.entry.onclick=()=>{
      if(!host.controls.getClientRects().length||slot.active)return
      slot.active=section
      host.controls.hidden=true
      section.page.hidden=false
      host.refresh()
      section.open()
    }
  }
  function bind(host:Host){slot.host=host;attach()}
  function unbind(host:Host){if(slot.host===host){detach();slot.host=undefined}}
  return {
    back,
    current:()=>slot.active,
    // The permanent settings host takes the section through this lease and
    // renders Mix.settings(). Restore the bridge only when that host leaves.
    takeSection(){
      if(slot.taken)throw Error('Settings section already taken')
      const token=slot.taken=Symbol()
      detach()
      return ()=>{if(slot.taken===token){slot.taken=undefined;attach()}}
    },
    host(host:Host){
      if(slot.host&&!slot.lease||slot.fallback)throw Error('Settings host already bound')
      if(slot.lease){slot.fallback=host;host.place?.(false)}
      else bind(host)
      return ()=>{
        if(slot.fallback===host)slot.fallback=undefined
        unbind(host)
      }
    },
    // The settings menu replaces the fallback host while it holds this lease.
    // A fallback that arrives meanwhile is only remembered.
    takeHost(command?:Command){
      if(slot.lease)throw Error('Settings host already taken')
      const lease=slot.lease={command},prior=slot.host
      if(prior){unbind(prior);slot.fallback=prior;prior.place?.(false)}
      let own:Host|undefined
      return {
        host(host:Host){
          if(slot.lease!==lease||slot.host)throw Error('Settings host already bound')
          own=host;bind(host)
          return ()=>unbind(host)
        },
        release(){
          if(slot.lease!==lease)return
          if(own)unbind(own)
          slot.lease=undefined
          const next=slot.fallback
          slot.fallback=undefined
          if(next){next.place?.(true);bind(next)}
        }
      }
    },
    section(section:Page){
      if(slot.section)throw Error('Settings section already bound')
      slot.section=section;attach()
      return ()=>{if(slot.section===section){detach();slot.section=undefined}}
    }
  }
}
export function settingsCommand(ui:Ui,command:string,phase:string){
  const slot=slots.get(ui)
  if(!slot?.lease?.command?.(command,phase))slot?.active?.command(command,phase)
}

// Keep a 44 px opener beside Resume, clear of the map's own controls.
export function placeOpener(open:HTMLElement){
  const overlay=document.getElementById('overlay')!,resume=document.getElementById('resume')!
  if(overlay.hidden||!open.isConnected)return
  const rect=resume.getBoundingClientRect()
  const obstacles=[rect,...['chart','place','travel','credit','weather'].map(id=>document.getElementById(id)!.getBoundingClientRect()).filter(r=>r.width)]
  const left=rect.left-52,top=Math.max(0,rect.top+rect.height/2-22)
  // Prefer the header. On a short map the hit target may need the free
  // strip beside the chart, even when the smaller glyph would have fit.
  const xs=[left,...obstacles.flatMap(r=>[r.left-52,r.right+8])]
  const ys=[top,0,...obstacles.flatMap(r=>[r.top-52,r.bottom+8])]
  const options=ys.flatMap(y=>xs.map(x=>({x,y,width:44,height:44,distance:Math.hypot(left-x,top-y)})))
  const spot=options.filter(b=>b.x>=0&&b.y>=0&&b.x+44<=innerWidth&&b.y+44<=innerHeight&&
    obstacles.every(r=>!overlaps(b,r,8))).sort((a,b)=>a.distance-b.distance)[0]??options[0]
  if(open.style.left!==spot.x+'px')open.style.left=spot.x+'px'
  if(open.style.top!==spot.y+'px')open.style.top=spot.y+'px'
}

export const sections=['display','graphics','audio','controls','gameplay','accessibility','language'] as const
export type Section=typeof sections[number]
export type Value=boolean|number|string
export type Change='applied'|'changed'|'unchanged'|'rejected'
export type Preview={confirm():Change,cancel():Change}
export type Source={read():Value,commit(value:Value):Change,preview?(value:Value):Preview|undefined,subscribe(fn:()=>void):()=>void,record:string}
export type Option={
  id:string,section:Section,order:number,label:Reference,note?:()=>Reference|undefined,
  type:'toggle'|'choice'|'range'|'action'|'page',
  choices?:readonly {value:string,label:Reference|Literal,disabled?:()=>Reference|undefined}[],
  min?:number,max?:number,step?:number,format?:(value:number)=>string,
  default?:Value,disabled?:()=>Reference|undefined,effect?:'live'|'reload',
  apply?:(value:Value)=>void,
  source?:Source,
  mute?:{label:Reference,name():string,read():boolean,toggle():Change},
  // How loud a test of this level sounds, 0 to 1.
  test?:()=>number,
  // False keeps the option out of Restore defaults.
  resets?:false,
  run?:()=>void|Promise<void>,page?:(mount:HTMLElement)=>()=>void,
  preview?:'world'
}
export type Write=(values:Readonly<Record<string,Value|{value:Value,muted:boolean}>>)=>Change
export type Values=Record<string,Value>
// Undo is offered only for what really changed.
export type Restored={failed:string[],changed:string[],undo():string[]}
type Goal={id:string,value:Value,muted?:boolean}
type Entry={owner:string,option:Option,write?:Write,committed:Value|undefined,muted?:boolean,release?:()=>void}
type Notice={type:'rows'|'refresh'}|{type:'value',id:string,value:Value}

const word='[a-z0-9]+(?:-[a-z0-9]+)*',pattern=RegExp('^('+word+')\\.('+word+')$')
export function validId(id:unknown):id is string{
  const parts=typeof id==='string'&&pattern.exec(id)
  return !!parts&&parts[1].length<=60&&parts[2].length<=60
}
const held=(o:Option)=>o.type==='toggle'||o.type==='choice'||o.type==='range'
export function allows(o:Option,value:unknown):value is Value{
  if(o.type==='toggle')return typeof value==='boolean'
  if(o.type==='choice')return !!o.choices?.some(c=>c.value===value)
  if(o.type!=='range'||typeof value!=='number'||!Number.isFinite(value)||value<o.min!||value>o.max!)return false
  const steps=(value-o.min!)/o.step!
  return Math.abs(steps-Math.round(steps))<1e-6
}
const named=(v:unknown)=>!!v&&typeof v==='object'&&('key' in v||'literal' in v)
const maybe=(...all:unknown[])=>all.every(f=>f===undefined||typeof f==='function')
function valid(owner:string,o:Option){
  if(!validId(o.id)||!o.id.startsWith(owner+'.')||!sections.includes(o.section)||!Number.isFinite(o.order)||!named(o.label)||
    !maybe(o.note,o.disabled,o.format,o.test)||![undefined,'live','reload'].includes(o.effect)||![undefined,'world'].includes(o.preview))return false
  if(o.type==='action')return typeof o.run==='function'
  if(o.type==='page')return typeof o.page==='function'
  if(!held(o)||!!o.apply===!!o.source||o.mute&&(o.type!=='range'||!o.source))return false
  const {source,mute}=o
  if(source?typeof source.record!=='string'||[source.read,source.commit,source.subscribe].some(f=>typeof f!=='function')||!maybe(source.preview):
    typeof o.apply!=='function')return false
  if(mute&&(!named(mute.label)||[mute.name,mute.read,mute.toggle].some(f=>typeof f!=='function')))return false
  if(o.type==='range'&&(![o.min,o.max,o.step].every(Number.isFinite)||o.min!>=o.max!||o.step!<=0))return false
  if(o.type==='choice'){
    const values=o.choices?.map(c=>c.value)??[]
    if(values.length<2||values.length>6||new Set(values).size!==values.length||!values.every(v=>typeof v==='string')||
      !o.choices!.every(c=>named(c.label)&&maybe(c.disabled)))return false
  }
  return allows(o,o.default)
}

// What each option made for the next start had when this page began. Engine
// objects built once outlive a restart of the features, so this does too.
const began=new Map<string,Value>()

function createRegistry(){
  const entries=new Map<string,Entry>(),listeners=new Map<string,Set<(value:Value)=>void>>(),views=new Set<(n:Notice)=>void>()
  let stored:{values:Values,save():void}|undefined
  // Draws the world again for an option that shows it. A failure here is a failed change.
  let picture:(()=>void)|undefined
  // Several changes made together share one picture and one save.
  let batch:{save:boolean,drawn:{entry:Entry,prior:Value}[]}|undefined
  function redraw(entry:Entry,prior:Value){
    if(entry.option.preview!=='world')return
    if(batch)batch.drawn.push({entry,prior})
    else picture?.()
  }
  const read=({option,committed}:Entry)=>option.source?option.source.read():committed
  function tell(notice:Notice){for(const fn of [...views])fn(notice)}
  function publish(id:string,value:Value){
    for(const fn of [...listeners.get(id)??[]])try{fn(value)}catch(error){console.error(id,error)}
    tell({type:'value',id,value})
  }
  // A source publishes for every change its owner makes. Pass on only its own.
  function sync(id:string,entry:Entry){
    const value=read(entry),muted=entry.option.mute?.read()
    if(value===undefined||entries.get(id)!==entry)return
    const same=value===entry.committed,quiet=muted===entry.muted
    entry.committed=value;entry.muted=muted
    if(!same)publish(id,value)
    // Subscribers hear values. The screen also shows the switch beside one.
    else if(!quiet)tell({type:'value',id,value})
  }
  function restore(id:string,entry:Entry){
    const {option}=entry,found=stored&&Object.hasOwn(stored.values,id)?stored.values[id]:undefined
    const value=option.apply&&allows(option,found)?found:undefined
    if(option.effect!=='reload'){
      if(value!==undefined)try{option.apply!(value);entry.committed=value}catch(error){console.error(id,error)}
      return
    }
    if(value!==undefined)entry.committed=value
    if(!stored&&option.apply)return
    if(!began.has(id))began.set(id,read(entry)!)
    // An owner that returns hears what the game is using, not what is waiting.
    const now=began.get(id)!
    if(option.apply&&now!==option.default&&allows(option,now))try{option.apply(now)}catch(error){console.error(id,error)}
  }
  const waiting=(section?:Section)=>[...entries.values()].filter(e=>e.option.effect==='reload'&&(!section||e.option.section===section)&&
    began.has(e.option.id)&&read(e)!==began.get(e.option.id)).map(e=>e.option.id)
  const usable=(id:string)=>{
    const entry=entries.get(id)
    return entry&&!entry.option.disabled?.()?entry:undefined
  }
  function commit(id:string,value:Value,preview?:Preview):Change{
    const entry=usable(id)
    if(!entry||!allows(entry.option,value)){preview?.cancel();return 'rejected'}
    return change(id,entry,value,preview)
  }
  function change(id:string,entry:Entry,value:Value,preview?:Preview):Change{
    const {option}=entry,{source}=option,prior=entry.committed!
    try{
      if(source){
        let change=preview?.confirm()??'unchanged'
        if(source.read()!==value)change=source.commit(value)
        redraw(entry,prior)
        sync(id,entry)
        return change
      }
      if(value===prior)return 'unchanged'
      if(option.effect!=='reload'){option.apply!(value);redraw(entry,prior)}
    }catch(error){
      console.error(id,error)
      try{source?source.commit(prior):option.apply!(prior);redraw(entry,prior)}catch{}
      return 'rejected'
    }
    keep(id,entry,value)
    return 'changed'
  }
  function keep(id:string,entry:Entry,value:Value){
    entry.committed=value
    if(stored)stored.values[id]=value
    publish(id,value)
    if(batch)batch.save=true
    else stored?.save()
  }
  function mute(id:string):Change{
    const entry=usable(id)
    return entry?.option.mute?flip(id,entry):'rejected'
  }
  function flip(id:string,entry:Entry):Change{
    let change:Change='rejected'
    try{change=entry.option.mute!.toggle()}catch(error){console.error(id,error)}
    sync(id,entry)
    return change
  }
  const list=(section:Section)=>[...entries.values()].filter(e=>e.option.section===section)
    .sort((a,b)=>a.option.order-b.option.order||(a.option.id<b.option.id?-1:1))
  const altered=(section:Section)=>list(section).filter(e=>held(e.option)&&e.option.resets!==false&&!e.option.disabled?.()&&
    (read(e)!==e.option.default||e.option.mute?.read()))
  // Put rows at the given values in order. An owner that can take its rows
  // together gets one write, and every record is saved once.
  function put(goals:readonly Goal[]){
    const failed=new Set<string>(),done=new Set<string>(),mine:typeof batch=batch={save:false,drawn:[]}
    try{
      for(const goal of goals){
        const {id,value,muted}=goal,entry=entries.get(id)
        if(!entry||done.has(id))continue
        const {write,owner}=entry
        if(!write){
          let result=allows(entry.option,value)?change(id,entry,value):'rejected'
          if(result!=='rejected'&&entry.option.mute&&entry.option.mute.read()!==muted)result=flip(id,entry)
          if(result==='rejected')failed.add(id)
          continue
        }
        const group=goals.filter(g=>entries.get(g.id)?.write===write),priors=group.map(g=>entries.get(g.id)!.committed!)
        let result:Change='rejected'
        try{result=write(Object.fromEntries(group.map(g=>[g.id,entries.get(g.id)!.option.mute?{value:g.value,muted:!!g.muted}:g.value])))}
        catch(error){console.error(owner,error)}
        for(const [i,g] of group.entries()){
          const e=entries.get(g.id)!
          done.add(g.id)
          if(result==='rejected')failed.add(g.id)
          else redraw(e,priors[i])
          sync(g.id,e)
        }
      }
    }finally{batch=undefined}
    // Without a picture none of the changes it would show can stand.
    if(mine.drawn.length)try{picture?.()}catch(error){
      console.error('settings picture',error)
      for(const {entry,prior} of mine.drawn.reverse())try{
        const {id}=entry.option
        failed.add(id)
        if(entry.option.source){entry.option.source.commit(prior);sync(id,entry)}
        else{entry.option.apply!(prior);entry.committed=prior;if(stored)stored.values[id]=prior;publish(id,prior)}
      }catch(error){console.error(entry.option.id,error)}
      try{picture?.()}catch{}
    }
    if(mine.save)stored?.save()
    return [...failed]
  }
  const goal=(e:Entry):Goal=>({id:e.option.id,value:read(e)!,muted:e.option.mute?.read()})
  return {
    register(owner:string,options:readonly Option[],write?:Write){
      const ids=options.map(o=>o.id)
      if(new Set(ids).size!==ids.length||ids.some(id=>entries.has(id))||!options.every(o=>valid(owner,o)))
        throw Error('Invalid settings from '+owner)
      // Read every owner first, so a call that fails leaves nothing behind.
      const mine=options.map((option):Entry=>({owner,option,write,committed:option.source?option.source.read():option.default,muted:option.mute?.read()}))
      for(const entry of mine)entries.set(entry.option.id,entry)
      for(const entry of mine){
        const {option}=entry
        restore(option.id,entry)
        entry.release=option.source?.subscribe(()=>sync(option.id,entry))
      }
      tell({type:'rows'})
      return {
        refresh(){tell({type:'refresh'})},
        remove(){
          const live=mine.filter(e=>entries.get(e.option.id)===e)
          if(!live.length)return
          for(const e of live){e.release?.();entries.delete(e.option.id)}
          tell({type:'rows'})
        }
      }
    },
    value(id:string){
      const entry=entries.get(id)
      return entry&&read(entry)
    },
    subscribe(id:string,fn:(value:Value)=>void){
      let set=listeners.get(id)
      if(!set)listeners.set(id,set=new Set())
      set.add(fn)
      return ()=>{set.delete(fn)}
    },
    // The settings menu alone uses the rest.
    load(values:Values,save:()=>void){
      const store=stored={values,save}
      for(const [id,entry] of entries)restore(id,entry)
      return ()=>{if(stored===store)stored=undefined}
    },
    view(fn:()=>void){picture=fn;return ()=>{if(picture===fn)picture=undefined}},
    watch(fn:(n:Notice)=>void){views.add(fn);return ()=>{views.delete(fn)}},
    options:(section:Section)=>list(section).map(e=>e.option),
    altered:(section:Section)=>altered(section).map(e=>e.option.id),
    defaults(section:Section):Restored{
      const before=altered(section).map(goal)
      const failed=put(before.map(({id,muted})=>({id,value:entries.get(id)!.option.default!,muted:muted===undefined?undefined:false})))
      const changed=before.filter(({id,value,muted})=>{
        const e=entries.get(id)
        return e&&(read(e)!==value||e.option.mute?.read()!==muted)
      }).reverse()
      // These are the player's own values, so a row that has since been
      // disabled takes its value back too.
      return {failed,changed:changed.map(g=>g.id),undo:()=>put(changed)}
    },
    has:(id:string)=>entries.has(id),
    find:(id:string)=>entries.get(id)?.option,
    // Options saved for the next start whose value differs from this one's.
    waiting,save(){stored?.save()},
    commit,mute
  }
}
export type Registry=ReturnType<typeof createRegistry>
const registries=new WeakMap<Ui,Registry>()
export function registry(ui:Ui){
  let found=registries.get(ui)
  if(!found)registries.set(ui,found=createRegistry())
  return found
}
export function settings(ui:Ui):Pick<Registry,'register'|'value'|'subscribe'>{return registry(ui)}
