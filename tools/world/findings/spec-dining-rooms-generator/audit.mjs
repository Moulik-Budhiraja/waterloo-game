// Run with Node 24 from the claimed source. This counts input records, not furnished rooms.
import {existsSync, readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'
const read = path => parse(readFileSync('public/assets/' + path + '.json'))
const {households, people} = read('population')
const tally = (rows, key) => Object.fromEntries(Object.entries(Object.groupBy(rows, key)).map(([k,v]) => [k,v.length]))
const students = people.filter(p => p.duty === 'student')
const homes = new Set(students.map(p => p.household))
const linked = households.filter(h => h.home != null)
const path = 'things/building-classification/placements/footprints/'
const stock = new Map()
for (const {file} of read(path + 'manifest').cells) {
  for (const {id,city,attributes} of read(path + file.replace(/\.json$/, '')).rows) {
    const {unitCount, era, basis} = attributes
    stock.set(id, {city,unitCount,era,reason:basis.era.reason})
  }
}
const positive = [...stock.values()].filter(r => r.unitCount > 0)
const providers = ['interior-layout-generator','enterable-interior-runtime','building-occupancy-registry',
  'room-furnishing-generator','interior-finish-palettes','kitchens-generator','furniture-interactions',
  'furniture-asset-contract','daily-routine-planner','household-home-routines','inventory-and-ownership',
  'tables-and-chairs-home','storage-and-shelving-home','kitchenware-and-pantry','home-electronics']
console.log(JSON.stringify({
  households:households.length, members:households.flatMap(h=>h.members).length, people:people.length,
  sizes:tally(households,h=>h.members.length), students:students.length, studentHouseholds:homes.size,
  linked:linked.map(h=>[h.home,h.members.length,homes.has(h.id)]),
  footprints:stock.size, positive:positive.length, byCity:tally(positive,r=>r.city),
  units:positive.reduce((n,r)=>n+r.unitCount,0), reasons:tally(positive,r=>r.reason),
  consumers:load().filter(i=>i.deps.includes('dining-rooms-generator')).map(i=>i.id).sort(),
  modules:providers.filter(id=>existsSync('src/things/'+id+'/thing.ts'))
},null,2))
