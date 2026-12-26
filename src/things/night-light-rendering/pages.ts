import type {Startup} from '../performance-budget/index.ts'
import type {WorldStreaming,AreaKey} from '../world-streaming/index.ts'
import type {NightLights} from './index.ts'
import {world} from './photometry.ts'

// The owner records and GPU buffers outlive terrain. A ticket holds only
// the identities reaching its page (including spill from outside). Compute
// membership before publication and invalidate on a new source revision.
// The preview/rollback path never touches the live page with the same key.
export function lightPages(stream:WorldStreaming,lights:NightLights,replay?:Startup){
  type Lease={read:()=>readonly string[]}
  const pages=new Map<AreaKey,Lease>()
  const register:WorldStreaming['register']=provider=>replay?replay.pages(stream,provider):stream.register(provider)
  const release=register({id:'night-light-rendering',layer:'detail',stage(page,signal){
    signal.throwIfAborted()
    const [i,j]=page.key.split('_').map(Number)
    const min={x:256*i,y:-1e10,z:256*j},max={x:min.x+256,y:1e10,z:min.z+256}
    let revision=-1,ids:readonly string[]=[],closed=false
    const lease={read(){
      if(closed||signal.aborted)return []
      const r=lights.current().revision
      if(revision!==r){
        ids=Object.freeze(lights.query({min,max},world).map(s=>s.owner+'/'+s.id))
        revision=r
      }
      return ids
    }}
    lease.read()
    let previous:Lease|undefined
    function remove(){
      if(pages.get(page.key)===lease)pages.delete(page.key)
      ids=[];closed=true
    }
    return {
      publish(){
        signal.throwIfAborted()
        previous=pages.get(page.key)
        pages.set(page.key,lease)
      },
      rollback(){
        if(previous&&pages.get(page.key)===lease)pages.set(page.key,previous)
        remove()
      },
      dispose:remove,snapshot:lease.read
    }
  }})
  return {dispose(){release();pages.clear()},
    inventory(){return Object.fromEntries([...pages].map(([key,lease])=>[key,lease.read()]))}}
}
