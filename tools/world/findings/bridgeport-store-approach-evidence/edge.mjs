// Run in the synchronized checkout with Node 24.
import assert from 'node:assert/strict'
import {CENTER,edgeRadius,insideWorld} from '../../../../src/geo.ts'
import {ground,phys} from '../../../../tests/world.mjs'
import {point} from '../../../elevation.mjs'

const sites = {
  historicalBay:[2124.15,21.05],
  nativeBay:[2124.469,21.988],
  4058:point(-80.513242,43.471273),
  4057:point(-80.513589,43.471278),
  enterEstimate:[2116.42,10.49],
  otherRoute2835:point(-80.513906,43.471148)
}
for(const [name,[x,z]] of Object.entries(sites)){
  const dx=x-CENTER[0], dz=z-CENTER[1], d=Math.hypot(dx,dz)
  const edge=edgeRadius(x,z)
  const at=r=>[CENTER[0]+dx*r/d,CENTER[1]+dz*r/d]
  assert.ok(!insideWorld(x,z))
  assert.ok(insideWorld(...at(edge-.01)) && !insideWorld(...at(edge+.01)))
  const start=at(edge-.2)
  const y=ground.at(...start)
  const finish=phys.move(...start,y,dx*.4/d,dz*.4/d)
  assert.ok(insideWorld(...finish,-1e-6))
  assert.ok(Math.hypot(finish[0]-at(edge)[0],finish[1]-at(edge)[1])<.001)
  const pair=p=>p.map(v=>+v.toFixed(3)).join(',')
  console.log(name,pair([x,z]),'radius',edge.toFixed(2),'gap',(d-edge).toFixed(2),
    '1200-only gap',(d-1200).toFixed(2),'edge',pair(at(edge)),'0.4 m replay',pair(start),'to',pair(finish))
}
const [dx,dz]=[2133.2-2115.1,14.3-27.8], len=Math.hypot(dx,dz)
const a=Math.hypot(.803,.598), dot=(dx*.803+dz*.598)/(len*a)
console.log('canopy m',len.toFixed(3),'SE normal',[-dz/len,dx/len],
  'angle',Math.acos(dot)*180/Math.PI,'3 m drift',3*dot)
assert.ok(Math.abs(dot)>.28)
