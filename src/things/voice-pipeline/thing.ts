import type {Context,Thing} from '../feature-modules/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import type {SoundAssets} from '../sound-asset-pipeline/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Captions} from '../subtitles-and-captions/index.ts'
import type {Reference,TextService} from '../localized-text-system/index.ts'
import type {Person} from '../../people.ts'
import {fixed,english} from '../localized-text-system/screen.ts'
import {links} from '../game-clock/live.ts'
import {readSocket} from '../character-animation/rig.ts'
import {accepts} from './cast.ts'
import {lineId} from './library.ts'
import {Voices,type Request,type Token,type Take} from './index.ts'
import {voiceQA,observe} from './qa.ts'
import pack from '../../../public/assets/things/voice-pipeline/index.json' with {type:'json'}

const lester=['neighbours.speech.hello','neighbours.speech.request','neighbours.speech.walk',
  'neighbours.speech.thanks','neighbours.speech.confirm','neighbours.speech.work','neighbours.speech.later',
  'neighbours.speech.pickup','neighbours.speech.porch'] as const
export {voiceQA}
export function install(ctx:Context,reference?:Pick<ConstructorParameters<typeof Voices>[0],'assets'|'takes'|'roles'>){
  const {city,sound,signal,onCleanup,player}=ctx
  const residents=ctx.get<Residents>('resident-model'),audio=ctx.get<AudioService>('audio-system')
  const captions=ctx.get<Captions>('subtitles-and-captions'),text=ctx.get<TextService>('localized-text-system')
  const assets=ctx.get<SoundAssets>('sound-asset-pipeline')
  const enabled=()=>!!sound.engine?.active&&sound.engine.ctx.state==='running'
  const service=new Voices({residents,audio,captions,assets,takes:pack.takes as Take[],enabled,signal,
    saved:ctx.saved,checkpoint:ctx.checkpoint,...reference,reference:!!reference})
  onCleanup(service.stop)
  let serial=0,exchange=0,token:Token|undefined
  function request(actor:Person,line:Reference,valid:()=>boolean):Request{
    const speaker=residents.forBody(actor)??''
    return {producer:'conversation',speaker,serial:serial+1,occurrence:String(serial+1),exchange:String(exchange),
      language:'en',line,original:english(line),body:actor,valid,addressee:'player',priority:30,replace:true,
      point(){
        if(!actor.group.visible||actor.body?.released)return
        const pos=actor.body&&readSocket(actor.body,'mouth').position
        if(pos)return {x:pos.x,y:pos.y,z:pos.z}
        const {x,y,z}=actor.group.position,band=service.cast(speaker).band
        return {x,y:y+(band==='child'?1:band==='teen'?1.35:1.5),z}
      }}
  }
  const advance=()=>{token?.interrupt('advanced');token=undefined}
  const hooks:NonNullable<typeof city.voice>={
    turn(actor,line,valid){
      advance()
      if(!city.open||text.describe(line.key)?.channel!=='speech')return
      const r=request(actor,line,()=>city.open&&valid())
      serial++
      token=service.speak(r)
    },
    advance,
    close(){advance();service.close(String(exchange++))}
  }
  city.voice=hooks
  onCleanup(()=>{if(city.voice===hooks)city.voice=undefined})
  const link=links.get(city)
  const nora=link?.homes.actors[2]
  let near=false,checkpoint=!ctx.saved
  const warm=async()=>{
    if(!nora||!enabled())return []
    return Promise.all(lester.map(key=>service.prepare(request(nora,fixed(key),()=>nora.group.visible))))
  }
  // Prepare typed street replies only for the closest interlocutor. The
  // conversation owner still selects wording, including exact field values.
  const streets=new Map<string,Map<string,Reference>>()
  for(const t of reference?.takes??pack.takes as Take[]){
    if(t.language!=='en'||!t.line?.key?.startsWith('connections.speech.'))continue
    try{
      const key=lineId(t.line)
      if(!streets.has(t.persona))streets.set(t.persona,new Map())
      streets.get(t.persona)!.set(key,t.line)
    }catch{/* Library reports malformed entries. Keep the written interaction. */}
  }
  let nearby:string|undefined
  function anticipate(){
    if(!streets.size)return
    let actor:Person|undefined,distance=5
    if(enabled())for(const r of city.crowd.selected){
      const person=r.actor?.person
      if(!person?.group.visible||person.body?.released||Math.abs(player.y-r.y)>=.5)continue
      const gap=Math.hypot(player.x-r.x,player.z-r.z)
      if(gap<distance){distance=gap;actor=person}
    }
    const id=actor&&residents.forBody(actor)
    if(id===nearby)return
    if(nearby&&nearby!=='p0003')service.releaseReplies('conversation',nearby)
    nearby=id
    if(!actor||!id)return
    const lines=streets.get(service.cast(id).key??'')
    if(lines)for(const line of lines.values())void service.prepare(request(actor,line,()=>nearby===id))
  }
  const suspend=()=>{near=false;nearby=undefined;service.suspend()}
  window.addEventListener('blur',suspend,{signal})
  window.addEventListener('pagehide',suspend,{signal})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()},{signal})
  if(link?.qa&&nora)onCleanup(observe(city,service,nora,warm,audio,captions))
  return {service,save:service.save,teardown:service.stop,update(){
    if(checkpoint){checkpoint=false;ctx.checkpoint()}
    const p=nora?.group.position
    const visible=!!p&&enabled()&&nora!.group.visible&&Math.hypot(player.x-p.x,player.z-p.z)<16
    if(visible&&!near)void warm()
    if(!visible&&near)service.unload('p0003',true)
    near=visible
    anticipate()
    service.update()
  }}
}
export default {
  id:'voice-pipeline',version:1,scope:'world',accepts,
  requires:['resident-model','audio-system','sound-asset-pipeline','subtitles-and-captions','localized-text-system'],
  setup:ctx=>install(ctx)
} satisfies Thing
