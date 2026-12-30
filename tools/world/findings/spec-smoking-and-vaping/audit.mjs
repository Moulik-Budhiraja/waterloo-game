// Run from the game root. These are possible origins, never permission to smoke.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'

const json=path=>JSON.parse(readFileSync(path,'utf8'))
const root='public/assets/things/landmark-register/'
const {revision}=json(root+'placements/sites/manifest.json')
const {records}=json(root+revision+'.json')
const {rows}=json('tools/things/landmark-register/city.json')
const tags=new Map(rows.map(r=>[r.id,r.tags]))
function family(r){
  const t=tags.get(r.id)??{}
  if(['pub','bar','biergarten','nightclub'].includes(t.amenity)||['pub','bar','nightclub'].includes(r.category))return 'bar'
  if(['restaurant','fast_food','ice_cream','cafe'].includes(t.amenity)||r.category==='restaurant')return 'restaurant'
  if(t.office&&t.office!=='no'||r.category==='office')return 'office'
}
const places=records.filter(family)
const count=fn=>Object.fromEntries(Object.entries(Object.groupBy(places,fn)).sort().map(([k,v])=>[k,v.length]))
console.log(JSON.stringify({revision,records:records.length,origins:places.length,unique:new Set(places.map(r=>r.id)).size,
  byCity:count(r=>r.city+'/'+family(r)),byPhase:count(r=>r.phase),withBlock:places.filter(r=>r.parts.some(p=>Number.isFinite(p.block))).length,
  consumers:load().filter(r=>r.deps.includes('smoking-and-vaping')).map(r=>r.id).sort(),
  examples:places.filter(r=>/Molly Bloom|Lazeez|Courthouse/.test(r.name)).map(r=>[r.id,r.name,r.city,family(r)])},null,2))
