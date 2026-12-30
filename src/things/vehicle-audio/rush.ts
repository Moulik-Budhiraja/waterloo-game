import {AudioService,transfer} from '../audio-system/index.ts'
import {select} from '../audio-mix-and-priorities/policy.ts'
import {createAudio,type Sample} from './index.ts'

function mixer(audio:AudioService){
  let limit=48
  audio.setPolicy(list=>select(list,limit),{limit:()=>limit,audit(){},changed(){},resolve:()=>({radio:1,crowd:1})})
  return (n:number)=>limit=n
}
const ids=Array.from({length:64},(_,i)=>String(i).padStart(2,'0'))
const crowd=(base:Sample)=>ids.map(id=>({...base,id,occupied:id==='63',authorized:true,supply:true,horn:'passenger' as const}))

export function bench(base:Sample,now:()=>number){
  const a=new AudioService(),service=createAudio(a),samples=crowd(base)
  const param={value:1,setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){}}
  const node=()=>({gain:param,pan:param,frequency:param,Q:param,connect:(to:unknown)=>to,disconnect(){}})
  const clock={currentTime:0,sampleRate:48000,createGain:node,createStereoPanner:node,createBiquadFilter:node,
    createConvolver:node,createWaveShaper:node,createBuffer:(_:number,n:number)=>({duration:n/48000,getChannelData:()=>new Float32Array(n)})}
  a.attach(clock as unknown as AudioContext,node() as unknown as GainNode)
  const register=a.register.bind(a)
  a.register=(owner,key,source)=>register(owner,key,{...source,asset:{instrument:()=>({stop(){},ended:new Promise<void>(()=>{})})}})
  mixer(a);a.gate(true)
  const times=[]
  for(let b=0;b<6;b++){
    const start=now()
    for(let j=0;j<1000;j++){
      clock.currentTime+=1/60
      a.batchLevels(()=>{
        for(const s of samples)service.feed({...s,time:clock.currentTime,point:{...s.point,z:j%20/10}})
      })
    }
    times.push(now()-start)
  }
  const stats=a.stats()
  service.dispose();a.dispose()
  return {times,stats}
}

export async function rush(base:Sample,mode:'pool'|'solo'|'queue'|'pass'|'path',encode:(data:Float32Array)=>string){
  const pool=mode==='pool',queue=mode==='queue'||mode==='solo',rate=48000
  const c=new OfflineAudioContext(2,rate*(pool?2:queue?4.1:1.2),rate),a=new AudioService(()=>()=>{})
  const service=createAudio(a,undefined,false,()=>c.currentTime),limit=mixer(a),samples=crowd(base)
  const output=c.createGain()
  output.connect(c.destination);a.attach(c as unknown as AudioContext,output);a.gate(true)
  const times=pool?[0,.5,.525,1,1.025,1.5,1.525,1.95]:queue?Array.from({length:81},(_,i)=>i*.05):[0,.5,1]
  const profiles=['four','v6','v8','diesel','four',undefined,'four','diesel'] as const
  const wall={a:{x:4,y:0,z:-2},b:{x:4,y:0,z:2},base:-2,top:2,radius:.1}
  let surface:ReturnType<AudioService['surface']>|undefined
  const starts:string[]=[]
  a.observe(e=>{if(e.phase==='start')starts.push(e.key)})
  function step(time:number){
    a.batchLevels(()=>{
      if(pool){
        if(time>=.5)limit(32)
        for(const s of samples)service.feed({...s,time})
        if(time===1||time===1.5)service.signal({id:'63',generation:1,time,serial:time*10,kind:'horn',
          edge:time===1?'down':'up',receipt:String(time),imminent:true},{...samples[63],time})
      }else if(queue){
        for(let i=0;i<(mode==='solo'?1:8);i++){
          const x=-24+6*i+6*time
          service.feed({...base,id:String(i),point:{x,y:-.6,z:4},time,speed:6,load:.5,rpm:1800,
            closing:-6*x/Math.hypot(x,4),profile:profiles[i],turbo:i===4,electric:i===5,warning:i===5})
        }
      }else{
        const x=mode==='path'?8.4:4.2-8.4*time
        if(mode==='path'&&time===.5)surface=a.surface('probe','screen',wall,{kind:'glass'})
        if(time===1)surface?.update(wall,{kind:'wall'})
        service.feed({...base,time,point:{x,y:-.6,z:0},closing:mode==='path'?0:8.4*Math.sign(x)})
      }
    })
    const {active,virtual}=a.stats(),trace=service.trace()
    return {time,active:active.map(k=>JSON.parse(k).slice(0,3)),virtual,phases:trace.map(r=>r.phase.shaft),
      hz:trace[0].q.firing,cues:a.activeCues().map(e=>({gain:e.gain,pan:transfer(a.pose,e.position).pan,x:e.position?.x}))}
  }
  const trace=[step(0)],holds=times.slice(1).map(t=>c.suspend(t))
  const result=c.startRendering()
  for(const [i,h] of holds.entries()){await h;trace.push(step(times[i+1]));await c.resume()}
  const pcm=await result
  service.dispose();a.dispose()
  return {trace,starts,pcm:[0,1].map(i=>encode(pcm.getChannelData(i)))}
}

export function providers(base:Sample){
  const audio=new AudioService(),v=createAudio(audio),a=v.register('west',1),b=v.register('east',1)
  const s={...base,occupied:true,load:1,supply:true,authorized:true,horn:'heavy' as const}
  const read=()=>v.read(s.id)
  let regular=0,crew=0
  v.observe(e=>{if(e.phase==='committed'&&e.reason==='horn')regular++})
  a.sample({...s,time:1,braking:true})
  const braking=read()?.braking
  a.sample({...s,time:1.5,serial:2})
  const cleared=read()?.braking
  a.sample({...s,time:2,serial:3,duty:36,sockets:{pump:{x:3,y:1,z:0}}})
  const pump=read()
  a.sample({...s,time:2.5,serial:4})
  const dry=read()?.sockets
  const off=v.cabin(s.id,()=>({motor:.5}))
  a.sample({...s,time:3,serial:5})
  const cabin=v.trace()[0].q.motor
  off();a.sample({...s,time:3.5,serial:6})
  const full=v.trace()[0].q.motor
  const release=v.crew(s.id,e=>{if(e.point.z===-2&&e.closing===0)crew++;return true})
  const horn={kind:'horn' as const,id:s.id,generation:1,time:4,serial:7,edge:'down' as const,receipt:'crew'}
  a.signal(horn)
  const stock=regular
  release();a.signal({...horn,time:4.5,serial:8,edge:'up'})
  a.signal({...horn,time:4.6,serial:9,receipt:'stock'})
  a.signal({...horn,time:4.7,serial:10,edge:'up'})
  b.sample({...s,time:5})
  a.remove(s.id)
  const one=v.trace()[0].voices
  b.sample({...s,time:6,serial:2});b.remove(s.id)
  const none=v.trace().length
  v.dispose();audio.dispose()
  return {braking,cleared,pump,dry,cabin,full,crew,stock,regular,one,none}
}
