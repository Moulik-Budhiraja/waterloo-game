import type {Thing,Context} from '../feature-modules/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import type {TextService} from '../localized-text-system/index.ts'
import type {Ui} from '../ui-framework/index.ts'
import {session,type Session} from './session.ts'
import {accepts} from './index.ts'
import {band,type Timer} from './band.ts'
import {menu} from './menu.ts'
import {projection} from './direction.ts'

const foreground:Timer={
  now:()=>performance.now(),
  after(ms,fn){
    const id=window.setTimeout(fn,ms)
    return ()=>clearTimeout(id)
  }
}
export function observeAudio(audio:Pick<AudioService,'observe'|'muted'>,state:Session){
  return audio.observe(cue=>state.receive(cue,cue.phase==='end'&&(cue.interrupted||audio.muted(cue.bus))))
}
export function setup(ctx:Context,timer=foreground,camera=projection(ctx.camera)){
  const ui=ctx.get<Ui>('ui-framework'),audio=ctx.get<AudioService>('audio-system')
  const text=ctx.get<TextService>('localized-text-system')
  const state=session(text,ctx.saved,timer.now,ctx.checkpoint,camera.visible)
  ctx.onCleanup(state.stop)
  const view=band(ctx,ui,text,state,timer)
  menu(ctx,ui,text,state.service,view.more)
  ctx.onCleanup(text.subscribe(()=>{
    state.refresh()
    view.draw()
  }))
  const options={signal:ctx.signal}
  window.addEventListener('blur',state.suspend,options)
  window.addEventListener('pagehide',state.suspend,options)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)state.suspend()},options)
  ctx.onCleanup(ui.subscribe(({type,snapshot})=>{
    if(type==='open'&&snapshot.owner==='map')state.suspend()
  }))
  const events=new WeakMap<object,string>()
  let serial=0
  const pose=()=>{if(camera.commit())state.reproject()}
  const previous=ctx.sound.captions
  const hooks:NonNullable<typeof ctx.sound.captions>={
    pose,suspend:state.suspend,travel:away=>state.travel(away),
    contact(key,event){
      const eventId=events.get(event)??String(++serial)
      events.set(event,eventId)
      return state.service.attach('legacy',key,{channel:'sound',category:event.category,eventId}).dispose
    }
  }
  ctx.sound.captions=hooks
  ctx.onCleanup(()=>{if(ctx.sound.captions===hooks)ctx.sound.captions=previous})
  window.addEventListener('resize',pose,options)
  ctx.onCleanup(observeAudio(audio,state))
  state.start()
  for(const cue of audio.activeCues())state.receive({...cue,phase:'start'})
  return {service:state.service,update:state.tick,save:state.save,teardown:state.stop}
}
export default {
  id:'subtitles-and-captions',requires:['ui-framework','audio-system','localized-text-system'],
  scope:'device',version:1,accepts,setup
} satisfies Thing
