import {places} from '../../../../src/hud.ts'
import {load} from '../../wishlist.mjs'
import {readFileSync} from 'node:fs'
import {point} from '../../../elevation.mjs'
const rows=load(), city=rows.filter(i=>i.file==='city-landmarks.json')
const uses=rows.filter(i=>i.deps.includes('landmark-register'))
const sites=uses.filter(i=>['landmark','asset'].includes(i.kind))
const byType=a=>Object.fromEntries(Object.entries(Object.groupBy(a,x=>x.split('/')[0])).map(([k,v])=>[k,v.length]))
const refs=sites.flatMap(i=>(i.refs??[]).flatMap(u=>u.match(/openstreetmap\.org\/(way|relation|node)\/\d+/)?.[0].split(".org/")[1]??[]))
const keys=[...new Set(refs)]
console.log('city, city consumers, all consumers, place briefs',city.length,uses.filter(i=>city.includes(i)).length,uses.length,sites.length)
console.log('HUD shortcuts',places.length,'by kind',Object.fromEntries(Object.entries(Object.groupBy(uses,i=>i.kind)).map(([k,v])=>[k,v.length])))
console.log('other files',uses.filter(i=>!city.includes(i)).map(i=>i.id))
console.log('refs',refs.length,byType(refs),'unique',keys.length,byType(keys))
const missing=sites.filter(i=>!i.refs?.some(u=>/openstreetmap\.org\/(way|relation|node)\/\d+/.test(u)))
console.log('without element',missing.length,missing.map(i=>i.id))
console.log('shared',Object.entries(Object.groupBy(refs,x=>x)).filter(([,v])=>v.length>1).map(([k])=>k))
const campus=JSON.parse(readFileSync('public/assets/campus.json'))
console.log('snapshot',campus.date,'blocks',campus.blocks.length,'positive way matches',campus.blocks.filter(b=>keys.includes('way/'+b.id)).length)
console.log('ION',sites.filter(i=>i.id.startsWith('ion-station-')).length)
const lib=campus.blocks.find(b=>b.id===43251385)
console.log('library',lib.name,lib.p.length,lib.levels,lib.entries)
if(process.argv.includes('--wants')) for(const i of uses) console.log(i.id,i.title,i.want,i.refs)
const controls=JSON.parse(readFileSync(new URL('controls.json',import.meta.url)))
console.log(controls.credit,controls.snapshot)
for(const {id,version,timestamp,ring} of controls.ways){
 const entries=ring.slice(1).filter(n=>n[3])
 console.log('way',id,version,timestamp,ring.length,ring[0][0]===ring.at(-1)[0],entries.length)
 for(const [key,lon,lat,kind] of entries) if(kind==='main') console.log(key,lon,lat,point(lon,lat))
}
