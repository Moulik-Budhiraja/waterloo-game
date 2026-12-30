import type {Aerial} from '../../aerial.ts'
import type {LightingSample} from './index.ts'
import {writeLights} from './binding.ts'

// The sheet can outlive this pass (including while waiting for another
// page). Borrow its own lights, never attach the street lights to it.
export function drawFlight(view:Pick<Aerial,'sun'|'sky'|'scene'>,sample:LightingSample,draw:()=>void){
  const {sun,sky,scene}=view
  const position=sun.position.clone(),target=sun.target.position.clone(),up=sun.shadow.camera.up.clone()
  const beam=sun.color.clone(),power=sun.intensity
  const high=sky.color.clone(),low=sky.groundColor.clone(),gain=sky.intensity
  const fog=scene.fog,horizon=fog?.color.clone()
  try{
    writeLights({sun,dome:sky},sample,0)
    fog?.color.fromArray(sample.horizonRGB)
    draw()
  }finally{
    sun.position.copy(position);sun.target.position.copy(target);sun.shadow.camera.up.copy(up)
    sun.color.copy(beam);sun.intensity=power
    sky.color.copy(high);sky.groundColor.copy(low);sky.intensity=gain
    scene.fog=fog
    if(fog&&horizon)fog.color.copy(horizon)
  }
}
