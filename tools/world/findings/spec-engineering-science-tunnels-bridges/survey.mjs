// Run from the source root with Node 24. These are plan measurements, not access grants.
import assert from 'node:assert/strict'
import {data, plan, phys, where} from '../../../../tests/world.mjs'
import {crossDoors} from '../../../../src/eng-structure.ts'
import {engSeam, engWorld} from '../../../../src/eng-plan.ts'
import {earthWorld} from '../../../../src/eng-east-plan.ts'
import {mathWorld} from '../../../../src/math-plan.ts'
import {local, segments, sampleLine} from '../../../../src/geo.ts'
import {stopHeight} from '../../../../src/levels.ts'
import {deckY} from '../../../../src/links.ts'
import {load} from '../../wishlist.mjs'

const hosts = 'DWE RCH E2 CPH E3 E5 PSE E6 PHY EIT CIM DC C2 ESC B1 B2 QNC MC SLC'.split(' ')
const layouts = hosts.map(where)
assert.ok(layouts.every(Boolean))
const onChain = p => layouts.includes(p.owner)
const round = x => Number(x.toFixed(3))
const frame = p => [p.owner.b.ref, p.level, ...[p.x, p.y, p.z, p.w].map(round), p.yaw]
const paths = plan.paths.filter(p => p.ends.every(onChain)).map(p => {
  const name = p.line.name
  const [a, b] = p.ends
  // Repeat skyway's segmentation per leg. The paired Quantum bays use a different pitch.
  const bays = p.metres.slice(1).map((end, i) => {
    const length = end - p.metres[i]
    return name.includes('QNC') ? 2 * Math.max(1, Math.round(length / 2.866)) :
      Math.max(1, Math.round(length / (name === 'SLC to MC' ? .963 : 1.498)))
  })
  // Match the independent clearance regression in tests/engineering.test.mjs.
  const margin = Math.min(4, p.length * .3)
  let groundSamples = 0, free = 0, minHeight = Infinity
  for (let d = margin; d < p.length - margin; d += .5) {
    const [x, z] = sampleLine(p.points, d)
    if (!plan.at(x, z) && !phys.blocked(x, plan.floor(x, z) + .15, z, .245, 1.62)) free++
    minHeight = Math.min(minHeight, deckY(p, d) - plan.terrain.at(x, z))
    groundSamples++
  }
  return {name, free, groundSamples, minHeight: round(minHeight), ends: p.ends.map(frame), inside: p.ends.map(e => local(e.x, e.z, e.yaw, 0, -1.799).map(round)),
    points: p.points.map(q => q.map(round)), stations: p.metres.map(round), width: p.width, length: round(p.length),
    grade: (b.y - a.y) / p.length, bays}
})
const sides = layouts.flatMap(l => l.joints ?? []).filter(j => layouts.includes(j.peer))
const joints = []
for (const j of sides) {
  const matches = sides.filter(k => k.owner === j.peer && k.peer === j.owner && k.to === j.level &&
    k.level === j.to && k.x === j.x && k.z === j.z && k.y === j.y && k.w === j.w && Math.cos(k.yaw - j.yaw) < -.999999)
  assert.equal(matches.length, 1)
  if (sides.indexOf(j) < sides.indexOf(matches[0])) joints.push([frame(j), frame(matches[0])])
}
const bays = []
for (let n = 1; n <= 6; n++) {
  const heights = ['E5', 'PSE'].map(where).map(l => l.b.base + .025 + stopHeight(l, n))
  assert.ok(Math.abs(heights[0] - heights[1]) < .0001)
  for (const [u, v] of crossDoors(n)) {
    const [x, z] = engWorld((u + v) / 2, engSeam)
    bays.push([n, u, v, round(x), round(heights[0]), round(z)])
  }
}
const lot = data.streets.find(s => s.sky && s.name === 'CPH to Lot A')
const [[,, length]] = segments(lot.p)
const cuts = [mathWorld(24.134, 16.192), earthWorld(-90.38, -16.248)]
const chord = Math.hypot(cuts[1][0] - cuts[0][0], cuts[1][1] - cuts[0][1])
// Sample the proposed strip, including the outside of each wall. This is a screen
// for the straight section only. It does not prove the fit through either building.
const yaw = Math.atan2(cuts[0][1] - cuts[1][1], cuts[1][0] - cuts[0][0])
let minSurface = Infinity
for (let i = 0; i <= Math.ceil(chord / .05); i++) {
  for (let j = -27; j <= 27; j++) {
    const p = local(...cuts[0], yaw, chord * i / Math.ceil(chord / .05), j * .05)
    minSurface = Math.min(minSurface, plan.floor(...p))
  }
}
const consumers = load().filter(i => i.deps.includes('engineering-science-tunnels-bridges')).map(i => i.id)
const totals = {hosts: hosts.length, joints: joints.length, common: bays.length, passages: paths.length,
  directions: 2 * (joints.length + bays.length + paths.length),
  metres: round(paths.reduce((sum, p) => sum + p.length, 0)),
  sections: paths.flatMap(p => p.bays).reduce((a, b) => a + b, 0)}
console.log(JSON.stringify({hosts, consumers, totals, paths, joints, bays,
  closed: {width: lot.w, points: lot.p, length, sections: Math.round(length / 1.365)},
  inferred: {cuts, chord, minSurface: round(minSurface)}}, null, 2))
