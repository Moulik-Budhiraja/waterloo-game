// From the source root with Node 24. See the spec for dates and provenance.
// Distances and areas here describe the mapped outlines, including overhangs.
import {readFileSync} from 'node:fs'
import proj4 from 'proj4'
import {load} from '../../wishlist.mjs'
import {point} from '../../../elevation.mjs'
import {CENTER,edgeRadius,insideWorld,midpoint,winding} from '../../../../src/geo.ts'

const item='bridgeport-plaza-and-walmart'
const json=path=>JSON.parse(readFileSync(path,'utf8'))
const dir='public/assets/things/landmark-register/'
const {revision}=json(dir+'placements/sites/manifest.json')
const {records}=json(dir+revision+'.json')
const rows=records.filter(p=>p.mentions.some(m=>m.item===item))
const ids=new Set(rows.flatMap(p=>p.parts.map(q=>q.id)))
console.log('catalogue',revision,'mentions',rows.length,'parts',ids.size,
  'children',rows.filter(p=>p.parent==='site-way-140172785').length,
  'blocks',rows.filter(p=>p.parts.some(q=>q.block!==null)).length,
  'Kindred',records.filter(p=>p.parts.some(q=>q.way===237176856)).map(p=>p.id))
console.log('dependants',load().filter(p=>p.deps.includes(item)).map(p=>p.id))
for(const p of rows)console.log(p.id,p.name,p.parts[0].way,p.parts[0].entrances[0]?.point)

const {leaseSquareFeet,utm17N}=json(new URL('observations.json',import.meta.url))
const leases=Object.entries(leaseSquareFeet)
const foods=['20960-A01113A','20960-A01117A','20960-A01119A','20960-A01130A',
  '20960-A01132A','20960-A01133A','20960-C01001A','20960-C01002A','20962-A01003A']
const sum=rows=>rows.reduce((s,[,[,n]])=>s+n,0)
for(const prefix of ['','20960-A01','20960-A02','20960-B','20960-C','20962-A']){
  const group=leases.filter(([k])=>k.startsWith(prefix))
  console.log(prefix||'all',group.length,sum(group),'ft²',sum(group)*.09290304,'m²')
}
const food=leases.filter(([k])=>foods.includes(k))
console.log('food leases',food.length,food.map(([,v])=>v[0]))
const projection=proj4('+proj=utm +zone=17 +datum=NAD83 +units=m +no_defs','EPSG:4326')
const project=p=>point(...projection.forward(p))
const round=v=>Number(v.toFixed(3))
const length=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const report=(id,p)=>console.log(id,p,'in world',insideWorld(...p),'radius',round(edgeRadius(...p)),
  'excess',round(length(p,CENTER)-edgeRadius(...p)))
utm17N[9927]=json(new URL('../bridgeport-store-approach-evidence/9927.json',import.meta.url)).slice(0,-1)
for(const [id,ring] of Object.entries(utm17N)){
  const site=ring.map(project)
  console.log(id,ring.length,'vertices',round(Math.abs(winding(ring))),'m²',
    'inside vertices',site.filter(p=>insideWorld(...p)).length)
  report('box centre',midpoint(site))
  console.log(site.map(([x,z],i)=>i+'=('+x+','+z+')').join(' '))
  if(id==='9927')for(const [a,b] of [[29,28],[20,21],[16,17]]){
    console.log('edge',a,b,round(length(ring[a],ring[b])),'UTM m',round(length(site[a],site[b])),'game m')
  }
}
for(const [id,p] of Object.entries({A:[2125.86,23.94],S:[2199.15,-48.61],K:[1843,232],enter:[2116.42,10.49]}))report(id,p)
console.log('inferred Walmart portal to sign',round(length([2153.33,-8.88],[2116.42,10.49])),'m')
