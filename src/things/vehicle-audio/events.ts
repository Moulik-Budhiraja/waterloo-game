import {random} from '../../geo.ts'
import {ramp,type Point} from '../audio-system/graph.ts'
import {programme} from './model.ts'

export const horns={compact:[500],passenger:[400,500],van:[350,415],heavy:[180,240]}
export type Equipment={horn?:keyof typeof horns,supply?:boolean,authorized?:boolean,flasher?:boolean,
  belts?:readonly {occupied:boolean,monitored:boolean,fastened?:boolean}[],reminder?:boolean}
export type Strike={impulse:number,sides:readonly {mass:number,crush?:number,fixed?:boolean}[],episode:string}
export type Signal={id:string,generation:number,serial:number,time:number,receipt:string,point?:Point}&(
  {kind:'horn',edge:'down'|'double'|'up'|'cancel'|'repeat',imminent?:boolean,duration?:number}|
  {kind:'latch',heavy?:boolean,catch:string}|{kind:'impact'}&Strike|
  {kind:'pane',part:string,installation:number,burst:boolean,claimed?:boolean}|
  {kind:'flasher',lit?:boolean}|{kind:'restraint',active:boolean})
export function tier({impulse,sides}:Strike){
  if(!Number.isFinite(impulse)||impulse<=0)return
  let b=0
  for(const s of sides)if(!s.fixed&&Number.isFinite(s.mass)&&s.mass>0){
    const v=s.crush??impulse/(1.14*s.mass)
    if(Number.isFinite(v))b=Math.max(b,v)
  }
  return b>=8?'body':b>=2.5?'panel':b>=.75?'trim':undefined
}
const folds={trim:[1900,.08,.06,210,.08,.1],panel:[1200,.2,.12,130,.15,.22],body:[820,.32,.18,85,.25,.36]}
type Layer={hz:number,level:number,length:number,start:number,noise:boolean}
export type SoundName=keyof typeof folds|'door'|'slider'|'lit'|'dark'|'belt'|'crack'|'burst'|'horn'
export function score(kind:SoundName,horn:keyof typeof horns='passenger'){
  const layers:Layer[]=[]
  const add=(hz:number,level:number,length:number,start=0,noise=false)=>layers.push({hz,level,length,start,noise})
  switch(kind){
    case 'horn':
      for(const f of horns[horn])for(const [i,v] of [1,.35,.15].entries())add(f*(1+i),.32*v/(1.5*horns[horn].length),Infinity)
      break
    case 'door':case 'slider':
      add(kind==='door'?160:100,.18,kind==='door'?.18:.24);add(2400,.12,.045);break
    case 'lit':case 'dark':add(kind==='lit'?1600:1100,.055,.035);break
    case 'belt':add(960,.09,.24);break
    case 'crack':add(3200,.16,.055,0,true);break
    case 'burst':
      add(4500,.24,.06,0,true)
      for(let j=0;j<12;j++)add(2600+300*(j%6),.04,.1,.02+.025*j)
      break
    default:{
      const [hz,level,length,f,v,d]=folds[kind]
      for(let i=0;i<3;i++)add(hz,level*(1-.3*i),.4*length,.3*length*i,true)
      add(f,v,d)
    }
  }
  return {layers,gain:kind==='horn'?.32:Math.max(...layers.map(l=>l.level))}
}

export function play(c:AudioContext,input:AudioNode,t:number,key:string,notes:ReturnType<typeof score>,closing:number,offset:number){
  const clean:(()=>void)[]=[],pitch:((speed:number)=>void)[]=[]
  let finish!:()=>void,left=notes.layers.length
  const ended=new Promise<void>(done=>finish=done)
  function stop(){while(clean.length)clean.pop()!();finish()}
  const seed=programme(key).hash
  try{
    for(const [i,l] of notes.layers.entries()){
      const at=t+l.start,amp=c.createGain()
      clean.push(()=>amp.disconnect())
      amp.connect(input)
      amp.gain.setValueAtTime(0,at)
      amp.gain.linearRampToValueAtTime(l.level/notes.gain,at+(l.length===Infinity?.02:.004))
      let source:AudioScheduledSourceNode
      if(l.noise){
        const noise=c.createBufferSource(),filter=c.createBiquadFilter()
        const buf=c.createBuffer(1,Math.ceil(l.length*c.sampleRate),c.sampleRate),data=buf.getChannelData(0)
        const next=random((seed+i)>>>0)
        for(let j=0;j<data.length;j++)data[j]=2*next()-1
        noise.buffer=buf;filter.type='bandpass';filter.frequency.value=l.hz;filter.Q.value=1
        noise.connect(filter).connect(amp);clean.push(()=>filter.disconnect());source=noise
      }else{
        const tone=c.createOscillator()
        tone.connect(amp);source=tone
        const set=ramp(tone.frequency)
        if(l.length===Infinity){
          const a=2*Math.PI*offset*l.hz
          tone.setPeriodicWave(c.createPeriodicWave([0,Math.sin(a)],[0,Math.cos(a)],{disableNormalization:true}))
          pitch.push(speed=>set(l.hz*343/(343-Math.max(-70,Math.min(70,speed))),c.currentTime))
          pitch.at(-1)!(closing)
        }else tone.frequency.value=l.hz
      }
      source.onended=()=>{if(!--left)finish()}
      source.start(at)
      clean.push(()=>{source.onended=null;source.stop();source.disconnect()})
      if(Number.isFinite(l.length)){
        amp.gain.linearRampToValueAtTime(0,at+l.length)
        source.stop(at+l.length)
      }
    }
    return {stop,ended,move:(speed:number)=>pitch.forEach(set=>set(speed))}
  }catch(error){stop();throw error}
}
