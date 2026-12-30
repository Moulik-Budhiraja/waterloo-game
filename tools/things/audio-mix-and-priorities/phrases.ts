import {fixture} from './fixture.ts'
import type {TextService} from '../../../src/things/localized-text-system/index.ts'
import type {Spoken} from '../../../src/things/audio-system/index.ts'
import type {Description} from '../../../src/things/subtitles-and-captions/index.ts'
import {observeAudio} from '../../../src/things/subtitles-and-captions/thing.ts'
import {session} from '../../../src/things/subtitles-and-captions/session.ts'
import {Variations} from '../../../src/things/sound-asset-pipeline/variations.ts'

const textKey='subtitles-and-captions.speech.arrival',language='en-CA'
function check(value:unknown,name:string){if(!value)throw Error('Speech: '+name)}
export function phrases(text:TextService,seek:boolean){
  const f=fixture(text),{source,mix,audio,now,at}=f
  const state=session(text,undefined,()=>now()*1000,()=>{})
  const captions=state.service,off=observeAudio(audio,state)
  state.start()
  let origin=0,revision=0,notify:(()=>void)|undefined
  const programme=()=>now()-origin
  const description:Description={programme,channel:'speech',language,addressee:'player',
    segments:[{textKey,language,id:'one',onset:.1,end:1}]}
  const spoken:Spoken={
    subscribe(fn){notify=fn;return ()=>{notify=undefined}},
    read(){
      const t=programme(),active=t>=.1&&t<1
      return {active,revision,occurrence:revision===2?2:1,phrase:active?'one':undefined,
        next:t<.1?origin+.1:t<1?origin+1:undefined}
    }
  }
  const owner='speech-test',key='take',lease=captions.attach(owner,key,description)
  const takes=new Variations(),occurrence={owner,key},set={id:'test',revision:1,
    ready:['a','b','c','d'].map(id=>({id})),missing:[]}
  let commits=0,mouth=false
  const trace=audio.observe(q=>{
    if(takes.observe(q))commits++
    if(q.owner===owner&&q.key===key&&q.phase==='end')mouth=false
  })
  const voice=source(key,{bus:'speech',speaker:'probe',language,mix:{address:description.addressee,spoken,occurrence:'take'},
    asset:{instrument:()=>{
      if(!takes.select(set,owner,occurrence))throw Error('Selection')
      return {stop(){},ended:new Promise<void>(()=>{})}
    }}},owner)
  const samples=[]
  const duck=()=>audio.levels().buses.radio.duck
  try{
    voice.start({programme})
    const sequence=audio.activeCues()[0].sequence
    function sample(frame:number,position?:number){
      at(frame/48000)
      if(position!==undefined){
        origin=now()-position
        check(lease.seek(sequence,++revision),'seek')
        notify?.()
      }
      state.tick()
      const current=lease.current(sequence)
      mouth=!!current
      return {frame,position:programme(),occurrence:current?.occurrence??0,duck:duck(),commits}
    }
    samples.push(sample(4799),sample(4800))
    const old=lease.current(sequence)
    captions.configure({speech:false});check(duck()===.25,'display off')
    captions.configure({speech:true})
    if(!seek){
      samples.push(sample(47999),sample(48000),sample(53760))
      return {samples}
    }
    samples.push(sample(24000,1.5),sample(29760),sample(33600,.25))
    at(.8)
    check(!lease.interrupt(sequence,'stale',old)&&lease.current(sequence)?.occurrence===2,'old occurrence')
    at(.9)
    const hazards=Array.from({length:48},(_,i)=>source(String(i),{mix:{role:'danger'}}))
    audio.batchLevels(()=>{for(const h of hazards)h.start({expires:1})})
    const ends=f.events.filter(q=>q.key===key&&q.phase==='end')
    check(!mouth&&!lease.current(sequence)&&!captions.read().active.length&&!notify&&!voice.requested,'steal')
    check(ends.length===1&&ends[0].interrupted&&commits===1,'one interrupted end')
    voice.dispose();lease.dispose()
    at(.92);check(audio.stats().sounding===48,'hazards')
    at(1);audio.batchLevels(()=>{for(const h of hazards)h.dispose()})
    at(1.02);check(!audio.stats().sounding&&!voice.requested,'no shot continuation')
    const offsets:number[]=[],sequences:number[]=[]
    const phoneTime=()=>now()-1.2
    function phone(point:boolean){
      const info:Description={...description,role:'phone',programme:phoneTime,
        segments:[{id:'turn',textKey,language,onset:0,end:.6}]}
      const l=captions.attach(owner,'call',info)
      const h=source('call',{bus:'speech',language,gain:.8,point:point?audio.pose.ear:undefined,
        mix:{address:info.addressee,occurrence:'call',spoken:{subscribe:()=>()=>{},read:()=>({
          phrase:'turn',active:phoneTime()<.6,occurrence:1,revision:0,next:1.8})}},
        asset:{instrument:(_ctx,_input,_time,offset)=>{
          offsets.push(offset)
          return {stop(){},ended:new Promise<void>(()=>{})}
        }}},owner)
      h.start({programme:phoneTime})
      const seq=audio.activeCues()[0].sequence
      sequences.push(seq)
      check(l.current(seq)&&duck()===.25&&captions.read().active.length===1,'phone turn')
      return ()=>{l.interrupt(seq,'route',l.current(seq));h.stop();l.dispose();h.dispose()}
    }
    at(1.2);mix.sample({indoors:true,call:true,car:false,underwater:false,menu:false,paused:false})
    const ear=phone(false)
    at(1.4);ear()
    const speaker=phone(true)
    at(1.6);speaker();mix.sample({indoors:true,call:false,car:false,underwater:false,menu:false,paused:false})
    at(1.72);at(1.74)
    check(duck()===1&&!captions.read().active.length,'phone drop')
    const broadcast=captions.attach(owner,'receiver',{channel:'speech',role:'radio',language})
    const radio=source('receiver',{bus:'radio',gain:.75,language,textKey,mix:{role:'programme'}},owner)
    mix.configure({radio:{percent:50,muted:false}});radio.start()
    const channel=captions.read().active[0]?.channel,gain=audio.activeCues()[0]?.gain
    check(channel==='speech'&&gain===.1875&&duck()===1,'broadcast')
    radio.dispose();broadcast.dispose()
    return {samples,commits,ends:ends.length,mouth,offsets,sequences,channel,gain}
  }finally{off();trace();state.stop();f.stop()}
}

export function exclusions(text:TextService){
  return ['public','other','zero','pending','declined','broadcast'].map(kind=>{
    const f=fixture(text)
    try{
      const h=f.source(kind,{bus:kind==='broadcast'?'radio':'speech',gain:kind==='zero'?0:1,
        mix:{address:kind==='public'||kind==='other'?kind:'player'}})
      if(kind==='declined'||kind==='pending'){
        h.start({delay:1})
        if(kind==='declined'){h.stop();f.at(1)}
        else f.at(.5)
      }else h.start()
      const {pending,sounding}=f.audio.stats()
      check(pending===+(kind==='pending'),'pending '+kind)
      check(sounding===+['public','other','broadcast'].includes(kind),'audible '+kind)
      const duck=f.audio.levels().buses.radio.duck
      check(duck===1&&f.mix.read().crowd===1,'negative control '+kind)
      return {kind,pending,sounding,duck}
    }finally{f.stop()}
  })
}
