// Node 24, from the game root. Read the unmodified Plan and Room generators.
import {readFileSync} from 'node:fs'
import {landing} from '../../../../src/travel.ts'
import {planLab} from '../../../../src/things/teaching-lab-kit/plan.ts'
import {Room} from '../../../../src/room.ts'
import {buildInterior} from '../../../../src/interiors.ts'
import {load} from '../../wishlist.mjs'
import {data, interior, where, navigation, plan, labels, phys} from '../../../../tests/world.mjs'
import {approaches} from '../../../../tests/activity.mjs'
import {earthWorld, earthChem} from '../../../../src/eng-east-plan.ts'
import {storeys} from '../../../../src/levels.ts'
import {edgeFrame} from '../../../../src/layout.ts'
import {facadeOpenings} from '../../../../src/eng-windows.ts'

const read = path => JSON.parse(readFileSync(path, 'utf8'))
const refs = ['ESC', 'EIT']
const places = read('tools/things/campus-building-registry/placements/places/campus.json')
for (const {properties: {attributes: p}} of places) {
  if (!refs.includes(p.code)) continue
  console.log(p.code, p.id, p.footprints, p.entranceIds.length, p.municipal, new Date(p.municipal.update).toISOString())
}
const esc = where('ESC')
for (const ref of refs) {
  const layout = where(ref)
  console.log(ref, layout.b.id, storeys(layout))
  for (const level of storeys(layout)) {
    if (ref === 'EIT' && level !== 1 && level !== 2) continue
    const r = interior(layout, level)
    const raw = data.assembly[ref + '-' + level]
    console.log(ref, level, r.y, r.h, 'assembly lengths', raw.map(a => a.length), 'stairs', r.stairs.length, 'lifts', r.elevators.length)
    if (ref === 'EIT' && level === 1) {
      for (const {point, positions} of approaches(r)) {
        if (point.run) console.log(point.label, positions.length, positions.slice(0, 2))
      }
    }
  }
}
for (const d of [...esc.doors, ...esc.outlets, ...esc.joints]) {
  console.log(d.peer?.b.ref ?? 'exterior', d.level ?? 1, d.to, d.x, d.y, d.z, d.w)
}
const west = edgeFrame(earthChem.outline(3)).filter(e => e.x < -98 && e.x > -99 && e.length > 20)
console.log('west windows', west.map(e => facadeOpenings(data.assembly['ESC-3'], e, .277, .676).length))
console.log('origin', earthWorld(0, 0))

// The navigation mask already expands barriers by the walker's radius.
// Count every blocked or disconnected 10 cm sample, even in a private bay.
function probe(ref, level, rows) {
  const r = interior(where(ref), level)
  const nav = navigation(r, .1)
  for (const [name, x, z, w, d] of rows) {
    const component = nav.component([x, z])
    let bad = 0
    for (let i = 0; i <= Math.round(w * 10); i++) {
      for (let j = 0; j <= Math.round(d * 10); j++) {
        const id = nav.component([x - w / 2 + i / 10, z - d / 2 + j / 10])
        if (id <= 0 || id !== component) bad++
      }
    }
    console.log(name, x, z, w, d, 'component', component, 'public', component === nav.main, 'bad', bad)
  }
}
probe('ESC', 3, [42.5, 49.9, 63.5, 70.7, 78.1, 85.5, 92.9, 100.4].flatMap((z, i) => [
  ['module-' + i, -78.4, z, 6, 5], ['office-' + i, -88.25, z, 1.6, 1.6]
]))
probe('ESC', 1, [['dry', -93, 69, 6, 5], ['wet', -93, 94, 6, 5]])
probe('EIT', 1, [
  ['guide', -25.45, 78, 1.1, 3.2], ['rack', -23.98, 79.5, .3, .7],
  ['hunt', -26.4, 92.4, 1, 3.2], ['foyer', -21.05, 71, 1, 3.2]
])

// Match the cabinet carcass in galleryCase, independent of decorative specimens.
const widths = []
for (const level of [1, 2]) {
  const room = new Room(where('EIT'), plan, labels, level)
  const block = room.block.bind(room)
  room.block = (x, z, w, d, yaw, height, ...rest) => {
    if (d === .612 && height === 2.584) widths.push(w)
    return block(x, z, w, d, yaw, height, ...rest)
  }
  buildInterior(room)
  console.log('EIT', level, 'cumulative cases', widths.length)
}
const slots = widths.map(w => 3 * Math.max(2, Math.floor(w / .479)))
console.log('case widths', widths, 'capacities', slots, 'total', slots.reduce((sum, n) => sum + n, 0))
console.log('consumers', load().filter(i => i.deps.includes('earth-sciences-chemistry')).map(i => i.id))

const panels = data.assembly['ESC-1'][1]
for (let i = 0; i < panels.length; i += 5) {
  const [x, z, w, axis] = panels.slice(i, i + 4)
  if (Math.abs(axis) === 2 && x > -8800 && x < -8600 && z > 5900 && z < 10400) {
    console.log('west teaching leaf', x / 100, z / 100, w / 100)
  }
}

// Test the chosen local template envelope, not a claim about surveyed door positions.
for (const [use, level] of [['wet', 1], ['microscopy', 1], ['wet', 3]]) {
  const result = planLab({
    city: 'Waterloo', building: 'ESC', level, room: 'template', use, duct: level === 3,
    polygon: [[-3, -2.5], [3, -2.5], [3, 2.5], [-3, 2.5]],
    doors: [{x: 0, z: 2.5, w: 1.2, d: .1}], height: 3.63,
    holes: [], inventory: [], forbidden: [], windows: [], seed: 43250629, date: '2026-12-27'
  })
  console.log('template', level, use, result.placements.length, 'rejected', result.rejected.length)
}
const first = navigation(interior(esc, 1), .1)
for (const v of [76.55, 87.04]) {
  console.log('sides', v, first.component([-87.65, v]), first.component([-86.45, v]), 'public', first.main)
}
const gallery = navigation(interior(where('EIT'), 1), .1)
for (const p of [[-30.27, 82.9], [-30.27, 83.9], [-37.72, 106.337], [-49.21, 109.48], [-68.28, 109.54]]) {
  console.log('route', p, 'public', gallery.component(p) === gallery.main)
}
for (const [x, z] of [[-90.123, -152.553], [-93.676, -193.252]]) {
  console.log('travel pin', x, z, 'offset', landing(phys, x, z)?.offset)
}
