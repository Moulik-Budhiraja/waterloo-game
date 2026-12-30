import {graph,inside,outside,AudioService,type Response} from './index.ts'
const rate=48000
export async function acousticRender(mode:string,r:Response,path:number[]=[],hz=500){
  const c=new OfflineAudioContext(2,mode==='pool'?96000:52800,rate)
  const g=graph(c,c.destination)
  g.master(1,0);g.profile(r,0)
  for(const ch of g.channels.values())ch.set(1,0)
  const weights:number[]=[],expected:number[][]=[]
  if(mode==='filter'||mode==='pool'){
    for(let i=0;i<(mode==='pool'?48:1);i++){
      const v=g.voice('effects',true,mode==='pool'?1:0),osc=c.createOscillator()
      osc.frequency.value=hz+i;osc.connect(v.input);osc.start()
      if(mode==='pool')v.set(.04,Math.sin(i),0,i%5/4)
      else path.forEach((s,j)=>{
        v.set(.1*4**-s,1,j*.2,s)
        const test=c.createBiquadFilter(),mag=new Float32Array(1),phase=new Float32Array(1)
        test.frequency.value=16000*16**-s;test.Q.value=0
        test.getFrequencyResponse(new Float32Array([hz]),mag,phase)
        expected.push([4**-s*(1-s+s*mag[0]*Math.cos(phase[0])),4**-s*s*mag[0]*Math.sin(phase[0])])
      })
    }
  }else{
    const ch=g.channels.get('effects')!
    let t=0
    if(mode==='zone'||mode==='recover'){
      g.profile(inside,.2);weights.push(g.weight(inside,.2),g.weight(inside,.26))
      g.profile(outside,.26);weights.push(g.weight(inside,.32),g.weight(inside,.38))
      g.profile({delay:.01,decay:.4,wet:.2},.5);t=.7
      if(mode==='recover')g.profile(outside,.56)
    }
    const src=c.createBufferSource(),buf=c.createBuffer(2,1,rate)
    buf.getChannelData(1)[0]=1;src.buffer=buf
    const v=g.voice(mode==='interface'?'interface':'effects',false,mode==='interface'?0:1)
    v.set(1,0,0);src.connect(v.input);src.start(t)
    if(mode==='mute')ch.set(0,.1)
    // Take the bus before the limiter for exact unit impulses.
    g.sum.disconnect();g.sum.connect(c.destination)
  }
  const audio=await c.startRendering()
  return {weights,expected,samples:[...Array(2)].map((_,i)=>Array.from(audio.getChannelData(i)))}
}
type BenchPolicy=(audio:AudioService)=>{sample:()=>void,stop:()=>void}
export function spatialBench(live:AudioService,policy?:BenchPolicy){
  const a=new AudioService(),pose=live.pose
  a.geometry.world=live.geometry.world
  const param=()=>({value:1,setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){}})
  const node=()=>({gain:param(),pan:param(),frequency:param(),Q:param(),connect:(to:unknown)=>to,disconnect(){}})
  const clock={currentTime:0,sampleRate:rate,createGain:node,createStereoPanner:node,createBiquadFilter:node,
    createConvolver:node,createWaveShaper:node,createBuffer:(_:number,n:number)=>({duration:n/rate,getChannelData:()=>new Float32Array(n)})}
  a.attach(clock as unknown as AudioContext,node() as unknown as GainNode)
  a.gate(true);a.batching=true
  const asset={instrument:()=>({stop(){},ended:new Promise<void>(()=>{})})}
  const handles=Array.from({length:256},(_,i)=>{
    const h=a.register('bench',String(i).padStart(3,'0'),{point:pose.ear,asset})
    h.start({loop:true});return h
  })
  const ids=handles.slice(0,48).map((_,i)=>JSON.stringify(['bench',String(i).padStart(3,'0')]))
  const bound=policy?.(a)
  if(!bound)a.setPolicy(()=>ids)
  a.commit(pose)
  const times=[]
  for(let b=0;b<6;b++){
    const start=performance.now()
    for(let j=0;j<1000;j++){
      clock.currentTime+=1/60;a.batching=true
      for(let i=0;i<256;i++)handles[i].move({x:pose.ear.x+2+i%8,y:pose.ear.y,z:pose.ear.z+j%20/10})
      bound?.sample();a.commit(pose)
    }
    times.push(performance.now()-start)
  }
  const active=a.stats().active.sort()
  bound?.stop();a.dispose()
  return {times,median:times.slice(1).sort((a,b)=>a-b)[2],active,remaining:a.stats().handles}
}
