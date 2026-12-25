import {createHost,type Context,type Thing} from '../feature-modules/index.ts'
import save from '../save-state/thing.ts'
import {createStore} from '../save-state/store.ts'
import {prices} from '../economy/prices.ts'
import {build,digestOf,legacy,variant,seller,type Model} from './data.ts'
import {descriptor,bundled,type VehicleCatalogue,type Stage} from './index.ts'

const key='waterloo.thing.1.'+seller
const owner={id:'plaza-owner',version:1,accepts:(v:unknown)=>!!v}
const ref={id:'legacy-utility-electric',revision:1,release:1,year:2022,paint:'white',vehicle:'plaza-utility'}
const instant=Date.parse('2026-06-16T16:00:00Z')
const verify=(ok:unknown,field:string)=>{if(!ok)throw Error(field)}
async function stage(release:number,rows=legacy()){
  return {release,rows,digest:await digestOf(build(release,rows))}
}
function fixture(){
  const disk=new Map<string,string>()
  const market=prices(()=>{},[])
  let active=0,publications=0,api:VehicleCatalogue,unit:unknown
  async function start(load:()=>Promise<Stage[]>){
    const entries:Thing[]=[
      {...save,createStore:list=>createStore(list,()=>({getItem:k=>disk.get(k)??null,setItem:(k,v)=>{disk.set(k,v)}}))},
      {id:'economy',setup:()=>({service:market})},
      {...owner,setup(ctx){unit=ctx.saved;return {save:()=>unit??ref}}},
      descriptor(load,(ctx,service)=>{api=service;active++;publications++;ctx.onCleanup(()=>{active--})})
    ]
    const host=createHost(entries,{clock:{current:()=>720}} as unknown as Context)
    return {host,ready:host.start()}
  }
  async function boot(...stages:Stage[]){
    const {host,ready}=await start(async()=>stages)
    await ready
    return {api,host}
  }
  return {start,boot,disk,market,unit:()=>unit,count:()=>({active,publications})}
}
export const faults:Record<string,(row:Model,rows:Model[])=>void>={
  duplicate:(r,rows)=>rows.push(r),capacity:r=>{r.capacity=-1},digest:r=>{r.asset!.sha256='0'.repeat(64)},
  seats:r=>{r.seats=3},width:r=>{r.bounds[0]=1932/1000}
}
export function inject(field:string){
  const rows=legacy(),r=rows.find(r=>r.id===ref.id)!
  if(!Object.hasOwn(faults,field))throw Error('unknown fault')
  faults[field](r,rows)
  try{build(1,rows)}catch(error){verify(String(error).includes(field),field);return String(error)}
  throw Error('accepted '+field)
}
async function comparison(reverse:boolean){
  const f=fixture(),x=variant(1,'normal',true),rows=[...legacy(),x]
  const {api,host}=await f.boot(await stage(1,reverse?rows.reverse():rows))
  try{
    const q=api.priceRow(x,'Waterloo','new')
    if(q==='missing')throw Error('missing price')
    const other={...q,city:'Kitchener'}
    const bridge=api.bridge([{ref:x,city:'Waterloo',condition:'new'}])
    const price=bridge.read(0,instant)
    verify(price!=='missing'&&price.cents===3800000&&f.market.price(other,instant)==='missing','price')
    bridge.remove();bridge.remove()
    verify(bridge.read(0,instant)==='missing'&&f.market.price(other,instant)==='missing','remove')
    const prior=api.model(ref.id,1)
    const failures=Object.keys(faults).map(field=>{
      const message=inject(field)
      verify(prior&&api.model(ref.id,1)===prior,'lost revision')
      return message
    })
    const mm=legacy()
    mm.find(r=>r.id===ref.id)!.bounds[0]=1931/1000
    build(1,mm)
    return {price,failures,inclusiveMm:1,release:api.release(),keys:api.rows().map(r=>r.id)}
  }finally{host.stop()}
}
import {proof,finalProof} from './proof.ts'
import {fleet} from './fleet.ts'
import {production} from './production.ts'
import {allocate} from './distribution.ts'

export async function replay(n:number,reverse=false){
  if(n===6||n===7){
    const {host,api}=await fixture().boot(...await bundled())
    try{return finalProof(api,n,reverse)}finally{host.stop()}
  }
  if(n===4||n===5){
    const stages=await bundled()
    const rows=[...production()]
    if(reverse)rows.reverse()
    stages[1].expand=()=>fleet(rows,allocate(rows))
    const {host,api}=await fixture().boot(...stages)
    try{return proof(api,n,reverse)}finally{host.stop()}
  }
  if(n===2){
    const forward=await comparison(false),reverse=await comparison(true)
    verify(JSON.stringify(forward)===JSON.stringify(reverse),'order')
    return forward
  }
  if(n!==3)throw Error('Unknown case')
  const f=fixture(),[one]=await bundled(),two=await stage(2)
  verify(one.digest!==two.digest,'digest')
  const first=await f.boot(one)
  first.host.flush();first.host.stop()
  const raw=f.disk.get(key)!
  const statuses=[]
  for(const [bytes,expected] of [[raw,'ready'],[raw,'missing-release'],[raw,'ready'],['{','corrupt'],
    [raw,'ready'],[JSON.stringify({...JSON.parse(raw),version:2}),'newer'],[raw,'ready']] as const){
    f.disk.set(key,bytes)
    const {api,host}=await f.boot(...expected==='missing-release'?[two]:[one,two])
    const state=api.release()
    statuses.push(state)
    verify(state.status===expected&&(expected!=='ready'||state.pointer?.release===1),'saved '+expected)
    verify(JSON.stringify(f.unit())===JSON.stringify(ref)&&api.model(ref.id,1)?.display==='Oritsu Orune X','owner')
    host.flush();host.stop()
    verify(f.disk.get(key)===bytes,'overwrite')
    try{api.rows();throw Error('stale')}catch(e){verify((e as Error).name==='AbortError','abort')}
  }
  let deliver!:(value:Stage[])=>void,entered!:()=>void
  const held=new Promise<Stage[]>(resolve=>{deliver=resolve})
  const started=new Promise<void>(resolve=>{entered=resolve})
  const late=await f.start(()=>{entered();return held})
  await started
  late.host.stop()
  await late.ready.catch(e=>verify(e.name==='AbortError','late stop'))
  const current=await f.boot(one)
  const before=f.count().publications
  deliver([two])
  await held
  // The capture harness freezes timers. Drain the staging continuation without a game tick.
  await Promise.resolve()
  const {active,publications}=f.count()
  verify(active===1&&before===publications,'stale publication')
  current.host.stop()
  f.disk.clear()
  const cold=await f.boot({...one,digest:'0'.repeat(64)})
  const degraded=cold.api.release()
  verify(degraded.status==='degraded'&&!cold.api.rows().length,'cold')
  cold.host.stop()
  verify(!f.disk.has(key),'cold save')
  return {statuses,active,stale:publications-before,degraded}
}
export const catalogueLabs=new WeakMap<object,ReturnType<typeof lab>>()
export function lab(api:VehicleCatalogue){
  let disposed=false,reads=0
  const check=()=>{if(disposed)throw new DOMException('Disposed','AbortError')}
  return {read(alias:string){check();reads++;return api.forLegacy('parked',alias)},
    inject(field:string){check();return inject(field)},replay(n:number,reverse=false){check();return replay(n,reverse)},
    snapshot(){check();return {release:api.release(),audit:api.audit()}},count(){check();return reads},
    dispose(){disposed=true}}
}
