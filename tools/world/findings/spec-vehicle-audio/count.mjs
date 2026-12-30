// From the shared source root, using the unpartitioned inputs to pack().
import {readFileSync} from 'node:fs'
import {legacy} from '../../../things/world-streaming/queries.mjs'
import {handling} from '../../../../src/road-contact.ts'
import {rows} from '../../../../src/things/ground-material-behaviour/rolling.ts'
import {load} from '../../wishlist.mjs'

const file=name=>readFileSync('public/assets/'+name)
const {cars}=legacy(JSON.parse(file('campus.json')),JSON.parse(file('assembly.json')),file('ground.bin'),file('cover.bin'))
const counts={}
for(const {body,coat,key} of cars){
  const {electric,rare,worn}=handling({body,coat,parking:key?{key}:undefined})
  const profile=electric?'EV':rare?'V8':body===1?'V6':body===3?'turbo4':'four'
  const row=counts[profile]??={total:0,worn:0,body:[0,0,0,0]}
  row.total++;row.worn+=+worn;row.body[body]++
}
console.log({parked:cars.length,keyless:cars.filter(c=>!c.key).length,counts,rows:Object.keys(rows),
  consumers:load().filter(i=>i.deps.includes('vehicle-audio')).map(i=>i.id)})
console.log(JSON.stringify(counts))
