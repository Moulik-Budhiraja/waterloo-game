import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import {join,dirname} from 'node:path'
import {point} from '../../elevation.mjs'
import {readFamily} from '../placement-data/cli.mjs'
import {project} from '../placement-data/geometry.mjs'
import {hash,json} from '../placement-data/records.mjs'
import {collect,controls,owner} from './controls.mjs'
import {dir,loaded,processFamily,stage,survey} from './cli.mjs'
import {recorded} from './selections.mjs'

const eq=assert.deepEqual
const bins='waste-bins',racks='bike-racks',lights='light-supports',signs='sign-supports',sand='sand-boxes'
const local=[0,-256,256,0]
const read=(root,family,audit=false)=>readFamily(owner,family,{root,audit})
const run=(root,family,action='build',opts={})=>processFamily(action,family,{root,...opts})
const decisions=(root,family,edit)=>{
  const file=join(dir(root,family),'decisions.json')
  const data=loaded(root,family)
  data.decisions.revision=data.snapshot.revision
  edit(data.decisions.rows)
  fs.writeFileSync(file,json(data.decisions))
}
const outputs=(root,family)=>[join(root,'public/assets/things',owner,'placements',family),join(dir(root,family),'audit')]
  .flatMap(folder=>fs.readdirSync(folder).sort().map(f=>[f,hash(fs.readFileSync(join(folder,f)))]))

async function prepare(root,families,reverse=false){
  fs.mkdirSync(root,{recursive:true})
  for(const family of families){
    const inputs=await collect(root,family)
    stage(root,family,reverse?Object.fromEntries(Object.entries(inputs).reverse()):inputs)
    run(root,family)
    run(root,family,'check')
  }
}

export async function physics(root){
  await prepare(root,[bins,racks])
  const station=read(root,bins),parking=read(root,racks)
  const bin=station.byAlias('pin','node/7613131687')
  eq(station.query(local),[bin])
  eq([bin.anchor,bin.confidence,bin.yaw,bin.fieldEvidence.yaw.confidence],[[27.9,-26.8],'interpreted',-.48,'inferred'])
  eq(bin.positionSource,'image')
  eq(bin.source.date,{season:'spring',year:'2026'})
  const pin=bin.evidence.find(o=>o.source==='pin')
  eq([pin.original.version,pin.original.timestamp,pin.original.tags.check_date],[2,'2026-11-09T00:48:29Z','2026-11-08'])
  eq(pin.fields.anchor,[2890,-2601])
  const review=run(root,bins,'review')
  eq(review.decisions.physics.decision,'same')
  eq((review.ledger.find(r=>r.source==='pin').offsetCm/100).toFixed(3),'1.274')
  eq(review.counts.linked,1)
  const pair=parking.query(local)
  eq(pair.map(r=>r.anchor),[[31.35,-56.76],[34.37,-58.27]])
  eq(pair.map(r=>r.source.date),['2026-11-18','2026-11-19'])
  eq(pair.map(r=>r.attributes.details.capacity),[8,8])
  const [a,b]=pair.map(r=>r.anchor)
  eq(Math.hypot(b[0]-a[0],b[1]-a[1]).toFixed(3),'3.376')
  eq([bin,...pair].flatMap(r=>r.evidence).length,4)
  const before=[bins,racks].map(f=>outputs(root,f))
  const reversed=join(dirname(root),'reverse')
  await prepare(reversed,[racks,bins],true)
  eq([bins,racks].map(f=>outputs(reversed,f)),before)

  for(const [mutate,pattern] of [
    [photo=>delete photo.source.date,/date/],
    [photo=>delete photo.data[0].fit,/photo fit/],
    [photo=>{photo.data[0]={id:'529',bearing:243}},/photo fit/]
  ]){
    const inputs=await collect(root,racks)
    mutate(inputs['photo-529'])
    assert.throws(()=>stage(root,racks,inputs),pattern)
    eq([bins,racks].map(f=>outputs(root,f)),before)
    await prepare(root,[racks])
  }
  const original=loaded(root,bins).decisions.rows.physics.fields.geometry
  decisions(root,bins,d=>delete d.physics.fields.geometry)
  assert.throws(()=>run(root,bins),/unresolved geometry/)
  eq([bins,racks].map(f=>outputs(root,f)),before)
  decisions(root,bins,d=>d.physics.fields.geometry=original)
  run(root,bins,'check')
  // A real process exit strands the placement journal after the new cell moved, before publication.
  const update=await collect(root,bins)
  update.image.source.correction={offset:[.01,0],reason:'Synthetic centimetre correction for switch recovery'}
  stage(root,bins,update)
  decisions(root,bins,()=>{})
  const script='import {processFamily} from '+JSON.stringify(new URL('cli.mjs',import.meta.url).href)+
    ";processFamily('build','waste-bins',{beforeSwitch(){process.exit(42)}})"
  const crash=spawnSync(process.execPath,['--input-type=module','-e',script],{cwd:root})
  eq(crash.status,42,crash.stderr.toString())
  eq(read(root,bins).revision,station.revision)
  eq(read(root,bins).query(local)[0].anchor,bin.anchor)
  const next=run(root,bins)
  assert.notEqual(next.revision,station.revision)
  eq(read(root,bins).query(local).map(r=>r.anchor),[[27.91,-26.8]])
  eq(run(root,bins,'check').revision,next.revision)
  eq(outputs(root,bins).length,3)
  eq(outputs(root,racks),before[1])
  assert(!fs.readdirSync(dirname(root)).some(f=>f.startsWith('.placement-')))
  assert(!fs.readdirSync(dir(root,bins)).some(f=>f.startsWith('.')))
  return {observations:4,objects:3,offsetM:1.274,separationM:3.376,failures:4,recovered:true}
}

const xy=({paths,x,y})=>paths?paths[0][0]:[x,y]
function moveMount(inputs,x,z){
  const e=inputs.inventory,rows=e.data[0].features
  rows.find(r=>r.attributes.TRAFFICPOLEID===43725).geometry={x:-80.542+x/80920,y:43.47-z/111110}
  e.selection.pages[0].digest=hash(json(rows))
}

async function interruption(root){
  const layer='K/Traffic_Poles',meta={...controls.layers[layer],limit:1}
  const provider=recorded(layer,meta,controls.samples)
  const before=outputs(root,signs)
  const original=loaded(root,signs).snapshot.revision
  const refresh=provider=>survey('collect',signs,{root,provider})
  for(const final of [provider.page([192001],0),null]){
    const broken={...provider,page:ids=>ids[0]===192001?provider.page(ids,0):final}
    await assert.rejects(refresh(broken),/page order|unavailable/)
    eq(loaded(root,signs).snapshot.revision,original)
    eq(outputs(root,signs),before)
  }
  const gate=Promise.withResolvers(),requested=Promise.withResolvers()
  const delayed={...provider,page(ids,offset){
    requested.resolve()
    return gate.promise.then(()=>provider.page(ids,offset))
  }}
  const stale=refresh(delayed)
  await requested.promise
  const fresh=await refresh(provider)
  assert.notEqual(fresh.revision,original)
  eq(loaded(root,signs).inputs.inventory.data.map(page=>page.exceededTransferLimit),[true,false])
  eq(run(root,signs,'review').state,'awaiting review')
  assert.throws(()=>run(root,signs),/stale decisions/)
  gate.resolve()
  await assert.rejects(stale,/superseded/)
  eq(loaded(root,signs).snapshot.revision,fresh.revision)
  eq(outputs(root,signs),before)
  await survey('collect',signs,{root})
  run(root,signs,'check')
}

export async function municipal(root){
  const city=['fire-hydrants',lights,sand,signs,'traffic-calming']
  await prepare(root,city)
  const readers=city.map(f=>read(root,f,true))
  const rows=readers.flatMap(r=>r.rows())
  const pending=readers.flatMap(r=>r.audit.pending)
  eq([rows.length,pending.length],[6,1])
  const mount=pending[0]
  eq(mount.id,'43725')
  eq(mount.possible.length,1)
  eq((mount.possible[0].gapCm/100).toFixed(3),'1.557')
  const hostId=owner+'/light-supports/296448'
  eq(mount.possible[0].id,hostId)
  eq(rows.filter(r=>r.attributes.hostId),[])
  const byId=id=>rows.find(r=>r.id.endsWith('/'+id))
  for(const {layer,attributes:a,geometry:g} of controls.samples.filter(s=>!s.layer.endsWith('/Roads'))){
    const id=a.G3E_FID??a.ASSET_ID??a.TRAFFICPOLEID??a.TRAFFICCALMINGID??a.ROADSANDBOXID
    const anchor=id===43725?mount.observations[0].anchor.map(n=>n/100):byId(id).anchor
    eq(anchor,point(...xy(g)),layer+' '+id)
  }
  eq(byId(10001434).anchor,[-2081.77,1353.36])
  eq(byId(10001434).attributes.accuracyM,2)
  eq(byId(964904).anchor,[3857.39,9796.88])
  eq([new Date(byId(964904).attributes.details.STAMP_DATE).toISOString().slice(0,10),byId(964904).source.date],
    ['2015-01-01','2026-10-29'])
  eq([byId(28151).anchor,byId(28151).variant],[[8425.19,9524.25],'u-channel'])
  eq(byId(1168062).geometry,{type:'MultiLineString',coordinates:[[[10232.16,4552.57],[10235.08,4557.13]]]})
  eq(byId(1168062).attributes.role,'site')
  eq(byId(1168062).confidence,'inferred')
  eq(byId(296448).anchor,[3847.88,2543.9])
  eq(mount.observations[0].anchor,[384647,254324])
  const box=byId(60158)
  eq(box.anchor,[7177.78,8238.92])
  eq(read(root,sand).query([7168,8192,7424,8448]).map(r=>r.id),[box.id])
  eq([new Date(box.attributes.details.DATE_CHECKED).toISOString().slice(0,10),box.source.date],['2026-02-20','2026-12-15'])
  const native=controls.nativeSandBox
  assert.throws(()=>project(xy(native.features[0].geometry),'EPSG:'+native.spatialReference.wkid),/coordinate system/)
  await prepare(root,[sand])
  eq(read(root,sand).get('60158').anchor,box.anchor)

  const attached=join(dirname(root),'attached')
  await prepare(attached,[lights,signs])
  const file=join(attached,'decision.json')
  fs.writeFileSync(file,json({revision:loaded(attached,signs).snapshot.revision,rows:{43725:{
    decision:'attached',hostId,hostRevision:mount.hostRevision,reason:'Synthetic mounting observation',
    evidence:{date:'2026-12-19',locator:'Test only. Bracket and numbered shaft in the same view.'}
  }}}))
  run(attached,signs,'decide',{file})
  eq(run(attached,signs).counts.linked,1)
  const linked=read(attached,signs).get('43725')
  eq([linked.attributes.role,linked.attributes.hostId],['attachment',hostId])
  eq(read(attached,lights).rows().length,2)
  eq(linked.attributes.details.face,undefined)
  // A host revision change reopens the decision without losing the mounting record.
  const changed=await collect(attached,lights)
  changed.inventory.source.correction={offset:[.01,0],reason:'Test host re-registration'}
  stage(attached,lights,changed)
  decisions(attached,lights,()=>{})
  run(attached,lights)
  assert.throws(()=>run(attached,signs,'decide',{file}),/stale or unknown host/)
  eq(run(attached,signs).counts.unresolved,1)
  const reopened=read(attached,signs,true)
  eq(reopened.get('43725').attributes.hostId,null)
  eq(reopened.audit.pending[0].id,'43725')
  eq(read(attached,lights).rows().length,2)
  run(attached,signs,'check')
  const suggestions=[]
  for(const cm of [0,199,200,201]){
    const isolated=join(dirname(root),'offset-'+cm)
    await prepare(isolated,[lights])
    const inputs=await collect(isolated,signs)
    moveMount(inputs,3847.88+cm/100,2543.9)
    stage(isolated,signs,inputs)
    const {counts}=run(isolated,signs)
    eq([counts.linked,counts.unresolved],[0,1])
    suggestions.push(read(isolated,signs,true).audit.pending[0].possible.length)
  }
  eq(suggestions,[1,1,1,0])
  await interruption(root)
  return {accepted:rows.length,pending:pending.length,distanceM:1.557,suggestions,automaticLinks:0,reviewedLinks:1,staleCommits:0}
}
