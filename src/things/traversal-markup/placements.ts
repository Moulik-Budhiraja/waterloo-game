import type {Placement,PlacementService} from '../placement-data/index.ts'
import type {TraversalService,Binding} from './service.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'

// Keep the survey lease through publication. Only a resident owner can
// resolve a parent, orientation, replacement and current physical parts.
export async function readPlacements(service:TraversalService,source:PlacementService,
  layer:string,rect:[number,number,number,number],signal:AbortSignal,
  resident:(row:Placement,revision:string)=>Binding|undefined){
  const coverage=await source.coverage(layer,signal)
  const handle=await source.query(layer,rect,signal)
  const remove=[handle.release]
  const release=()=>{
    signal.removeEventListener('abort',release)
    for(const fn of remove.splice(0).reverse())fn()
  }
  try{
    signal.throwIfAborted()
    const revision=handle.revision
    const rows=handle.rows.map(row=>{
      const binding=resident(row,revision)
      if(!binding)return {row,available:false,support:null}
      if(binding.instance!==row.id||row.status!=='active')throw Error('unmatched placement '+row.id)
      const h=service.bind(binding)
      remove.push(h.release)
      return {row,available:binding.active!==false,support:source.supportY(row,true)??null}
    })
    signal.throwIfAborted()
    signal.addEventListener('abort',release,{once:true})
    return {layer,revision,coverage:freeze(coverage),rows:freeze(rows),release}
  }catch(e){release();throw e}
}
