import type {AudioService,Handle,Point} from '../audio-system/index.ts'
import type {Captions,Lease} from '../subtitles-and-captions/index.ts'
import {multiplier,type Sample} from './model.ts'
import {horns,play,score,tier,type Signal,type SoundName} from './events.ts'

type Voice={closing:number,id:string,key:string,kind:SoundName,handle:Handle,description?:Lease,sequence?:number,live?:ReturnType<typeof play>}
type State={warning?:number,time:number,generation:number,lit?:boolean,due?:number,horn?:{start:number,double:boolean,end:number,danger:boolean,beat:number,claimed?:boolean,voice?:Voice}}
type Notice={id:string,phase:'committed'|'started'|'changed'|'ended',pose:Point,occurrence:string,gain:number,reason:string,sequence?:number}
const owner='vehicle-audio'
export function signals(audio:AudioService,captions:Captions|undefined,isolated:boolean,clock:()=>number,emit:(e:Notice)=>void){
  const states=new Map<string,State>(),voices=new Map<string,Voice>()
  type Override=(event:{receipt:string,point:Point,closing:number,time:number,duration?:number})=>boolean
  const overrides=new Map<string,Override>()
  function crew(id:string,provider:Override){
    if(overrides.has(id))throw Error('Crew already assigned')
    overrides.set(id,provider)
    return ()=>{if(overrides.get(id)===provider)overrides.delete(id)}
  }
  function front(s:Sample){
    return s.bumper??{x:s.point.x-s.halfLength*Math.sin(s.yaw),y:s.point.y+.5,z:s.point.z-s.halfLength*Math.cos(s.yaw)}
  }
  const history=new Set<string>()
  let serial=0
  const unwatch=audio.observe(e=>{
    if(e.owner!==owner)return
    const v=voices.get(e.key)
    if(!v)return
    v.sequence=e.active?e.sequence:undefined
    emit({id:v.id,phase:e.phase==='start'?'started':e.phase==='end'?'ended':'changed',pose:e.position??audio.pose.ear,
      occurrence:e.key,gain:e.gain,reason:v.kind,sequence:e.sequence})
    if(!e.active&&v.kind!=='horn')queueMicrotask(()=>drop(v))
  })
  function drop(v?:Voice){
    if(!v||voices.get(v.key)!==v)return
    v.handle.dispose();v.description?.dispose();voices.delete(v.key)
  }
  function sweep(){for(const v of voices.values())if(!v.handle.requested)drop(v)}
  function start(s:Pick<Sample,'id'|'generation'|'occupied'|'closing'|'horn'|'time'>,kind:SoundName,point:Point,danger=false,receipt?:string){
    const {id,generation,occupied}=s,key=JSON.stringify([id,generation,kind,receipt??++serial])
    const horn=kind==='horn',door=kind==='door'||kind==='slider',tick=kind==='lit'||kind==='dark'
    const glass=kind==='burst'||kind==='crack',dash=tick||kind==='belt',damage=!horn&&!door&&!dash
    const category=horn?'horn':door?'door':glass?'glass':dash?'other':'impact'
    const textKey=kind==='belt'?'vehicle-audio.sound.belt':undefined
    const role=danger?'danger':damage&&occupied?'addressed':occupied?'player':door?'ordinary':'environment'
    const priority={danger:40,addressed:30,player:25,ordinary:10,environment:15}[role]
    const notes=score(kind,s.horn),gain=notes.gain*(horn?multiplier(states.get(id)?.warning):1)
    const handle=audio.register(owner,key,{bus:'vehicles',kind,point,textKey,r:dash?2:4.2,R:dash?32:door?41:64,
      send:isolated||dash?0:1,priority,mix:{role},gain,asset:{instrument:(c,input,t,offset)=>{
        try{return v.live=play(c,input,t,key,notes,v.closing,offset)}
        catch(error){console.warn('Vehicle sound unavailable',kind,error);throw error}
      }}})
    const v:Voice={id,key,kind,handle,closing:s.closing??0}
    voices.set(key,v)
    if(!tick)v.description=captions?.attach(owner,key,{channel:'sound',category,eventId:key,urgent:danger||glass,closingSpeed:v.closing})
    emit({id,phase:'committed',pose:point,occurrence:key,gain,reason:kind})
    if(!handle.start(horn?{loop:true,programme:()=>Math.max(0,(states.get(id)?.time??s.time)-s.time)}:
      {expires:clock()+.05,valid:()=>voices.get(key)===v}))drop(v)
    return v
  }
  function interrupt(travel=false){
    for(const u of states.values()){
      drop(u.horn?.voice)
      u.horn=undefined
    }
    if(travel)for(const v of voices.values())drop(v)
  }
  function remove(id:string){
    states.delete(id)
    for(const v of voices.values())if(v.id===id&&['belt','lit','dark','horn'].includes(v.kind))drop(v)
  }
  function state(s:Sample){
    let u=states.get(s.id)
    if(!u||u.generation!==s.generation){remove(s.id);states.set(s.id,u={generation:s.generation,time:s.time})}
    return u
  }
  function command(s:Sample,u:State){
    const h=u.horn
    if(!h)return
    const t=s.time-h.start
    if(!s.authorized||!s.supply||!s.horn||!Object.hasOwn(horns,s.horn)||s.time>=h.end){
      drop(h.voice);u.horn=undefined;return
    }
    const beat=!h.double||t<.18?1:t<.32?0:2
    if(h.claimed)return
    const point=front(s)
    if(h.beat!==beat){
      drop(h.voice);h.beat=beat
      h.voice=beat?start(s,'horn',point,h.danger):undefined
    }else if(h.voice){
      const v=h.voice
      v.closing=s.closing??0;v.handle.move(point);v.handle.setGain(.32*multiplier(u.warning));v.live?.move(v.closing)
      if(v.sequence)v.description?.update(v.sequence,{closingSpeed:s.closing??0})
    }
  }
  function sample(s:Sample,warning?:number){
    if(!s.occupied&&!states.has(s.id))return
    const u=state(s),jump=s.time-u.time>1
    u.warning=warning
    u.time=s.time
    command(s,u)
    const lit=s.occupied&&s.supply?s.flasher:undefined
    if(lit!==undefined&&lit!==u.lit&&!jump)start(s,lit?'lit':'dark',audio.pose.ear)
    u.lit=lit
    const active=s.occupied&&s.ready&&(s.reminder??(Math.abs(s.speed)>=2&&s.belts?.some(b=>b.occupied&&b.monitored&&b.fastened===false)))
    if(!active)u.due=undefined
    else if(u.due===undefined||s.time+1e-9>=u.due){
      if(!jump)start(s,'belt',audio.pose.ear)
      u.due=(u.due??s.time)+1
      if(u.due<=s.time)u.due+=Math.floor(s.time-u.due)+1
    }
    for(const v of voices.values())if(v.id===s.id&&['belt','lit','dark'].includes(v.kind)){
      if(!s.occupied||v.kind==='belt'&&!active)drop(v)
      else v.handle.move(audio.pose.ear)
    }
  }
  function endEpisode(episode:string){
    history.delete(JSON.stringify(['impact',episode]))
  }
  function signal(e:Signal,s?:Sample|Pick<Sample,'occupied'>){
    const point=e.point??(s&&'point' in s?s.point:undefined)
    if(!point||![point.x,point.y,point.z,e.time].every(Number.isFinite)||!e.receipt)return 'invalid'
    if(e.kind==='impact'&&(!e.episode||!Number.isFinite(e.impulse)||e.impulse<=0)||
      e.kind==='pane'&&(!e.part||!Number.isSafeInteger(e.installation)||e.installation<0)||
      e.kind==='latch'&&!e.catch)return 'invalid'
    const current={occupied:s?.occupied,id:e.id,generation:e.generation,time:e.time}
    if(e.kind==='horn'||e.kind==='flasher'||e.kind==='restraint'){
      if(!s||!('id' in s))return 'stale'
      const u=state(s)
      if(e.kind==='horn'){
        if(e.edge==='up'||e.edge==='cancel'){drop(u.horn?.voice);u.horn=undefined}
        else if(!u.horn&&e.edge!=='repeat'){
          if(!s.authorized||!s.supply||!s.horn||!Object.hasOwn(horns,s.horn)||
            e.duration!==undefined&&(!Number.isFinite(e.duration)||e.duration<=0))return 'refused'
          const double=e.edge==='double'
          const override=overrides.get(s.id)
          let claimed=false
          if(override)try{
            claimed=override({receipt:e.receipt,time:e.time,duration:e.duration,point:{...front(s)},closing:s.closing??0})
          }catch{overrides.delete(s.id)}
          u.horn={claimed,start:e.time,end:e.time+(double?.5:e.duration??Infinity),double,danger:!!e.imminent,beat:0}
          command({...s,time:e.time},u)
        }
      }else{
        const patch=e.kind==='flasher'?{flasher:e.lit}:{reminder:e.active}
        sample({...s,...patch,time:e.time})
      }
      return 'accepted'
    }
    const token=JSON.stringify(e.kind==='impact'?['impact',e.episode]:e.kind==='pane'?
      [e.id,e.part,e.installation,e.burst]:[e.id,e.generation,e.catch,e.receipt])
    if(history.has(token))return 'duplicate'
    history.add(token)
    if(history.size>8192)history.delete(history.values().next().value!)
    const kind=e.kind==='impact'?tier(e):e.kind==='pane'?e.claimed?undefined:e.burst?'burst':'crack':e.heavy?'slider':'door'
    if(kind)start(current,kind,point,false,token)
    return 'accepted'
  }
  return {crew,sample,signal,remove,sweep,interrupt,endEpisode,dispose(){unwatch();for(const v of voices.values())drop(v);states.clear();overrides.clear();history.clear()}}
}
