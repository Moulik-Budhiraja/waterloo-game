// Run from source. Keep source amenity, registry category and physical rooms distinct.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const json=file=>JSON.parse(readFileSync(file))
const base='public/assets/things/landmark-register/'
const {revision}=json(base+'placements/sites/manifest.json')
const {records}=json(base+revision+'.json')
const {rows}=json('tools/things/landmark-register/city.json')
const tags=new Map(rows.map(r=>[r.id,r.tags?.amenity]))
const wanted=r=>['pub','bar'].includes(r.category)||['pub','bar'].includes(tags.get(r.id))
const targets=records.filter(wanted)
const tally=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]))
const venues=targets.map(r=>({id:r.id,city:r.city,name:r.name,phase:r.phase,amenity:tags.get(r.id),category:r.category,
  blocks:[...new Set(r.parts.map(p=>p.block).filter(Number.isFinite))]}))
// Inferred programme for this snapshot, never an observation of a floor.
const classes={
  games:['site-node-974207040','site-way-467842061'],
  arcade:['aok-craft-beer-arcade','site-node-5410016883'],
  student:['site-way-39606016','the-pub-on-king','revive-bar'],
  sports:['bobby-obriens','mortys-pub'],
  hall:['oktoberfest-festhallen']
}
const programme=v=>Object.keys(classes).find(k=>classes[k].includes(v.id))??'house'
const consumers=load().filter(r=>r.deps.includes('pub-and-bar-interiors')).map(r=>r.id)
console.log(JSON.stringify({revision,records:records.length,venues:venues.length,distinct:new Set(venues.map(r=>r.id)).size,
  inferred:tally(venues,programme),rawOnly:rows.filter(r=>['pub','bar'].includes(r.tags?.amenity)&&!targets.some(t=>t.id===r.id)).map(r=>r.id),
  source:tally(venues,r=>r.city+'/'+r.amenity),registered:tally(venues,r=>r.city+'/'+r.category+'/'+r.phase),
  withBlock:venues.filter(r=>r.blocks.length).length,blocks:new Set(venues.flatMap(r=>r.blocks)).size,
  direct:consumers.length,consumers,ledger:venues},null,2))
