// Read-only census of the pre-kit inputs. Run from source with Node 24.
import {globSync, readFileSync} from 'node:fs'
import {MeshBasicMaterial} from 'three'
import {data, plan} from '../../../../tests/world.mjs'
import {Architecture} from '../../../../src/buildings.ts'
import {strips} from '../../../../src/layout.ts'
import {currentTenant} from '../../../../src/shops-plan.ts'
import {cornerShop, covered, onRow} from '../../../../src/plaza.ts'
import {craftsId} from '../../../../src/west-crafts-plan.ts'
import {exterior} from '../../../../src/things/audio-system/panes.ts'
import {load} from '../../wishlist.mjs'

const layouts = plan.layouts.filter(l => l.b.shop)
const source = b => currentTenant(b)?.style ?? (b.id === craftsId ? 'crafts' :
  covered(b.id) ? 'arcade' : onRow(b.id) ? 'north' : cornerShop(b.id) ? 'corner' : 'other')
// Group existing records for kit testing only. These are not architectural survey labels.
const group = l => !l.doors.length ? 'no-entry' : l.b.id === craftsId ? 'big-box' :
  ['street','brick','flat'].includes(source(l.b)) ? 'main-street' :
    source(l.b) === 'other' ? 'unknown' : 'plaza'
const counts = rows => Object.fromEntries(Object.entries(Object.groupBy(rows, x => x))
  .sort(([a], [b]) => a.localeCompare(b, 'en')).map(([key, rows]) => [key, rows.length]))
const doors = layouts.flatMap(l => l.doors.map(d => ({l, d, e:l.edges[d.edge]})))
const extent = values => [Math.min(...values), Math.max(...values)]
const consumers = load().filter(i => i.deps.includes('storefront-kit')).map(i => i.id).sort()
console.log({date:data.date, layouts:layouts.length, sources:counts(layouts.map(l => source(l.b))),
  controls:counts(layouts.map(group)), controlsByDoor:counts(doors.map(({l}) => group(l))),
  noEntry:layouts.filter(l => !l.doors.length).map(l => [l.b.id,l.b.shop]),
  doors:doors.length, perLayout:counts(layouts.map(l => l.doors.length)),
  doorSources:counts(doors.map(({l}) => source(l.b))),
  edgeLengths:extent(doors.map(({e}) => e.length)), widths:extent(doors.map(({d}) => d.w)),
  edges:layouts.reduce((n,l) => n + l.edges.length, 0), dependants:consumers.length, consumers})
const arch = new Architecture(plan, {walls:new MeshBasicMaterial(), air:{}, poster:{sign(){}}})
for (const near of [true, false]) {
  const models = layouts.map(l => arch.make(l, near))
  const panels = models.flatMap(m => m.panels)
  const panes = models.map(m => exterior.get(m.group)?.length ?? 0)
  console.log({near, panels:panels.length, types:counts(panels.map(p => p.single ? 'single' :
    p.sliding ? 'sliding' : 'paired')), notices:panels.filter(p => p.notice).length,
    envelopeFaces:panes.reduce((a,b) => a+b, 0), layoutsWithFaces:panes.filter(Boolean).length})
}
for (const {l,d,e} of doors.filter(({l}) => [2100280106,2100280111,39606038,39606026,39606058,craftsId].includes(l.b.id))) {
  console.log({id:l.b.id, name:l.b.shop, edge:d.edge, base:l.b.base, height:l.b.h, length:e.length,
    yaw:e.yaw, u:d.t-e.length/2, width:d.w, strips:strips(e), threshold:[d.x,d.z]})
}
// Complement the business-signage audit with pane, return, obstacle, survey and QA readers.
const patterns = {
  frame:/\b(streetGlass|shopProps|arcadeProps|eastObstacles|marketPosts|crafts(Site|Exterior)|northColumns|diningWalk|streetProps|hakkaBay|returnWindow|shopNotices|lazeezNotices|craftsId|NURI)\b|\/(storefront|west-crafts|plaza-east-front|shops-arcade)\b/,
  cache:/\b(detailRooms|doorGlass|registerOpening|moveDoor|viewCast)\b|audio-system\/panes|exterior\.(get|set)\(/,
  replay:/\b(2100280106|2100280111|39606038|39606026|39606058|225058919)\b|Nuri Village|BerryBir|Now Tea|Michaels/
}
const paths = globSync('{src,tools,tests}/**/*.{ts,js,mjs,py}').sort()
const hits = {frame:[], cache:[], replay:[]}
for (const path of paths) {
  if (path.includes('/spec-storefront-kit/')) continue
  const text = readFileSync(path, 'utf8')
  for (const [kind, pattern] of Object.entries(patterns)) if (pattern.test(text)) hits[kind].push(path)
}
for (const [kind, files] of Object.entries(hits)) console.log(kind, files.length, files.join(' '))
