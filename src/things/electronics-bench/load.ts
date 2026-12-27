import {freeze,valid} from '../inventory-and-ownership/graph.ts'
import {beacon,rangeBeacon} from './beacon.ts'

// A downstream instrument can observe the built-in circuit. It cannot add
// new verbs, reinterpret a component or change what a committed pulse costs.
type Load={result:string,use:string,components:string[],frame:string,drive:string,supply:string,
  sensor:string,output:string,listener:string}
export function loadRegistry(){
  const registrations=new Map<string,{revision:number,terms:string,release:()=>void,spec:Load}>()
  function bindLoad(owner:string,revision:number,spec:Load){
    const route=rangeBeacon.routes.find(r=>r.slots.at(-1)?.id===spec.drive)
    if(!valid(owner)||!Number.isSafeInteger(revision)||revision<1||!route||spec.result!==beacon||spec.use!=='signal'||
      spec.frame!=='project-box'||spec.supply!=='battery-pack'||spec.sensor!=='distance-scanner'||spec.output!=='range'||
      spec.listener!=='meter'||JSON.stringify(spec.components)!==JSON.stringify(route.slots.map(s=>s.id))||
      Object.keys(spec).length!==9)throw Error('Invalid instrument')
    const prior=registrations.get(owner),terms=JSON.stringify([spec.result,spec.drive,spec.components])
    if(prior?.revision===revision&&prior.terms===terms)return prior.release
    if(revision!==(prior?.revision??0)+1)throw Error('Invalid instrument revision')
    const release=()=>{if(registrations.get(owner)?.release===release)registrations.delete(owner)}
    registrations.set(owner,{revision,terms,release,spec:freeze(structuredClone(spec))})
    return release
  }
  return {bindLoad,loads:()=>freeze([...registrations].sort(([a],[b])=>a<b?-1:1)
    .map(([owner,{revision,spec}])=>({owner,revision,...spec}))),clear:()=>registrations.clear()}
}
