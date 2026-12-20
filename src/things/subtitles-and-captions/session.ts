import type {Cue} from '../audio-system/index.ts'
import type {Change,Key,TextService} from '../localized-text-system/index.ts'
import {ref} from '../localized-text-system/index.ts'
import {cueRecords} from '../localized-text-system/cues.ts'
import {freeze} from '../localized-text-system/catalogue.ts'
import {phrase,speaker} from './phrases.ts'
import {accepts,defaults,type Captions,type Description,type Entry,type Notice,type Preferences} from './index.ts'

const pair=(owner:string,key:string)=>JSON.stringify([owner,key])
const compare=(a:string,b:string)=>a<b?-1:a>b?1:0
type Voice={id:string,actor:string,cue:Cue,info:Description,entry?:Entry}
export type Row={entry:Entry,actor:string,owner:string,key:string,sequence:number,anonymous:string}
export const order=(a:Row,b:Row)=>a.entry.onset-b.entry.onset||compare(a.owner,b.owner)||compare(a.key,b.key)||a.sequence-b.sequence
export function session(text:TextService,saved:unknown,now:()=>number,checkpoint:()=>void){
  let prefs=accepts(saved)?Object.freeze({...saved}):defaults
  let serial=0,revision=0,pages=0,ready=false,stopped=false,busy=false
  const playing=new Map<string,Voice>(),high=new Map<string,number>(),records=cueRecords()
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
  function finish(v:Voice,hold:boolean){
    playing.delete(v.id)
    if(!v.info.exchange||!hold)forget(v.actor)
    const row=live.get(v.id)
    if(!row)return
    live.delete(v.id)
    records.accept({...v.cue,phase:'end'})
    row.entry=freeze({...row.entry,completed:now()})
    history.unshift(row)
    if(history.length>64)history.pop()
    if(!hold)cancelled.add(row.entry.token)
    emit('end',row.entry)
    cancelled.delete(row.entry.token)
  }
  const cancelled=new Set<number>()
  function label(v:Voice){
    return speaker(text,v.info,numbered.has(v.actor)?numbers.get(v.actor):undefined)
  }
  function rebuild(v:Voice){
    if(!prefs.speech)return
    const {id,cue,info,actor}=v,name=label(v)
    const prior=live.get(id)
    const spoken:Cue={...cue,bus:'speech',phase:prior?'update':'start'}
    const {original,fields}=info
    if(!records.accept(spoken,{name,original,fields}))return
    const wording=phrase(text,spoken,info,name,reason=>{
      faults.add((text.describe(cue.textKey as Key)?.id??'?')+' '+reason)
    })
    const direct=info.role==='player'||info.addressee==='player'||info.addressee==='public'
    const entry=freeze({token:prior?.entry.token??++serial,onset:prior?.entry.onset??now(),direct,name,...wording})
    if(prior&&JSON.stringify(prior.entry)===JSON.stringify(entry))return
    const {owner,key,sequence}=cue
    v.entry=entry
    live.set(id,{entry,actor,owner,key,sequence,anonymous:speaker(text,{role:info.role},numbered.has(actor)?numbers.get(actor):undefined)})
    emit(prior?'change':'start',entry)
  }
  function renumber(at?:number){
    const residents=[...playing.values()].filter(v=>!v.info.role||v.info.role==='resident')
    // Reconsider simultaneous admissions in stable source order. Earlier
    // exchange reservations survive a pause between phrases.
    const tied=residents.filter(v=>!v.entry||v.cue.time===at&&!v.info.exchange)
    tied.sort((a,b)=>compare(a.cue.owner,b.cue.owner)||compare(a.cue.key,b.cue.key)||a.cue.sequence-b.cue.sequence)
    for(const v of tied)if(!v.info.exchange)numbers.delete(v.actor)
    if(new Set(residents.map(v=>v.actor)).size>1)for(const v of residents)numbered.add(v.actor)
    const used=new Set(numbers.values())
    for(const {actor} of [...tied,...residents]){
      if(numbers.has(actor))continue
      let n=1
      while(used.has(n))n++
      numbers.set(actor,n);used.add(n)
    }
    for(const v of playing.values())rebuild(v)
  }
  function receive(cue:Cue,muted=false){
    const {owner,key,phase,sequence,time,gain}=cue,id=pair(owner,key)
    const info=leases.get(id)??{}
    if(cue.bus!=='speech'&&info.channel!=='speech')return
    if(!Number.isSafeInteger(sequence)||!Number.isFinite(time))return
    const current=playing.get(id),corrupt=!Number.isFinite(gain)||gain<0
    if(phase==='start'){
      if(sequence<=(high.get(id)??-1))return
      high.set(id,sequence)
      if(current)finish(current,false)
      if(corrupt)faults.add('gain')
      if(corrupt||!cue.active||!gain)return
      const actor=pair(owner,cue.speaker||key)
      playing.set(id,{id,actor,cue,info})
      if(info.exchange)reservations.get(info)?.add(actor)
      renumber(time)
    }else if(current&&current.cue.sequence===sequence&&time>=current.cue.time){
      if(phase==='end'||!cue.active||!gain||corrupt){
        if(corrupt&&phase!=='end')faults.add('gain')
        finish(current,phase==='end'&&!muted)
      }else current.cue=cue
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
      if(before.speech!==prefs.speech){
        if(!prefs.speech){
          for(const voice of playing.values())voice.entry=undefined
          live.clear();history.length=0;records.clear();numbers.clear();numbered.clear()
          pages=0;emit('reset')
        }else renumber()
      }
      checkpoint()
      emit('change')
    })
    return 'changed'
  }
  function describe(d:Description){
    const copy={...d}
    try{copy.fields=structuredClone(d.fields)}catch{copy.fields=undefined}
    return copy
  }
  const service:Captions={
    read,configure,
    recent:()=>Object.freeze([...active().reverse(),...history].map(v=>v.entry)),
    subscribe(fn){
      if(!stopped)listeners.add(fn)
      return ()=>{listeners.delete(fn)}
    },
    settings:()=>({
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
      if(stopped||!owner.trim()||!key.trim()||leases.has(id)||playing.has(id))throw Error('Invalid speech registration')
      const info=describe(description)
      leases.set(id,info)
      high.delete(id)
      const owns=()=>!stopped&&leases.get(id)===info
      const actors=new Set<string>()
      reservations.set(info,actors)
      function current(sequence:number){
        const v=playing.get(id)
        if(owns()&&v?.cue.sequence===sequence)return v
      }
      return {
        update(sequence,patch){
          const v=current(sequence)
          if(!v)return false
          actors.add(v.actor)
          const next=describe({...info,...patch})
          transact(()=>{
            if(v!==current(sequence))return
            Object.assign(info,next)
            if('name' in patch){
              let disclosed:string|undefined
              try{disclosed=info.name?.()?.trim()}catch{disclosed=undefined}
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
            rebuild(v)
          })
          return true
        },
        interrupt(sequence){
          const v=current(sequence)
          if(!v)return false
          transact(()=>{if(v===current(sequence))finish(v,false)})
          return true
        },
        dispose(){
          transact(()=>{
            if(!owns())return
            const v=playing.get(id)
            if(v)finish(v,false)
            leases.delete(id)
            reservations.delete(info)
            for(const actor of actors)forget(actor)
            forget(pair(owner,key))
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
    refresh(){transact(()=>{for(const v of playing.values())rebuild(v)})},
    layout(n:number){transact(()=>{pages=n;emit('layout')})},
    suspend(){transact(()=>{
      for(const v of playing.values())finish(v,false)
      numbers.clear();numbered.clear();pages=0;emit('reset')
    })},
    stop(){
      stopped=true;ready=false;pages=0
      queue.length=history.length=0
      for(const group of [playing,live,high,leases,reservations,numbers,numbered,listeners,records,faults])group.clear()
    }
  }
}
export type Session=ReturnType<typeof session>
