import {registry,mapSettings,type Preview,type Source} from '../../map-settings.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {Ui} from '../ui-framework/index.ts'
import {literal,ref,type TextService} from '../localized-text-system/index.ts'
import {controlsPage} from './controls.ts'
import {accepts,type Saved} from './record.ts'
import {displayOptions,displays} from './display.ts'
import {motionOptions} from './gameplay.ts'
import {screen} from './screen.ts'
import {check} from './qa.ts'

const unavailable=()=>{throw Error('Settings unavailable')}

// The text service reads out its preview. Keep the committed size beside it.
export function subtitleSize(text:TextService):Source{
  let committed=text.read().subtitle,own=false
  function run<T>(fn:()=>T){own=true;try{return fn()}finally{own=false}}
  function settle<T>(fn:()=>T){const result=run(fn);committed=text.read().subtitle;return result}
  return {
    record:'localized-text-system',
    read:()=>committed,
    commit:value=>settle(()=>text.configure({subtitle:Number(value)})),
    preview(value):Preview|undefined{
      const lease=run(()=>text.preview({subtitle:Number(value)}))
      return lease&&{confirm:()=>settle(lease.confirm),cancel:()=>run(lease.cancel)}
    },
    subscribe:fn=>text.subscribe(next=>{if(!own){committed=next.subtitle;fn()}})
  }
}

export function setup(ctx:Context){
  const undo:(()=>void)[]=[]
  const values:Saved['values']=accepts(ctx.saved)?{...ctx.saved.values}:{}
  try{
    const ui=ctx.get<Ui>('ui-framework'),text=ctx.get<TextService>('localized-text-system')
    const options=registry(ui)
    const display=displays.get(ctx.city),shown=displayOptions(text,display,fn=>undo.push(fn))
    const moving=motionOptions(display,fn=>undo.push(fn))
    undo.push(options.load(values,()=>ctx.checkpoint()))
    const rows=options.register('settings-menu',[...shown.options,...moving.options,{
      id:'settings-menu.controls',section:'controls',order:10,type:'page',label:ref('settings-menu.controls.title'),
      page:mount=>controlsPage(text,mount)
    },{
      id:'settings-menu.subtitle-size',section:'accessibility',order:30,type:'range',label:ref('subtitles-and-captions.menu.size'),
      min:1,max:2,step:.25,default:1,format:value=>text.format('percent',value),source:subtitleSize(text)
    },{
      id:'settings-menu.language',section:'language',order:10,type:'choice',label:ref('settings-menu.section.language'),default:'en-CA',
      choices:[{value:'en-CA',label:literal('English','en-CA')},{value:'fr-CA',label:literal('Français','fr-CA')}],
      source:{record:'localized-text-system',read:()=>text.read().locale,
        commit:value=>text.configure({locale:String(value)}),subscribe:text.subscribe}
    }])
    undo.push(rows.remove)
    shown.bind(rows.refresh,options.value)
    moving.bind(rows.refresh,options.value)
    const view=screen(ctx,ui,text,ctx.get<SaveState>('save-state'),options,{display,leave:shown.leave},fn=>undo.push(fn))
    check('setup')
    // Take the fallback's place last, when nothing below can fail.
    const lease=mapSettings(ui).takeHost(view.command)
    undo.push(lease.release)
    view.install()
  }catch(error){
    // A setup that throws would stop every feature and the map.
    console.error('settings-menu setup',error)
    while(undo.length)try{undo.pop()!()}catch(failure){console.error('settings-menu undo',failure)}
    return {service:{mount:unavailable,mountOptions:unavailable},save:()=>({values})}
  }
  ctx.onCleanup(()=>{while(undo.length)undo.pop()!()})
  // Mounting for the pause and title screens belongs to milestone 4.
  return {service:{mount:unavailable,mountOptions:unavailable},save:():Saved=>({values:{...values}})}
}

export default {
  id:'settings-menu',requires:['save-state','ui-framework','localized-text-system'],
  scope:'device',version:1,accepts,setup(ctx){return setup(ctx)}
} satisfies Thing
