import type {AudioService,Instrument,Point} from '../audio-system/index.ts'
import {item} from './index.ts'

export function voice(audio:AudioService,id:string,position:()=>Point){
  let tones:number[]=[],length=0,percussive=false
  const instrument:Instrument=(ctx,input,time)=>{
    const nodes=tones.map(hz=>{
      const osc=ctx.createOscillator(),gain=ctx.createGain()
      osc.type=percussive?'triangle':'sine'
      osc.frequency.setValueAtTime(hz,time)
      if(percussive)osc.frequency.exponentialRampToValueAtTime(hz*.48,time+length)
      gain.gain.setValueAtTime(0,time)
      gain.gain.linearRampToValueAtTime(.12/tones.length,time+.003)
      gain.gain.exponentialRampToValueAtTime(.0001,time+length)
      osc.connect(gain);gain.connect(input)
      osc.start(time);osc.stop(time+length)
      const ended=new Promise<void>(resolve=>{osc.onended=()=>{osc.disconnect();gain.disconnect();resolve()}})
      return {osc,ended}
    })
    return {stop(){for(const {osc} of nodes)osc.stop()},ended:Promise.all(nodes.map(n=>n.ended)).then(()=>{})}
  }
  const sound=audio.register(item,id,{asset:{instrument},bus:'effects',gain:1,r:1,R:16,point:position()})
  return {dispose:sound.dispose,cue(effect:string,pitches:number[],duration:number){
    percussive=!pitches.length
    tones=percussive?[effect==='bell-tab'?1720:effect==='catch'?540:effect==='feed'?135:320]:pitches
    length=duration/1000
    const attack=performance.now()
    sound.move(position());sound.start({valid:()=>performance.now()-attack<75})
  }}
}
