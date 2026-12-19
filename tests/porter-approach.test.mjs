import test from 'node:test'
import assert from 'node:assert/strict'
import {data,phys,plan,where} from './world.mjs'
import {floor,walk} from './routes.mjs'
import {local,segments,distSq} from '../src/geo.ts'
import {entranceLevel} from '../src/levels.ts'
import {porterPoint as P} from '../src/porter-plan.ts'

function approach(ref,index,points){
  const building=where(ref),door=building.doors[index],level=entranceLevel(building)
  const room=floor(building,level)
  const at=v=>local(door.x,door.z,door.yaw,0,v)
  const path=[...points,at(.85),at(-1)]
  const route=path.map(p=>room.toRoom(p))
  route.at(-1).push(ref,level)
  for(const direction of [route,route.toReversed()]){
    walk(direction,level,world=>world.outdoor=phys.outdoor)
  }
  // A successful walk can slide around a barrier. Check the line as drawn too.
  for(const [a,b,length] of segments(path)){
    const count=Math.ceil(length/.05)
    for(let i=0;i<=count;i++){
      const x=a[0]+(b[0]-a[0])*i/count,z=a[1]+(b[1]-a[1])*i/count
      assert.ok(!phys.blocked(x,plan.floor(x,z)+.118,z,.29,1.731),ref+' blocked at '+[x,z])
    }
  }
}

test('The Arts Quad crossing leads around the planted court to both legs of the Porter ramp',()=>{
  const crossing=[16.68,62.6]
  // These two footways cross between recorded vertices.
  for(const start of [[27.34,63.11],[15.31,54.2]]){
    const street=data.streets.find(s=>s.type==='foot'&&s.p[0][0]===start[0]&&s.p[0][1]===start[1])
    assert.ok(street&&segments(street.p).some(([a,b])=>distSq(...crossing,a,b)<.02**2))
  }
  approach('LIB',1,[[27.34,63.11],[19.2,62.63],crossing,[15.31,54.2],[7.99,57.74],
    P(13.888,36),P(13.888,27.038),P(1.499,27.038)])
})

test('Physics south entry clears the canopy via the mapped turn',()=>{
  approach('PHY',0,[[30.57,-42.41],[31.87,-47.6],[32.09,-55.48],[30.34,-54.66]])
})
