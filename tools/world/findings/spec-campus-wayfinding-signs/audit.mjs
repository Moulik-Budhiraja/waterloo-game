// Read-only census of the frozen evidence. Coordinates are metres, not sign placements.
import {readFileSync, readdirSync} from 'node:fs'
import {profiles} from '../../../streets-profile.mjs'
const read = file => JSON.parse(readFileSync(file, 'utf8'))
const registry = 'tools/things/campus-building-registry/'
function family(name) {
  const dir = registry + 'placements/' + name + '/'
  return readdirSync(dir).sort().filter(f => f.endsWith('.json') && f !== 'family.json')
    .flatMap(f => read(dir + f)).map(v => v.properties)
}
function tally(values) {
  const result = {}
  for (const key of values.sort()) result[key] = (result[key] ?? 0) + 1
  return result
}
const places = family('places').map(v => v.attributes)
const entrances = family('entrances')
const buildings = places.filter(v => v.kind === 'building' && v.status === 'open')
const lots = places.filter(v => v.outlineSource === 'lots' || (v.site === 'health-sciences' && v.kind === 'outdoor'))
const {parking} = read(registry + 'directory.json')
const plan = read('public/assets/campus.json')
const posts = plan.streetPlan.posts.filter(p => ['visitor','permit'].includes(p[3]))
const paths = new Set(['Two Row Path','Main Path',...['1','2','3'].flatMap(n => ['East','West'].map(d => 'Path '+n+' '+d))])
// Count distinct outgoing edges at shared survey vertices. No geometric crossings
// between levels, guessed snaps or steps are introduced by this census.
function junctions(types, named, radius) {
  const nodes = new Map()
  for (const {type, name, p} of plan.streets) {
    if (!types.includes(type)) continue
    p.forEach(([x,z], i) => {
      const key = [x,z].join(',')
      const node = nodes.get(key) ?? {x,z,edges:new Set(),names:new Set()}
      for (const end of [p[i-1],p[i+1]]) if (end && end.join(',') !== key) node.edges.add(end.join(','))
      if (named.has(name)) node.names.add(name)
      nodes.set(key,node)
    })
  }
  const candidates = [...nodes.values()].filter(n => n.names.size && n.edges.size >= 3)
    .sort((a,b) => b.names.size-a.names.size || b.edges.size-a.edges.size || a.x-b.x || a.z-b.z)
  const kept = []
  for (const n of candidates) {
    if (kept.every(k => Math.hypot(k.x-n.x,k.z-n.z) >= radius)) kept.push(n)
  }
  return {raw:candidates.length,kept:kept.length,stations:kept.map(n => [n.x,n.z,n.edges.size,...[...n.names].sort()])}
}
const walk = junctions(['foot','bike','approach'],paths,12)
// The named road polylines are split independently from the lane survey.
const road = {stops:profiles.ring.stops,sideRoads:profiles.ring.sideRoads.length,
  crossings:profiles.ring.crossings.length,entry:profiles.mainEntry.stops}
const walkTypes = tally(walk.stations.map(p => p[2] >= 4 ? 'B1' : 'B2'))
console.log(JSON.stringify({
  date:plan.date, places:places.length,open:buildings.length,
  bySite:tally(buildings.map(v => v.site)),coded:buildings.filter(v => v.code).length,
  noEntrances:buildings.filter(v => !v.entranceIds.length).length,
  construction:places.filter(v => v.status === 'construction').length,
  entrances:entrances.length,variant:tally(entrances.map(v => v.variant)),
  portal:entrances.filter(v => v.attributes.portal).length,
  stepFree:entrances.filter(v => v.attributes.stepFree === true).length,
  lots:lots.length,lotSites:tally(lots.map(v => v.site)),parkingTypes:tally(parking.rows.map(v => v.LotType)),
  posts,health:places.filter(v => v.site === 'health-sciences').map(v => [v.name,v.anchor]),
  paths:tally(plan.streets.filter(v => paths.has(v.name)).map(v => v.name)),
  walkTypes,walk,road
}))
