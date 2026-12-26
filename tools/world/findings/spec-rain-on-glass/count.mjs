// Count the actual near producer, keeping split pieces distinct from damage keys.
import {MeshBasicMaterial} from 'three'
import {data,plan} from '../../../../tests/world.mjs'
import {Architecture} from '../../../../src/buildings.ts'
import {exterior} from '../../../../src/things/audio-system/panes.ts'
import {inventory,surfaces} from '../../../../src/things/storefront-kit/coverage.ts'
import {parking} from '../../../../src/things/vehicle-framework/parking.ts'
import {variants} from '../../../../src/things/grt-bus-fleet/index.ts'
import {terminalRoofs} from '../../../../src/terminal-plan.ts'
import {load} from '../../wishlist.mjs'

const count=values=>Object.fromEntries(Object.entries(Object.groupBy(values,v=>v)).map(([k,v])=>[k,v.length]))
const shelters=data.streetPlan.posts.filter(p=>p[3]==='shelter')
const arch=new Architecture(plan,{walls:new MeshBasicMaterial(),air:{},poster:{sign(){}}})
const spans=Map.groupBy(inventory(plan.layouts),s=>s.building)
const rows=[]
for(const l of plan.layouts){
  const m=arch.make(l,true),faces=exterior.get(m.group)??[]
  const shop=spans.get(l.b.id)?.flatMap(s=>surfaces(s,faces))??[]
  rows.push({id:l.b.id,external:!exterior.has(m.group),pieces:faces.length,keys:new Set(faces.map(p=>p.of)).size,shop:shop.length})
  m.group.traverse(o=>o.geometry?.dispose())
}
const sum=key=>rows.reduce((n,r)=>n+r[key],0)
console.log({date:data.date,blocks:data.blocks.length,layouts:rows.length,external:rows.filter(r=>r.external).length,withGlass:rows.filter(r=>r.pieces).length,
  pieces:sum('pieces'),keys:sum('keys'),shops:spans.size,shopLights:sum('shop'),
  targets:rows.filter(r=>[2100280106,222365343].includes(r.id)),
  shelters:count(shelters.map(p=>p[4]??'default')),faces:3*shelters.length,
  davis:shelters.filter(p=>p[4]==='davis'),heated:terminalRoofs.flatMap(r=>r.rooms).length,
  parked:parking.length,models:count(parking.map(p=>p.model)),coaches:variants.length,
  consumers:load().filter(i=>i.deps.includes('rain-on-glass')).map(i=>i.id)})
