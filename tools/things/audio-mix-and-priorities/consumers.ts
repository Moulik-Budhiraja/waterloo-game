import type {Handle} from '../../../src/things/audio-system/index.ts'
import {factsOf} from '../../../src/things/audio-mix-and-priorities/index.ts'
import type {TextService} from '../../../src/things/localized-text-system/index.ts'
import {fixture} from './fixture.ts'

export function consumers(text:TextService){
  const f=fixture(text),{mix,audio,source,at}=f
  const rows=[],notices:number[]=[]
  let inserts=0,receiver:Handle|undefined
  const off=mix.subscribe(s=>notices.push(s.receivers.length))
  function radio(){
    receiver=source('tuned',{bus:'radio',mix:{role:'programme'}},'radio-broadcast-system')
    receiver.start({loop:true,programme:f.now})
    return ()=>receiver!.dispose()
  }
  function unity(){
    return (_c:BaseAudioContext,input:AudioNode,output:AudioNode)=>{
      input.connect(output)
      inserts++
      return ()=>{inserts--}
    }
  }
  const adapters=[
    radio,
    ()=>mix.water('underwater-and-swimming-audio',()=>audio.pose.ear.y+.1),
    ()=>{
      mix.sample(factsOf(2))
      const score=source('music',{bus:'music'},'dynamic-score')
      score.start({loop:true})
      const listener=mix.subscribe(s=>{
        if(s.flags.car)score.setGain(s.receivers.length?.4:1)
      })
      const release=radio()
      return ()=>{listener();release();score.dispose();mix.sample(factsOf(0))}
    },
    ()=>{
      const remove=mix.insert('audio-accessibility-options','accessibility',unity())
      mix.settings().rows.find(r=>r.key==='effects')!.toggle()
      return ()=>{mix.reset();remove()}
    },
    ()=>mix.cabin('vehicle-interior-perspective',()=>'passenger-seat'),
    ()=>mix.insert('hearing-stun-effects','world',unity())
  ]
  const listener=audio.pose
  try{
    for(const [second,bind] of adapters.entries()){
      at(second)
      const remove=bind(),s=mix.read()
      rows.push({second,mask:s.mask,levels:Object.values(s.factors.buses).map(b=>b.user*b.policy*b.duck),
        receivers:s.receivers,score:audio.activeCues().find(q=>q.bus==='music')?.gain,inserts})
      at(second+.5);remove();at(second+.52)
      if(mix.read().mask||mix.read().receivers.length||audio.stats().handles||inserts||audio.pose!==listener||
        audio.stats().releasing||f.pending())throw Error('Consumer leaked at '+second)
    }
    return {rows,notices}
  }finally{off();f.stop()}
}
