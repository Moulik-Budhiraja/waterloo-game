import {registry,mapSettings,type Preview,type Source} from '../../map-settings.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {Ui} from '../ui-framework/index.ts'
import {literal,ref,type TextService} from '../localized-text-system/index.ts'
import {controlsPage} from './controls.ts'
import {accepts,type Saved} from './record.ts'
import {displayOptions,displays,qualityOption,resolutionOption} from './display.ts'
import {motionOptions} from './gameplay.ts'
import {detailOptions,limitOption,pictureOptions} from './detail.ts'
import {hudOptions} from './hud.ts'
import {cityOptions,playOptions} from './play.ts'
import {chases} from '../../camera.ts'
import {screen,type Mount,type Mounted} from './screen.ts'
import {check} from './qa.ts'

// A host puts the screen in its own container. back() is called when the player
// asks to leave, and the host then calls remove(). Only one mount can exist.
export type SettingsMenu={
  mount(container:HTMLElement,back?:()=>void):Mounted
  // Chosen rows alone, in the given order, saved in the same place.
  mountOptions(container:HTMLElement,ids:readonly string[]):Mounted
}
const unavailable=()=>{throw Error('Settings unavailable')}
const broken:SettingsMenu={mount:unavailable,mountOptions:unavailable}
// A record that cannot be read is never replaced. Choices made over it still
// last until the page closes, so keep them across a restart of the features.
const unsaved=new WeakMap<object,Saved['values']>()

// The text service reads out its preview. Keep the committed size beside it.
export function textSize(text:TextService,part:'text'|'subtitle'):Source{
  let committed=text.read()[part],own=false
  function run<T>(fn:()=>T){own=true;try{return fn()}finally{own=false}}
  function settle<T>(fn:()=>T){const result=run(fn);committed=text.read()[part];return result}
  return {
    record:'localized-text-system',
    read:()=>committed,
    commit:value=>settle(()=>text.configure({[part]:Number(value)})),
    preview(value):Preview|undefined{
      const lease=run(()=>text.preview({[part]:Number(value)}))
      return lease&&{confirm:()=>settle(lease.confirm),cancel:()=>run(lease.cancel)}
    },
    subscribe:fn=>text.subscribe(next=>{if(!own){committed=next[part];fn()}})
  }
}

export function setup(ctx:Context){
  const undo:(()=>void)[]=[]
  let mount:Mount
  const values:Saved['values']=accepts(ctx.saved)?{...ctx.saved.values}:unsaved.get(ctx.city)??{}
  try{
    const ui=ctx.get<Ui>('ui-framework'),text=ctx.get<TextService>('localized-text-system')
    const options=registry(ui)
    const saves=ctx.get<SaveState>('save-state'),display=()=>displays.get(ctx.city)
    const shown=displayOptions(fn=>undo.push(fn)),moving=motionOptions(display,fn=>undo.push(fn))
    const later=(fn:()=>void)=>{undo.push(fn)},chase=chases.get(ctx.camera),{controls,sound}=ctx
    const any=(kind:string)=>matchMedia(`(any-pointer:${kind})`).matches
    const player=chase&&{chase,controls,sound,mouse:any('fine'),touch:any('coarse')||navigator.maxTouchPoints>0}
    undo.push(options.load(values,()=>{
      ctx.checkpoint()
      if(!saves.snapshot(ctx.id).record)unsaved.set(ctx.city,values)
    }))
    const rows=options.register('settings-menu',[...shown.options,...moving.options,...hudOptions(text,display,later),...pictureOptions(text,later),...player?playOptions(text,player,later):[],{
      id:'settings-menu.controls',section:'controls',order:10,type:'page',label:ref('settings-menu.controls.title'),
      page:mount=>controlsPage(text,mount)
    },{
      id:'settings-menu.subtitle-size',section:'accessibility',order:30,type:'range',label:ref('subtitles-and-captions.menu.size'),
      min:1,max:2,step:.25,default:1,format:value=>text.format('percent',value),source:textSize(text,'subtitle')
    },{
      id:'settings-menu.text-size',section:'accessibility',order:25,type:'range',label:ref('settings-menu.text-size.title'),
      min:1,max:2,step:.25,default:1,format:value=>text.format('percent',value),source:textSize(text,'text')
    },{
      id:'settings-menu.language',section:'language',order:10,type:'choice',label:ref('settings-menu.section.language'),default:'en-CA',
      choices:[{value:'en-CA',label:literal('English','en-CA')},{value:'fr-CA',label:literal('Français','fr-CA')}],
      source:{record:'localized-text-system',read:()=>text.read().locale,
        commit:value=>text.configure({locale:String(value)}),subscribe:text.subscribe}
    }])
    undo.push(rows.remove)
    shown.bind(rows.refresh)
    moving.bind(rows.refresh,options.value)
    // The picture's own row lasts as long as its host.
    let drawn:(()=>void)|undefined
    function picture(){
      drawn?.();drawn=undefined
      const host=display()
      if(!host)return
      host.setDirect(options.value('settings-menu.travel')==='direct')
      const row=options.register('settings-menu',[qualityOption(host,options.value),resolutionOption(text,host,options.value),
        limitOption(host),...detailOptions(text,host),...cityOptions(host)])
      drawn=()=>{
        row.remove()
        host.setQuality('full');host.setScale(1);host.resetDetails()
        host.setLimit(0);host.setTraffic(1);host.setAway(false)
      }
    }
    picture()
    undo.push(()=>drawn?.(),displays.watch(ctx.city,picture))
    const view=screen(ctx,ui,text,saves,options,{display,leave:shown.leave},fn=>undo.push(fn))
    check('setup')
    // Take the fallback's place last, when nothing below can fail.
    const lease=mapSettings(ui).takeHost(view.command)
    undo.push(lease.release)
    view.install()
    mount=view.mount
  }catch(error){
    // A setup that throws would stop every feature and the map.
    console.error('settings-menu setup',error)
    while(undo.length)try{undo.pop()!()}catch(failure){console.error('settings-menu undo',failure)}
    return {service:broken,save:()=>({values})}
  }
  ctx.onCleanup(()=>{while(undo.length)undo.pop()!()})
  const service:SettingsMenu={
    mount:(container,back)=>mount(container,{back}),
    mountOptions:(container,ids)=>mount(container,{only:ids})
  }
  return {service,save:():Saved=>({values:{...values}})}
}

export default {
  id:'settings-menu',requires:['save-state','ui-framework','localized-text-system'],
  scope:'device',version:1,accepts,setup(ctx){return setup(ctx)}
} satisfies Thing
