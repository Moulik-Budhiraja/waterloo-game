import type {DamageModel} from '../damage-model/model.ts'
import type {VehicleService} from './index.ts'
import {target,propulsion,type Request} from './condition.ts'

type Payload<T>=T extends Request?Omit<T,'producer'|'serial'|'revision'|'time'>:never
export function trials(id:string,s:VehicleService,m:DamageModel){
  const producer='vehicle-framework'
  let serial=s.next(id,'lab')-1,replay:()=>unknown
  const state=()=>s.read(id)!.condition!
  function send(time:number,payload:Payload<Request>){
    const q={...payload,time,revision:state().revision,producer:'lab',serial:++serial}
    const authority=s.read(id)!.authority
    replay=()=>s.apply(id,q,authority)
    return replay()
  }
  function strike(key:string,time:number,dose:number){
    const serial=m.next(producer),incident='lab/'+serial
    const q={producer,serial,target:target(id,key),revision:s.part(id,key)!.revision,actor:'lab',
      event:incident,incident,time,zone:'torso' as const,cause:'explicit' as const,dose,
      point:[0,0,0] as [number,number,number],normal:[1,0,0] as [number,number,number]}
    replay=()=>m.applyBatch([q])
    return replay()
  }
  function repair(key:string){
    const job='repair/'+m.next(producer)
    for(const phase of ['booked','working','finished'] as const){
      const serial=m.next(producer)
      const r=m.applyBatch([{producer,serial,target:target(id,key),revision:s.part(id,key)!.revision,
        actor:'lab',incident:job,job,authorizedBy:producer,cause:'repair',receipt:job+'/'+serial,phase,
        ...phase==='finished'?{amount:100,replacement:true,clear:true}:{}}])
      if(r.status!=='accepted')throw Error('Repair '+r.reason)
    }
    return s.part(id,key)
  }
  return (input:string,time:number)=>{
    switch(input){
      case 'charge':return send(time,{op:'energy',index:0,kind:'Wh',delta:12345-state().stores[0].amount})
      case 'debit':return send(time,{op:'energy',index:0,kind:'Wh',delta:-5})
      case 'lock':return send(time,{op:'lock',rear:true})
      case 'dark':return send(time,{op:'low',supply:false,requested:false})
      case 'lamps':return send(time,{op:'low',supply:true,requested:true})
      case 'break':return strike('lamp-low-left',time,20)
      case 'repeat':return replay()
      case 'remove':return strike('glass-front-left',time,20)
      case 'probe':return s.probe(id)
      case 'lens':return repair('lamp-low-left')
      case 'tank':{
        const store=state().stores[0]
        send(time,{op:'energy',index:0,kind:store.kind,delta:1-store.amount})
        return send(time,{op:'start',permission:true,ready:true})
      }
      case 'drain':case 'fill':return send(time,{op:'energy',index:0,kind:state().stores[0].kind,delta:input==='fill'?2:-2})
      case 'ignite':return send(time,{op:'start',permission:true,ready:true})
      case 'fail':return strike('power',time,200)
      case 'engine':return repair('power')
      case 'pedal':{
        const p=propulsion([],true)
        return {meter:p.meter(0,'petrol',-2),...p.read()}
      }
      case 'bumper':return send(time,{op:'release',key:'bumper-front',velocity:[0,0,0],spin:[0,0,0],impulse:[0,0,0]})
      default:throw Error(input)
    }
  }
}
