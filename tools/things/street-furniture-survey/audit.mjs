import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {gunzipSync} from 'node:zlib'
import {hash,json} from '../placement-data/records.mjs'
import {load} from '../../world/wishlist.mjs'
import {controls,owner} from './controls.mjs'
import {directory,read} from './snapshots.mjs'
import {feeds,principal,cities} from './feeds.mjs'
import {purposes,typed,filters} from './osm.mjs'
import {grid,roads,scan} from './geography.mjs'
import {families,consumers,layersFor} from '../../../src/things/street-furniture-survey/index.ts'

const delta=(value,baseline)=>({value,baseline,delta:value-baseline})
export function audit(atlas,polygons){
  const {root}=atlas
  const expected=load().filter(i=>i.deps.includes(owner)).map(i=>i.id).sort()
  assert.deepEqual(consumers,expected)
  assert.equal(consumers.length,59)
  assert.equal(families.length,58)
  for(const c of consumers)for(const name of layersFor(c))assert(families.includes(name.split('/')[1]))
  const upstream=new Set(),counts={Waterloo:0,Kitchener:0},layers={},groups={},batches={}
  function add(id){
    assert(!upstream.has(id),'repeated upstream key '+id)
    upstream.add(id)
  }
  for(const f of feeds){
    if(!families.includes(f.family))continue
    const {rows,selection:s}=atlas.arc(f)
    for(const {attributes:a} of rows)add(f.key+'/'+a.OBJECTID)
    if(!principal.includes(f))continue
    const baseline=controls.layers[f.layer]
    layers[f.layer]=delta(s.count,baseline.count)
    counts[f.city]+=s.count
    if(['k-hydro-poles','k-traffic-poles'].includes(f.key)){
      const sizes=s.pages.filter(p=>!p.offset).map(p=>p.batch.length)
      assert.deepEqual(sizes,Array.from({length:Math.ceil(s.count/2000)},(_,i)=>Math.min(2000,s.count-i*2000)))
      batches[f.key]=sizes
    }
    for(const g of controls.groups.filter(g=>g.layer===f.layer)){
      const actual=new Map([...Map.groupBy(rows,r=>r.attributes[g.field])].map(([k,v])=>[k,v.length]))
      if(baseline.edited===s.edited)assert.deepEqual(actual,new Map(g.counts),f.layer+' '+g.field)
      groups[g.field]=[...actual]
    }
  }
  assert.equal(principal.length,21)
  const municipal=upstream.size
  const osm={},core=Object.keys(filters).slice(0,7),selected={W:[],K:[]}
  for(const k in atlas.files)if(k.startsWith('osm-')){
    for(const {element,areas} of atlas.get(k)){
      add('osm/'+typed(element))
      for(const area of areas)selected[area].push(element)
    }
  }
  for(const [area,city] of Object.entries(cities)){
    const header=atlas.osm[area],elements=selected[area]
    assert.deepEqual(header.totals,Object.fromEntries(['node','way','relation'].map(t=>[t+'s',elements.filter(e=>e.type===t).length])))
    const tags=elements.map(e=>purposes(e.tags))
    const measures=core.map((k,i)=>{
      const list=elements.filter((e,j)=>tags[j].includes(k))
      const baseline=controls.osm.results[(area==='W'?1:9)+i]
      const types=['node','way','relation'].map(t=>list.filter(e=>e.type===t).length)
      const wishlist=(area==='W'?[2692,1609,390,601]:[1185,2607,283,1047])[i]
      return {tag:k,types,...delta(list.length,Number(baseline.total)),wishlist,
        ...(wishlist&&{wishlistDelta:list.length-wishlist})}
    })
    osm[city]={core:delta(measures.slice(0,4).reduce((s,m)=>s+m.value,0),area==='W'?4532:5123),measures}
  }
  const selectedCount=upstream.size
  const cells=grid(polygons)
  assert.deepEqual([...cells.keys()].sort(),scan(polygons),'clipped grid mismatch')
  const segments=roads(atlas)
  const street={}
  for(const [area,city] of Object.entries(cities)){
    const count=segments.filter(r=>r.area===area&&r.oid!=null).length
    street[city]=delta(count,controls.layers[area+'/Roads'].count)
  }
  const original=street.Waterloo.value+street.Kitchener.value
  assert.equal(segments.length,new Set(segments.map(s=>s.key)).size)
  assert(segments.every(s=>s.paths.length&&s.paths.every(p=>p.length>=2)))
  const open=[],summary={raw:0,accepted:0,linked:0,unresolved:0,excluded:0,retired:0,objects:0,matches:0}
  for(const family of families){
    const folder=directory(root,family)
    const {survey,coverage}=read(join(folder,'family.json'))
    assert.equal(survey.atlas,atlas.revision)
    assert.deepEqual(coverage.map(c=>c.city).sort(),Object.values(cities).sort())
    for(const p of polygons){
      const c=coverage.find(c=>c.city===p.city)
      assert(c.gaps.includes(p.area+'/cells/'+family)&&c.gaps.includes(p.area+'/streets/'+family))
      assert(['partial','unsurveyed'].includes(c.state))
    }
    const bytes=fs.readFileSync(join(folder,survey.file))
    assert.equal(hash(bytes),survey.digest)
    const ledger=JSON.parse(gunzipSync(bytes))
    assert.equal(ledger.length,survey.counts.raw)
    for(const [source,feature,id,,status] of ledger){
      assert(id&&['accepted','unresolved','linked','excluded','retired'].includes(status))
      if(!['image','photo-529','photo-544'].includes(source)&&!source.startsWith('frame-'))
        assert(upstream.delete(source+'/'+feature),'unknown or repeated disposition '+source+'/'+feature)
    }
    for(const k in summary)summary[k]+=survey.counts[k]
    open.push({family,unresolved:survey.counts.unresolved,keys:coverage.flatMap(c=>c.gaps)})
  }
  assert.equal(upstream.size,0,'unaccounted upstream keys '+[...upstream].slice(0,3))
  const props=read(join(root,'public/assets/campus.json')).props
  const campus={counts:Object.fromEntries([...Map.groupBy(props,r=>r[2])].map(([k,v])=>[k,v.length])),
    cells:new Set(props.map(([x,z])=>[Math.floor(x/256),Math.floor(z/256)].join())).size}
  assert.deepEqual([props.length,campus.cells],[1106,92])
  const ownersWithoutExports=consumers.filter(c=>!fs.existsSync(join(root,'tools','things',c,'placements')))
  return {atlas:atlas.revision,counts,principal:delta(counts.Waterloo+counts.Kitchener,159317),layers,batches,groups,
    municipal,osm,uniqueUpstream:selectedCount,unaccounted:upstream.size,summary,street,
    streetChecks:delta(original*3*families.length,1674924),supplementalWays:segments.length-original,
    overlapLeads:segments.filter(r=>r.overlaps?.length).length,cells:cells.size,cellChecks:cells.size*families.length,
    campus,profiles:consumers.length,layersRegistered:families.length,open,ownersWithoutExports,unavailableFeeds:[]}
}
