import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {engWorld} from '../../../../src/eng-plan.ts'

const id = 'campus-maker-spaces'
console.log('consumers', load().filter(item => item.deps.includes(id)).map(item => item.id))
const read = file => JSON.parse(readFileSync('public/assets/' + file + '.json'))
const assembly = read('assembly')
const buildings = read('campus').blocks
for (const ref of ['E5','PSE','E3','CPH','DWE','EV2','ECH','PHY','IA']) {
  console.log(ref,buildings.filter(b => b.ref === ref).map(b => [b.id,b.levels,b.publicLevels]),Object.keys(assembly).filter(k => k.startsWith(ref+'-')))
}
const panels = assembly['E5-1'][1]
const doors = []
for (let i = 0; i < panels.length; i += 5) {
  const [x,z,w,axis] = panels.slice(i,i+4)
  if (x < -600 && (Math.abs(z-4962) < 20 || Math.abs(z-5642) < 20)) doors.push([x/100,z/100,w/100,axis])
}
console.log('fronts',doors)
console.log('poses',engWorld(-22.896,50.624),engWorld(29,-3.4))
const upper = assembly['E5-2'][1]
const gallery = []
for (let i = 0; i < upper.length; i += 5) {
  const [x,z,w] = upper.slice(i,i+3)
  if (x < -600 && z >= 4000) gallery.push([x/100,z/100,w/100])
}
console.log('gallery candidates',gallery)
const spec = readFileSync('design/specs/'+id+'.md','utf8')
const rows = spec.split('\n').filter(line => /^\| [A-Z0-9]+ [^|]+ \| /.test(line))
const totals = {}, sites = {}
let positions = 0
for (const line of rows) {
  const [,area,,equipment] = line.split('|').map(s => s.trim())
  const site = area.split(' ')[0]
  sites[site] = (sites[site] ?? 0) + 1
  for (const item of equipment.split(', ')) {
    const [,number,kind] = /^(?:(\d+) )?(.+)$/.exec(item)
    const count = Number(number ?? 1)
    totals[kind] = (totals[kind] ?? 0) + count
    positions += count
  }
}
console.log('areas',rows.length,'positions',positions,sites,totals)
const adopted = doors.filter(([x,z,w]) => (z === 49.6 && w === 0.93 && x >= -34.61) || (z === 56.42 && w === 0.92))
console.log('adopted',adopted.length,'other panels',doors.length-adopted.length)
assert.deepEqual(adopted.map(([x]) => x).sort((a,b) => a-b),[-42.1,-36.23,-34.61,-30.36,-28.75,-24.51,-22.89,-17.02,-11.16])
assert.equal(rows.length,31)
assert.equal(new Set(rows.map(line => line.split('|')[1])).size,31)
assert.equal(positions,158)
assert.equal(totals.P1S+totals.P2S+totals.H2D+totals.X1C,35)
if (process.argv[2]) {
  const html = readFileSync(process.argv[2],'utf8')
  const links = html.matchAll(/views-field-title[^\n]*?href="\/sedra-student-design-centre\/catalogs\/(?:directory-teams|student-design-teams)\/([^"]+)"/g)
  const groups = new Set(Array.from(links, m => m[1]))
  groups.delete('about')
  console.log('team profiles',groups.size)
}
