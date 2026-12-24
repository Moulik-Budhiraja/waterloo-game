// The loopback fixture for check.mjs. It never ships in the game bundle.
import {createHost} from '../../../src/things/feature-modules/index.ts'
import {start} from '../../../src/things/crafting-materials/thing.ts'
import {definitions} from '../../../src/things/crafting-materials/rows.ts'
import {registerCapture} from '../../../src/things/capture-harness/thing.ts'
import {runtimes} from '../../../src/things/crafting-system/thing.ts'
import {space} from '../../../src/things/held-props-and-grips/impact.ts'
import * as cases from './cases.mjs'
import {fixture,seven,sevenAgain,shelfRoute} from './live.mjs'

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
// The real crafting, inventory and activity owners, with two benches and routes of the fixture's own.
let ctx,bench,built
function live(){
  if(bench)return bench
  const runtime=runtimes.get(ctx.city),{x,y,z}=ctx.player,feet={x,y,z},point={x:x-.8,y:y+1.1,z}
  const body=()=>({feet,...space(ctx),ready:true})
  bench=fixture({inventory:ctx.get('inventory-and-ownership'),crafting:runtime.service,materials:()=>latest().service,
    runtime:{advance:runtime.advance,force:runtime.test.force},home:{feet,point,...space(ctx)},body})
  bench.install()
  return bench
}
const kept=()=>({writes:writes.length,mine:writes.filter(k=>k.includes('crafting-materials')).length})
const usable=v=>{try{v.service.status();return true}catch{return false}}
const read=()=>({...latest().service.status(),listed:latest().service.list().length,linked:latest().service.from('lumber-yard').length})
window.materialsQA={
  query:name=>cases[name](latest().service),
  fault(name){fault=name},
  release:()=>release(),
  refresh(name){return latest().publish({revision:2,rows:broken(name).rows.map(d=>({...d,revision:2}))})},
  read,
  trace:()=>({visits:visits.length,usable:visits.filter(usable).length,callbacks:visits.filter(v=>v.update).length,writes:[...writes]}),
  six:()=>live().six(),reloaded:saved=>live().reloaded(saved),
  seven:()=>seven(latest().service),sevenAgain:saved=>sevenAgain(latest().service,saved),
  eight:()=>live().eight(),
  // Everything in check 8 again, before and after crafting loses this provider and gets it back.
  again(reattach){
    const from=kept(),commits=live().commits(),visit=latest()
    if(reattach){visit.leave();visit.leave=visit.connect(ctx.get('crafting-system'))}
    live().again()
    return {writes:kept().writes-from.writes,commits:live().commits()-commits,mine:kept().mine}
  },
  // A board on the bench and the route picked, ready for a real key press.
  lay(kinds){live().clear();const ids=kinds.map(k=>live().supply(k));ctx.get('crafting-system').select('player','materials/Waterloo',shelfRoute);runtimes.get(ctx.city).test.force(99);return ids},
  holds:id=>!!ctx.get('inventory-and-ownership').get(id),
  work(seconds){for(let i=0;i<seconds*20;i++)runtimes.get(ctx.city).advance(.05)},
  offer(){const w=ctx.get('interaction-arbitration').current().interact;return w&&{verb:w.verb,label:w.label,error:w.error,units:w.verb==='work'?JSON.parse(w.revision).units.map(u=>u.id):[]}},
  money:()=>JSON.stringify(ctx.get('economy').wallet('player')),
  // How long the bench takes to choose, with every definition lying on it.
  choose(n){
    const service=ctx.get('crafting-system'),rows=[]
    service.select('player','materials/Waterloo')
    for(let i=0;i<n;i++){const t=NOW();service.offer('player','materials/Waterloo');rows.push(NOW()-t)}
    return rows.sort((a,b)=>a-b)[n>>1]
  },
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
const NOW=()=>Performance.prototype.now.call(performance)
function use(c){ctx=c;bench=undefined;c.onCleanup(()=>{bench?.uninstall();bench=undefined});return c}
export function overlay(entries){
  const feature=entries.find(t=>t.id==='crafting-materials')
  return [...entries.filter(t=>t!==feature),{...feature,setup(ctx){
    // What the shipped setup hands the host, seen without giving crafting a second provider.
    built??=Object.keys(feature.setup({signal:new AbortController().signal,onCleanup(){},get:()=>({registerSteward:()=>()=>{},registerMaterials:()=>()=>{}})}))
    const m=start(ctx,load),visit={...m,leave:m.connect(ctx.get('crafting-system')),update:built.some(k=>k!=='service')}
    ctx.onCleanup(()=>visit.leave())
    visits.push(visit)
    return {service:m.service}
  }},{id:'materials-probe',requires:['crafting-materials','crafting-system','inventory-and-ownership','interaction-arbitration','economy'],setup(c){
    const ctx=use(c)
    // What another feature receives through the ordinary host.
    if(ctx.get('crafting-materials')!==latest().service)throw Error('Wrong service')
    ctx.onCleanup(registerCapture('crafting-materials',{observe:()=>latest().service.status()}))
    return {}
  }}]
}
