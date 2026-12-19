import {createClock} from '../../../src/things/game-clock/index.ts'
import {createStore} from '../../../src/things/save-state/store.ts'
import {createResidents,accepts} from '../../../src/things/resident-model/index.ts'
import {createService} from '../../../src/things/placement-data/service.ts'
import {connect} from '../../../src/things/landmark-register/index.ts'
import thing from '../../../src/things/landmark-register/thing.ts'

export function isolated(ctx,{catalogue,clock,storage,batch,source='survey'}){
  const ctrl=new AbortController(),signal=ctrl.signal,off=[]
  const people={id:'resident-model',version:1,accepts}
  const store=createStore([thing,people],()=>storage),saved=store.connect(signal)
  const time=createClock(clock),sites=createService({...ctx,signal})
  const initial=store.read(people.id)?.data
  const residents=createResidents(Math.floor(clock/60000),initial?batch:undefined,initial,
    ()=>store.write(people.id,{version:1,data:residents.save()}))
  try{
    if(!initial)residents.register(source,1,batch)
    off.push(time.subscribe(people.id,e=>{if('reached'in e)residents.advanceTo(Math.floor(e.reached/60000))}))
    off.push(sites.register(thing.id,'sites'))
    const checkpoint=()=>store.write(thing.id,{version:1,data:instance.save()})
    const instance=connect(sites,catalogue,new Set(catalogue.records.flatMap(p=>p.parts.map(q=>q.id))).size,signal,
      {clock:time,residents,store:saved,saved:store.read(thing.id)?.data,checkpoint,cleanup:fn=>off.push(fn)})
    return {reader:instance.service,sites,saved,time,residents,stop,checkpoint}
  }catch(e){stop();throw e}
  function stop(){ctrl.abort();off.splice(0).reverse().forEach(fn=>fn());sites.dispose();time.stop();residents.stop()}
}
