// Run from the source root with Node 24. No downloads or writes.
// Pixel centres are hand readings from Waterloo Public_Imagery_Current, spring 2026.
// See the spec for the exact export, uncertainty, controls and credit.
import {readFileSync, readdirSync} from 'node:fs'
import proj4 from 'proj4'
import {point} from '../../../elevation.mjs'
import {insideWorld, winding, inRing, midpoint} from '../../../../src/geo.ts'

const id = 'laurelwood-shopping-centre'
const read = path => JSON.parse(readFileSync(path, 'utf8'))
const all = readdirSync('design/wishlist').filter(f => f.endsWith('.json')).flatMap(f => read('design/wishlist/' + f))
const data = read('tools/things/landmark-register/city.json').rows.filter(r => r.items.includes(id))
const base = 'public/assets/things/landmark-register/'
const {revision} = read(base + 'placements/sites/manifest.json')
const places = read(base + revision + '.json').records.filter(p => p.mentions.some(m => m.item === id))
const campus = read('public/assets/campus.json')
const rings = new Map(data.map(r => [r.host, r.geometry.coordinates[0].slice(0, -1).map(p => point(...p))]))
const site = rings.get('way/154716949')
const main = rings.get('way/87321268')
const corner = main[32]
const yaw = 0.572
const c = Math.cos(yaw), s = Math.sin(yaw)
const round = n => +n.toFixed(2)
const local = ([x, z]) => [c * (x - corner[0]) - s * (z - corner[1]), s * (x - corner[0]) + c * (z - corner[1])].map(round)
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const utm = '+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs'
const trace = ([u,v]) => point(...proj4(utm,'EPSG:4326',[534787 + u / 5, 4813070 - v / 5]))
console.log('wishlist', all.length, 'dependants', all.filter(x => x.deps.includes(id)).map(x => x.id))
console.log('revision', revision, 'records', places.length, 'children', places.filter(p => p.parent === id).length,
  'hosts', rings.size, 'catalogue blocks', places.filter(p => p.parts.some(part => part.block !== null)).length)
console.log('campus', campus.date, 'blocks in parcel', campus.blocks.filter(b => inRing(...midpoint(b.p),site)).length,
  'insideWorld vertices', site.filter(p => insideWorld(...p)).length)
for (const [host, ring] of rings) {
  console.log(host, 'vertices', ring.length, 'm²', round(Math.abs(winding(ring))), 'first edge m', round(distance(ring[0],ring[1])))
  if (process.argv.includes('--vertices')) ring.forEach((p,i) => console.log(i,p,local(p)))
}
const tenants = data.filter(r => r.host === 'way/87321268')
console.log('main records', tenants.length, 'unique entrance nodes',
  [...new Set(places.filter(p => p.parts.some(q => q.way === 87321268)).flatMap(p => p.parts.flatMap(q => q.entrances.map(e => e.node))))])
for (const r of tenants) {
  const p = point(...r.first)
  console.log(r.sources[0], r.name, r.tags['addr:unit'] ?? '-', p, local(p), inRing(...p, main))
}
const canopy = rings.get('way/176108805')
console.log('canopy sides m', round(distance(canopy[0],canopy[1])), round(distance(canopy[1],canopy[2])))
console.log('vestibule front m', round(distance(main[21],main[22])))
const pixels = {rear:[733,128], grocery:[979,516], corner:[1196,856], fuel:[1100,1270], bank:[789,1409],
  crossing:[753,729], westSign:[884,1354], eastSign:[1015,610], canopyNW:[1121,1054], canopySE:[1214,1103]}
for (const [key,pixel] of Object.entries(pixels)) {
  const p = trace(pixel)
  console.log(key, pixel, p, local(p))
}
console.log('canopy trace residuals m', round(distance(trace(pixels.canopyNW),canopy[0])), round(distance(trace(pixels.canopySE),canopy[2])))
for (const p of [[-2127,264],[-2100,223],[-2011,237]]) {
  console.log('pose',p, local(p), 'in parcel', inRing(...p,site), 'playable',insideWorld(...p),
    'under roof', [...rings].filter(([,ring]) => ring !== site && inRing(...p,ring)).map(([k]) => k))
}
const islands = [[531,883],[595,831],[675,788],[758,736],[837,697],[911,640],[804,1328],[889,1285]]
console.log('parking controls', islands.map(pixel => local(trace(pixel))))
const west = ['Orangetheory Fitness','Pop On Nails','Baskin-Robbins','Global Pet Foods','Razor King',
  'Laurelwood Family Dentistry','Wok Wagon Express','A01008A','Value Buds','Kitchen Food Fair Convenience',
  'Newtex Cleaners','Code Ninjas',"Domino's"]
const north = ['CIBC','4 Seasons Shawarma','Subway','LCBO','Sobeys']
const plan = [...west,...north]
console.log('plan fronts',west.length,north.length,'occupied',plan.length - 1,
  'plan only',plan.filter(n => !tenants.some(r => r.name === n)),
  'shared service',tenants.filter(r => !plan.includes(r.name)).map(r => r.name))
