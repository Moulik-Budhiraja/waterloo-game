import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {inventory} from '../../../../src/things/interior-shell-kit/inventory.ts'
import {fixture,planShell} from '../../../../src/things/interior-shell-kit/plan.ts'
import {selectShell} from '../../../../src/things/interior-shell-kit/selection.ts'
import {parse} from '../../../things/building-classification/pages.mjs'

const read=name=>JSON.parse(readFileSync('public/assets/'+name+'.json'))
const map=read('campus'),{households}=read('population')
const domestic=map.blocks.filter(b=>['house','apartments','residential','dormitory','terrace','detached','semidetached_house'].includes(b.kind))
const counts=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const shells=inventory(map,[])
const {floor,year,cover,substrate,era,crown,ceiling,wear,...request}=fixture()
const profiles=[1895,1975,1995,2015].map((year,i)=>{
 const p=selectShell({...request,year,palette:{floor:['hardwood','carpet','carpet','vinyl'][i]}})
 const b=planShell(p)
 return [year,p.era,p.floor,b.openings[0].w]
})
console.log({blocks:map.blocks.length,candidates:shells.candidates.length,domestic:domestic.length,
 kinds:counts(domestic,b=>b.kind),visit:domestic.filter(b=>b.visit).length,shop:domestic.filter(b=>b.shop).length,
 households:households.length,bands:counts(households,h=>h.incomeBand),links:counts(households,h=>h.home??'unlinked'),
 profiles,consumers:load().filter(i=>i.deps.includes('interior-finish-palettes')).map(i=>i.id)})
// Date-built rows from both municipalities' 2025 assessments, table 5.2.1.
for(const [city,rows] of Object.entries({Waterloo:[4530,10955,8310,7715,4830,2410,3065,5215],Kitchener:[19090,29425,12795,10355,7510,6865,6025,7755]})){
 let sum=0
 console.log(city,rows.map(n=>sum+=n))
}

const root='public/assets/things/building-classification/placements/footprints/'
const {cells}=JSON.parse(readFileSync(root+'manifest.json'))
const buildings=new Map()
for(const {file} of cells){
 for(const {id,attributes,city} of parse(readFileSync(root+file)).rows){
  const {unitCount,era,basis,collective}=attributes
  buildings.set(id,{city,unitCount,era,confidence:basis.era.confidence,reason:basis.era.reason,collective})
 }
}
const units=[...buildings.values()].filter(b=>b.unitCount>0)
console.log({buildings:buildings.size,positiveUnits:units.length,units:units.reduce((n,b)=>n+b.unitCount,0),
 city:counts(units,b=>b.city),confidence:counts(units,b=>b.confidence),periods:counts(units,b=>b.era),reason:counts(units,b=>b.reason)})
