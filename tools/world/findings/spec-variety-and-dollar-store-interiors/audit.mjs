// Node 24, from the source root. Observation dates and owner links are in the companion spec.
// © OpenStreetMap contributors, ODbL, https://www.openstreetmap.org/copyright
// For R in 2062154 and 2062153 at https://overpass.openstreetmap.fr/api/interpreter:
// [out:json][timeout:45];area(360R)->.city;nwr[shop=variety_store](area.city);out meta center;
// Also query nwr[name~"Fairview Park",i](area.city);out tags center; in Kitchener.
// Keep only public site fields. The mall centre and operator pin are search aids.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {insideWorld,edgeRadius,CENTER} from '../../../../src/geo.ts'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'

const read=file=>readFileSync(file,'utf8')
const table=file=>read(new URL(file,import.meta.url)).trimEnd().split('\n').slice(1).map(s=>s.split('\t'))
const count=(list,key)=>Object.fromEntries(Object.entries(Object.groupBy(list,key)).map(([k,v])=>[k,v.length]))
const blocks=table('../spec-big-box-stores/leads.tsv').filter(r=>r[2]==='variety_store')
const sites=table('leads.tsv').map(([city,key,version,lon,lat,name])=>{
  const [x,z]=point(Number(lon),Number(lat))
  assert(Number.isFinite(x)&&Number.isFinite(z))
  const prior=blocks.find(r=>r[1]===key)
  if(version!=='-'){
    assert(prior,key)
    assert.equal(city,prior[0]==='2062154'?'Waterloo':'Kitchener')
    assert.deepEqual([x,z],[+prior[3],+prior[4]])
  }
  const gap=Math.hypot(x-CENTER[0],z-CENTER[1])-edgeRadius(x,z)
  return {city,key,name,x,z,inside:insideWorld(x,z),gap,outline:prior?.[5],area:prior&&+prior[6]}
})
assert.equal(new Set(sites.map(s=>s.key)).size,sites.length)
const joined=sites.filter(s=>s.outline)
assert.equal(joined.length,blocks.length)
const map=JSON.parse(read('public/assets/campus.json'))
const shops=map.blocks.filter(b=>b.shop)
const terms=/dollar|variety|mini\s?so|discount/i
const consumers=load().filter(t=>t.deps.includes('variety-and-dollar-store-interiors')).map(t=>t.id)
const city=s=>s.city
const glasgow=sites.find(s=>s.key==='node/996087997')
const [gx,gz]=point(-80.544712,43.442562)
console.log(JSON.stringify({
  date:map.date,blocks:map.blocks.length,shops:map.shops.length,marked:shops.length,
  visits:shops.filter(b=>b.visit).length,markerHits:shops.filter(b=>terms.test(b.shop)).map(b=>b.shop),consumers,
  mapped:count(joined,city),outlines:new Set(joined.map(s=>s.city+'/'+s.outline)).size,
  areas:[Math.min(...joined.map(s=>s.area)),Math.max(...joined.map(s=>s.area))],
  total:sites.length,byCity:count(sites,city),labels:count(sites,s=>s.name),
  inside:sites.filter(s=>s.inside),nearest:sites.toSorted((a,b)=>a.gap-b.gap)[0],
  glasgowMetres:Math.hypot(gx-glasgow.x,gz-glasgow.z),additional:sites.filter(s=>!s.outline)
},null,2))
