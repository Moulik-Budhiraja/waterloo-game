// Run from source. This reads the current survey and a frozen street sample only.
import {readFileSync,readdirSync} from 'node:fs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const db=readBuildings('.'), rows=db.rows(), homes=rows.filter(r=>r.attributes.unitCount>0)
const {blocks,streets,date}=read('public/assets/campus.json')
const count=list=>[list.length,list.reduce((n,r)=>n+r.attributes.unitCount,0)]
const tally=(list,key)=>Object.entries(Object.groupBy(list,key)).sort(([a],[b])=>a.localeCompare(b)).map(([name,group])=>[name,...count(group)])
const deps=readdirSync('design/wishlist').filter(x=>x.endsWith('.json')).flatMap(x=>read('design/wishlist/'+x))
console.log('consumers',deps.filter(x=>x.deps?.includes('neighbourhood-variety-control')).map(x=>x.id))
console.log('survey',db.revision,rows.length,'housing',...count(homes))
console.log(tally(homes,r=>r.city),tally(homes,r=>r.attributes.type))
console.log('unit evidence',tally(homes,r=>r.attributes.basis.unitCount.confidence))
console.log('map',date,blocks.length,'road names',new Set(streets.filter(s=>s.type==='road'&&s.name).map(s=>s.name)).size)
console.log('Iroquois Place road paths',streets.filter(s=>s.name==='Iroquois Place').map(s=>s.p.length))
// Manual correspondence using the 2026-12-25 Region of Waterloo Address extract
// (StreetNameID 2342), game numbers and spring 2026 aerial. 130 is tentative.
const sample=[[126,222365346],[127,222365349],[128,222365345],[129,222365347],
 [130,222365344],[131,222365348],[134,222365343],[140,760113249]]
const control=sample.map(([number,id])=>{
 const r=db.byAlias('campus',id),a=r.attributes,b=blocks.find(x=>x.id===id)
 console.log(number,id,b.city.number??'-',a.type,a.storeys,a.roof,a.unitCount,a.basis.unitCount.confidence,b.city.front)
 return r
})
console.log('sample',...count(control),tally(control,r=>r.attributes.roof))
