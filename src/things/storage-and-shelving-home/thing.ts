import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import {HomeStorage} from './index.ts'
import {family,type Recipe} from './catalogue.ts'
import {stage} from './stage.ts'

export default {
 id:'storage-and-shelving-home',requires:['furniture-asset-contract','material-library'],
 setup(ctx){
  const api=ctx.get<Furniture>('furniture-asset-contract')
  let cache:Promise<ReturnType<typeof HomeStorage>>|undefined
  async function prepare(){
   const res=await fetch('/assets/things/'+family+'/catalogue.json',{signal:ctx.signal})
   if(!res.ok)throw Error('Storage recipes unavailable')
   const rows:Record<string,Recipe>=await res.json()
   ctx.signal.throwIfAborted()
   const service=HomeStorage(api,rows)
   ctx.onCleanup(service.dispose)
   return service
  }
  function open(){return cache??=prepare().catch(e=>{cache=undefined;throw e})}
  if(typeof location!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const qa=stage(ctx,open)
   Object.assign(window,{storageQA:qa})
   ctx.onCleanup(()=>{qa.dispose();Reflect.deleteProperty(window,'storageQA')})
  }
  return {service:{open}}
 }
} satisfies Thing
