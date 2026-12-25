import type {Thing} from '../feature-modules/index.ts'
import type {Furniture,Definition,Filter} from '../furniture-asset-contract/index.ts'
import {models,item,catalogue} from './catalogue.ts'
import {layout} from './layout.ts'
import {inspection} from './inspection.ts'

export default {
 id:'patio-and-outdoor-furniture',scope:'world',
 requires:['furniture-asset-contract','furniture-interactions','material-library'],
 setup(ctx){
   const owner=ctx.get<Furniture>('furniture-asset-contract')!
   let pending:Promise<Definition[]>|undefined
   async function load(){
     const rows=await Promise.all(models.flatMap(name=>[0,1].map(async form=>{
       const response=await fetch('/assets/things/'+item+'/'+name+'-'+form+'/manifest.json',{signal:ctx.signal})
       if(!response.ok)throw Error('Missing '+name)
       return response.json()
     })))
     ctx.signal.throwIfAborted()
     const defs=catalogue(rows)
     for(const {asset,data} of defs.values()){
       const r=owner.define(asset,data)
       if(!r.ok)throw Error(JSON.stringify(r.errors))
     }
     return owner.catalogue({family:item})
   }
   const service={async catalogue(filter:Filter={}){
     await (pending??=load().catch(e=>{pending=undefined;throw e}))
     return owner.catalogue({...filter,family:item})
   },propose:layout}
   if(typeof window!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
     const qa=inspection(service.catalogue,ctx.signal)
     Object.assign(window,{patioQA:qa})
     ctx.onCleanup(()=>{qa.dispose();Reflect.deleteProperty(window,'patioQA')})
   }
   return {service}
 }
} satisfies Thing
