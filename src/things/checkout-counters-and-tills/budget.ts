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
  return registerCost('checkout-counters-and-tills',{
    cases:['central','market'],peak:capacity.reduce((a,b)=>a+b,0),
    resources:['shell','accessories','display'],batches:['equipment','screen','belt'],
    active:()=>Array.from(groups,(_,i)=>String(i)),
    control(){
      const saved=Array.from(groups,g=>({g,visible:g.visible}))
      for(const {g} of saved)g.visible=false
      return ()=>{for(const {g,visible} of saved)g.visible=visible}
    },
    replay(_,output){
      if(!Array.isArray(output)||output.length!==groups.size||output.some(v=>typeof v!=='boolean'))
        throw Error('Checkout replay mismatch')
      let i=0
      for(const group of groups)group.visible=output[i++]
    }
  })
}
