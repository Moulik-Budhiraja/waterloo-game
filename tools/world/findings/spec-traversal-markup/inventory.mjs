// Node 24, from the shared source root. Count source rows separately from live objects.
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {furniture,places} from '../../../../src/arts-furniture.ts'
import {apron,steps,tread,rise,porterGrade,stairBottom,porterFloor,porterPoint} from '../../../../src/porter-plan.ts'
import {readAsset,socketsFor,shapesFor} from '../../../../src/things/asset-pipeline/index.ts'
const read=p=>JSON.parse(readFileSync('public/assets/'+p,'utf8'))
const campus=read('campus.json'),base='things/asset-pipeline/'
const compat=read(base+'compatibility.json').files
const bench=readAsset(read(base+'court-bench/manifest.json'))
const glb=readdirSync('public',{recursive:true}).filter(p=>/\.glb$/i.test(p)).sort()
const models=Object.fromEntries(Object.entries(Object.groupBy(furniture,r=>r[0])).map(([name,v])=>[name,v.length]))
const untallied=glb.filter(p=>!compat.some(c=>c.path===p))
const consumers=load().filter(i=>i.deps.includes('traversal-markup')).map(i=>i.id)
console.log('consumers',consumers.length,consumers.join(', '))
console.log('public glb, compatibility files, selectors, other files',glb.length,compat.length,
  compat.flatMap(c=>c.records).length,untallied.length)
console.log('campus snapshot',campus.date)
for(const k of ['blocks','trees','props','streets','areas'])console.log(k,campus[k].length)
console.log('court',models,'seat slots',(models.Backed+models.Backless)*places.length)
for(const flags of [{},{timber:false},{present:false}]){
  const s={instance:'probe',...flags}
  console.log(flags,'sockets, shapes',socketsFor(bench,s).length,shapesFor(bench,s).length)
}
const seat=shapesFor(bench,{instance:'probe'}).find(q=>q.id==='seat')
console.log('seat top',seat.center[1]+seat.size[1]/2,'front',seat.center[2]+seat.size[2]/2)
console.log('stairs',steps,'rise',rise,'end',stairBottom)
for(const i of [0,steps-1]){
  const v=apron+tread*(i+.5)
  console.log(i,'local v, top, floor',v,porterGrade-i*rise,porterFloor(...porterPoint(0,v)))
}
