import type {Body} from '../character-animation/rig.ts'
import {selectBatch,sampler,type Allocation} from './rhythm.ts'
import {prepareMotion,resources,type Lease} from './index.ts'

export function batch(body:()=>Body,signal:AbortSignal){
  let slots:Allocation[]=[],leases:Lease[]=[]
  function close(){
    for(const l of leases)l.release()
    for(const a of slots)a.release()
    leases=[];slots=[]
    return resources()
  }
  async function open(count:number,ongoing:boolean,reverse=false){
    close()
    const requests=Array.from({length:count},(_,i)=>({id:'p'+String(i).padStart(3,'0'),slot:0,ongoing,
      width:.33,height:1.5,months:300,variableRate:ongoing,freePhase:ongoing,signal}))
    try{
      for(const a of selectBatch(reverse?requests.reverse():requests)){
        if('refusal' in a)throw Error(a.refusal)
        slots.push(a)
      }
      for(const a of slots)leases.push(await prepareMotion(a.key,a.revision,signal))
      return slots.map(({id,key,slot,block,rate,phase})=>({id,key,slot,block,rate,phase}))
    }catch(e){close();throw e}
  }
  function prepared(){
    return leases.map((lease,i)=>sampler(lease,body(),slots[i]))
  }
  function peaks(){
    return prepared().map(({sample,peak})=>{
      const yaw=(t:number)=>{const q=sample(t).Chest;return -2*Math.atan2(q.y,q.w)}
      if(Math.abs(yaw(peak)-.05)>1e-6||yaw(peak-.0001)>=yaw(peak)||yaw(peak+.0001)>=yaw(peak))throw Error('turn '+peak)
      return peak
    })
  }
  function measure(){
    const handles=prepared()
    let sum=0
    const times=Array.from({length:35},(_,i)=>{
      const start=performance.now()
      for(let k=0;k<100;k++)for(const handle of handles){
        const pose=handle.sample((100*i+k)/60)
        for(const name in pose){
          const q=pose[name]
          sum+=q.x+q.y+q.z+q.w
        }
      }
      return performance.now()-start
    })
    return {times,sum,p95:times.slice(5).sort((a,b)=>a-b)[28]}
  }
  return {open,close,peaks,measure,at:(i:number)=>slots[i]}
}
