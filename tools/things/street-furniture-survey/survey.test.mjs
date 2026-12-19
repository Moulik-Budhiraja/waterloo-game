import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join} from 'node:path'
import {physics,municipal} from './cases.mjs'
import {details,gap,proximity} from './match.mjs'
import {arcSelection,osmSelection,recorded} from './selections.mjs'
import {controls} from './controls.mjs'

for(const exercise of [physics,municipal])test(exercise.name,async t=>{
  const temp=fs.mkdtempSync(resolve('../survey-test-'))
  t.after(()=>fs.rmSync(temp,{force:true,recursive:true}))
  await exercise(join(temp,'root'))
})

test('edge distance across a cell boundary, line crossing, nested holes and separate levels',()=>{
  const point=(x,z)=>({type:'Point',coordinates:[x,z]})
  const line=(a,b)=>({type:'LineString',coordinates:[a,b]})
  const target={id:'support',geometry:line([25599,-500],[25599,500]),side:'left',level:1}
  const near=proximity([target])
  assert.deepEqual(near({id:'mount',geometry:point(25799,0)}),[{id:'support',gapCm:200}])
  assert.deepEqual(near({id:'mount',geometry:point(25800,0)}),[])
  assert.deepEqual(near({id:'mount',geometry:point(25599,0),level:2}),[])
  assert.deepEqual(near({id:'mount',geometry:point(25599,0),side:'right'}),[])
  assert.equal(gap(target.geometry,line([25000,130],[27000,170])),0)
  const square=r=>[[-r,-r],[r,-r],[r,r],[-r,r],[-r,-r]]
  const site={type:'Polygon',coordinates:[square(900),square(300)]}
  assert.equal(gap(site,point(0,0)),300)
  assert.equal(gap(site,point(700,0)),0)
})

test('retain multiple OSM purposes without counting untagged way members or accepting a remark',()=>{
  const data={elements:[{type:'node',id:42},{type:'way',id:42,tags:{highway:'bus_stop',public_transport:'platform'},
    version:1,timestamp:'2026-12-01T00:00:00Z'}]}
  const counts={node:0,way:1,relation:0}
  assert.deepEqual(osmSelection(data,counts),{'way/42':['highway=bus_stop','public_transport=platform']})
  assert.throws(()=>osmSelection(data,{...counts,way:2}),/type counts/)
  assert.throws(()=>osmSelection({remark:'timeout',elements:[]},{}),/incomplete/)
})

test('contradictory attribute values require a choice per key',()=>{
  const rows=[{source:'a',details:{capacity:8},date:'2026-06',meaning:'capture'},
    {source:'b',details:{capacity:4},date:'2026-11',meaning:'edit'}]
  assert.throws(()=>details(rows),/unresolved detail capacity/)
  const result=details(rows,{capacity:{source:'a',reason:'Identifiable slots in the photograph'}})
  assert.equal(result.details.capacity,8)
  assert.equal(result.detailEvidence.capacity.source,'a')
})

test('retry a limited page, reject changed watermark, wrong projection and a missing geometry',async()=>{
  const layer='K/Hydro_Poles'
  const source=recorded(layer,controls.layers[layer],controls.samples)
  const split=(ids,offset)=>({...source.page([ids[offset]],0),exceededTransferLimit:offset===0})
  const result=await arcSelection({...source,page:split})
  assert.deepEqual(result.selection.pages.map(p=>p.limited),[true,false])
  assert.deepEqual(result.data.map(p=>p.exceededTransferLimit),[false])
  let i=0
  await assert.rejects(arcSelection({...source,header:()=>({...source.header(),edited:new Date(i++).toISOString()})}),/watermark/)
  await assert.rejects(arcSelection({...source,page:()=>controls.nativeSandBox}),/WKID/)
  await assert.rejects(arcSelection({...source,page:(ids,offset)=>{
    const page=structuredClone(source.page(ids,offset))
    delete page.features[0].geometry
    return page
  }}),/geometry/)
})

test('each locked control family reproduces all checked-in files offline and decodes through placement v1',async t=>{
  const {families,owner}=await import('./controls.mjs')
  const {survey}=await import('./cli.mjs')
  const {manifest,cellRows}=await import('../../../src/things/placement-data/decode.ts')
  const temp=fs.mkdtempSync(resolve('../survey-locked-'))
  t.after(()=>fs.rmSync(temp,{force:true,recursive:true}))
  const root=join(temp,'root')
  fs.mkdirSync(root)
  const stats={raw:0,accepted:0,linked:0,unresolved:0}
  for(const family of families){
    await survey('collect',family,{root})
    await survey('build',family,{root})
    const first=await survey('check',family,{root})
    assert.deepEqual(await survey('build',family,{root}),first)
    for(const k of Object.keys(stats))stats[k]+=first.counts[k]
    for(const base of ['tools/things','public/assets/things']){
      const folder=join(base,owner,'placements',family)
      const files=dir=>fs.readdirSync(dir,{recursive:true}).sort()
      assert.deepEqual(files(join(root,folder)),files(folder))
      for(const name of files(folder)){
        const file=join(folder,name)
        if(fs.statSync(file).isFile())assert.deepEqual(fs.readFileSync(join(root,file)),fs.readFileSync(file),file)
      }
    }
    const folder=join(root,'public/assets/things',owner,'placements',family)
    const bytes=file=>new Uint8Array(fs.readFileSync(join(folder,file))).buffer
    const layer=owner+'/'+family
    const m=await manifest(bytes('manifest.json'),layer)
    assert.equal(m.revision,first.revision)
    const ids=new Set()
    for(const cell of m.cells)for(const {value} of await cellRows(bytes(cell.file),layer,cell))ids.add(value.id)
    assert.equal(ids.size,m.counts.total)
  }
  assert.deepEqual(stats,{raw:11,accepted:9,linked:1,unresolved:1})
})

test('failed refresh reports unavailable, then stale, without losing the last accepted placement',async t=>{
  const {survey}=await import('./cli.mjs')
  const temp=fs.mkdtempSync(resolve('../survey-failed-'))
  t.after(()=>fs.rmSync(temp,{force:true,recursive:true}))
  const root=join(temp,'root')
  fs.mkdirSync(root)
  const call=(action,opts={})=>survey(action,'fire-hydrants',{root,...opts})
  const failed=()=>call('collect',{live:true,provider:{header:()=>({error:'offline'})}})
  await assert.rejects(failed,/unavailable/)
  assert.equal((await call('review')).state,'unavailable')
  await call('collect')
  assert.equal((await call('review')).rows.length,1)
  const published=await call('build')
  await assert.rejects(failed,/unavailable/)
  const stale=await call('review')
  assert.equal(stale.revision,published.revision)
  assert.match(stale.stale.reason,/unavailable/)
  assert.equal(stale.rows.length,1)
  await call('collect')
  assert.deepEqual(await call('check'),published)
})
