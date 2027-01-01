import test from 'node:test'
import assert from 'node:assert/strict'
import {phys} from './world.mjs'
import {Traffic} from '../src/traffic.ts'
import {crossings} from '../src/rail-line.ts'
import {gatePositions} from '../src/park-crossings.ts'
import {widths} from '../src/road-contact.ts'

// The bell box on a mast reaches this far to either side.
const box=.258
function gap([x,z],[[ax,az],[bx,bz]]){
  const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(x-ax-t*dx,z-az-t*dz)
}

test('a car in its lane clears every railway gate mast beside a road',t=>{
  const {lanes}=new Traffic(phys,undefined,3,true),car=Math.max(...widths)
  let masts=0
  for(const [i,crossing] of crossings.entries())for(const {x,z,road} of gatePositions(phys,phys.tracks,i))if(road){
    masts++
    let space=Infinity,name
    for(const {line:{p,name:street}} of lanes)for(let k=1;k<p.length;k++){
      const d=gap([x,z],[p[k-1],p[k]])-car-box
      if(d<space)space=d,name=street
    }
    t.diagnostic(crossing.name+': '+space.toFixed(2)+' m to a car on '+name)
    // Only the bus crosses at Transit Plaza. Elsewhere the nearest lane is the
    // street that the gate guards, or the lanes are missing.
    if(crossing.name!=='Transit Plaza')assert(name?.startsWith(crossing.name),crossing.name+' has no lane of its own')
    assert(space>0,crossing.name+' has a mast in the way of cars on '+name)
  }
  assert(masts>0)
})
