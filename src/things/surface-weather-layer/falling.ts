import type {EnvironmentState} from '../environment-state/index.ts'
import {Winter,winter} from './winter.ts'

// Movement follows the weather falling now, never snow left from earlier.
// Nothing plows a road or treads a path yet, so lying snow would leave them
// slippery all winter. When ice-and-snow-footing and winter-driving-traction
// take over, delete this file and each use of `falling` in service.ts.
export function fallingSnow(env:EnvironmentState,owner:string,committed:()=>number,observed:()=>boolean){
  let city=env.current(),kept=new Winter(city.instant,winter(city)),now=kept
  const stop=env.subscribe(owner,()=>{
    const prior=city
    city=env.current()
    // The layer also starts again when the first forecast joins its setup.
    if(!observed()&&kept.rows[0].from===city.instant&&prior.origins.precipitation!=='provider'&&
      city.origins.precipitation==='provider')kept=new Winter(city.instant,winter(city))
    now=city.instant===committed()?kept:kept.copy()
    now.set(city.instant,winter(city))
  })
  return {stop,depth:(A:number,B:number)=>now.sample(A,B).snowDepthM,
    reset(){now=new Winter(city.instant,winter(city))},restore(){now=kept}}
}
