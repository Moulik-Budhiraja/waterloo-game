// The loopback fixture for check.mjs. It never ships in the game bundle.
import {createHost} from '../../../src/things/feature-modules/index.ts'
import {start} from '../../../src/things/crafting-materials/thing.ts'
import {definitions} from '../../../src/things/crafting-materials/rows.ts'
import {registerCapture} from '../../../src/things/capture-harness/thing.ts'
import * as cases from './cases.mjs'

const good=()=>({revision:1,rows:definitions()}),bad={
  duplicate:rows=>[...rows,rows[0]],
  measure:([a,...rest])=>[{...a,def:{...a.def,mass:0}},...rest],
  source:([a,...rest])=>[{...a,sources:[]},...rest]
}
const visits=[],writes=[],setItem=Storage.prototype.setItem
Storage.prototype.setItem=function(k,v){writes.push(k);return setItem.call(this,k,v)}
let fault,release
const broken=name=>({revision:1,rows:bad[name](definitions())})
const load=()=>{
  if(fault==='hold')return new Promise(done=>{release=()=>done(good())})
  return fault?broken(fault):good()
}
const latest=()=>visits.at(-1)
const usable=v=>{try{v.service.status();return true}catch{return false}}
const read=()=>({...latest().service.status(),listed:latest().service.list().length,linked:latest().service.from('lumber-yard').length})
window.materialsQA={
  query:name=>cases[name](latest().service),
  fault(name){fault=name},
  release:()=>release(),
  refresh(name){return latest().publish({revision:2,rows:broken(name).rows.map(d=>({...d,revision:2}))})},
  read,
  trace:()=>({visits:visits.length,usable:visits.filter(usable).length,callbacks:visits.filter(v=>v.update).length,writes:[...writes]}),
  // The same feature in a host of its own, with nothing else to disturb.
  async detached(name){
    let seen,rows=()=>broken(name)
    const host=createHost([{id:'crafting-system',setup:()=>({service:{}})},{id:'crafting-materials',requires:['crafting-system'],
      setup(ctx){seen=start(ctx,()=>rows());return {service:seen.service}}}],{},{getItem:()=>null,setItem(){},removeItem(){}})
    await host.start()
    const {status,count,diagnostic}=seen.service.status(),listed=seen.service.list().length
    host.stop();rows=good
    await host.start()
    const repaired=cases.one(seen.service).rows
    host.stop()
    return {ready:status,count,listed,diagnostic,repaired}
  },
  lookups(passes){
    const {service}=latest(),from=writes.length
    let hits=0
    for(let i=0;i<passes;i++)for(const d of service.list())hits+=Number(service.get(d.id).definition===d)
    return {hits,writes:writes.length-from}
  }
}
export function overlay(entries){
  const feature=entries.find(t=>t.id==='crafting-materials')
  return [...entries.filter(t=>t!==feature),{...feature,setup(ctx){
    const m=start(ctx,load),shipped=feature.setup(ctx)
    visits.push({...m,update:shipped.update||shipped.save})
    return {...shipped,service:m.service}
  }},{id:'materials-probe',requires:['crafting-materials'],setup(ctx){
    // What another feature receives through the ordinary host.
    if(ctx.get('crafting-materials')!==latest().service)throw Error('Wrong service')
    ctx.onCleanup(registerCapture('crafting-materials',{observe:()=>latest().service.status()}))
    return {}
  }}]
}
