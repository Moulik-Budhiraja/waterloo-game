// Run from the source root with Node 24. These are leads, not private inventories.
import {existsSync, readFileSync} from 'node:fs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {load} from '../../wishlist.mjs'
import {plan, data, ground, phys} from '../../../../tests/world.mjs'
import {insideWorld, local} from '../../../../src/geo.ts'
import {homeEntries, homes} from '../../../../src/city-homes.ts'
import {catalogue} from '../../../../src/things/tools-and-yard-equipment/index.ts'
import {draw} from '../../../../src/things/crafting-system/rules.ts'
import {products} from '../../../../src/things/crafting-system/catalogue.ts'

const json = file => JSON.parse(readFileSync(file, 'utf8'))
const rows = [...readBuildings('.', true).rows()]
const types = new Map(rows.map(r => [r.attributes.legacy, r.attributes.type]))
const count = (rows, pick) => Object.fromEntries(Object.entries(Object.groupBy(rows, pick)).map(([k, v]) => [k, v.length]))
for (const city of ['Waterloo', 'Kitchener']) {
  const all = rows.filter(r => r.city === city).map(r => r.attributes)
  const hosts = all.filter(a => a.condition === 'standing' && a.unitCount > 0)
  console.log(city, all.length, hosts.length, hosts.reduce((n, a) => n + a.unitCount, 0),
    count(all.filter(a => ['shed', 'garage'].includes(a.type)), a => a.type))
}
const layouts = plan.layouts.filter(l => homes.has(l.b.city?.style) && !l.b.lifted && insideWorld(...l.origin))
const cuts = layouts.flatMap(({b, edges}) => edges.flatMap(e => homeEntries(b, e).filter(d => d.garage).map(d => {
  const [x, z] = local(e.x, e.z, e.yaw, d.x, 0)
  return {id:b.id, type:types.get(b.id), x, z, width:d.w, blocked:phys.blocked(x, ground.at(x,z)+.14, z, .30, 1.74)}
})))
console.log(data.date, layouts.length, new Set(cuts.map(c => c.id)).size, cuts.length, count(cuts, c => c.type),
  cuts.filter(c => c.blocked).length, cuts.find(c => c.id === 760090112))
const {households} = json('public/assets/population.json')
console.log(households.length, count(households, h => h.tenure),
  households.filter(h => h.home != null).map(h => [h.id, h.home, cuts.filter(c => c.id === h.home).length]))
const wishlist = load()
console.log('consumers', wishlist.filter(i => i.deps.includes('home-workshops')).map(i => i.id))
for (const id of wishlist.find(i => i.id === 'home-workshops').deps)
  console.log(id, existsSync('src/things/'+id+'/thing.ts'))
console.log('catalogue', catalogue.length)
for (const id of ['saw','hammer','drill']) {
  const {extension} = json('public/assets/things/tools-and-yard-equipment/'+id+'/manifest.json')
  console.log(id, extension.size, extension.dryGrams)
}
console.log('routes', products.length, products.flatMap(p => p.routes).filter(r =>
  r.discipline === 'metal' && r.needs.some(n => n.capability === 'lathe')).length)
for (const actor of ['player', 'p0001']) console.log(actor, draw(12345, actor, 'wood', 1))
for (const [wood, metal] of [[35,1],[55,2],[75,4],[90,8]]) {
  const bins = [0,0,0,0]
  for (let i=0; i<10000; i++) {
    const m = i < 100*metal
    const w = i < 95*metal || (i >= 100*metal && i < 100*wood+5*metal)
    bins[2*Number(m)+Number(w)]++
  }
  console.log({wood, metal, neitherWoodMetalBoth:bins})
}

// A matched key proves neither consent nor a perpetual right after a lock change.
const {createInventory, itemId} = await import('../../../../src/things/inventory-and-ownership/index.ts')
const provider = 'workshop-survey'
const id = itemId(provider, 'key', 0)
const minute = Date.parse('2026-10-10T17:00:00Z') / 60000
let inventory = createInventory()
inventory.register(provider, 1, {units:[{key:'key', owner:'H',
  def:{kind:'key', size:[60,25,5], mass:20, credentials:[{lock:'G', version:1, uses:['entry']}]},
  place:{city:'Waterloo', room:'garage', anchor:'peg', level:0, xyz:[0,1,0], q:[0,0,0,1]}}]})
function commit(actor, change) {
  const request = {producer:provider, serial:inventory.serial(provider), actor, minute, expected:{}, changes:[{id,...change}]}
  const plan = inventory.preview(request)
  if (plan.status !== 'valid') throw Error(JSON.stringify(plan))
  const result = inventory.commit({...request,expected:plan.expected})
  if (result.status !== 'committed') throw Error(JSON.stringify(result))
}
function inspect(label) {
  const {physical, permission} = inventory.access('player', id, 'G', 'entry', {minute})
  const key = inventory.get(id)
  console.log(label, minute, physical, permission, key.owner, key.holder, key.thefts?.length ?? 0)
}
inspect('before')
commit('player', {kind:'take', case:'C', location:'peg', place:{actor:'player',slot:'right'}})
commit('player', {kind:'stow', place:{actor:'player',slot:'pocket1'}})
inventory = createInventory(structuredClone(inventory.save()))
inspect('after reload')
commit('H', {kind:'rekey', lock:'G'})
inspect('after rekey')
