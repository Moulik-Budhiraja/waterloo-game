import {lotAYard,lotAWorld,lotAYaw} from '../src/city-lot-plan.ts'
import {inRing,local} from '../src/geo.ts'

// The old footpath crossed the row of site trailers. The access drive now
// finishes at a gate, just beyond the parking spaces behind the residence.
export function prepareLotA(streets,props){
  for(let i=streets.length-1;i>=0;i--){
    const r=streets[i]
    if(r.sky||r.bridge)continue
    const uv=r.p.map(([x,z])=>local(0,0,-lotAYaw,x-373,z-9))
    if(r.type==='foot'&&uv.every(([u,v])=>u<0&&u> -30&&v>42&&v<45))streets.splice(i,1)
    if(r.type==='service'){
      const j=uv.findIndex(([u,v])=>Math.abs(u-25.7)<1&&Math.abs(v-11.4)<1)
      if(j!==-1)r.p[j]=lotAWorld(24.97,22.36).map(v=>+v.toFixed(2))
    }
  }
  if(props)for(let i=props.length-1;i>=0;i--){
    const [x,z,k]=props[i]
    if(k==='bin'&&Math.hypot(x-322.43,z+34.22)<.1)props.splice(i,1)
  }
}

export function lotASurface(plan){
  plan.patches.push({surface:'gravel',p:lotAYard.map(p=>p.map(v=>+v.toFixed(2)))})
}

export function removeLotATrees(trees){
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(x>294&&x<466&&z> -63&&z<66&&inRing(x,z,lotAYard))trees.splice(i,1)
  }
}
