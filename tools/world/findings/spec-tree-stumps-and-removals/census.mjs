// Node 24, from source. Pass a new sibling directory for the two surveys.
// Pass that directory and --offline to recount without contacting the cities.
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {insideWorld} from '../../../../src/geo.ts'
import {hash} from '../../../../src/things/material-library/catalog.ts'
import {read} from '../spec-city-tree-inventory/survey.mjs'

const map=JSON.parse(readFileSync('public/assets/campus.json')).trees
const legacy=new Set(map.map(([x,z])=>[x,z].map(n=>Math.round(n*100)).join()))
const edits={}
const all=['w','k'].flatMap(city=>{
 const survey=read(city)
 edits[city]=JSON.parse(readFileSync(join(process.argv[2],city+'-layer.json'))).editingInfo.dataLastEditDate
 return survey.map(r=>({...r,city}))
})
const standing=new Set(all.filter(r=>['Existing','ACTIVE'].includes(r.STATUS)).map(r=>r.p.join()))
const rows=all.filter(r=>['Stump','Stumped','To Be Stumped','To Be Removed','REMOVED'].includes(r.STATUS))
const anchor=r=>r.p.join()
const cell=r=>r.p.map(n=>Math.floor(n/25600)).join()
const local=r=>insideWorld(...r.p.map(v=>v/100))
const group=(list,by)=>Object.fromEntries(Object.entries(Object.groupBy(list,by)).map(([k,a])=>[k,a.length]).sort())
const copies=group(rows,anchor)
const date=r=>r.city==='w'?r.REMOVED_DATE:r.STATUS_DATE
const age=r=>date(r)==null?null:Math.floor((edits[r.city]-date(r))/86400000)
const band=r=>age(r)==null?'unknown':age(r)<0?'future':age(r)<7?'0-6':age(r)<30?'7-29':age(r)<365?'30-364':
 age(r)<395?'365-394':age(r)<730?'395-729':'730+'
const key=r=>r.city+'-'+(r.GLOBALID_1?.toLowerCase().replace(/[{}]/g,'')??r.id)
const conflict=r=>standing.has(anchor(r))?'standing':legacy.has(anchor(r))?'legacy':copies[anchor(r)]>1?'multiple':'single'
const summary=r=>[key(r),r.id,r.p,r.STATUS,r.latin,r.d,date(r),age(r),conflict(r),r.REMOVED_REASON]
for(const [status,list] of Object.entries(Object.groupBy(rows,r=>r.STATUS))){
 const sizes=list.map(r=>r.d).filter(d=>d>0&&d<=250)
 const singles=list.filter(r=>conflict(r)==='single')
 console.log(status,JSON.stringify({n:list.length,inside:list.filter(local).length,dates:group(list,band),
  standingOrHistory:group(list,conflict),singleDates:group(singles,band),localSingleDates:group(singles.filter(local),band),
  usable:sizes.length,min:Math.min(...sizes),max:Math.max(...sizes),locations:group(list,r=>r.TREE_TYPE??r.LOCATION)}))
 for(const part of Object.values(Object.groupBy(singles,band))){
  const sample=part.find(local)??part.find(r=>cell(r)==='6,6')??part[0]
  console.log('example',JSON.stringify(summary(sample)))
 }
}
for(const city of ['w','k','both']){
 const list=rows.filter(r=>city==='both'||r.city===city),cells=group(list,cell)
 console.log(city,list.length,'anchors',Object.keys(group(list,anchor)).length,'cells',Object.keys(cells).length,
  'peak',Object.entries(cells).sort((a,b)=>b[1]-a[1])[0],'inside',list.filter(local).length,
  'coincidences',group(list,conflict),'art',group(list,r=>hash(key(r),'scar')>>>30))
}
console.log('controls',rows.filter(r=>[10305523,10114633].includes(r.id)).map(summary))
console.log('occupant',all.filter(r=>r.city==='w'&&r.id===10224738).map(r=>[key(r),r.p,r.STATUS,r.latin]))
for(const [city,area] of [['w','0,1'],['k','6,6']]){
 const list=rows.filter(r=>r.city===city&&cell(r)===area)
 console.log('cell',area,group(list,r=>r.STATUS))
 console.log('sample',list.filter(r=>[10305523,197207].includes(r.id)).map(summary))
}
console.log('history multiplicity',group(Object.values(copies),n=>n))
console.log('direct consumers',readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
 .filter(row=>row.deps.includes('tree-stumps-and-removals')).map(row=>row.id))
