// Run with Node 24 in the repository root. No network or writes.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {inRing, insideWorld, distSq, winding, midpoint} from '../../../../src/geo.ts'
import {project} from '../../../things/placement-data/geometry.mjs'
import {civic, roofs} from './survey.mjs'

const read = file => JSON.parse(readFileSync(file, 'utf8'))
const directory = 'public/assets/things/landmark-register/'
const {revision} = read(directory + 'placements/sites/manifest.json')
const item = 'beechwood-plaza'
const places = read(directory + revision + '.json').records.filter(p => p.mentions.some(m => m.item === item))
const campus = read('public/assets/campus.json')
const ways = new Set(places.flatMap(p => p.parts.map(s => s.way)))
const dependants = load().filter(q => q.deps.includes(item))
console.log('register', revision, places.length, 'places,', ways.size, 'ways,', places.filter(p => p.parts[0].entrances[0]?.inferred).length, 'inferred entrances')
console.log('direct dependants', dependants.map(q => q.id))
console.log('campus', campus.date, 'blocks', campus.blocks.length, 'matching IDs', campus.blocks.filter(b => ways.has(b.id)).length)
console.log('midpoints in roofs', campus.blocks.filter(b => Object.values(roofs).some(r => inRing(...midpoint(b.p), r))).length)
for (const p of places) console.log(p.id, p.name, p.parts[0].feature, p.parts[0].entrances[0]?.point)
const banks = read('public/assets/things/banking-and-cards/coverage.json')
for (const b of banks.sites.filter(b => ['n308706797','w251863710','n8019802047'].includes(b.id))) {
  console.log(b.id, b.network, b.address, 'machines', b.machines, 'Tuesday', b.hours[2])
}

const round = n => +n.toFixed(2)
const dist = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1])
const line = (r,i) => [r[i],r[(i+1)%r.length]]
const distance = (r,p) => Math.min(...r.map((_,i) => Math.sqrt(distSq(...p,...line(r,i)))))
const along = (a,b,p) => ((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/dist(a,b)
const area = r => Math.abs(winding(r))
for (const [id,r] of Object.entries(roofs)) {
  console.log(id, r.length, 'vertices, m²', round(area(r)), 'in world', r.filter(p => insideWorld(...p)).length,
    'edge lengths m', r.map((_,i) => round(dist(...line(r,i)))).join(' '))
}
console.log('total m²', round(Object.values(roofs).reduce((a,r) => a+area(r),0)))
for (const [key,p] of Object.entries(civic)) {
  if (key.includes('FISCHER')) console.log(key, 'in bank', inRing(...p,roofs[5820]), 'to edge m', round(distance(roofs[5820],p)))
  if (key.includes(' W B')) console.log(key, 'station m', round(along(...line(roofs[31639],3),p)))
}
for (const [key,x,y] of [['Erb',1330,1188],['Fischer',1340,466],['rear',1195,218],['Plaza',735,1450],['bank',1510,330],['hatch-west',1020,715],['hatch-east',1186,630]]) {
  const p = project([535760+x/5,4811370-y/5],'EPSG:26917').map(n => n/100)
  console.log(key, x, y, p)
}
for (const [name,x,z] of [['Z',-1080,1882],['S',-965,1809],['P',-1180,2012]]) {
  console.log(name, 'insideWorld', insideWorld(x,z), 'inside roof', Object.values(roofs).some(r => inRing(x,z,r)),
    'to edge m', round(Math.min(...Object.values(roofs).map(r => distance(r,[x,z])))))
}
