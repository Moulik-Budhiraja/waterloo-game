import {ref,type StaticKey,type TextService} from '../localized-text-system/index.ts'
import {make} from './rows.ts'

// Letters are printed on the keys in both languages. The rest are messages.
type Cap={cap:string}|{key:StaticKey}
type Line=readonly [readonly Cap[],StaticKey]
const keyboard:readonly Line[]=[
  [[{cap:'W A S D'}],'shell.help.move'],
  [[{key:'shell.keys.mouse'},{key:'settings-menu.controls.arrows'}],'shell.help.look'],
  [[{key:'settings-menu.controls.wheel'}],'settings-menu.controls.zoom'],
  [[{key:'shell.keys.shift'}],'shell.help.run'],
  [[{key:'shell.keys.space'}],'shell.play.jump'],
  [[{key:'settings-menu.controls.click'}],'settings-menu.controls.use'],
  [[{cap:'E'}],'settings-menu.controls.interact'],
  [[{cap:'T'}],'settings-menu.controls.throw'],
  [[{cap:'P'}],'shell.play.phone'],
  [[{cap:'M'},{key:'shell.keys.esc'}],'shell.help.map']
]
const touch:readonly Line[]=[
  [[{key:'settings-menu.controls.stick'}],'settings-menu.controls.push'],
  [[{key:'settings-menu.controls.drag'}],'shell.help.look'],
  [[{key:'settings-menu.controls.sprint'}],'shell.help.run'],
  [[{key:'settings-menu.controls.jump'}],'shell.play.jump'],
  [[{key:'settings-menu.controls.action'}],'settings-menu.controls.act']
]
export function controlsPage(text:TextService,mount:HTMLElement){
  const list=make('dl','','settings-keys'),coarse=matchMedia('(pointer:coarse)')
  const words=(key:StaticKey)=>text.resolve(ref(key)).text
  function draw(){
    list.replaceChildren(...(coarse.matches?touch:keyboard).map(([caps,key])=>{
      const line=make('div'),term=make('dt'),detail=make('dd')
      for(const cap of caps){
        const face=make('kbd')
        face.textContent='cap' in cap?cap.cap:words(cap.key)
        term.append(face)
      }
      detail.textContent=words(key)
      line.append(term,detail)
      return line
    }))
  }
  draw()
  mount.append(list)
  coarse.addEventListener('change',draw)
  const release=text.subscribe(draw)
  return ()=>{coarse.removeEventListener('change',draw);release();list.remove()}
}
