import {unsigned,randomSeed} from './climate.ts'
import {createWeather} from './index.ts'

export type Saved={seed:number,model:1}
export function accepts(value:unknown):value is Saved{
  if(!value||typeof value!=='object'||Array.isArray(value)||Reflect.ownKeys(value).length!==2||
    !Object.hasOwn(value,'model')||!Object.hasOwn(value,'seed'))return false
  const {seed,model}=value as Saved
  return model===1&&Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff
}
type Dependencies=Parameters<typeof createWeather>
export function install(clock:Dependencies[0],env:Dependencies[1],saved:unknown,cleanup:(fn:()=>void)=>void,
  checkpoint:()=>void,options:Dependencies[3],initial=randomSeed,fail?:(stage:string)=>void){
  const seed=accepts(saved)?saved.seed:unsigned(initial())
  fail?.('before')
  const service=createWeather(clock,env,seed,options)
  cleanup(service.stop)
  fail?.('after')
  // The feature host ignores checkpoint requests until the whole catalogue
  // is ready. A frozen world's normal flush also saves the same record.
  let pending=saved===undefined
  return {service,save:service.save,update(){
    if(pending){pending=false;checkpoint()}
  }}
}
