import type {Thing} from '../feature-modules/index.ts'
import type {Landmarks} from '../landmark-register/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {item,review} from './index.ts'
import {parents} from './parents.ts'
import {createService} from './service.ts'

export default {
  id:'kitchener-heritage-districts',
  requires:['landmark-register'],
  setup(ctx){
    const api=ctx.get<Landmarks>('landmark-register')
    let joined=parents(api)
    for(const {place} of joined)ctx.onCleanup(api.subscribe(place,b=>{
      // Each matching subscription receives the same batch. Refresh on the first district only.
      if(joined.find(p=>b.ids.includes(p.place))?.place===place)joined=parents(api)
    }))
    let held:Promise<void>|undefined,release:(()=>void)|undefined,fail=false
    let publications=0,handles=0,waiting=false
    const service=createService(async(name,signal)=>{
      const res=await fetch('/assets/things/'+item+'/'+name,{signal:AbortSignal.any([signal,ctx.signal]),cache:'no-cache'})
      if(!res.ok)throw Error('Heritage page '+res.status)
      const bytes=await res.arrayBuffer()
      if(name==='2.json'){
        if(fail)throw Error('Heritage page unavailable')
        if(held){const gate=held;held=undefined;waiting=true;await gate}
      }
      return bytes
    })
    ctx.onCleanup(()=>{service.stop();release?.()})
    const qa=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    if(qa){
      const probe={
        reset(){service.stop();probe.release();fail=false},
        open:async()=>{const data=await service.refresh();publications++
          window.dispatchEvent(new CustomEvent('districtsReady',{detail:data.revision}))
          return data.revision},
        async wait(name='districtsReady'){
          if(name!=='districtsReady')throw Error('Unknown heritage gate')
          await service.ready()
        },
        inspect:service.inspect,review,detail:()=>service.inspect(),
        hold(){probe.release();held=new Promise<void>(r=>release=r)},
        fail(value=true){fail=value},
        release(){release?.();held=release=undefined;waiting=false},
        stop:service.stop,
        counters(){
          const data=service.inspect()
          return {handles,waiting,publications,rows:'records' in data?data.records.length:0,
            live:'records' in data?1:0,parents:joined}
        },
        async zones(x:number,z:number){
          const h=await api.near([x-.01,z-.01,x+.01,z+.01],ctx.signal)
          handles++
          try{
            if(h.revision!==api.coverage().revision)throw Error('Stale geometry')
            return joined.map(p=>api.zoneAt(h,p.place,undefined,x,z))
          }finally{h.release();handles--}
        }
      }
      Object.assign(window,{heritageProbe:probe})
      ctx.onCleanup(()=>Reflect.deleteProperty(window,'heritageProbe'))
      ctx.onCleanup(registerCapture(item,{ready:probe.wait,observe:probe.counters,
        async prepare(){probe.reset();return probe.open()}}))
      void probe.open().catch(()=>{})
    }else void service.refresh().catch(()=>{})
    return {service}
  }
} satisfies Thing
