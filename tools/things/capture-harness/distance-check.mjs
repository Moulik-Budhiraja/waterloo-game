// Run after verify.mjs with its output directory.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {select} from './schema.mjs'
import {record} from './run.mjs'

const dir=resolve(process.argv[2])
const rows=id=>readFileSync(resolve(dir,id,'trace.jsonl'),'utf8').trim().split('\n').map(x=>JSON.parse(x))
const pick=id=>select('design/specs/capture-harness.md',id)
const shops=pick('shops'),court=pick('court')
await record({...shops,video:false,ticks:4,inputs:[[0,'down','KeyW'],[2,'clear']],stills:[0,2],
 cameras:[shops.cameras[0],court.cameras[1]]},resolve(dir,'distant'))
const normal=rows('shops'),distant=rows('distant')
for(const tick of [0,2]){
 const a=normal[tick],b=distant[tick]
 assert.deepEqual(a.player,b.player)
 assert.equal(a.actorDigest,b.actorDigest)
 assert.equal(a.cameras.close.sample.rgba,b.cameras.close.sample.rgba)
 assert.deepEqual(b.cameras.wide.at,court.cameras[1].at)
}
console.log('Distant observer preserved player pixels, motion and actor state')
