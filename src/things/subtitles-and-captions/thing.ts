import type {Thing,Context} from '../feature-modules/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import type {TextService} from '../localized-text-system/index.ts'
import type {Ui} from '../ui-framework/index.ts'
import {session} from './session.ts'
import {accepts} from './index.ts'
import {band,type Timer} from './band.ts'
import {menu} from './menu.ts'

const foreground:Timer={
  now:()=>performance.now(),
  after(ms,fn){
    const id=window.setTimeout(fn,ms)
    return ()=>clearTimeout(id)
  }
}
export function setup(ctx:Context,timer=foreground){
  const ui=ctx.get<Ui>('ui-framework'),audio=ctx.get<AudioService>('audio-system')
  const text=ctx.get<TextService>('localized-text-system')
  const state=session(text,ctx.saved,timer.now,ctx.checkpoint)
  ctx.onCleanup(state.stop)
  const view=band(ctx,ui,text,state,timer)
  menu(ctx,ui,text,state.service,view.more)
  ctx.onCleanup(text.subscribe(()=>{
    state.refresh()
    view.draw()
  }))
  const options={signal:ctx.signal}
  // Sound owns the gesture. A mute also cancels already completed reading
  // copies, for which the mixer has no further end event to send.
  document.getElementById('audio')!.addEventListener('click',()=>{
    if(!ctx.sound.enabled)state.suspend()
  },options)
  window.addEventListener('blur',state.suspend,options)
  window.addEventListener('pagehide',state.suspend,options)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)state.suspend()},options)
  ctx.onCleanup(ui.subscribe(({type,snapshot})=>{
    if(type==='open'&&snapshot.owner==='map')state.suspend()
  }))
  ctx.onCleanup(audio.observe(cue=>state.receive(cue,cue.phase==='end'&&audio.muted(cue.bus))))
  state.start()
  for(const cue of audio.activeCues())state.receive({...cue,phase:'start'})
  return {service:state.service,save:state.save,teardown:state.stop}
}
export default {
  id:'subtitles-and-captions',requires:['ui-framework','audio-system','localized-text-system'],
  scope:'device',version:1,accepts,setup
} satisfies Thing
