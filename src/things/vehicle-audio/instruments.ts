import {glide,skidVoice,treadLoop,tyreVoice} from '../../sound.ts'
import {ramp} from '../audio-system/graph.ts'
import {createRolling} from '../ground-material-behaviour/rolling.ts'
import type {Phase,Targets} from './model.ts'

const sounds=createRolling({held:()=>false,wheels:()=>undefined}).sounds
export type Kind='motor'|'hum'|'skid'
export function instrument(c:BaseAudioContext,input:AudioNode,time:number,kind:Kind,phase:Phase,first:Targets){
  const clean:(()=>void)[]=[],controls:((q:Targets,t:number)=>void)[]=[]
  let finish!:()=>void
  const ended=new Promise<void>(resolve=>finish=resolve)
  function stop(){while(clean.length)clean.pop()!();finish()}
  const sum=c.createGain()
  sum.connect(input)
  clean.push(()=>sum.disconnect())
  // A partial keeps running at zero gain so a lift or gear change never
  // re-attacks the shaft. The seeded angle is shared by all shaft orders.
  function partial(angle:number,hz:(q:Targets)=>number,level:(q:Targets)=>number,slow=false){
    const node=c.createOscillator(),gain=c.createGain()
    const a=angle*2*Math.PI
    node.setPeriodicWave(c.createPeriodicWave([0,Math.sin(a)],[0,Math.cos(a)],{disableNormalization:true}))
    node.connect(gain).connect(sum)
    const pitch=ramp(node.frequency),amp=ramp(gain.gain)
    let last=0
    gain.gain.value=0
    node.frequency.value=hz(first)
    const spool=glide(gain.gain),spin=glide(node.frequency)
    controls.push((q,t)=>{
      const f=hz(q),v=f>.45*c.sampleRate?0:level(q)
      if(slow){
        const duration=!q.engine?.02:v>last?.18:.1
        spin.set(f,t,duration)
        spool.set(v,t,duration)
      }else{
        if(f>0)pitch(f,t)
        amp(v,t)
      }
      last=v
    })
    node.start(time)
    clean.push(()=>{node.stop();node.disconnect()})
  }
  // Follow the reciprocal of the mixer's linear gain, not a straight
  // line between reciprocals (which can spike when leaving standstill).
  let start=time,from=first[kind],target=from
  function set(q:Targets,t=c.currentTime){
    const next=q[kind],gain=sum.gain
    if(t===time)gain.setValueAtTime(1/target,t)
    if(next>0&&next!==target){
      from+=(target-from)*Math.min(1,(t-start)/.02)
      target=next;start=t
      gain.cancelScheduledValues(t)
      gain.setValueAtTime(1/from,t)
      if(target===from){for(const update of controls)update(q,t);return}
      // Geometric steps keep the relative error small even near silence.
      const count=Math.min(64,Math.max(2,Math.ceil(Math.abs(Math.log(target/from))*10)))
      for(let i=1;i<=count;i++){
        const level=from*(target/from)**(i/count)
        gain.linearRampToValueAtTime(1/level,t+.02*(level-from)/(target-from))
      }
    }
    for(const update of controls)update(q,t)
  }
  let release=()=>{}
  try{
    if(kind==='hum'){
      for(const n of [1,1.5])partial(n*phase.hum,q=>n*q.humHz,q=>q.hum/2)
    }else if(kind==='skid'){
      const level=c.createGain(),scale=ramp(level.gain)
      level.connect(sum)
      const skid=skidVoice(c,level,sounds,first.road.skid!,time)
      controls.push((q,t)=>{scale(q.b,t);if(q.road.skid)skid.set(q.road.skid,t)})
      release=()=>skid.end(c.currentTime)
      void skid.ended.then(finish)
      clean.push(()=>skid.stop())
    }else{
      const loop=treadLoop(c,c.createGain(),time,phase.noise)
      clean.push(()=>{loop.noise.stop();loop.volume.disconnect()})
      const tyres=tyreVoice(c,loop,sounds,phase.hash)
      clean.push(()=>tyres.close(c.currentTime))
      loop.volume.connect(sum)
      const rate=ramp(loop.noise.playbackRate),scale=ramp(loop.volume.gain)
      controls.push((q,t)=>{
        rate(q.rate,t)
        scale(q.road.gain||q.road.hiss||q.road.grit.rate?q.b:0,t)
        tyres.set(q.road,t)
      })
      ;[.5,1,2,3,5].forEach((n,i)=>partial(n*phase.shaft,q=>n*q.firing,q=>q.harmonics[i]))
      partial(phase.turbo,q=>q.turboHz,q=>q.turbo,true)
      partial(phase.whine,q=>q.whineHz,q=>q.whine)
      partial(2*phase.whine,q=>2*q.whineHz,q=>q.whine/4)
    }
    set(first,time)
    return {set,release,stop,ended}
  }catch(error){stop();throw error}
}
