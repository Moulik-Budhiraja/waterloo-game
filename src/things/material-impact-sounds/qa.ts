import type {Context} from '../feature-modules/index.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import type {MaterialImpacts,Decision,Face} from './index.ts'
import {rows,play} from './bank.ts'

export const impactLabs=new WeakMap<Context['physics'],ReturnType<typeof install>>()
export function install(ctx:Context,service:MaterialImpacts){
  const body=labs.get(ctx.physics)!
  const events:Decision[]=[]
  let serial=0,now=0
  ctx.onCleanup(service.observe(e=>{if(events.length<2048)events.push(e)}))
  const lab={
    async reset(mode:'A'|'empty'|'S'|'R',seed=138,pair?:[Face,Face]){
      const origin=await body.reset('F',seed)
      await (window as unknown as {__take:{drain():Promise<void>}}).__take.drain()
      ctx.signal.throwIfAborted()
      if(!body.ready||!ctx.player.grounded||body.tick)throw Error('Field unavailable')
      service.connect(body.service,seed)
      serial=now=events.length=0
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
    trace:()=>structuredClone(events),
    async dry(side?:0|1){
      const hits=events.filter(e=>e.phase==='admitted')
      const duration=Math.max(.01,...hits.map(e=>e.time+Math.max(...e.pair.map(f=>rows[f][2]))/1000))
      const c=new OfflineAudioContext(1,Math.ceil(duration*48000),48000)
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
