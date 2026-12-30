// Run from the source root. This reads source data and never starts the game.
import {readFileSync, readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {random} from '../../../../src/geo.ts'
import {aerosol, R, transmit} from '../../../../src/things/sky-and-atmosphere/optics.ts'

const items = load()
const users = items.filter(item => item.deps.includes('snowfall-rendering'))
const map = JSON.parse(readFileSync('public/assets/campus.json', 'utf8'))
const tiles = new Set(map.tiles)
console.log(items.length, 'items,', users.length, 'consumers', users.map(item => item.id))
console.log(map.date, tiles.size, 'tiles,', map.blocks.length, 'blocks')
for (const key of tiles) {
  const [i, j] = key.split('_').map(Number)
  if (![i, j].every(Number.isInteger)) throw Error('Unexpected tile ' + key)
}
const rng = random(41210071)
const seeds = Float32Array.from({length: 18600 * 4}, () => rng())
console.log('First seed', [...seeds.slice(0, 4)])
for (const n of [8300, 18600]) {
  const ids = seeds.subarray(0, n * 4).filter((_, i) => i % 4 === 3)
  console.log(n, 'seeds, w range', Math.min(...ids), Math.max(...ids), 'triangles', n * 2)
}
for (const v of [1, 350, 1200, 3000, 4000, 200000]) {
  const k = R[1] + aerosol(v)
  console.log(v, 'm visibility, green transmission at 10 m, 350 m and V', [10, 350, v].map(d => transmit(k * d)))
}

// Include tests, legacy readers, recording and build paths even when the match is incidental.
const groups = [
  ['Emitter', /\bAtmosphere\b|\batmosphere\.(?:set|drops|roof|view)\b|\b(?:fallingWind|roofAt|viewWind|rainHeight)\b|\b(?:air|this|walk\.atmosphere)\.drops\b|\b41210071\b|wind-field\/transport/],
  ['Weather and view bindings', /waterloo\.atmosphere\.v1|\b(?:lightingScenes|skyChanged|flightPass|extendColumn|nightIrradiance|bindMaterials|drawNight|createView)\b|\b(?:air|gfx\.air)\.snowpack\b/],
  ['Build and replay', /\b(?:catalogPlugin|withViewBuild|withStagedViews)\b|capture-harness\/browser\.mjs/]
]
const files = ['src', 'tools', 'tests'].flatMap(root =>
  readdirSync(root, {recursive: true}).map(path => root + '/' + path)
).filter(path => /\.(?:[cm]?js|ts|py)$/.test(path) && !path.includes('/spec-snowfall-rendering/')).sort()
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split('\n')
  for (const [label, pattern] of groups) {
    const hits = lines.flatMap((line, i) => pattern.test(line) ? [i + 1] : [])
    if (hits.length) console.log(label, file, hits.join(','))
  }
}
