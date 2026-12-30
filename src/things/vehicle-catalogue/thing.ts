import {descriptor,bundled} from './index.ts'
import {catalogueLabs,lab} from './lab.ts'

const qa=typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
const item=descriptor(async()=>{
  const stages=await bundled()
  if(qa&&new URLSearchParams(location.search).has('catalogueCorrupt'))stages[0].digest='0'.repeat(64)
  return stages
},(ctx,api)=>{
  if(!qa)return
  const probe=lab(api)
  catalogueLabs.set(ctx.city,probe)
  ctx.onCleanup(()=>{probe.dispose();catalogueLabs.delete(ctx.city)})
})
export default {...item,id:'vehicle-catalogue',setup:item.setup}
