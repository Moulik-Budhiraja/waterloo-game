import './dry.mjs'
import {InterfaceSounds} from '../../../src/things/interface-sound-set/index.ts'
import {bind} from '../../../src/things/interface-sound-set/thing.ts'
import {score,stroke} from '../../../src/things/interface-sound-set/bank.ts'
import {AudioService} from '../../../src/things/audio-system/index.ts'
import {Variations} from '../../../src/things/sound-asset-pipeline/variations.ts'
import {select} from '../../../src/things/audio-mix-and-priorities/policy.ts'

// Drive real mixer ranking and graph creation. For non-rendering timing runs
// advance completion explicitly so the browser's wall clock cannot race input.
function session({render=false,full=false,percent=100,cold=false,fault=false}={}){
  const c=new OfflineAudioContext(2,14400,48000)
  let time=0,id=0,reject=false,running=!cold
  Object.defineProperty(c,'currentTime',{get:()=>time/1000})
  const make=c.createOscillator.bind(c)
  let nodes=0,peak=0
  c.createOscillator=()=>{
    if(fault)throw Error('QA oscillator failure')
    const node=make(),disconnect=node.disconnect.bind(node)
    peak=Math.max(peak,++nodes)
    node.disconnect=()=>{nodes--;disconnect()}
    return node
  }
  const audio=new AudioService(()=>()=>{}),assets=new Variations(),trace=[],ends=new Map()
  const keys=new Map(),choose=assets.select.bind(assets)
  assets.select=(set,actor,occ,...rest)=>{
    const take=choose(set,actor,occ,...rest)
    keys.set(occ.key,take?.id)
    return take
  }
  audio.setPolicy(list=>select(list,reject?0:48))
  audio.attach(c,c.createGain())
  audio.insert('accessibility',(_,input,out)=>{
    input.connect(c.destination);input.connect(out)
    return ()=>input.disconnect()
  })
  audio.gate(true)
  audio.setBus('interface',(percent/100)**2)
  if(full)for(let i=0;i<48;i++){
    audio.register('dialogue',String(i),{bus:'speech',priority:30,mix:{role:'addressed'},
      asset:{instrument:()=>({stop(){},ended:new Promise(()=>{})})}}).start()
  }
  const register=audio.register.bind(audio)
  if(!render)audio.register=(owner,key,source)=>{
    const play=source.asset.instrument
    source.asset.instrument=(...args)=>{
      const voice=play(...args)
      const ended=new Promise(done=>ends.set(key,{at:time+score[source.kind].end,stop:done}))
      return {stop:voice.stop,ended}
    }
    return register(owner,key,source)
  }
  audio.observe(e=>{
    if(e.phase==='end')ends.delete(e.key)
    trace.push({...e,ms:time,take:keys.get(e.key)})
  })
  const service=new InterfaceSounds(audio,assets,()=>running&&!walk.sound.isPaused,()=>time)
  const ui=interfaceProbe.ui,off=bind(ui,service,interfaceProbe.economy,walk.city),p=service.attach('fixture')
  const observe=ui.observeResult(({outcome,control,device})=>trace.push({ms:time,decision:outcome,control,device}))
  const blur=()=>service.interrupt()
  window.addEventListener('blur',blur)
  const state=()=>({time,trace:[...trace],...service.read(),pool:audio.stats(),nodes,peak})
  async function at(ms){
    for(const [key,q] of [...ends].sort((a,b)=>a[1].at-b[1].at)){
      if(q.at>ms)break
      time=q.at;q.stop();ends.delete(key)
      await Promise.resolve();await Promise.resolve()
    }
    time=ms;audio.setMaster(1)
    await Promise.resolve()
  }
  async function send(outcome,ms,device='keyboard'){
    await at(ms)
    const token=p.begin(++id)
    p.result({token,control:'target'+id,revision:id,outcome,phase:'confirmed',visible:true,device,
      previous:id-1,final:id,dedicated:false})
    p.end(id)
    await Promise.resolve()
    trace.push({ms,decision:outcome,active:service.read().active,drops:service.read().drops})
  }
  return {at,send,state,volume:v=>audio.setBus("interface",v),gate:value=>{running=value;audio.gate(value)},reject:value=>reject=value,
    interrupt:()=>service.interrupt(),producer:p,service,close:()=>{window.removeEventListener('blur',blur);observe();off();p.dispose();service.dispose();audio.dispose()},
    render:async()=>{
      const result=await c.startRendering()
      return [0,1].map(i=>Array.from(result.getChannelData(i)))
    }}
}
let current
function reset(options){current?.close();current=session(options)}
window.interfaceQA={reset,restart:reset,get current(){return current}}

// Keep the arbitration, take selection and graph scheduling in the full run.
// Substitute a completion clock and non-rendering nodes between sample windows.
window.endurance=async cue=>{
  current.close()
  const ui=interfaceProbe.ui
  const remove=ui.register('long-run',{kind:'display',id:cue,title:cue,capture:'controls',slot:'display'})
  let time=0,observer,live,seq=0,handles=0
  const param={setValueAtTime(){},linearRampToValueAtTime(){}}
  const node=()=>({connect:n=>n,disconnect(){},gain:param,frequency:param,start(){},stop(){}})
  const clock={createGain:node,createOscillator:node}
  const assets=new Variations(),log=[],slots=[]
  const select=assets.select.bind(assets)
  assets.select=(...args)=>{
    const take=select(...args)
    slots.push(take.slot)
    return take
  }
  const audio={
    muted:()=>false,observe(fn){observer=fn;return ()=>{observer=null}},
    register(owner,key,s){
      handles++
      return {
        start(){
          if(live)throw Error('overlap')
          const voice=s.asset.instrument(clock,node(),time/1000)
          const event={owner,key,kind:s.kind,active:true,gain:s.gain,sequence:++seq}
          live={voice,event,until:time+score[cue].end}
          observer({...event,phase:'start'})
          log.push(time)
        },
        dispose(){handles--},stop(){live?.voice.stop()}
      }
    }
  }
  const service=new InterfaceSounds(audio,assets,()=>true,()=>time),unbind=bind(ui,service)
  for(;time<7200000;time+=10){
    if(live&&time>=live.until){
      observer({...live.event,phase:'end'})
      live.voice.stop();live=null
    }
    const i=time/10
    const device=Math.floor(time/1000)%2?'mouse':'keyboard'
    ui.dispatch('source','up',device)
    ui.feedback('long-run','option-'+(i%2),cue,1-i%2,i%2)
    await Promise.resolve()
  }
  const state=service.read()
  unbind();service.dispose();remove()
  if(handles||live||observer||log.some((ms,i)=>ms!==i*130||slots[i]!==i%4))throw Error('retention or timing')
  window.contacts={cue,log,slots}
  return {state,starts:log.length,last:log.at(-1),handles}
}
window.clip=async base=>{
  const {cue,log,slots}=contacts
  const c=new OfflineAudioContext(1,480000,48000),gain=c.createGain()
  gain.gain.value=score[cue].gain;gain.connect(c.destination)
  log.forEach((t,i)=>{
    if(t>=base&&t<base+10000)stroke(c,gain,(t-base)/1000,cue,slots[i])
  })
  const pcm=(await c.startRendering()).getChannelData(0)
  let s=''
  const bytes=new Uint8Array(pcm.buffer)
  for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(s)
}
