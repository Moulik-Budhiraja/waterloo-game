import type {Registry} from '../../map-settings.ts'
import {ref,type Reference,type TextService} from '../localized-text-system/index.ts'
import {make} from './rows.ts'

// One subtitle in the caption band's colours and size. A hidden copy at the
// largest size holds the space, so the rows below stay still during a drag.
export function sample(text:TextService,options:Pick<Registry,'value'>){
  const node=make('div','settings-sample'),shown=make('p'),most=make('p','','settings-most')
  most.setAttribute('aria-hidden','true')
  node.append(shown,most)
  const speech=ref('settings-menu.sample.speech',{name:{literal:'Alex'}}),sound=ref('settings-menu.sample.sound')
  function line(message:Reference,kind:string){
    const part=make('span','',kind)
    part.append(...text.resolve(message).runs.map(run=>{
      const piece=make(run.isolate?'bdi':'span')
      piece.lang=run.lang
      piece.textContent=run.text
      return piece
    }))
    return part
  }
  return {node,refresh(){
    const on=options.value('subtitles-and-captions.speech')!==false,sounds=options.value('subtitles-and-captions.sounds')===true
    shown.replaceChildren(on?line(speech,'settings-direct'):line(ref('settings-menu.sample.off'),''),...sounds?[line(sound,'')]:[])
    most.replaceChildren(line(speech,'settings-direct'),line(sound,''))
  }}
}
