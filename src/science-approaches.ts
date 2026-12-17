import {clamp,local} from './geo.ts'
import type {Grade} from './height.ts'

// Inferred returns from the existing walks to the recessed ESC, C2 and EIT
// thresholds. The last follows the north C2 recess out to the Davis path.
export const scienceApproaches=[
  {x:-56.485,z:-118.693,yaw:-1.107774,floor:1.32,width:3.6,length:3},
  {x:-86.242,z:-204.559,yaw:.463022,floor:1.13,width:2.4,length:2},
  {x:-11.562,z:-201.049,yaw:-2.67857,floor:2.064,width:3.8,length:2.15},
  {x:-57.848,z:-254.35,yaw:-2.67857,floor:2.61,width:2.6,length:11.2,flare:true}
]

export const scienceGrades:Grade[]=scienceApproaches.map(({x,z,yaw,floor,width})=>({
  box:[x-5,z-5,x+5,z+5],
  fine:()=>8,
  at(px,pz,y){
    const [u,v]=local(0,0,-yaw,px-x,pz-z)
    const side=clamp((width/2+.35-Math.abs(u))/.6,0,1)
    const end=clamp(1-v/2.5,0,1)*clamp(1+v,0,1)
    return y+(floor-.008-y)*side*end
  }
}))

// CIM service lane. Connect the measured ends of the climb in one run,
// feathering into the original grid before the walls on either side.
export const cimLane:Grade={
  box:[29,-199,59,-178],
  fine:()=>4,
  at(x,z,y){
    const [run,side]=local(0,0,-.463022,x-29.37,z+181.15)
    const weight=clamp((3.1-Math.abs(side))/1.65,0,1)*clamp((run-4)/2,0,1)*clamp((30-run)/2,0,1)
    const level=3.04+.83*clamp((run-6)/19,0,1)
    return y+(level-y)*weight
  }
}
