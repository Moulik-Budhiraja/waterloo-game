import type {Context,Thing} from '../feature-modules/index.ts'
import type {Ui} from '../ui-framework/index.ts'
import {refreshDisplays} from './displays.ts'
import {refreshPage,refreshLegends} from './city.ts'
import {accepts} from './preferences.ts'
import {mount,staticFields} from './screen.ts'
import {supported} from './formats.ts'
import {cueRef,ref,resolver,type Change,type Listener,type Patch,type Preferences,type Snapshot,type TextService} from './index.ts'
import {presentation} from './presentation.ts'

const defaults:Preferences={locale:'en-CA',text:1,subtitle:1}
const roles=['locale','text','subtitle'] as const
function merge(base:Preferences,patch:Patch){
  if(!patch||typeof patch!=='object'||Array.isArray(patch))return
  const next={...base,...patch}
  if(typeof next.locale!=='string')return
  if(/^en-ca$/i.test(next.locale))next.locale='en-CA'
  if(/^fr-ca$/i.test(next.locale))next.locale='fr-CA'
  if(accepts(next)&&supported(next.locale))return Object.freeze(next)
}

export function setup(ctx:Context,catalogue=resolver()){
  const ui=ctx.get<Ui>('ui-framework')
  let committed=accepts(ctx.saved)?Object.freeze({...ctx.saved}):defaults
  if(!supported(committed.locale))committed=defaults
  if(!supported(committed.locale))throw Error('Canadian locale data unavailable')
  let snapshot:Snapshot=Object.freeze({...committed,ready:false,revision:0})
  const listeners=new Set<Listener>(),queue:(()=>Change)[]=[]
  let busy=false,preview:symbol|undefined,stopped=false
  const live=()=>!stopped&&!ctx.signal.aborted
  const read=()=>snapshot
  const resolve:TextService['resolve']=message=>catalogue.resolve(message,snapshot.locale,snapshot.revision)
  const panels=presentation(ui,resolve,read)
  const root=document.documentElement
  const previous={lang:root.getAttribute('lang'),title:document.title,
    scales:['--ui-text','--ui-subtitle'].map(key=>[key,root.style.getPropertyValue(key),root.style.getPropertyPriority(key)])}
  const scaled=root.hasAttribute?.('data-text-scaled')
  const shell=staticFields()
  function paint(){
    const title=resolve(ref('localized-text-system.document.title')).text
    if(root.lang!==snapshot.locale)root.lang=snapshot.locale
    if(document.title!==title)document.title=title
    for(const role of ['text','subtitle'] as const){
      const name='--ui-'+role,value=String(snapshot[role])
      if(root.style.getPropertyValue(name)!==value)root.style.setProperty(name,value)
    }
    root.toggleAttribute?.('data-text-scaled',snapshot.text>1)
    shell(resolve)
    refreshDisplays()
    refreshLegends()
    ctx.hud?.refreshText?.()
    if(ctx.city?.panel)refreshPage(ctx.city.panel)
    ctx.city?.refreshHint?.()
    ui.refreshText()
    const focused=document.activeElement
    if(focused&&focused.closest('#lift,#weather,#travel,[data-ui-body]'))focused.scrollIntoView({block:'nearest'})
  }
  function teardown(){
    if(stopped)return
    stopped=true
    snapshot=Object.freeze({...snapshot,ready:false})
    preview=undefined;queue.length=0;listeners.clear()
    panels.clear();catalogue.clear()
  }
  ctx.onCleanup(teardown)
  ctx.onCleanup(ui.bind('text',panels.provider))
  ctx.onCleanup(()=>{
    if(previous.lang===null)root.removeAttribute('lang')
    else root.lang=previous.lang
    root.toggleAttribute?.('data-text-scaled',!!scaled)
    document.title=previous.title
    shell()
    for(const [key,value,priority] of previous.scales)root.style.setProperty(key,value,priority)
  })
  ctx.onCleanup(mount({resolve,read}))
  paint()
  snapshot=Object.freeze({...snapshot,ready:true})

  function transaction(change:()=>Change):Change{
    if(!live())return 'rejected'
    if(busy){queue.push(change);return 'changed'}
    busy=true
    try{
      const result=change()
      while(queue.length&&live())queue.shift()!()
      return result
    }finally{busy=false}
  }
  function apply(next:Preferences,persist:boolean):Change{
    const changed=Object.freeze(roles.filter(k=>snapshot[k]!==next[k]))
    const save=persist&&roles.some(k=>committed[k]!==next[k])
    if(save)committed=next
    if(changed.length){
      snapshot=Object.freeze({...next,revision:snapshot.revision+1,ready:true})
      paint()
    }
    if(save)ctx.checkpoint()
    if(changed.length)for(const fn of [...listeners]){
      if(!live())break
      try{fn(snapshot,changed)}catch{listeners.delete(fn)}
    }
    return changed.length||save?'changed':'unchanged'
  }
  const service:TextService={
    cueRef,ref,resolve,read,describe:catalogue.describe,diagnostics:catalogue.diagnostics,
    register:panels.register,
    format:(profile,value)=>catalogue.forLocale(snapshot.locale).format(profile,value),
    subscribe(fn){
      if(live())listeners.add(fn)
      return ()=>{listeners.delete(fn)}
    },
    configure(patch){
      if(!merge(committed,patch))return 'rejected'
      const request={...patch}
      return transaction(()=>{
        const next=merge(committed,request)
        if(!next)return 'rejected'
        preview=undefined
        return apply(next,true)
      })
    },
    preview(patch){
      if(!live()||!merge(committed,patch))return
      const id=Symbol(),request={...patch}
      transaction(()=>{
        const next=merge(committed,request)
        if(!next)return 'rejected'
        preview=id
        return apply(next,false)
      })
      function end(confirm:boolean){
        return transaction(()=>{
          if(preview!==id)return 'unchanged'
          preview=undefined
          const {locale,text,subtitle}=snapshot
          return apply(confirm?{locale,text,subtitle}:committed,confirm)
        })
      }
      return {confirm:()=>end(true),cancel:()=>end(false)}
    }
  }
  return {service,save:()=>({...committed}),teardown}
}

export default {
  id:'localized-text-system',requires:['ui-framework'],scope:'device',version:1,accepts,
  setup(ctx){return setup(ctx)}
} satisfies Thing
