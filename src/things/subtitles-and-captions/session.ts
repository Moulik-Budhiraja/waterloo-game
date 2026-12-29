import type {Cue} from '../audio-system/index.ts'
import type {Change,Key,TextService,Resolution} from '../localized-text-system/index.ts'
import {ref} from '../localized-text-system/index.ts'
import {cueRecords} from '../localized-text-system/cues.ts'
import {freeze} from '../localized-text-system/catalogue.ts'
import {phrase,speaker} from './phrases.ts'
import {sector,direction,type Projection} from './direction.ts'
import {danger,effectCue,sound} from './sounds.ts'
import {at,timeline} from './programme.ts'
import type {Occurrence,Segment} from './index.ts'
import {accepts,defaults,type Captions,type Description,type Entry,type Notice,type Preferences,type Signal} from './index.ts'

const pair=(owner:string,key:string)=>JSON.stringify([owner,key])
const compare=(a:string,b:string)=>a<b?-1:a>b?1:0
const invalidFields=Symbol()
type Info=Description & {[invalidFields]?:boolean}
type Programme={
  cue:Cue,info:Description,segment?:Segment,seconds?:number,revision:number,occurrence:number
}
type Voice={occurrence?:Occurrence,id:string,actor:string,cue:Cue,info:Info,started:number,fresh:boolean,group:Group}
type Group={id:string,speech:boolean,parts:Set<Voice>,signal?:Signal}
export type Row={entry:Entry,inner?:Resolution,actor:string,owner:string,key:string,sequence:number,anonymous:string,segment?:string}
export const order=(a:Row,b:Row)=>a.entry.onset-b.entry.onset||compare(a.owner,b.owner)||compare(a.key,b.key)||a.sequence-b.sequence||compare(a.segment??'',b.segment??'')
export function session(text:TextService,saved:unknown,now:()=>number,checkpoint:()=>void,visible:Projection=()=>false){
  let prefs=accepts(saved)?Object.freeze({...saved}):defaults
  let serial=0,signalId=0,revision=0,pages=0,ready=false,stopped=false,busy=false,away=false
  const playing=new Map<string,Voice>(),high=new Map<string,number>(),records=cueRecords()
  const groups=new Map<string,Group>(),signals=new Set<(event:Signal)=>void>()
  const programmes=new Map<string,Programme>()
  const leases=new Map<string,Description>(),live=new Map<string,Row>(),history:Row[]=[]
  const reservations=new Map<Description,Set<string>>()
  const numbers=new Map<string,number>(),numbered=new Set<string>(),faults=new Set<string>()
  const listeners=new Set<(event:Notice)=>void>(),queue:(()=>void)[]=[]
  const active=()=>[...live.values()].sort(order)
  const read=()=>freeze({...prefs,ready,revision,active:active().map(v=>v.entry),pages})
  function transact(fn:()=>void){
    if(stopped)return
    queue.push(fn)
    if(busy)return
    busy=true
    try{while(queue.length&&!stopped)queue.shift()!()}finally{busy=false}
  }
  function emit(type:Notice['type'],entry?:Entry){
    revision++
    const event=freeze({type,entry,snapshot:read()})
    for(const fn of [...listeners])try{fn(event)}catch{listeners.delete(fn)}
  }
  function forget(actor:string){
    if([...playing.values()].some(v=>v.actor===actor))return
    numbers.delete(actor);numbered.delete(actor)
  }
  function leader(group:Group){
    if(group.parts.size===1)return group.parts.values().next().value!
    return [...group.parts].sort((a,b)=>b.cue.gain-a.cue.gain||a.started-b.started||compare(a.cue.key,b.cue.key))[0]
  }
  function signal(group:Group,v:Voice,time:number,end=false){
    const {right,forward,elevation,gain}=v.cue,previous=group.signal
    const category=group.speech?'shout':v.info.category??'other'
    if(group.speech&&v.info.category!=='shout')end=true
    if(end&&!previous)return
    const index=!end&&v.cue.position?sector(v.cue):undefined
    if(!end&&previous&&previous.sector===index&&previous.right===right&&previous.forward===forward&&previous.elevation===elevation&&
      previous.gain===gain&&previous.category===category)return
    const event:Signal=Object.freeze({phase:end?'end':previous?'update':'start',category,
      token:previous?.token??++signalId,right,forward,elevation,gain:end?0:gain,time,
      sector:index})
    group.signal=end?undefined:event
    for(const fn of [...signals])try{fn(event)}catch{signals.delete(fn)}
  }
  const cancelled=new Set<number>()
  function finish(v:Voice,hold:boolean,time=v.cue.time){
    playing.delete(v.id)
    const {group}=v
    group.parts.delete(v)
    if(group.speech&&(!v.info.exchange||!hold))forget(v.actor)
    if(group.parts.size){update(group,time);return}
    groups.delete(group.id)
    signal(group,v,time,true)
    const row=live.get(group.id)
    if(!row)return
    live.delete(group.id)
    records.accept({...v.cue,key:group.speech?v.cue.key:group.id,sequence:row.sequence,phase:'end'})
    const runs=group.speech?row.entry.runs:sound(text,effectCue(v.cue,v.info),{...v.info,closingSpeed:undefined},undefined,()=>{}).runs
    row.entry=freeze({...row.entry,runs,completed:now(),sector:undefined,direction:undefined})
    history.unshift(row)
    if(history.length>64)history.pop()
    if(!hold)cancelled.add(row.entry.token)
    emit('end',row.entry)
    cancelled.delete(row.entry.token)
  }
  function bearing(v:Voice){
    const p=v.cue.position
    if(!p||v.info.role==='player'||![p.x,p.y,p.z].every(Number.isFinite)||visible(p))return
    return sector(v.cue)
  }
  function rebuild(v:Voice){
    const {group,info,actor}=v,{id,speech}=group
    if(!(speech?prefs.speech:prefs.sounds))return
    const prior=live.get(id),index=bearing(v)
    const word=index===undefined?undefined:direction(text,index)
    const name=speech?speaker(text,info,numbered.has(actor)?numbers.get(actor):undefined):''
    const cue:Cue=speech?{...v.cue,bus:'speech'}:effectCue(v.cue,info)
    const known=text.describe(cue.textKey as Key)?.id??'?'
    // A failed copy must take the same emergency path as bad typed fields,
    // even on a fieldless key. Keep any usable original and safe name.
    if(info[invalidFields])delete cue.textKey
    // Chime parts have separate mixer identities. Keep the text adapter tied
    // to the event's first admission, even if a different part becomes louder.
    const {original,fields}=info
    if(!records.accept({...cue,key:speech?cue.key:id,sequence:prior?.sequence??cue.sequence,phase:prior?'update':'start'},{name,original,fields}))return
    const fault=(reason:string)=>faults.add(known+' '+(info[invalidFields]?'arguments':reason))
    const {inner,...wording}=speech?phrase(text,cue,info,name,fault):{inner:undefined,...sound(text,cue,info,word,fault)}
    const direct=speech&&(info.role==='player'||info.addressee==='player'||info.addressee==='public')
    const urgent=!speech&&[...group.parts].some(p=>danger(p.info))
    const entry:Entry=freeze({token:prior?.entry.token??++serial,onset:prior?.entry.onset??now(),direct,name,
      channel:speech?'speech':'sound',urgent,sector:index,direction:word,...wording})
    if(prior&&JSON.stringify(prior.entry)===JSON.stringify(entry))return
    const {owner,key,sequence}=cue
    const anonymous=speech?speaker(text,{role:info.role},numbered.has(actor)?numbers.get(actor):undefined):''
    live.set(id,prior?{...prior,entry,inner,anonymous}:
      {entry,inner,actor,owner,key,sequence,anonymous,segment:v.occurrence?.id})
    emit(prior?'change':'start',entry)
  }
  function update(group:Group,time:number,force=true){
    const v=leader(group)
    signal(group,v,time)
    if(force||live.get(group.id)?.entry.sector!==bearing(v))rebuild(v)
  }
  function renumber(at?:number){
    const voices=[...playing.values()].filter(v=>v.group.speech)
    const residents=voices.filter(v=>!v.info.role||v.info.role==='resident')
    // Only first admissions at this onset compete. Later lines keep their exchange number.
    const tied=residents.filter(v=>!numbers.has(v.actor)||v.fresh&&v.started===at)
    tied.sort((a,b)=>compare(a.cue.owner,b.cue.owner)||compare(a.cue.key,b.cue.key)||a.cue.sequence-b.cue.sequence)
    for(const v of tied)numbers.delete(v.actor)
    if(new Set(residents.map(v=>v.actor)).size>1)for(const v of residents)numbered.add(v.actor)
    const used=new Set(numbers.values())
    for(const {actor} of [...tied,...residents]){
      if(numbers.has(actor))continue
      let n=1
      while(used.has(n))n++
      numbers.set(actor,n);used.add(n)
    }
    for(const v of voices)rebuild(v)
  }
  function begin(cue:Cue,info:Description,speech:boolean,occurrence?:Occurrence){
    const {owner,key,time}=cue,id=pair(owner,key)
    const event=!speech&&typeof info.eventId==='string'&&info.eventId.trim()?JSON.stringify([owner,'event',info.eventId]):id
    const group:Group=groups.get(event)??{id:event,speech,parts:new Set()}
    const actor=speech?pair(owner,cue.speaker||key):event
    const fresh=!info.exchange||!numbers.has(actor)
    const v={id,actor,cue,info,started:time,fresh,group,occurrence}
    playing.set(id,v);groups.set(event,group);group.parts.add(v)
    if(speech){
      if(info.exchange)reservations.get(leases.get(id)??info)?.add(actor)
      signal(group,v,time)
      renumber(time)
    }else update(group,time)
  }
  // Mixer updates only carry changed gain/pose. Sample the instrument clock
  // even for a stationary receiver. Never interpolate from wall time.
  function sample(id:string,parent:Programme,seek=false){
    const {info,cue}=parent
    let seconds=NaN
    try{seconds=info.programme!()}catch{/* Remove an obsolete line on clock failure. */}
    const valid=Number.isFinite(seconds)&&seconds>=0
    if(!valid)faults.add('programme')
    const next=valid?at(info.segments!,seconds):undefined
    const jump=seek||!valid||parent.seconds!==undefined&&seconds<parent.seconds
    parent.seconds=seconds
    if(!jump&&next===parent.segment)return
    const old=playing.get(id)
    if(old)finish(old,!jump&&!next,cue.time)
    parent.segment=next
    if(!next)return
    const {textKey,original,language,fields}=next
    const occurrence=Object.freeze({id:next.id,occurrence:++parent.occurrence})
    begin({...cue,textKey},describe({...info,original,language:language??info.language,fields}),true,occurrence)
  }
  function receive(cue:Cue,muted=false){
    const {owner,key,phase,sequence,time,gain}=cue,id=pair(owner,key)
    if(!Number.isSafeInteger(sequence)||!Number.isFinite(time))return
    const parent=programmes.get(id),current=playing.get(id),source=parent?.cue??current?.cue
    const corrupt=!Number.isFinite(gain)||gain<0
    if(phase==='start'){
      const info=leases.get(id)??(owner==='legacy'&&cue.kind==='bell'?{category:'bell' as const}:{})
      const speech=cue.bus==='speech'||info.channel==='speech'||!!info.segments
      if(!speech&&!info.category&&info.channel!=='sound'&&text.describe(cue.textKey as Key)?.channel!=='sound')return
      if(sequence<=(high.get(id)??-1))return
      if(leases.has(id)||owner!=='legacy')high.set(id,sequence)
      programmes.delete(id)
      if(current)finish(current,false,time)
      if(corrupt)faults.add('gain')
      if(away||corrupt||!cue.active||!gain)return
      if(!info.segments)return begin(cue,info,speech)
      const track={info,cue,revision:0,occurrence:0}
      programmes.set(id,track)
      sample(id,track)
    }else if(source&&source.sequence===sequence&&time>=source.time){
      if(phase==='end'||!cue.active||!gain||corrupt){
        if(corrupt&&phase!=='end')faults.add('gain')
        programmes.delete(id)
        if(current)finish(current,phase==='end'&&!muted,time)
      }else if(parent){
        parent.cue=cue
        if(current){
          const {textKey}=current.cue
          current.cue={...cue,textKey}
          update(current.group,time,false)
        }
        sample(id,parent)
      }else if(current){
        current.cue=cue
        update(current.group,time,current.group.parts.size>1)
      }
    }
  }
  function configure(patch:Partial<Preferences>):Change{
    if(stopped||!patch||typeof patch!=='object'||Object.getPrototypeOf(patch)!==Object.prototype||
      !accepts({...prefs,...patch}))return 'rejected'
    const update={...patch}
    if(!busy&&Object.entries(update).every(([k,v])=>prefs[k as keyof Preferences]===v))return 'unchanged'
    transact(()=>{
      const before=prefs
      prefs=Object.freeze({...prefs,...update})
      if(before.sounds===prefs.sounds&&before.speech===prefs.speech)return
      const enabled=(row:Row)=>row.entry.channel==='speech'?prefs.speech:prefs.sounds
      for(const [id,row] of live)if(!enabled(row)){
        live.delete(id)
        records.accept({...leader(groups.get(id)!).cue,key:row.entry.channel==='speech'?row.key:id,sequence:row.sequence,phase:'end'})
      }
      for(let i=history.length-1;i>=0;i--)if(!enabled(history[i]))history.splice(i,1)
      if(!prefs.speech){numbers.clear();numbered.clear()}
      if(prefs.speech&&!before.speech)renumber()
      if(prefs.sounds&&!before.sounds)for(const g of groups.values())if(!g.speech)rebuild(leader(g))
      checkpoint()
      emit('change')
    })
    return 'changed'
  }
  function describe(d:Info,patch?:Partial<Description>){
    const copy:Info={...d,...patch}
    if(patch&&'fields' in patch)copy[invalidFields]=false
    if(typeof copy.original!=='string')copy.original=undefined
    try{copy.fields=structuredClone(copy.fields)}catch{
      copy.fields=undefined
      copy[invalidFields]=true
    }
    return copy
  }
  const service:Captions={
    read,configure,
    recent:()=>Object.freeze([...active().reverse(),...history].map(v=>v.entry)),
    subscribe(fn){
      if(!stopped)listeners.add(fn)
      return ()=>{listeners.delete(fn)}
    },
    subscribeSignals(fn){
      if(!stopped)signals.add(fn)
      return ()=>{signals.delete(fn)}
    },
    settings:()=>({
      sounds:prefs.sounds,soundTitle:text.resolve(ref('subtitles-and-captions.menu.sounds')).text,
      toggleSounds:()=>configure({sounds:!prefs.sounds}),
      speech:prefs.speech,subtitle:text.read().subtitle,
      title:text.resolve(ref('subtitles-and-captions.menu.speech')).text,
      size:text.resolve(ref('subtitles-and-captions.menu.size')).text,
      recent:text.resolve(ref('subtitles-and-captions.menu.recent')).text,
      toggle:()=>configure({speech:!prefs.speech}),
      reset(){if(!stopped){configure(defaults);text.configure({subtitle:1})}},
      resize:subtitle=>stopped?'rejected':text.configure({subtitle})
    }),
    attach(owner,key,description){
      const id=pair(owner,key)
      if(stopped||!owner.trim()||!key.trim()||leases.has(id)||playing.has(id))throw Error('Invalid caption registration')
      const info=describe(description)
      const track=timeline(info)
      if(track)info.segments=track.ordered
      leases.set(id,info)
      high.delete(id)
      const owns=()=>!stopped&&leases.get(id)===info
      const actors=new Set<string>()
      reservations.set(info,actors)
      function matches(v:Voice,expected?:Occurrence){
        return v.occurrence?.id===expected?.id&&v.occurrence?.occurrence===expected?.occurrence
      }
      function current(sequence:number){
        const v=playing.get(id)
        if(owns()&&v?.cue.sequence===sequence)return v
      }
      return {
        current:sequence=>current(sequence)?.occurrence,
        seek(sequence,revision){
          const parent=programmes.get(id)
          if(!owns()||parent?.cue.sequence!==sequence||!Number.isSafeInteger(revision)||revision<=parent.revision)return false
          transact(()=>{
            if(!owns()||parent!==programmes.get(id)||revision<=parent.revision)return
            parent.revision=revision
            sample(id,parent,true)
          })
          return true
        },
        update(sequence,patch,expected){
          const v=current(sequence)
          if(!v||!matches(v,expected)||'segments' in patch||'programme' in patch||'eventId' in patch&&patch.eventId!==info.eventId||'channel' in patch&&patch.channel!==info.channel)return false
          actors.add(v.actor)
          const next=describe(v.info,patch)
          transact(()=>{
            if(v!==current(sequence))return
            Object.assign(v.info,next)
            if(v.group.speech&&'name' in patch){
              let disclosed:string|undefined
              try{disclosed=v.info.name?.()?.trim()}catch{disclosed=undefined}
              for(const row of history){
                if(row.actor!==v.actor)continue
                const {anonymous}=row
                if(row.entry.name!==disclosed&&row.entry.name!==anonymous){
                  const runs=[{...row.entry.runs[0],text:anonymous},...row.entry.runs.slice(1)]
                  row.entry=freeze({...row.entry,name:anonymous,runs})
                  emit('change',row.entry)
                }
              }
            }
            update(v.group,v.cue.time)
          })
          return true
        },
        interrupt(sequence,_reason,expected){
          const v=current(sequence)
          if(!v||!matches(v,expected))return false
          transact(()=>{if(v===current(sequence))finish(v,false)})
          return true
        },
        dispose(){
          transact(()=>{
            if(!owns())return
            const v=playing.get(id)
            if(v)finish(v,false)
            programmes.delete(id)
            leases.delete(id)
            // Numbered shots are synchronous and never reuse their registration.
            // Reusable keys keep their watermark until a new lease is attached.
            if(owner==='legacy')high.delete(id)
            reservations.delete(info)
            for(const actor of actors){
              // The next mixer start can precede its first spoken phrase. Pass the
              // existing reservation to that lease without admitting a voice yet.
              const next=numbers.has(actor)&&[...programmes.values()].find(p=>
                p.info.exchange===info.exchange&&p.seconds!==undefined&&p.seconds>=0&&
                p.info.segments?.[0]&&p.seconds<p.info.segments[0].onset&&pair(p.cue.owner,p.cue.speaker||p.cue.key)===actor)
              if(next)reservations.get(next.info)!.add(actor)
              else forget(actor)
            }
            if(!actors.has(id))forget(id)
          })
        }
      }
    }
  }
  return {
    service,active,history,cancelled,faults,
    save:()=>({...prefs}),
    start(){transact(()=>{ready=true;emit('reset')})},
    receive(cue:Cue,muted=false){
      const copy={...cue,position:cue.position&&{...cue.position}}
      transact(()=>receive(copy,muted))
    },
    tick(){
      if(programmes.size)transact(()=>{for(const [id,parent] of programmes)sample(id,parent)})
    },
    refresh(){transact(()=>{for(const group of groups.values())rebuild(leader(group))})},
    reproject(){transact(()=>{
      for(const group of groups.values()){
        const v=leader(group),row=live.get(group.id)
        if(row&&row.entry.sector!==bearing(v))rebuild(v)
      }
    })},
    travel(value:boolean){
      away=value
      if(value)this.suspend()
    },
    layout(n:number){transact(()=>{pages=n;emit('layout')})},
    suspend(){transact(()=>{
      programmes.clear()
      for(const v of playing.values())finish(v,false)
      numbers.clear();numbered.clear();pages=0;emit('reset')
    })},
    stop(){
      stopped=true;ready=false;pages=0
      queue.length=history.length=0
      for(const group of [playing,programmes,groups,signals,live,high,leases,reservations,numbers,numbered,listeners,records,faults])group.clear()
    }
  }
}
export type Session=ReturnType<typeof session>
