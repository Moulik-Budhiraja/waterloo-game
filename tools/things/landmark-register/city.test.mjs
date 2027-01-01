import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join,resolve} from 'node:path'
import {ledger,parse,posted} from './city.mjs'
import {assets,inputs,publish,survey} from './import.mjs'
import {load} from '../../world/wishlist.mjs'
import {readFamily} from '../placement-data/cli.mjs'
const read=path=>JSON.parse(fs.readFileSync(path))
const folder=join(assets,'placements/sites')
const manifest=read(join(folder,'manifest.json'))
const {records,digest}=read(join(assets,manifest.revision+'.json'))
const data=ledger()
const expected=new Set(Object.values(data.crosswalk).flat())
function compare(ids){
 const actual=new Set(ids)
 for(const id of expected)assert(actual.has(id),'missing destination '+id)
 for(const id of actual)assert(expected.has(id),'unexpected destination '+id)
}
test('reviewed subjects, runtime rows, aliases and occupied cells agree',()=>{
 const briefs=load().filter(b=>b.deps.includes('landmark-register'))
 assert.deepEqual(briefs.map(b=>b.id).sort(),data.refs.map(b=>b.item).sort())
 const places=briefs.filter(b=>['landmark','asset'].includes(b.kind))
 assert.equal(places.length,247)
 const links=places.flatMap(b=>b.refs.flatMap(u=>u.match(/openstreetmap.org\/(\w+\/\d+)/)?.[1]??[]).map(k=>[b.id,k]))
 assert.equal(links.length,422)
 assert.deepEqual(links,data.mentions.map(([id,k])=>[id,k]))
 assert.equal(places.filter(b=>!links.some(([id])=>id===b.id)).length,7)
 assert.equal(new Set(links.map(x=>x[1])).size,416)
 for(const b of places){
  const ids=records.filter(p=>p.mentions.some(m=>m.item===b.id)).map(p=>p.id).sort()
  assert(ids.length,b.id)
  assert.deepEqual(ids,data.crosswalk[b.id],b.id)
 }
 compare(data.rows.map(r=>r.id))
 compare(records.map(r=>r.id))
 const layer=readFamily('landmark-register','sites')
 compare(layer.rows().flatMap(r=>r.attributes.places))
 const visited=new Set()
 for(const cell of manifest.cells){
  for(const row of read(join(folder,cell.file)).rows){
   assert.equal(row.attributes.digest,digest)
   assert.deepEqual(layer.get(row.id).attributes,row.attributes)
   for(const id of row.attributes.places)visited.add(id)
  }
 }
 compare(visited)
 const missing=data.crosswalk['waterloo-fire-stations'][1]
 assert.throws(()=>compare(records.filter(p=>p.id!==missing).map(p=>p.id)),new RegExp(missing))
 const counts={}
 for(const [city,group] of Object.entries({...Object.groupBy(records,p=>p.city),union:records})){
  counts[city]={total:group.length}
  for(const field of ['category','phase','roles','employers','storeys','kind','confidence','week']){
   const values=group.flatMap(p=>['roles','employers'].includes(field)?p[field]:field==='kind'?p.zones.map(z=>z.kind):
    field==='week'?[JSON.stringify(p.hours.week)]:['storeys','confidence'].includes(field)?p.parts.map(q=>q[field]):[p[field]])
   counts[city][field]=Object.fromEntries(Object.entries(Object.groupBy(values,String)).map(([v,list])=>[v,[list.length,values.length]]))
  }
 }
 if(process.env.LANDMARK_COUNTS)fs.writeFileSync(process.env.LANDMARK_COUNTS,JSON.stringify(counts))
 console.log('places',counts.Waterloo.total,counts.Kitchener.total,counts.union.total,'parts',layer.rows().length,'cells',manifest.cells.length)
})
test('fresh city build matches deployed catalogue, audit and every cell',t=>{
 const root=fs.mkdtempSync(resolve('..','city-rebuild-'))
 t.after(()=>fs.rmSync(root,{force:true,recursive:true}))
 const revision=publish({...survey(),city:data},root,resolve('..'))
 assert.equal(revision,manifest.revision)
 for(const d of [inputs,assets])for(const file of fs.readdirSync(join(root,d),{recursive:true})){
  const path=join(d,file)
  if(fs.statSync(join(root,path)).isFile())assert(fs.readFileSync(path).equals(fs.readFileSync(join(root,path))),path)
 }
})
test('posted service days wrap through Sunday, keep split shifts and overnight spill',()=>{
 const w=parse('Fr-Mo 11:00-13:00,17:00-02:00; Tu off')
 assert.deepEqual(w[0],[[660,780],[1020,1560]])
 assert.deepEqual(w[1],w[6])
 assert.deepEqual(w[2],[])
 assert.equal(parse('unknown'),undefined)
})
test('posted holiday hours and yearly closures are kept beside the week',()=>{
 const weekdays=[[],...Array.from({length:5},()=>[[540,1020]]),[]]
 assert.deepEqual(posted('Mo-Fr 09:00-17:00; PH off; Dec 24 off; Jan 02 off'),{week:weekdays,holiday:[],yearly:['12-24','01-02']})
 assert.deepEqual(posted('Mo-Fr 09:00-17:00; Sa,Su,PH off'),{week:weekdays,holiday:[]})
 assert.deepEqual(posted('Mo-Fr 09:00-17:00; PH 10:00-02:00').holiday,[[600,1560]])
 assert.deepEqual(posted('Mo-Fr 09:00-17:00'),{week:weekdays})
 // Holiday hours that match the whole week add nothing.
 assert.deepEqual(Object.keys(posted('Mo-Su,PH 06:30-20:30')),['week'])
 assert.deepEqual(Object.keys(posted('24/7')),['week'])
 // A rule that is not understood still leaves the whole text unparsed.
 assert.equal(posted('24/7; Dec 24 16:00-10:00 off; easter -2 days off'),undefined)
})
test('every place whose posted hours name a holiday or yearly closure keeps it',()=>{
 for(const p of records){
  const text=p.hours.notice??'',inferred=text.startsWith('Inferred')
  const off=!inferred&&/PH off/.test(text),dates=inferred?[]:[...text.matchAll(/; (Dec|Jan) (\d\d) off/g)].map(m=>(m[1]==='Dec'?'12-':'01-')+m[2])
  if(off)assert.deepEqual(p.hours.holiday,[],p.id)
  assert.deepEqual(p.hours.yearly??[],dates,p.id)
  if(!/PH/.test(text)||inferred)assert.equal(p.hours.holiday,undefined,p.id)
 }
 assert.equal(records.filter(p=>p.hours.holiday).length,25)
 assert.equal(records.filter(p=>p.hours.yearly).length,6)
})
