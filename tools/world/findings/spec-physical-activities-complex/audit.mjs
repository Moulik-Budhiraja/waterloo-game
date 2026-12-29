// Run with Node 24 from the repository root. This reads authored data only.
import {readFileSync, readdirSync} from 'node:fs'
import {pacAt, pacPoint} from '../../../../src/union-plan.ts'
import {grounds} from '../../../../src/things/sports-rules/grounds.ts'
import {pac} from '../../../../src/things/uw-course-timetable/papers.ts'
import {amenities} from '../../../../src/things/warriors-athletics-schedule/edition.ts'
import {edition} from '../../../../src/things/events-calendar/catalogue.ts'

const json = path => JSON.parse(readFileSync(path, 'utf8'))
const item = 'physical-activities-complex'
const wishlist = readdirSync('design/wishlist').filter(f => f.endsWith('.json')).flatMap(f => json('design/wishlist/' + f))
const users = wishlist.filter(row => row.deps?.includes(item)).map(row => row.id).sort()
const campus = json('public/assets/campus.json')
const blocks = campus.blocks.filter(b => b.ref === 'PAC')
const ring = blocks[0].p.map(p => pacAt(...p))
const rounded = n => Number(n.toFixed(5))
const area = Math.abs(ring.reduce((sum, [u,v], i) => {
  const [x,z] = ring[(i+1) % ring.length]
  return sum + u*z - v*x
}, 0))/2
const entries = json('tools/things/campus-building-registry/placements/entrances/campus.json')
  .filter(row => row.properties.attributes.parent.endsWith('/uw-d907baf3-2a23-4dac-9362-811d303fcd5c'))
  .map(row => [row.id, row.properties.attributes.portal])
const surfaces = grounds.filter(g => g.id.startsWith('pac-'))
console.log('campus', campus.date, 'blocks', blocks.length, 'vertices', ring.length, 'area m2', rounded(area))
console.log('entrances', JSON.stringify(entries))
console.log('surfaces', surfaces.length, 'amenities', amenities.filter(k => k.startsWith('pac-')).join(' '))
for (const g of surfaces) console.log(g.id, ...pacAt(g.place.x,g.place.z).map(rounded), g.place.length, g.place.width)
console.log('main centre', ...pacPoint(-17.663,-5.132).map(rounded))
console.log('dependants', users.length, users.join(' '))
const dates = edition(2026).filter(e => e.series === 'event-convocation' && e.site === 'pac')
console.log('convocations', dates.length, [...new Set(dates.map(e => e.date))].sort().join(' '))
const total = a => a.reduce((sum,n) => sum+n,0)
console.log('GYM AA total', total(pac.slice(0,8)), total(pac.slice(8)), total(pac))
const span = (n,size,gap) => n*size+(n-1)*gap
const table = n => span(n,.61,27*.0254)
const rows = n => span(n,.51,22.25*.0254)
console.log('desk extents m, along u then v, including internal aisles')
console.log('main', rounded(2*rows(9)+rows(8)+120*.0254), rounded(2*table(12)+66*.0254))
console.log('small', rounded(table(12)), rounded(2*rows(10)+92*.0254))
console.log('upper', rounded(rows(11)+rows(12)+84*.0254), rounded(table(6)))

// Keep the caller list reproducible as neighbouring owners land their changes.
if (process.argv.includes('--trace')) {
  const names = /\bPAC\b|\bpac(?:Point|At|Steps|Link|Skin|Roof|Landing|Lamps|StairCut|LobbyStair|Span|Boundary|Ground|Top)?\b|\bred(?:South|West|Lower|Return)\b|\b(?:arenaRoutes|athleticDesk|athleticHeights|varsityHall|natatorium|racquets|unionSkin|commonFloors|linkGrade)\b/i
  for (const root of ['src','tests','tools']) {
    for (const file of readdirSync(root,{recursive:true}).sort()) {
      if (!/\.(?:m?[jt]s|py)$/.test(file) || file.includes('spec-physical-activities-complex/')) continue
      const path = root+'/'+file
      const hits = readFileSync(path,'utf8').split('\n').flatMap((line,i) => names.test(line) ? [i+1] : [])
      if (hits.length) console.log(path, hits.join(','))
    }
  }
}
