// Run from the private source root. This screens source records, not tenants.
// References and inferred assignments for this 2026-12-26 crosswalk are in the spec.
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {load} from '../../wishlist.mjs'
import data from '../../../../public/assets/campus.json' with {type:'json'}
import {uWorld} from '../../../../src/west-united-plan.ts'

const db=readBuildings('.',true)
const terms=/Radio Laurier|Radio Waterloo|CKMS|Den 1880|Digispace|Heffner Studio|Rupert Street Recording|Kitchener Public Library|Southwest Library|United College|Eastside Branch|32 University Ave(?:nue)? E|283 Duke|14 Erb St(?:reet)? W|695 Rupert|100 Rosenberg|85 Queen St(?:reet)? N|2001 University Ave/i
function screen(rows){
  return {count:rows.length,hits:rows.filter(x=>terms.test(JSON.stringify(x))).map(x=>x.id)}
}
// A is an air desk, B is a split recording suite, P is a podcast table and S is a single room.
const inventory=[
  ['Waterloo','WLUSP','A',2],['Waterloo','United','B',2],
  ['Waterloo','Eastside','B',4],['Waterloo','Vault','P',4],['Waterloo','Rupert','B',2],
  ['Kitchener','Duke','A',2],['Kitchener','Central-Zehr','S',2],
  ['Kitchener','Central-Motz','S',2],['Kitchener','Central-Broadcast','S',2],
  ['Kitchener','Central-Solo','S',1],['Kitchener','Southwest','S',2]
]
const counts=i=>Object.fromEntries(Object.entries(Object.groupBy(inventory,r=>r[i])).map(([k,v])=>[k,v.length]))
console.log(JSON.stringify({
  survey:data.date,buildings:screen(db.rows()),blocks:screen(data.blocks),shops:screen(data.shops),rooms:screen(data.rooms),
  consumers:load().filter(x=>x.deps.includes('radio-and-recording-studios')).map(x=>x.id),
  inventory,cities:counts(0),types:counts(2),suites:inventory.length,mics:inventory.reduce((a,b)=>a+b[3],0),
  desk:uWorld(-1.4,3.65),entry:uWorld(-1.4,7.3),wide:uWorld(-.05,5.1)
},null,2))
