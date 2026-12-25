import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {migration} from '../sound-asset-pipeline/migration.mjs'
import {classify,interfaceIds,negativeRoutes} from '../subtitles-and-captions/inventory.mjs'
import {cues,sets} from '../../../src/things/interface-sound-set/bank.ts'
import {trim} from '../../../src/things/interface-sound-set/trim.ts'

const owner='interface-sound-set',base='src/things/'+owner+'/'
const site=base+'bank.ts',route=base+'index.ts'
function check(bank,source,groups){
  assert.deepEqual(cues,interfaceIds)
  assert.deepEqual(Object.keys(trim),cues)
  for(const id of cues){
    assert.deepEqual(groups[id].ready.map(t=>t.id),['00','01','02','03'])
    assert.deepEqual(groups[id].ready.map(t=>t.slot),[0,1,2,3])
    assert.equal(groups[id].missing.length,0)
    assert.equal(groups[id].revision,1)
    assert.equal(trim[id].filter(v=>v>0&&Number.isFinite(v)).length,4)
  }
  assert.equal(bank.match(/\.createOscillator\(/g)?.length,1)
  classify(site,bank)
  assert.deepEqual(classify(route,source).map(r=>r.route),cues)
}
export function generator(){
  const bank=readFileSync(site,'utf8'),source=readFileSync(route,'utf8')
  check(bank,source,sets)
  negativeRoutes()
  assert.throws(()=>check(bank,source.replace("bus:'interface'","bus:'speech'"),sets),/Unclassified/)
  assert.throws(()=>classify(site,bank+'\nc.createOscillator()'),/Unclassified/)
  const bad=structuredClone(sets)
  bad.hover.ready[2].id='01'
  assert.throws(()=>check(bank,source,bad),assert.AssertionError)
  return {owner,revision:1,scope:'ui:'+owner,site:site+' stroke.partial',bus:'interface',ids:cues,
    measurements:'meters.json',legacy:migration().generators}
}
