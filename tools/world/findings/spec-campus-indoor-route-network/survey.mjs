// Run from source with Node 24. These count geometry records, not access grants.
import assert from 'node:assert/strict'
import {plan, data, where, interior} from '../../../../tests/world.mjs'
import {storeys, stopHeight} from '../../../../src/levels.ts'
import {load} from '../../wishlist.mjs'
import osm from './ways.json' with {type:'json'}
import {alWorld} from '../../../../src/arts-plan.ts'

const round = n => Number(n.toFixed(3))
const port = p => [p.owner.b.ref, p.level, ...[p.x,p.y,p.z,p.w].map(round)]
const joints = plan.layouts.flatMap(l => l.joints ?? [])
const distinct = joints.filter(j => {
  const back = joints.filter(k => k.owner === j.peer && k.peer === j.owner &&
    k.level === j.to && k.to === j.level && k.x === j.x && k.z === j.z &&
    k.y === j.y && k.w === j.w && Math.cos(k.yaw-j.yaw) < -.999999)
  assert.equal(back.length, 1)
  return joints.indexOf(j) < joints.indexOf(back[0])
})
const paths = plan.paths.map(p => [p.line.name, round(p.length), p.width, ...p.ends.map(port)])
const seams = plan.layouts.filter(l => l.adjoins).map(l =>
  [l.b.ref, l.adjoins.b.ref, l.sharedFloor ?? null, l.edges.filter(e => e.common).length])
const south = ['ML','EV1','AL','TC','SCH','HH','NH','LIB'].map(code => {
  const l = where(code)
  const floors = storeys(l)
  const n = code === 'AL' ? 0 : 1
  const r = interior(l,n)
  const ring = r.outer.map(([x,z]) => r.world(x,z))
  const xs = ring.map(p => p[0]), zs = ring.map(p => p[1])
  return {code, floors, level:n, y:round(r.y), expected:round(l.b.base+stopHeight(l,n)+.025),
    bounds:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)].map(round),
    lifts:r.elevators.map(e => [round(e.x),round(e.z),e.stops]),
    joints:(l.joints ?? []).map(j => [j.level,j.peer.b.ref,j.to])}
})
const grades = osm.ways.map(({id, points, metres}) => {
  let length = 0, minimum = Infinity
  for (let i = 1; i < points.length; i++) {
    const [x,z] = points[i-1], dx = points[i][0]-x, dz = points[i][1]-z
    const distance = Math.hypot(dx,dz), steps = Math.ceil(distance / .25)
    length += distance
    for (let j = 0; j <= steps; j++) {
      minimum = Math.min(minimum, plan.floor(x + dx*j/steps, z + dz*j/steps))
    }
  }
  assert.equal(round(length), metres)
  return [id,metres,round(minimum)]
})
assert.equal(new Set(grades.map(row => row[0])).size, grades.length)
const survey = {
  mapWays:grades.length, wayLengthAndMinGround:grades,
  consumers:load().filter(i => i.deps.includes('campus-indoor-route-network')).map(i => i.id),
  sky:data.streets.filter(s => s.sky).map(s => s.name),
  totals:{directedJoints:joints.length, pairs:distinct.length,
    sameBuilding:distinct.filter(j => j.owner === j.peer).length, passages:paths.length,
    adjoiningLayouts:seams.length, commonEdges:plan.layouts.flatMap(l => l.edges.filter(e => e.common)).length},
  joints:distinct.map(j => [...port(j), j.peer.b.ref,j.to]),
  paths, seams, south, alLanding:alWorld(22.82,4.51).map(round)
}
console.log(JSON.stringify(survey))
