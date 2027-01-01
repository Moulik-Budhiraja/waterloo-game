// One worker's share of the floors. Reports the parts a player cannot press
// from any spot they could stand on: no prompt, or a hand that stops short.
import {parentPort,workerData} from 'node:worker_threads'
import {floors,spots,station} from './reach-spots.mjs'

const {slice,of}=workerData,shut=[],kinds={}
for(const floor of [undefined,...floors].filter((_,i)=>i%of===slice)){
  const s=station(floor)
  for(const item of s.list){
    kinds[item.kind]=(kinds[item.kind]??0)+1
    const why=new Set()
    if(!spots.some(([u,v])=>{
      if(!s.stand(item,u,v))return false
      if(!s.prompted(item)){why.add('no prompt');return false}
      if(s.press(item,true))return true
      why.add(s.events.join(' ')||s.reach.debug().reason)
    }))shut.push(item.where+' | '+item.label+' | '+([...why].join(', ')||'nowhere to stand'))
  }
  s.close()
  // Weak references keep each room alive until this thread yields.
  await new Promise(done=>setImmediate(done))
}
parentPort.postMessage({shut,kinds})
