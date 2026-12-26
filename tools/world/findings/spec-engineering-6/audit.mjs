// Reconstruct the design measurements from the map and the unfurnished room
// survey. The probes are design hypotheses, never observed room identities.
import {readFileSync} from 'node:fs'
import {where, plan, data, interior, navigation} from '../../../../tests/world.mjs'
import {edgeFrame} from '../../../../src/layout.ts'
import {sixFloor} from '../../../../src/eng-six-plan.ts'
import {facadeOpenings} from '../../../../src/eng-windows.ts'
import {northRow, front} from '../../../../src/plaza.ts'
import {load} from '../../wishlist.mjs'

const labRows = [
  [[-11.75,-5.05,1.15,7.8,13.92],[-11.75,-5.55,1.15,7.8],[12.4,4]],
  [[-8.5,-5.55,1.65,8.3,14.42],[-11.75,-5.05,1.15,7.3],[13.42,9]],
  [[-12.25,-8.4,-5.05,1.15,8.3],[-11.75,-5.05,1.15,7.8],[13.42,9]],
  [[-11.75,-5.05,7.8],[-10.75,-5.05,1.15,7.8],[13.42,9]],
  [[-11.75,-5.55,1.65,4.65,7.8,14.42],[-11.75,-5.05,1.15,8.3]]
]
const json = name => JSON.parse(readFileSync(new URL('../../../../tools/things/'+name, import.meta.url)))
const layout = where('E6')
const block = layout.b.id
const place = json('campus-building-registry/placements/places/campus.json')
  .find(p => p.id === String(block)).properties.attributes
const route = plan.paths.find(p => p.line.name === 'E6 Bridge')
const edges = edgeFrame(sixFloor)
const items = load()
console.log('wishlist', items.length, items.filter(r => r.deps.includes('engineering-6')).map(r => r.id))
console.log('site', data.date, block, layout.edges.length, edges.length, place.levels.map(l => l.playable))
console.log('doors', layout.doors.map(d => [d.edge,d.x,d.z,d.w]))
console.log('bridge', route.points, route.metres, route.ends.map(d => [d.w,d.y]))
console.log('shop approaches', northRow.map(b => [b.id,...front(b.door,1.5)]))
console.log('directory', Object.values(json('campus-room-registry/directory-rooms.json'))
  .flat().filter(row => row[0] === 'E6').map(row => row[2]))
for (const [index,[negative,positive,extra]] of labRows.entries()) {
  const level = index+1
  const sheet = data.assembly['E6-'+level]
  const room = interior(layout,level)
  const nav = navigation(room,.142)
  const rows = [3,9,6].map(i => facadeOpenings(sheet,edges[i]))
  const probes = [...negative.map(u => [u,-7]),...positive.map(u => [u,7])]
  if (extra) probes.push(extra)
  const accepted = [], moved = [], rejected = []
  const blocked = (u,v) => {
    const c = nav.component([u,v])
    if (c <= 0 || c === nav.main) return true
    for (let i=-12;i<=12;i++) for (let j=-15;j<=15;j++) {
      if (nav.component([u+i/10,v+j/10]) !== c) return true
    }
    return accepted.some(([x,z]) => Math.abs(x-u)<2.4 && Math.abs(z-v)<3)
  }
  const shifts = []
  for (let i=-40;i<=40;i++) for (let j=-40;j<=40;j++) shifts.push([i,j,i*i+j*j])
  shifts.sort((a,b) => a[2]-b[2] || a[0]-b[0] || a[1]-b[1])
  for (const [u,v] of probes) {
    const roomId = nav.component([u,v])
    const offset = shifts.find(([i,j]) =>
      nav.component([u+i/10,v+j/10]) === roomId && !blocked(u+i/10,v+j/10))
    if (!offset) {
      rejected.push([u,v])
      continue
    }
    const [i,j] = offset
    const point = [u+i/10,v+j/10]
    accepted.push(point)
    if (i || j) moved.push({from:[u,v],to:point})
  }
  console.log('level',level,room.y,rows.map(row => row.length),
    'wall, door, glass records',sheet[0].length/4,sheet[1].length/5,sheet[5].length/4,
    'main m²',nav.components[nav.main].toFixed(2),'bays',probes.length,'rejected',rejected, 'moved',JSON.stringify(moved))
}
