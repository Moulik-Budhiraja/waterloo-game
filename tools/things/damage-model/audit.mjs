import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {data,interior as build,phys,site,venues,plan,labels} from '../../../tests/world.mjs'
import {replaced} from '../../../src/south-campus-tables.ts'
import {superseded} from '../../../src/arts-furniture.ts'
import {Architecture} from '../../../src/buildings.ts'
import {MeshLambertMaterial} from 'three'
import {exterior} from '../../../src/things/audio-system/panes.ts'
import {storeys} from '../../../src/room.ts'
import {DamageModel,accepts} from '../../../src/things/damage-model/model.ts'
import {interior,pane,roomKey,seats,placedFurniture,vehicle,shell,lines,furniture} from '../../../src/things/damage-model/catalogue.ts'
import {lesterParts,fleetPanel} from '../../../src/things/damage-model/transactions.ts'
import {load} from '../../world/wishlist.mjs'

const town=JSON.parse(readFileSync('public/assets/population.json'))
const keys=new Set(),profiles=new Map(),counts={},model=new DamageModel()
let floors=0,returns=0
function check(d){
  assert(!keys.has(d.key),'Duplicate '+d.key)
  keys.add(d.key)
  const group=[d.owner,d.kind,d.profile,d.source].join('/')
  counts[group]=(counts[group]??0)+1
  const off=model.registerPart(d)
  if(!profiles.has(group)){
    profiles.set(group,d)
    model.contact(d.key,'audit','tool')
  }
  const p=model.readPart(d.key)
  if(profiles.get(group)===d)assert(p.cp<100)
  else assert.equal(p.cp,100)
  off()
  const second=model.registerPart(d)
  assert.deepEqual(model.readPart(d.key),p)
  second()
  returns++
}
for(const name of ['walls','headers'])for(const {def} of shell(phys[name],name))check(def)
const street=new Set()
for(const b of lines(phys.outdoor))if(b.placement)street.add(b.placement)
for(const key of street)check(furniture(key,'props'))
const exclusions={superseded:[],southTables:[],placementFilter:[]}
for(const [row,[x,z,kind]] of data.props.entries()){
  if(!/^(bench|table)/.test(kind)||street.has('props:'+row+'/0/'+kind))continue
  exclusions[superseded(x,z,kind)?'superseded':replaced(x,z,kind)?'southTables':'placementFilter'].push(row)
}
assert.equal(street.size+Object.values(exclusions).flat().length,data.props.filter(p=>/^(bench|table)/.test(p[2])).length)
let mapped=0
for(const {top,frame} of placedFurniture(site)){
  check(top);check(frame);mapped++
}
const arch=new Architecture(plan,{...labels,walls:new MeshLambertMaterial()})
let shells=0
for(const l of plan.layouts){
  const {group}=arch.make(l,true)
  for(const [i] of (exterior.get(group)??[]).entries())check(pane('shell:'+l.b.id+'/0',i,'shell'))
  group.traverse(node=>node.geometry?.dispose())
  shells++
}
for(const l of venues)for(const floor of storeys(l)){
  const room=build(l,floor)
  for(const {def} of interior(room))check(def)
  for(const {def} of seats(room))check(def)
  for(const [i] of room.panes.entries())check(pane(roomKey(room),i,'room'))
  for(const off of room.cleanup)off()
  floors++
}
for(const car of site.cars)if(car.parking)for(const d of vehicle(car.parking.key))check(d)
for(const car of town.fleet)for(const d of vehicle('town/'+car.id))check(d)
for(const d of [...lesterParts,fleetPanel('SIM-CIVIC-01')])check(d)
const saved=model.save()
assert(accepts(saved))
const reboot=new DamageModel(saved)
for(const d of profiles.values()){
  reboot.registerPart(d)
  assert.deepEqual(reboot.readPart(d.key),model.readPart(d.key))
  assert(reboot.readPart(d.key).cp<100)
}
assert.equal(saved.parts.length,profiles.size)
assert.equal(returns,keys.size)
console.log(JSON.stringify({date:data.date,blocks:data.blocks.length,rooms:data.rooms.length,props:data.props.length,
  furniture:data.props.filter(p=>/^(bench|table)/.test(p[2])).length,venues:venues.length,floors,
  people:town.people.length,fleet:town.fleet.length,consumers:load().filter(i=>i.deps.includes('damage-model')).length,
  placed:street.size,exclusions,mapped,shells,counts,keys:keys.size,returns,changed:profiles.size},null,2))
