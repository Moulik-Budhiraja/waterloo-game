import {registerCost} from '../performance-budget/index.ts'
import {costFor,peakCost,type readAsset} from '../asset-pipeline/index.ts'

export const capacity=[16,32,144] as const
export function accountKit(asset:ReturnType<typeof readAsset>,counts:readonly number[]){
  if(counts.length!==3||counts.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>capacity[i]))throw Error('Checkout capacity')
  const levels=counts.map((n,i)=>costFor(asset,'used',i,{instance:'checkout'},n))
  const peak=peakCost(asset,'used')
  if(peak.triangles>264000||peak.colourDraws>544||peak.shadowDraws>64)throw Error('Checkout shell cost')
  return {levels,peak}
}
export function registerCounters(groups:Set<{visible:boolean}>){
  type Group={visible:boolean}
  // The control still exposes the recorded visibility to readers. The
  // equipment itself stays out of the draw until the take is restored.
  let saved:Map<Group,boolean>|undefined,replayed:Map<Group,boolean>|undefined
  return registerCost('checkout-counters-and-tills',{
    cases:['central','market'],peak:capacity.reduce((a,b)=>a+b,0),
    resources:['shell','accessories','display'],batches:['equipment','screen','belt'],
    active:()=>Array.from(groups,(_,i)=>String(i)),
    sampleOutput:()=>Array.from(groups,g=>replayed?.get(g)??g.visible),
    control(){
      if(saved)throw Error('Checkout control already active')
      saved=new Map(Array.from(groups,g=>[g,g.visible]))
      replayed=new Map(saved)
      for(const g of groups)g.visible=false
      return ()=>{
        for(const [g,visible] of saved!)g.visible=visible
        saved=replayed=undefined
      }
    },
    replay(_,output){
      if(!saved||!replayed||!Array.isArray(output)||output.length!==groups.size)
        throw Error('Checkout replay mismatch')
      let i=0
      for(const group of groups){
        const visible=output[i++]
        if(typeof visible!=='boolean')throw Error('Checkout replay mismatch')
        if(!saved.has(group))saved.set(group,group.visible)
        replayed.set(group,visible)
        group.visible=false
      }
    }
  })
}
