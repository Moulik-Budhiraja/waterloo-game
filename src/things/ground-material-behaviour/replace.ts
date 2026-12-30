export const layers=['foot-layer','tyre-layer','foot-throws','tyre-throws'] as const
export type Layer=typeof layers[number]
export type Hold=Readonly<{ok:true,release():void}|{ok:false,reason:string}>
const refuse=(reason:string):Hold=>Object.freeze({ok:false,reason})

// Another item may take over one layer of sound or particles. We read the
// holder at each contact, so a release brings ours back on the next one.
export function createHolds(){
  const held=new Map<Layer,{owner:string}>()
  let stopped=false
  return {
    replace(layer:Layer,owner:string):Hold{
      if(!layers.includes(layer)||typeof owner!=='string'||!owner.trim())throw Error('Invalid ground layer '+layer+' for '+owner)
      if(stopped)return refuse('stopped')
      const present=held.get(layer)
      if(present)return refuse('held by '+present.owner)
      const entry={owner}
      held.set(layer,entry)
      return Object.freeze({ok:true,release(){if(held.get(layer)===entry)held.delete(layer)}})
    },
    holder:(layer:Layer)=>held.get(layer)?.owner,
    stop(){stopped=true;held.clear()}
  }
}
export type Holds=ReturnType<typeof createHolds>
