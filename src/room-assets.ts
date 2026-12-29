import type {Block} from './data.ts'
import type {Interiors} from './interiors.ts'
import type {Room} from './room.ts'

// Share a download across floors and lanes. Retry one transient failure and
// let a subsequent visit try again if the asset is still unavailable.
export function sharedLoad<T>(load:()=>Promise<T>,signal?:AbortSignal){
  let pending:Promise<T>|undefined
  return ()=>pending??=load().catch(()=>{
    signal?.throwIfAborted()
    return load()
  }).catch(error=>{pending=undefined;throw error})
}

// Interiors already decides which buildings are in range. An installer owns
// all subsequent rooms for that building, including replacements during load.
export function onApproach(rooms:Interiors,match:(b:Block)=>boolean,install:()=>Promise<void>,signal?:AbortSignal){
  const load=sharedLoad(install,signal)
  function rendered(room:Room){
    if(!match(room.l.b))return
    const ready=load().then(remove,error=>{
      if(!signal?.aborted)console.warn('Room model unavailable',room.l.b.id,error)
    })
    room.ready=Promise.all([room.ready,ready]).then(()=>{})
  }
  function remove(){rooms.rendered.delete(rendered)}
  rooms.rendered.add(rendered)
  for(const room of rooms.live.values())rendered(room)
  return remove
}
