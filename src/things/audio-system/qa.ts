import {acousticRender,spatialBench} from './acoustic-qa.ts'
import {Geometry} from './geometry.ts'
import {buses,graph,transfer,type Point} from './graph.ts'
import type {Sound} from '../../sound.ts'
import type {Walker} from '../../physics.ts'
import type {Room} from '../../room.ts'

type Target={time:number,gain:number,pan:number}
async function renderAudio(path:Target[]=[]){
  const c=new OfflineAudioContext(2,72000,48000)
  const g=graph(c,c.destination)
  g.master(1,0)
  for(const b of g.channels.values())b.set(1,0)
  if(path.length){
    const v=g.voice('effects',true,0)
    const tone=c.createOscillator(),level=c.createGain()
    tone.frequency.value=500;level.gain.value=.1
    tone.connect(level).connect(v.input)
    for(const p of path)v.set(p.gain,p.pan,p.time)
    tone.start()
  }else{
    const pulse=(at:number,level:number,bus:typeof buses[number])=>{
      const src=c.createBufferSource(),buf=c.createBuffer(2,1,48000)
      buf.getChannelData(1)[0]=level;src.buffer=buf
      const v=g.voice(bus,false,0)
      v.set(1,0,0);src.connect(v.input);src.start(at)
    }
    for(const bus of buses)pulse(0,.1,bus)
    g.master(.5,.1)
    buses.forEach((solo,i)=>{
      const t=(i+1)/10
      for(const [bus,b] of g.channels){
        b.set(bus===solo?.8*.5*.5:0,t)
        pulse(t+.05,.1,bus)
      }
    })
    for(const b of g.channels.values())b.set(1,.8)
    g.master(1,.8)
    for(const at of [.9,1]){
      pulse(at,.5,'music');pulse(at,at===1?-.5:.5,'speech')
    }
  }
  const audio=await c.startRendering()
  return [Array.from(audio.getChannelData(0)),Array.from(audio.getChannelData(1))]
}
export function audioQA(sound:Sound,p:Walker,room:()=>Room|undefined,yaw:()=>number,
  go:(x:number,z:number,yaw:number,pitch:number)=>Promise<boolean>,update:(dt:number,snap?:boolean)=>void,
  render:()=>void,fixture:(value:boolean)=>void,reset:()=>Promise<void>){
  const events:unknown[]=[]
  let remove:(()=>void)|undefined
  return {fixture,reset,renderAudio,acousticRender,spatialBench:()=>spatialBench(sound.service!),
    geometry:(point:Point)=>sound.service!.geometry.trace(sound.service!.pose.ear,point),
    isolated:()=>new Geometry(),
    zone:()=>sound.service!.response(),
    door:(open:boolean,dt:number)=>{
      const a=sound.service!,arch=sound.architecture!
      arch.doors(p,dt,()=>true,l=>l.b.ref==='LIB'?open:undefined)
      a.commit(a.pose);render()
      return [...arch.live].find(([l])=>l.b.ref==='LIB')![1].panels.map(d=>d.open)
    },
    async pose(x:number,z:number,a:number,b:number){
      if(!await go(x,z,a,b))throw Error('Pose failed')
      await room()?.ready
      update(0,true);render()
      return sound.service!.pose
    },
    record(){events.length=0;remove?.();remove=sound.service!.observe(e=>events.push(e))},
    trace:()=>events.slice(),
    inject:(point:Point)=>transfer(sound.service!.pose,point),
    step:(dt:number)=>{update(dt);render()},
    bench(){
      const times=[],sums=[],a=yaw(),r=room()
      for(let i=0;i<6;i++){
        const start=performance.now()
        let sum=0
        for(let j=0;j<10000;j++)sum+=sound.field.sample(p.x,p.z,a,r).park
        times.push(performance.now()-start);sums.push(sum)
      }
      const sorted=times.slice(1).sort((a,b)=>a-b)
      return {times,sums,median:sorted[2]}
    }}
}
