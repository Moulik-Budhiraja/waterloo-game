import './dry.mjs'
import {InterfaceSounds} from '../../../src/things/interface-sound-set/index.ts'
import {bind} from '../../../src/things/interface-sound-set/thing.ts'
import {score} from '../../../src/things/interface-sound-set/bank.ts'
import {AudioService} from '../../../src/things/audio-system/index.ts'
import {Variations} from '../../../src/things/sound-asset-pipeline/variations.ts'
import {select} from '../../../src/things/audio-mix-and-priorities/policy.ts'

// Drive real mixer ranking and graph creation. For non-rendering timing runs
// advance completion explicitly so the browser's wall clock cannot race input.
function session({render=false,full=false,percent=100,cold=false}={}){
  const c=new OfflineAudioContext(2,14400,48000)
  let time=0,id=0,reject=false,running=!cold
  Object.defineProperty(c,'currentTime',{get:()=>time/1000})
  const make=c.createOscillator.bind(c)
  let nodes=0,peak=0
  c.createOscillator=()=>{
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
  const off=bind(interfaceProbe.ui,service),p=service.attach('fixture')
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
  return {at,send,state,gate:value=>{running=value;audio.gate(value)},reject:value=>reject=value,
    interrupt:()=>service.interrupt(),close:()=>{off();p.dispose();service.dispose();audio.dispose()},
    render:async()=>{
      const result=await c.startRendering()
      return [0,1].map(i=>Array.from(result.getChannelData(i)))
    }}
}
let current
function reset(options){current?.close();current=session(options)}
window.interfaceQA={reset,restart:reset,get current(){return current}}
