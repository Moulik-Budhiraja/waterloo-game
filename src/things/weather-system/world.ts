import {unsigned,randomSeed} from './climate.ts'
import {createWeather,physical,type Reading} from './index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Reader} from '../environment-state/local.ts'
import type {Draw} from './plan.ts'

export type Saved={seed:number,model:1}
export function accepts(value:unknown):value is Saved{
  if(!value||typeof value!=='object'||Array.isArray(value)||Reflect.ownKeys(value).length!==2||
    !Object.hasOwn(value,'model')||!Object.hasOwn(value,'seed'))return false
  const {seed,model}=value as Saved
  return model===1&&Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff
}
type Dependencies=Parameters<typeof createWeather>
export function install(clock:Dependencies[0],env:EnvironmentState,saved:unknown,cleanup:(fn:()=>void)=>void,
  checkpoint:()=>void,options:Dependencies[3],initial=randomSeed,fail?:(stage:string)=>void){
  const seed=accepts(saved)?saved.seed:unsigned(initial())
  fail?.('before')
  let reset!:(seed?:number,fixture?:Draw)=>void,detach:(()=>void)|undefined
  let fault:'patch'|'presentation'|undefined
  const planner=createWeather(clock,env,seed,{...options,reset(fn){reset=fn;options?.reset?.(fn)}})
  function disconnect(){
    const off=detach
    detach=undefined
    off?.()
  }
  function stop(){planner.stop();disconnect()}
  cleanup(stop)
  function attach(){
    planner.stats()
    let sample:Reading
    const read:Reader=input=>{
      try{
        sample=planner.at(input.instant)
        const fields=physical(sample)
        if(fault==='patch')fields.cloud=NaN
        return fields
      }catch(error){reset();throw error}
    }
    read.edges=(from,through)=>[...planner.between(from,through)].flatMap(e=>e.type==='boundary'?e.instant:[])
    detach=env.register('weather-system','weather-system',read,()=>({gain:fault==='presentation'?NaN:sample.gain,dryMist:sample.dryMist}))
  }
  attach()
  fail?.('after')
  const service={...planner,stop}
  const control={
    reset,disconnect,attach,
    reject(stage?:typeof fault){
      planner.stats()
      fault=stage
      env.invalidate('weather-system')
    }
  }
  // The feature host ignores checkpoint requests until the whole catalogue
  // is ready. A frozen world's normal flush also saves the same record.
  let pending=saved===undefined
  return {service,control,save:service.save,update(){
    if(pending){pending=false;checkpoint()}
  }}
}
