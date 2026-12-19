import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join} from 'node:path'
import {parse,run,readFamily} from './cli.mjs'
import {example,add,save,point,folder,controlsFor} from './examples.mjs'
import {dates} from './records.mjs'
import {aerial} from './adapters.mjs'
import {shape,project} from './geometry.mjs'
import {bounds,intersects,touched} from '../../../src/things/placement-data/spatial.ts'
const eq=assert.deepEqual
function fixture(t){
  const parent=fs.mkdtempSync(resolve('../placement-test-'))
  t.after(()=>fs.rmSync(parent,{recursive:true,force:true}))
  return join(parent,'source')
}
test('published schema, escaped duplicate names, numeric and Gregorian limits',()=>{
  eq(parse(fs.readFileSync(new URL('family.schema.json',import.meta.url),'utf8')).properties.version.const,1)
  assert.throws(()=>parse('{"x":1,"\\u0078":2}'),/duplicate/)
  assert.throws(()=>parse('{"x":1e400}'),/nonfinite/)
  eq(dates('2024-02'),['2024-02-01','2024-02-29'])
  for(const d of ['2025-02-29','0000','2026-13',['2026-03-01','2026-01-01']])assert.throws(()=>dates(d))
})
test('projection, continuous crop edges, pixel centres and pre-rounding correction',()=>{
  eq(project([-80.542,43.47],'EPSG:4326'),[0,0])
  eq(project([-180,90],'EPSG:4326'),[-804814136,-516994830])
  eq(project([180,-90],'EPSG:4326'),[2108305864,1482985170])
  eq(project([0,0],'EPSG:3857'),project([0,0],'EPSG:4326'))
  eq(project([.004,-.004],'game',{offset:[.002,0],reason:'fit'}),[1,0])
  const crop={layer:44,registration:'site',size:[1400,1200],extent:[537040,4813110,537110,4813170]}
  eq(aerial({...crop,pixel:[0,0]}),[537040,4813170])
  eq(aerial({...crop,pixel:[1400,1200]}),[537110,4813110])
  eq(aerial({...crop,pixel:[0,0],centres:true}),[537040.025,4813169.975])
  assert.throws(()=>aerial({...crop,pixel:[1401,0]}))
})
test('half-open edges on both axes, corner tangencies, fractional windows and multi geometries',()=>{
  for(const [v,expected] of [[-25601,-2],[-25600,-1],[-1,-1],[0,0],[25599,0],[25600,1]])eq(touched(point([v,v])),[[expected,expected]])
  const r=bounds([0,0,256,256])
  const line=coordinates=>({type:'LineString',coordinates})
  assert(!intersects(line([[25599,25601],[25601,25599]]),r))
  assert(intersects(line([[-1,1],[1,-1]]),r))
  assert(!intersects(point([29,29]),bounds([.290001,0,1,1])))
  assert(intersects(point([29,29]),bounds([.29,0,.290001,1])))
  assert(!intersects(point([29,29]),bounds([0,0,.29,1])))
  assert.throws(()=>bounds([1,1,0,0]))
  const multi={type:'MultiLineString',coordinates:[[[0,0],[1,0]],[[512,0],[513,0]]]}
  eq(touched(shape(multi,'game',null,[0,0]).geometry),[[0,0],[2,0]])
  assert.throws(()=>shape(multi,'game',null,[2,0]),/anchor/)
  const polygon=coordinates=>shape({type:'Polygon',coordinates},'game',null,[0,0])
  assert.throws(()=>polygon([[[0,0],[3,3],[0,3],[3,0],[0,0]]]),/crossing/)
  assert.throws(()=>polygon([[[0,0],[3,0],[3,3],[0,0]],[[5,5],[6,5],[6,6],[5,5]]]),/hole/)
})
test('both municipal outlines retain all identities, including the shared corner',t=>{
  const root=fixture(t)
  const c=JSON.parse(fs.readFileSync(new URL('../../world/findings/spec-placement-data/controls.json',import.meta.url)))
  const rows=[]
  for(const city of c.cities){
    const family=city.name.toLowerCase(),name=family[0].toUpperCase()+family.slice(1)
    const f=example('limits',family,name)
    const features=city.westNorthEastSouth.map(({lonLat},i)=>({type:'Feature',id:['west','north','east','south'][i],geometry:point(lonLat),properties:{}}))
    add(f,'boundary',{publisher:c.source,credit:c.source,date:city.sourceDate,meaning:'publication',retrieved:c.retrieved,kind:'municipal',url:c.boundaryQuery,locator:String(city.id)},
      'geojson',{type:'FeatureCollection',features},4,{variant:'control'},{objects:Object.fromEntries(features.map(({id})=>[id,{id}]))})
    save(root,'limits',family,f)
    run('build','limits',family,{root})
    const reader=readFamily('limits',family,{root})
    features.forEach(({id},i)=>eq(reader.get(id).anchor,city.westNorthEastSouth[i].eastSouth))
    rows.push(...reader.query([-6912,-6912,13312,13056]))
  }
  eq(rows.length,8);eq(new Set(rows.map(r=>String(r.anchor))).size,7)
})
test('symlinks, disappearance and damaged cells fail closed',t=>{
  const root=fixture(t),{bins}=controlsFor(root)
  const build=()=>run('build','probe-a','bins',{root})
  build()
  const dir=folder(root,'probe-a','bins')
  fs.symlinkSync('pin.json',join(dir,'link.json'))
  bins.family.inputs[0].file='link.json'
  save(root,'probe-a','bins',bins)
  assert.throws(build,/symlink/)
  bins.family.inputs=[]
  save(root,'probe-a','bins',bins)
  assert.throws(build,/disappearance/)
  const out=join(root,'public/assets/things/probe-a/placements/bins')
  const {cells}=JSON.parse(fs.readFileSync(join(out,'manifest.json')))
  fs.appendFileSync(join(out,cells[0].file),' ')
  assert.throws(()=>readFamily('probe-a','bins',{root}),/digest/)
})
