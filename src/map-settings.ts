import type {Ui} from './things/ui-framework/index.ts'

// A map subview may host a settings section before the full settings menu
// exists. Neither owner needs a dependency on the other or its saved state.
type Section={
  entry:HTMLButtonElement
  page:HTMLElement
  open():void
  cancel():void
  command(command:string,phase:string):void
}
type Host={controls:HTMLElement,card:HTMLElement,refresh():void}
type Slot={host?:Host,section?:Section,active?:Section,taken?:symbol}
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
      if(slot.host)throw Error('Settings host already bound')
      slot.host=host;attach()
      return ()=>{if(slot.host===host){detach();slot.host=undefined}}
    },
    section(section:Section){
      if(slot.section)throw Error('Settings section already bound')
      slot.section=section;attach()
      return ()=>{if(slot.section===section){detach();slot.section=undefined}}
    }
  }
}
export function settingsCommand(ui:Ui,command:string,phase:string){
  slots.get(ui)?.active?.command(command,phase)
}
