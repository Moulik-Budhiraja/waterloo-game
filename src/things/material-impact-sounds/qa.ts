import type {Context} from '../feature-modules/index.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import type {MaterialImpacts,Decision,Face} from './index.ts'
import {sustain} from './motion.ts'
import {Variations} from '../sound-asset-pipeline/variations.ts'
import {rows,play,bytes} from './bank.ts'

export const impactLabs=new WeakMap<Context['physics'],ReturnType<typeof install>>()
export function install(ctx:Context,service:MaterialImpacts){
  const body=labs.get(ctx.physics)!
  const events:Decision[]=[]
  let serial=0,now=0
  let stop:(()=>void)|undefined
  function record(){
    stop??=service.observe(e=>{
      events.push(e)
      if(events.length===2048){stop?.();stop=undefined}
    })
  }
  record()
  ctx.onCleanup(()=>stop?.())
  const lab={
    service,rows,variations:()=>new Variations(),
    bytes:()=>ctx.sound.engine?bytes(ctx.sound.engine.ctx):0,
    disconnected:false,
    disconnect(){lab.disconnected=true;service.disconnect()},
    async reset(mode:'A'|'empty'|'S'|'R',seed=138,pair?:[Face,Face]){
      const origin=await body.reset('F',seed)
      await (window as unknown as {__take:{drain():Promise<void>}}).__take.drain()
      ctx.signal.throwIfAborted()
      if(!body.ready||!ctx.player.grounded||body.tick)throw Error('Field unavailable')
      lab.disconnected=false
      service.connect(body.service,seed)
      serial=now=events.length=0
      record()
      body.service.surface('hard','hard',{friction:0,restitution:mode==='A'?.5:0})
      if(mode==='empty')return origin
      const sphere={kind:'sphere' as const,radius:.2}
      for(const i of [0,1]){
        const plate=mode!=='A'&&i===1
        const part=plate?'top':'ball'
        const r=body.place(plate?{id:'plate',position:[0,.3,-3],mode:'static',
          parts:[{id:part,shape:{kind:'box',half:[3,.1,.7]}}]}:
          {id:i?'B':'A',position:mode==='A'?[i?0:-1.4,1,-3]:[-1,.6,-3],mass:2,gravity:mode!=='A',
            spin:[0,0,mode==='R'?-10:0],resistance:0,parts:[{id:part,shape:sphere}]})
        if(!r.ok||!('handle' in r))throw Error('Placement failed')
        if(pair)service.bind(r.handle,part,1,pair[i])
      }
      body.command(0,{id:'A',kind:'impulse',vector:[mode==='A'?8:4,0,0]})
      if(mode!=='A')body.command(.75,{id:'A',kind:'remove'})
      return origin
    },
    clock(t:number){if(!Number.isFinite(t)||t<now)throw Error('Invalid clock');now=t},
    feed(mass:number,closing:number,fail=false,pair:[Face,Face]=['glass','concrete']){
      const [x,y,z]=body.origin
      if(!Number.isFinite(mass)||mass<=0||pair.length!==2||!pair.every(f=>Object.hasOwn(rows,f)))return false
      service.inject({actor:'lab/'+service.epoch,key:'lab/'+service.epoch+'/'+(++serial),time:now,
        normal:[1,0,0],point:{x:x-.2,y:y+1,z:z-3},pair,player:false,closing,energy:.5*mass*closing**2,fail})
      service.flush()
      return true
    },
    motion(slip:number,travel:number,mass=2,pair:[Face,Face]=['glass','wood']){
      const [x,y,z]=body.origin
      const ok=service.motion({parent:'plate',actor:'lab/'+service.epoch,parts:['ball','top'],pair,
        normal:[0,1,0],point:{x:x-1,y:y+.4,z:z-3},time:now,step:Math.round(now*120),player:false,mass,slip,travel})
      service.flush()
      return ok
    },
    remove(){
      service.endMotion('plate',now)
      service.flush()
    },
    trace:()=>structuredClone(events),
    async dry(side?:0|1,rate=48000){
      const hits=events.filter(e=>e.phase==='admitted'&&e.family==='hit')
      const loops=new Map(events.filter(e=>e.phase==='admitted'&&e.family!=='hit').map(e=>[e.key,e]))
      const duration=Math.max(.01,...hits.map(e=>e.time+Math.max(...e.pair.map(f=>rows[f][2]))/1000),
        loops.size?Math.max(now,...events.map(e=>e.time))+.05:0)
      const c=new OfflineAudioContext(1,Math.ceil(duration*rate),rate)
      for(const e of loops.values()){
        const history=events.filter(v=>v.key===e.key)
        const samples=history.filter(v=>v.phase==='resolved')
        const first=samples[0],end=history.find(v=>v.phase==='ended')?.time??now
        const output=c.createGain();output.connect(c.destination)
        const pair=side===undefined?first.pair:[first.pair[side],first.pair[side]] as const
        const texture=(v:Decision)=>({family:v.family as 'scrape'|'roll',pair,pitch:v.pitch!,q:v.q!})
        const graph=sustain(c,output,first.time,texture(first),e.take!,0,0,first.attack)
        for(const v of samples){
          graph.update(texture(v),v.time)
          output.gain.setValueAtTime(v.gain!,v.time)
        }
        output.gain.setValueAtTime(samples.at(-1)!.gain!,end).linearRampToValueAtTime(0,end+.02)
      }
      for(const e of hits){
        const output=c.createGain();output.gain.value=e.gain!;output.connect(c.destination)
        const pair=side===undefined?e.pair:[e.pair[side],e.pair[side]] as const
        play(c,output,e.time,{pair,firm:e.firm!,pitch:e.pitch!},e.take!)
      }
      const samples=(await c.startRendering()).getChannelData(0)
      return Array.from(samples)
    }
  }
  impactLabs.set(ctx.physics,lab)
  ctx.onCleanup(()=>impactLabs.delete(ctx.physics))
  return lab
}
