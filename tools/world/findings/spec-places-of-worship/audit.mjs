import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const root='public/assets/things/landmark-register/'
const {revision}=read(root+'placements/sites/manifest.json')
const {records}=read(root+revision+'.json')
const {rows}=read('tools/things/landmark-register/city.json')
const blocks=read('public/assets/campus.json').blocks
const id='places-of-worship'
const places=records.filter(r=>r.mentions.some(m=>m.item===id))
const data=rows.filter(r=>r.items.includes(id))
const count=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const parts=[...new Map(places.flatMap(p=>p.parts.map(part=>[part.id,part]))).values()]
console.log(revision,load().filter(b=>b.deps.includes(id)).length,places.length,data.length,parts.length,count(parts,p=>p.kind+'/'+p.storeys))
for(const city of ['Waterloo','Kitchener']){
 const all=rows.filter(r=>r.city===city&&r.tags.amenity==='place_of_worship')
 const group=data.filter(r=>r.city===city)
 console.log(city,all.length,group.length,new Set(group.map(r=>r.host)).size,count(group,r=>r.tags.religion),count(group,r=>r.tags.denomination),count(group,r=>r.fit))
 for(const r of group)console.log(r.host,r.name,r.tags['addr:housenumber'],r.tags['addr:street']??r.street,r.tags.denomination,r.tags.religion)
 console.log('excluded',all.filter(r=>!r.items.includes(id)).map(r=>[r.name,r.items]))
}
for(const p of parts)if(p.block)console.log('block',p.block,JSON.stringify(blocks.find(b=>b.id===p.block)))
for(const r of data)if(/43250585|43250678|144553702/.test(r.host)||/Saviour|Fo Guang|Lourdes|Salaam|Sacred Heart|Holy Trinity|Joseph|Eritrea|Coptic|Romanian/i.test(r.name))console.log(JSON.stringify(r))
for(const r of data){
 const {geometry:g,host,name}=r
 if(g.type!=='Polygon'){console.log('special',host,g.type);continue}
 const ring=g.coordinates[0].map(([lon,lat])=>[Math.round((lon+80.542)*8092000),Math.round((43.47-lat)*11111000)])
 const x=ring.map(p=>p[0]),z=ring.map(p=>p[1])
 const [west,north,east,south]=[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]
 const area=Math.abs(ring.slice(1).reduce((s,[a,b],i)=>s+x[i]*b-z[i]*a,0))/20000
 console.log('bounds',host,name,ring.length,[west,north,east,south].map(n=>n/100).join(','),(east-west)/100,(south-north)/100,area.toFixed(2))
}
console.log('hours',count(places,p=>p.hours.notice))
console.log('entrances',count(parts,p=>p.entrances.filter(e=>!e.inferred).length))
console.log('shared',Object.entries(Object.groupBy(data,r=>r.host)).filter(([,v])=>v.length>1).map(([h,v])=>[h,v.map(x=>x.name)]))
