import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join} from 'node:path'
import {load} from '../../world/wishlist.mjs'
import {readFamily} from '../placement-data/cli.mjs'
import {families,consumers,layersFor} from '../../../src/things/street-furniture-survey/index.ts'
import provider from '../../../src/things/street-furniture-survey/thing.ts'
import {streetCheck,example} from './checks.mjs'
import {subtract,reverse} from './work.mjs'
import {openAtlas,read} from './snapshots.mjs'
import {owner,controls} from './controls.mjs'
import {feeds,principal} from './feeds.mjs'
import {road,streetAreas,grid,scan} from './geography.mjs'
import {extract} from './osm.mjs'
import {candidates,neighbourhood} from './candidates.mjs'
import {changeSet} from './publish.mjs'
import {validateExport,exportRows} from './commands.mjs'

test('offline pass, negative evidence and estimate isolation survive a restart',t=>{
  const temp=fs.mkdtempSync(resolve('../photo-pass-'))
  t.after(()=>fs.rmSync(temp,{force:true,recursive:true}))
  assert.deepEqual(read(new URL('./record.example.json',import.meta.url)),example())
  assert.equal(streetCheck(join(temp,'source')).includingEstimates,2)
})
test('cold registration exposes all and only the direct profiles and cleans up once',()=>{
  const registered=new Set(),cleanup=[]
  assert.deepEqual(consumerIds(),consumers)
  function consumerIds(){return load().filter(i=>i.deps.includes(owner)).map(i=>i.id).sort()}
  const service={register(name,family){
    assert.equal(name,owner)
    assert(!registered.has(family))
    registered.add(family)
    return ()=>assert(registered.delete(family))
  }}
  const ctx={id:owner,get(id){assert.equal(id,'placement-data');return service},onCleanup:fn=>cleanup.push(fn)}
  assert.deepEqual(provider.requires,['placement-data'])
  const result=provider.setup(ctx)
  assert.deepEqual(Object.keys(result),['service'])
  assert.deepEqual([...registered],families)
  assert.equal(families.length,58)
  assert.equal(consumers.length,59)
  for(const id of consumers){
    const names=layersFor(id)
    assert.deepEqual(names,[...new Set(names)].sort())
    assert(names.every(k=>k.startsWith(owner+'/')&&registered.has(k.split('/')[1])))
  }
  assert.throws(()=>layersFor('unknown'))
  for(const release of cleanup)release()
  assert.equal(registered.size,0)
})
test('overlap, multipart components, off-road hole and boundary identities',()=>{
  assert.deepEqual(subtract([[0,100]],[[50,75],[20,55],[30,35]]),[[0,20],[75,100]])
  assert.deepEqual(reverse(100,'right',[0,30]),{side:'left',range:[70,100]})
  const input=structuredClone(controls.samples.find(r=>r.layer==='W/Roads'))
  input.geometry.paths.push(input.geometry.paths[0].slice().reverse())
  const components=streetAreas(road('W',input))
  assert.deepEqual(components.map(v=>v.component),[0,0,0,1,1,1])
  assert.equal(new Set(components.map(v=>v.key)).size,6)
  const square=(a,b)=>[[a,a],[b,a],[b,b],[a,b],[a,a]]
  const outline=[{area:'W',geometry:{type:'Polygon',coordinates:[square(-1024,78000),square(24000,53200)]}}]
  const cells=grid(outline)
  assert(!cells.has('W/cell/1,1'))
  assert.deepEqual(scan(outline),[...cells.keys()].sort())
})
test('municipal lock, complete OSM selection and additional local failure cases',()=>{
  const atlas=openAtlas(process.cwd())
  assert.equal(principal.length,21)
  const parking=atlas.arc(feeds.find(f=>f.key==='k-parking-features'))
  assert.deepEqual(merelyMissing(parking),parking.selection.missing)
  function merelyMissing(p){return p.rows.filter(r=>!r.geometry).map(r=>r.attributes.OBJECTID)}
  assert.throws(()=>extract({remark:'timeout',elements:[]},'W',false),/incomplete/)
  assert.throws(()=>extract({elements:[{id:3602062154},{type:'count',tags:{total:'3'}}]},'W',false),/count/)
  const {rows}=candidates(atlas,'benches')
  assert.equal(new Set(rows.map(r=>r.feature)).size,rows.length)
  assert(rows.some(r=>r.geometry.type==='LineString'&&r.confidence==='inferred'))
  const relations=candidates(atlas,'bus-stop-signs').rows.filter(r=>r.feature.startsWith('relation/'))
  assert.equal(relations.length,atlas.osm.K.totals.relations)
  assert(relations.every(r=>r.geometry?.type.endsWith('Polygon')&&r.role==='control'))
})
test('edge distances and refreshed source-key dispositions are independent of row order',()=>{
  const point=(id,x,level)=>({id,level,geometry:{type:'Point',coordinates:[x,0]}})
  const near=neighbourhood([point('a',25599),point('b',25600,1),point('c',25601),point('d',25599,2)])
  assert.deepEqual(near(point('query',25400,1)),[{id:'a',gapCm:199},{id:'b',gapCm:200}])
  const raw=(id,status)=>['city',id,id,'',status]
  assert.deepEqual(changeSet([raw(1,'accepted'),raw(2,'accepted')],[raw(3,'accepted'),raw(1,'unresolved')]),
    {added:['city/3'],modified:['city/1'],removed:['city/2'],unresolved:['city/1']})
})
test('actual owner export preserves inferred facing, aliases, source dates and support assumptions',()=>{
  const root=process.cwd(),f='waste-bins'
  const result=exportRows(root,f,f,false,{id:'physics'})
  assert.equal(result.physical.length,1)
  assert.equal(result.physical[0].fieldEvidence.yaw.confidence,'inferred')
  assert.equal(result.physical[0].fieldEvidence.support.confidence,'inferred')
  assert.equal(validateExport(root,f,result).verified,1)
  result.physical[0].fieldEvidence.yaw.confidence='observed'
  assert.throws(()=>validateExport(root,f,result),/differs/)
  const sand=readFamily(owner,'sand-boxes')
  assert.equal(sand.get('60158').attributes.season,'winter')
  assert.equal(sand.get('60158').yaw,null)
})

test('reviewed same decision keeps field choices, rejects weak positions and repeated members',async()=>{
  const {matchesByIdentity}=await import('./publish.mjs')
  const rows=new Map(['map','image'].map((source,i)=>[source,{source,id:source,feature:source,part:'',
    date:'2026-12-19',geometry:{type:'Point',coordinates:[i,0]},details:{capacity:i+1}}]))
  const sources={map:{meaning:'edit'},image:{meaning:'capture'}}
  const d={decision:'same',members:['map','image'],reason:'Test controls identify a single base',
    evidence:{date:'2026-12-19',locator:'synthetic plan'},fields:{geometry:{source:'map',reason:'approximate'}}}
  const check=()=>matchesByIdentity(rows,{map:d},sources)
  assert.throws(check,/direct observation/)
  d.fields.geometry.source='image'
  assert.throws(check,/unresolved detail capacity/)
  d.details={capacity:{source:'image',reason:'Visible slots'}}
  assert.equal(check().get('map').primary,false)
  assert.equal(check().get('image').values.details.capacity,2)
  d.members.push('image')
  assert.throws(check,/incomplete identity/)
})
