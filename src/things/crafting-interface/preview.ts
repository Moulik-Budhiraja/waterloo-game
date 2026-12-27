import type {WebGLRenderer} from 'three'
import {reduced} from '../../motion.ts'
import type {Item} from '../ui-framework/index.ts'
import type {StaticKey} from '../localized-text-system/index.ts'
import {wordsFor,type Words} from './bill.ts'
import {assets,load,release,stage} from './model.ts'
import {turn} from './turn.ts'

export function inspection(renderer:WebGLRenderer|undefined,t:Words,refresh:()=>void,ready:()=>void){
  let library=assets(),pose=turn(false),key:string|symbol|undefined
  let mount:HTMLElement|undefined,display:ReturnType<typeof stage>|undefined
  let finish:number|undefined
  let active:AbortController|undefined,elapsed=0,failed=false
  // A loopback probe can hold a completion across retry or dismissal.
  let hold:Promise<void>|undefined,held=0
  const pending:(()=>void)[]=[]
  const stats=()=>({angle:pose.angle(),playing:pose.playing(),failed,loading:!!active,held,...display?.stats()})
  function stop(){
    active?.abort();active=undefined
    display?.dispose();display=undefined
    elapsed=0;failed=false
  }
  function fail(){stop();failed=true;refresh()}
  async function begin(){
    stop()
    const asset=key&&library.get(key)
    if(!asset||!renderer){failed=true;return}
    const request=active=new AbortController(),gate=hold
    hold=undefined
    try{
      const part=await load(asset,request.signal)
      if(gate){held++;await gate;held--}
      if(active!==request){release(part.model);return}
      try{display=stage(renderer,part)}catch(error){release(part.model);throw error}
      display.draw(pose.angle(),finish)
      mount?.replaceChildren(display.canvas)
      active=undefined
      ready()
    }catch{if(active===request)fail()}
  }
  function select(next?:string|symbol){
    if(key===next)return
    stop();key=next
    pose=turn(reduced())
    if(next)void begin()
  }
  function tick(dt:number){
    if(!mount?.isConnected||document.hidden||!(dt>0))return
    if(pose.motion(reduced()))syncLabel()
    // A still preview keeps its canvas. Only loading and rotation need a
    // visibility check, which can force layout after the HUD changes.
    if(!active&&(!display||typeof key!=='string'||!pose.playing()))return
    const rect=mount.getBoundingClientRect(),pane=mount.parentElement!.getBoundingClientRect()
    if(!rect.width||rect.top>=pane.bottom||rect.bottom<=pane.top)return
    if(active){
      elapsed+=dt
      if(elapsed>=5-1e-9)fail()
    }else if(display&&typeof key==='string'){
      pose.advance(dt)
      syncLabel()
      try{display.draw(pose.angle(),finish)}catch{fail()}
    }
  }
  const words=(key:StaticKey)=>wordsFor(t)(key)
  function playLabel(){return pose.playing()?words('crafting-interface.preview.pause'):words('crafting-interface.preview.play')}
  function syncLabel(){
    const button=mount?.parentElement?.querySelector<HTMLButtonElement>('[data-control=play]')
    const label=playLabel()
    if(button&&button.textContent!==label){button.textContent=label;button.setAttribute('aria-label',label)}
  }
  function controls():Item[]{
    if(failed)return [{id:'error',type:'text',label:words('crafting-interface.preview.unavailable')},
      {id:'retry',label:words('crafting-interface.preview.retry'),command:()=>{void begin();refresh()}}]
    if(typeof key!=='string')return []
    const side=(id:string,label:string,dir:-1|0|1):Item=>({id,label,command:()=>{
      const stopped=pose.motion(reduced())
      if(!stopped||dir)pose.command(dir)
      try{display?.draw(pose.angle(),finish)}catch{fail();return}
      syncLabel()
    }})
    return [side('previous',words('crafting-interface.preview.previous'),-1),
      side('play',playLabel(),0),
      side('next',words('crafting-interface.preview.next'),1)]
  }
  return {
    reset(){select();library=assets();mount=undefined},
    handles:()=>library.handles,
    show(next?:string|symbol,colour?:number){
      finish=colour
      select(next&&library.get(next)?next:undefined)
      try{display?.draw(pose.angle(),finish)}catch{stop();failed=true}
      return key?controls():[]
    },
    preview(productName:string){
      if(!key||failed)return
      return (node:HTMLElement)=>{
        mount=node
        node.setAttribute('role','img');node.setAttribute('aria-label',productName)
        if(display)node.replaceChildren(display.canvas)
        return ()=>{if(mount===node)mount=undefined}
      }
    },
    tick,
    qa:{seekPreview(seconds=0){tick(seconds);return stats()},
      resolveModel(mode:string){
        if(mode==='hold')hold=new Promise(resolve=>pending.push(resolve))
        else pending.shift()?.()
      }}
  }
}
