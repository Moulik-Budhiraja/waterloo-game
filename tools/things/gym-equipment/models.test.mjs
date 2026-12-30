import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3, Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {unpack} from '../asset-pipeline/measure.mjs'
import {loose} from '../asset-pipeline/rebuild.mjs'

// Rest and working envelopes, X/Y/Z millimetres, from the station catalogue.
const sizes = {
  'rolled-mat':[610,120,120],
  kettlebell:[220,300,220], mat:[610,6,1800], 'punching-bag':[700,1755,700],
  treadmill: [960,1570,2126], elliptical: [800,1780,2050],
  bike: [600,1200,1100], rower: [610,1100,2440],
  'power-rack': [2564,2410,2416], bench: [800,492,1540],
  'dumbbell-rack': [2920,1200,680], 'cable-machine': [820,2150,1280],
}

test('each station has an isolated Blender rebuild recipe', () => {
  const root = 'tools/things/gym-equipment/'
  for (const name of Object.keys(sizes)) {
    const recipe = loose.get(`assets/things/gym-equipment/${name}.glb`)
    assert.equal(recipe?.script, root + 'build.py')
    assert.deepEqual(recipe.args, ['--', name])
    assert.deepEqual(recipe.inputs, [root + `models/${name}.py`])
  }
})

// Test world positions after loading the GLB: moving the pivot without updating
// a child socket would otherwise pass a mesh-only bounds check.
const contacts = {
  kettlebell:{'left-grip':[-39,284,0],'right-grip':[39,284,0]}, mat:{entry:[0,6,885]}, 'punching-bag':{strike:[0,1430,180]},
  treadmill: {'run-centre':[0,262,0], 'first-step':[0,262,889]},
  elliptical: {'left-foot':[-160,270,250], 'right-foot':[160,270,-250]},
  bike: {saddle:[0,900,200], 'left-grip':[-190,1030,-310], 'right-grip':[190,1030,-310]},
  rower: {'chain-outlet':[0,650,-720], 'left-foot':[-110,190,-380], 'right-foot':[110,190,-380]},
  'power-rack': {platform:[0,103,100], 'left-catch':[-650,750,300], 'right-catch':[650,750,300]},
  bench: {'left-grip':[-290,365,-352], 'right-grip':[290,365,-352], 'upper-back':[0,492,-352]},
  'cable-machine': {seat:[0,538,350]},
}

for (const [name, [w,h,d]] of Object.entries(sizes)) test(`${name}: exported station`, async () => {
  const file = new URL(`../../../public/assets/things/gym-equipment/${name}.glb`, import.meta.url)
  const bytes = readFileSync(file)
  const {g} = unpack(bytes)
  assert.equal(g.textures?.length ?? 0, 0)
  assert.ok(g.materials.every(m => (m.alphaMode ?? 'OPAQUE') === 'OPAQUE'))
  const {scene} = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  scene.updateMatrixWorld(true)
  const bounds = new Box3().setFromObject(scene, true)
  const envelope = new Box3(new Vector3(-w/2,0,-d/2), new Vector3(w/2,h,d/2)).expandByScalar(1.001)
  const mm = v => v.clone().multiplyScalar(1000)
  assert.ok(envelope.containsPoint(mm(bounds.min)) && envelope.containsPoint(mm(bounds.max)),
    `out of bounds (mm): ${mm(bounds.min).toArray()} to ${mm(bounds.max).toArray()}`)
  assert.ok(Math.abs(bounds.min.y) < 1e-5, `base height ${bounds.min.y} m`)
  const size = mm(bounds.getSize(new Vector3()))
  assert.ok(size.x > .75*w && size.y > .75*h && size.z > .75*d, `undersized: ${size.toArray()}`)
  assert.ok(scene.getObjectByName('frame'))
  const sockets = new Set()
  let triangles = 0
  scene.traverse(o => {
    if (o.name.startsWith('socket__')) {
      assert.ok(!sockets.has(o.name) && !o.isMesh && o.parent !== scene, o.name)
      sockets.add(o.name)
    }
    if (!o.isMesh) return
    const {index, attributes: {position, normal}} = o.geometry
    assert.equal(position.count, normal.count)
    const count = index?.count ?? position.count
    assert.equal(count % 3, 0)
    const vertex = i => new Vector3().fromBufferAttribute(position, index ? index.getX(i) : i)
    for (let i = 0; i < count; i += 3) {
      const a = vertex(i), b = vertex(i+1), c = vertex(i+2)
      assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 0, `${o.name}: degenerate triangle ${i/3}`)
    }
    triangles += count / 3
  })
  const socket = key => {
    const point = scene.getObjectByName('socket__' + key)
    assert.ok(point, `missing ${key}`)
    return mm(point.getWorldPosition(new Vector3()))
  }
  for (const [key, expected] of Object.entries(contacts[name] ?? {})) {
    assert.ok(socket(key).distanceTo(new Vector3(...expected)) <= 1, `misaligned ${key}`)
  }
  if (name === 'dumbbell-rack') {
    for (let row = 1; row <= 3; row++) for (let col = 1; col <= 7; col++) {
      const id = `${row}-${col}`
      assert.equal(scene.getObjectByName(`socket__grip-${id}`).parent.name, `dumbbell-${id}`)
      const grip = socket(`grip-${id}`)
      assert.ok(grip.distanceTo(socket(`cradle-${id}`)) <= 1, `unseated weight ${id}`)
      assert.ok(Math.abs(grip.x - (col-4)*377) <= 1 && Math.abs(grip.z - (2-row)*115) <= 1)
    }
  }
  if (name === 'cable-machine') {
    for (let i = 1; i <= 17; i++) {
      const hole = socket(`pin-hole-${String(i).padStart(2, '0')}`)
      assert.ok(Math.abs(hole.y - (1143 - (i-1)*61)) <= 1)
      if (i === 3) assert.ok(Math.abs(socket('pin').y - hole.y) <= 1)
    }
  }
  assert.ok(triangles > 0 && triangles <= 6000, `${triangles} triangles`)
})
