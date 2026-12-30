import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {parse,run,readFamily} from './cli.mjs'
import {example,add,save,point,folder,controlsFor,snapshot} from './examples.mjs'
import {dates,json,hash} from './records.mjs'
import {pieces,limit} from './audit.mjs'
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
// Any audit passes a limit of zero, so these split a small family the way a city family splits.
function survey(root,count=60){
  const rows=Array.from({length:count},(_,i)=>({id:'post-'+i,geometry:point([i*20,5]),properties:{id:'post-'+i}}))
  const audit=join(folder(root,'probe-a','posts'),'audit')
  const write=(decisions={})=>{
    const f=example('probe-a','posts')
    add(f,'props',snapshot,'survey',rows,rows.length,{variant:'post'},{map:{id:'id'}})
    f.family.decisions=decisions
    save(root,'probe-a','posts',f)
  }
  write()
  return {rows,audit,write,
    build:(max=0)=>run('build','probe-a','posts',{root,max}),
    read:(all=true)=>readFamily('probe-a','posts',{root,audit:all}),
    files:()=>Object.fromEntries(fs.readdirSync(audit).sort().map(f=>[f,fs.statSync(join(audit,f),{bigint:true}).mtimeNs]))}
}
const parts=files=>Object.keys(files).filter(f=>/^[a-f0-9]{2}_[a-f0-9]{64}\.json$/.test(f))
test('a split audit reads back exactly as a whole one, through edits, retirement and a return to one file',t=>{
  const root=fixture(t),split=survey(join(root,'split')),whole=survey(join(root,'whole'))
  const retire={'post-7':{retired:{date:'2026-12-19',reason:'Fixture removal'}}}
  const steps=[s=>{},s=>{s.rows[3].geometry=point([61,5]);s.write()},s=>{s.rows[3].geometry=point([60,5]);s.write()},s=>s.write(retire)]
  for(const step of steps){
    for(const [s,max] of [[split,0],[whole,limit]]){step(s);s.build(max)}
    eq(split.read().audit,whole.read().audit)
    eq(split.read(false).rows(),whole.read(false).rows())
    eq(Object.keys(whole.files()).length,1)
    eq(Object.keys(split.files()).length,parts(split.files()).length+1)
    run('check','probe-a','posts',{root:join(root,'split'),max:0})
  }
  eq(split.read().audit.history['probe-a/posts/post-3'].length,2)
  eq(split.read().audit.history['probe-a/posts/post-7'].map(s=>s.row.status).sort(),['active','retired'])
  const before=split.read().audit
  split.build(limit)
  eq(parts(split.files()),[]);eq(split.read().audit,before)
})
test('a split audit rejects one source feature under two ids, as a whole one does',t=>{
  const root=fixture(t)
  for(const max of [0,limit]){
    const s=survey(join(root,String(max)))
    s.build(max)
    const live=s.files()
    // The source still lists the feature, now under a new ID.
    s.rows[7].properties.id='renamed'
    s.write({'post-7':{retired:{date:'2026-12-19',reason:'Fixture removal'}}})
    assert.throws(()=>s.build(max),/duplicate alias/)
    eq(s.files(),live)
  }
})
test('a changed record rewrites its own audit part and an identical rebuild writes nothing',t=>{
  const s=survey(fixture(t))
  s.build()
  const first=s.files()
  assert(parts(first).length>40)
  s.build();eq(s.files(),first)
  s.rows[3].geometry=point([61,5]);s.write();s.build()
  const next=s.files(),kept=parts(next).filter(f=>f in first)
  eq(kept.length,parts(first).length-1);eq(parts(next).length,parts(first).length)
  for(const f of kept)eq(next[f],first[f])
})
test('a writer killed on either side of the switch leaves only the live audit files',t=>{
  const root=fixture(t),s=survey(root)
  s.build()
  const kill=(max,after)=>spawnSync(process.execPath,['--input-type=module','-e',`import fs from 'node:fs'
    import {run} from ${JSON.stringify(new URL('cli.mjs',import.meta.url).href)}
    import {basename} from 'node:path'
    const rename=fs.renameSync
    if(${after})fs.renameSync=(from,to)=>{rename(from,to);if(basename(to)==='manifest.json')process.exit(42)}
    run('build','probe-a','posts',{max:${max},beforeSwitch(){if(!${after})process.exit(42)}})`],{cwd:root})
  const move=x=>{s.rows[3].geometry=point([x,5]);s.write()}
  let x=60,dead
  for(const after of [false,true])for(const max of [0,limit]){
    const live=s.read().revision
    move(++x);dead=kill(max,after)
    eq(dead.status,42);eq(s.read().revision!==live,after)
    // The next build differs from both the abandoned revision and the live one.
    move(++x);s.build()
    const {revision}=s.read(),index=JSON.parse(fs.readFileSync(join(s.audit,revision+'.json')))
    eq(Object.keys(s.files()),[revision+'.json',...index.parts.map(p=>p.id+'_'+p.digest+'.json')].sort())
  }
  // A writer from before the split journalled names without digests.
  const stage=join(root,'..','.placement-'+hash(join(fs.realpathSync(root),'tools/things/probe-a/placements/posts')))
  const stale=json({abandoned:true}),name='0_0_'+hash(stale)+'.json',out=join(root,'public/assets/things/probe-a/placements/posts')
  assert(!fs.existsSync(stage))
  fs.mkdirSync(stage);fs.writeFileSync(join(stage,'switch.json'),json([name,'manifest.json']))
  fs.writeFileSync(join(out,name),stale)
  fs.writeFileSync(join(s.audit,'../.writer'),String(dead.pid))
  s.build()
  assert(!fs.existsSync(join(out,name))&&!fs.existsSync(stage))
})
test('a damaged, missing or misplaced audit part fails closed',t=>{
  const s=survey(fixture(t))
  s.build()
  const [a,b]=parts(s.files()).map(f=>join(s.audit,f)),bytes=fs.readFileSync(a)
  fs.appendFileSync(a,' ')
  assert.throws(()=>s.read(false),/digest/);assert.throws(()=>s.build(),/digest/)
  fs.copyFileSync(b,a);assert.throws(()=>s.read(),/digest/)
  fs.unlinkSync(a);assert.throws(()=>s.read(),/ENOENT/)
  fs.writeFileSync(a,bytes);eq(s.read().rows().length,60)
})
test('an audit prints the same bytes in pieces as in one string',()=>{
  for(const v of [{},[],{b:[],a:{}},{b:[{d:1,c:[1,2]},'x'],a:{z:{y:null}},c:undefined,e:0},[1,{b:2,a:1}]])
    eq([...pieces(v)].join('')+'\n',json(v))
})
