import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {load} from '../../world/wishlist.mjs'
import {ScopeIndex,resolveScopes,emitterAreas} from '../../../src/things/sound-asset-pipeline/scopes.ts'

const json=path=>JSON.parse(readFileSync(path,'utf8'))
// Examples for absent content owners. Neither a location nor an approval is
// inferred from the wishlist. This is a closed list so a new caller fails QA.
const contracts={
  'audio-mix-and-priorities':'levels priority',
  'ambience-director':'beds readiness',
  'surface-footstep-foley':'footsteps material footwear action',
  'material-impact-sounds':'material strength contact roll scrape',
  'voice-pipeline':'voice language transcript timing',
  'original-music-pipeline':'stems tempo mood clean loop',
  'interface-sound-set':'ui portable',
  'credits-and-sources-screen':'credits',
  'seasonal-wildlife-sounds':'habitat season species',
  'animal-vocal-sounds':'habitat species',
  'weather-audio':'weather exposure',
  'home-interior-sounds':'room object loop',
  'doors-and-openings-foley':'object material open',
  'alarms-and-security-sounds':'object pattern loop',
  'crossing-signal-audio':'object pattern open loop',
  'transit-onboard-and-stop-audio':'moving warning interior voice',
  'freight-train-night-audio':'moving warning exterior',
  'municipal-service-sounds':'moving warning exterior',
  'vehicle-interior-perspective':'moving interior exterior',
  'seasonal-machine-sounds':'start loop stop season',
  'construction-site-sounds':'start loop stop material'
}
for(const name of ['campus-outdoor','campus-interiors','residential-streets','uptown-and-commercial','downtown-kitchener',
  'retail-interiors','hospitals','arenas-and-rinks','parks-and-water','roads-and-highways','rail-yard-and-mainline','grand-river-corridor'])
  contracts['ambience-'+name]=(name.endsWith('interiors')||['hospitals','arenas-and-rinks'].includes(name)?'room':'exterior')+' bed incidental'

export function consumers(ids=load().filter(row=>row.deps.includes('sound-asset-pipeline')).map(row=>row.id)){
  assert.deepEqual([...ids].sort(),Object.keys(contracts).sort(),'Unknown or missing sound consumer')
  return [...ids].sort().map(owner=>{
    const tags=contracts[owner].split(' ')
    const scope=tags.includes('room')?'-1_0:LIB:2':tags.includes('ui')?'ui:qa':
      tags.includes('moving')?'portable:'+owner:tags.includes('stems')||tags.includes('voice')?'programme:'+owner:'-1_0'
    return {owner,scope,tags,installed:existsSync('src/things/'+owner+'/thing.ts')}
  })
}

export function coverage(root,deliveries){
  const {tiles}=json(join(root,'assets/campus.json'))
  const index=new ScopeIndex(tiles,deliveries),covered=new Set(tiles)
  const cells=[...covered].sort().map(cell=>({cell,assets:[...index.assets(cell)]}))
  const base=join(root,'assets/things/landmark-register')
  const {revision}=json(join(base,'placements/sites/manifest.json'))
  const {records}=json(join(base,revision+'.json'))
  const cities={}
  for(const [city,baseline] of [['Waterloo',1886],['Kitchener',2867]]){
    const sites=records.filter(p=>p.city===city)
    const keys=new Set()
    let entrances=0,unavailable=0,empty=0
    for(const site of sites)for(const part of site.parts)for(const {point:[x,z]} of part.entrances){
      const {current}=resolveScopes(x,z)
      assert.equal(current,Math.floor(x/256)+'_'+Math.floor(z/256))
      keys.add(current);entrances++
      if(!index.has(current))unavailable++
      else if(![...index.assets(current)].length)empty++
      index.retain([])
    }
    assert(entrances>=baseline)
    cities[city]={sites:sites.length,entrances,added:entrances-baseline,keys:keys.size,
      coveredKeys:[...keys].filter(k=>covered.has(k)).length,unavailable,empty}
  }
  assert(covered.has('-1_0')&&covered.size>=141)
  assert.equal(deliveries.filter(d=>d.areas.includes('core')).length,5)
  assert.deepEqual(emitterAreas(255,255,1),['0_0','0_1','1_0','1_1'])
  assert.throws(()=>new ScopeIndex(tiles,[{...deliveries[0],areas:['unindexed']}]),/Unindexed/)
  assert.throws(()=>consumers([...Object.keys(contracts),'unknown']),/Unknown/)
  return {revision,cities,cells,added:cells.length-141,empty:cells.filter(c=>!c.assets.length).length,
    core:deliveries.filter(d=>d.areas.includes('core')).map(d=>d.path),optional:index.active.size,consumers:consumers()}
}
