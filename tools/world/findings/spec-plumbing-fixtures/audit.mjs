// Run from the shared source root with Node 24. No game saves or network.
import { readFileSync } from 'node:fs'
import { Box3, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { venues, interior } from '../../../../tests/world.mjs'
import { storeys } from '../../../../src/levels.ts'
import { stations } from '../../../../src/things/furniture-interactions/fronts.ts'
import { stance } from '../../../../src/things/furniture-interactions/operate.ts'
import { load } from '../../wishlist.mjs'

const mm = m => Math.round(m * 10000) / 10
const models = {}
for (const [kind, [width, depth]] of Object.entries({
  sink: [500, 400], toilet: [700, 700], shower: [800, 800]
})) {
  const data = readFileSync('public/assets/things/furniture-interactions/' + kind + '.glb')
  const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer, '')
  const bounds = new Box3().setFromObject(scene, true)
  const size = bounds.getSize(new Vector3())
  models[kind] = {
    xyzMin: bounds.min.toArray().map(mm), xyzMax: bounds.max.toArray().map(mm),
    widthDepthHeight: [size.x, size.z, size.y].map(mm),
    excessWidthDepth: [mm(size.x) - width, mm(size.z) - depth]
  }
}
let floors = 0
const counts = { sink: 0, shower: 0, toilet: 0 }
const rows = []
for (const layout of venues) for (const level of storeys(layout)) {
  floors++
  const room = interior(layout, level)
  for (const s of stations.get(room) ?? []) {
    if (!Object.hasOwn(counts, s.kind)) continue
    counts[s.kind]++
    const p = stance(s)
    rows.push({ ref: layout.b.ref, level, key: s.key, dishes: !!s.dishes,
      blocked: room.barriers.blocked(p.x, p.y + .11, p.z, .29, 1.74) })
  }
}
console.log(JSON.stringify({
  models, floors, counts, distinct: new Set(rows.map(r => r.key)).size,
  blocked: rows.filter(r => r.blocked).length, rows,
  consumers: load().filter(i => i.deps.includes('plumbing-fixtures')).map(i => i.id).sort()
}, null, 2))
