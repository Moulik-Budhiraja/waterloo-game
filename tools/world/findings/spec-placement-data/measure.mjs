// Run from the synchronized source. These are baseline measurements only.
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import proj4 from 'proj4'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {physicsGlass} from '../../../../src/rack-layout.ts'
import {wasteSites} from '../../../../src/waste-sites.ts'

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)))
const {cities,tree} = read('controls.json')
const {props,blocks,trees} = read('../../../../public/assets/campus.json')
const {station,normal,repeat,wide,wideRepeat} = read('baseline.json')
assert.deepEqual(normal,repeat)
assert.deepEqual(wide,wideRepeat)
console.log('direct consumers',load().filter(i=>i.deps.includes('placement-data')).length)
const cells = new Map()
for(const [x,z] of props){
  const k = [Math.floor(x/256),Math.floor(z/256)].join(',')
  cells.set(k,(cells.get(k)??0)+1)
}
console.log('blocks trees props cells local',blocks.length,trees.length,props.length,cells.size,cells.get('0,-1'))
const site = wasteSites.find(s=>s.id==='physics')
assert.deepEqual([station.x,station.z],[site.x,site.z])
assert.deepEqual(point(-80.5416428,43.4702341),site.from)
const utm = proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const centre = point(...utm.inverse([537040+655.836/20,4813170-630.937/20]))
assert.deepEqual(centre,[site.x,site.z])
console.log('station',centre,'pin distance',Math.hypot(site.x-site.from[0],site.z-site.from[1]).toFixed(3))
console.log('photo fits',physicsGlass.map(q=>q.slice(0,2).map(c=>Math.round(100*c)/100)))
const k = point(...utm.inverse([tree.geometry.x,tree.geometry.y]))
console.log('tree',tree.attributes.TREEID,k,'inside',insideWorld(...k))
const controls = cities.flatMap(q=>q.westNorthEastSouth)
for(const {lonLat,eastSouth} of controls)assert.deepEqual(point(...lonLat),eastSouth)
const axis = i=>controls.map(q=>Math.floor(q.eastSouth[i]/256))
const xs = axis(0),zs = axis(1)
let n=0
for(let x=Math.min(...xs);x<=Math.max(...xs);x++)
  for(let z=Math.min(...zs);z<=Math.max(...zs);z++)n++
console.log('boundary controls, unique positions, rectangle cells, stress rows',controls.length,
  new Set(controls.map(q=>q.eastSouth.join(','))).size,n,n*32)
