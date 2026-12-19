import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {execFile,spawnSync} from 'node:child_process'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
import {controlsFor,geometryExamples,add,example,point,snapshot,save,folder} from './examples.mjs'
import {readFamily,run} from './cli.mjs'
import {hash} from './records.mjs'
import {randomUUID} from 'node:crypto'
import {cell} from '../../../src/things/placement-data/spatial.ts'
const cli=fileURLToPath(new URL('cli.mjs',import.meta.url))
const owner=f=>f==='trees'?'probe-b':'probe-a'
const families=['bins','racks','trees']
const eq=assert.deepEqual
function setup(root){
  const files=controlsFor(root)
  const build=(f,opts={})=>run('build',owner(f),f,{root,...opts})
  const read=(f,audit=false)=>readFamily(owner(f),f,{root,audit})
  const write=(f,data)=>save(root,owner(f),f,data)
  const total=()=>families.flatMap(f=>read(f).rows()).length
  families.forEach(f=>build(f))
  return {files,build,read,write,total}
}
function controls(root){
  const {read,total}=setup(root)
  const bins=read('bins'),racks=read('racks').rows(),tree=read('trees').rows()[0]
  const bin=bins.byAlias('pin','node/7613131687')
  eq(bin.anchor,[27.9,-26.8]);eq(bin.evidence.length,2)
  eq(bin.evidence.find(x=>x.source==='pin').fields.anchor,[2890,-2601])
  eq(bin.yaw,-.48);eq(bin.fieldEvidence.yaw.confidence,'inferred')
  eq(racks.map(r=>r.anchor),[[31.35,-56.76],[34.37,-58.27]])
  eq(racks.map(r=>r.source.date),['2026-11-18','2026-11-19'])
  eq(tree.anchor,[1718.89,1641.04]);eq(read('trees').query([1536,1536,1792,1792]),[tree])
  eq([tree.variant,tree.source.date,tree.attributes.INSPECTED_YEAR,tree.source.retrieved],['Serviceberry','2017-08-16','2025','2026-12-19'])
  eq(total(),4)
}
function snapshotFiles(root,f){
  const dirs=[folder(root,owner(f),f),join(root,'public/assets/things',owner(f),'placements',f)]
  return dirs.flatMap(dir=>fs.readdirSync(dir,{recursive:true}).sort().flatMap(n=>{
    const p=join(dir,n),s=fs.statSync(p,{bigint:true})
    return s.isFile()?[[p,hash(fs.readFileSync(p)),s.mtimeNs]]:[]
  }))
}
async function isolation(root){
  const {files,read,write,build}=setup(root)
  const original=read('bins').revision
  const bytes=snapshotFiles(root,'bins').filter(([p])=>!p.endsWith('/family.json'))
  files.bins.family.inputs.reverse()
  write('bins',{family:files.bins.family})
  eq(build('bins').revision,original)
  run('check','probe-a','bins',{root})
  eq(snapshotFiles(root,'bins').filter(([p])=>!p.endsWith('/family.json')),bytes)
  const others=()=>['racks','trees'].map(f=>snapshotFiles(root,f))
  const before=others()
  files.bins.family.sources.image.correction={offset:[256,0],reason:'Synthetic survey correction across cell boundary'}
  write('bins',files.bins)
  assert.throws(()=>build('bins',{beforeSwitch(){
    assert.throws(()=>build('bins'),/busy/)
    eq(read('bins').revision,original)
    throw Error('interrupt')
  }}),/interrupt/)
  eq(read('bins').revision,original)
  const crash=spawnSync(process.execPath,['--input-type=module','-e',
    "import {run} from "+JSON.stringify(new URL('cli.mjs',import.meta.url).href)+
    ";run('build','probe-a','bins',{beforeSwitch(){process.exit(42)}})"],{cwd:root})
  eq(crash.status,42);eq(read('bins').revision,original)
  build('bins')
  const bins=read('bins')
  eq(bins.query([0,-256,256,0]),[])
  eq(bins.query([256,-256,512,0]).map(r=>[r.id,r.anchor]),[['probe-a/bins/physics',[283.9,-26.8]]])
  eq(others(),before)
  for(const f of ['racks','trees']){
    files[f].family.inputs[0].defaults.yaw=1
    write(f,files[f])
  }
  await Promise.all(['racks','trees'].map(f=>promisify(execFile)(process.execPath,[cli,'build',owner(f),f],{cwd:root})))
  for(const f of ['racks','trees'])assert(read(f).rows().some(r=>r.yaw===1))
  assert(!fs.readdirSync(join(root,'..')).some(f=>f.startsWith('.placement-')))
}
function faults(root){
  const {files,build,read,write,total}=setup(root)
  const trials=[
    ['bins',d=>delete d.family.sources.pin.date,/date/],
    ['bins',d=>d.family.sources.pin.date='2026-02-29',/date/],
    ['trees',d=>{const t=d.inventory[0].features[0];t.spatialReference.wkid=4326;t.geometry={x:t.geometry.y,y:t.geometry.x}},/geographic/],
    ['bins',d=>d.pin.elements.push({type:'way',id:9,nodes:[7613131687,3]}),/missing node/],
    ['bins',d=>d.family.coverage[0].geometry.coordinates[0].pop(),/closure/],
    ['trees',d=>{d.inventory.push(structuredClone(d.inventory[0]));d.inventory[0].exceededTransferLimit=true},/page order/],
    ['trees',d=>d.inventory[0].exceededTransferLimit=true,/termination/],
    ['racks',d=>delete d['photo-529'][0].fit,/fit/],
    ['racks',d=>{d.family.inputs[1].source='photo-529';d.family.inputs[1].defaults.id='rack-65'},/duplicate id/],
    ['bins',d=>d.family.inputs[0].file='../racks/family.json',/path escape/],
    ['bins',d=>delete d.family.decisions.physics.fields.geometry,/unresolved/]
  ]
  const revisions=()=>families.map(f=>read(f).revision)
  const old=revisions()
  for(const [f,change,reason] of trials){
    const data=structuredClone(files[f])
    change(data);write(f,data)
    const p=spawnSync(process.execPath,[cli,'build',owner(f),f],{cwd:root,encoding:'utf8'})
    eq(p.status,1);assert.match(p.stderr,reason);eq(revisions(),old);eq(total(),4)
    write(f,files[f]);build(f)
  }
  files.bins.family.review=[{id:'physics',sources:['pin'],observation:files.bins.pin.elements[0],reason:'Approximate pin disagrees with image'}]
  write('bins',files.bins);build('bins')
  eq(read('bins',true).audit.pending.length,1);eq(total(),4)
  files.trees.family.decisions['tree-197199']={retired:{date:'2026-12-19',reason:'Fixture removal'}}
  write('trees',files.trees);build('trees')
  eq(total(),3);eq(read('trees',true).rows()[0].status,'retired')
  files.trees.family.decisions={}
  write('trees',files.trees);assert.throws(()=>build('trees'),/retired id/)
}
function spatial(root){
  const {props}=JSON.parse(fs.readFileSync(new URL('../../../public/assets/campus.json',import.meta.url)))
  const kinds=new Map(),cells=new Set()
  for(const [x,z,kind,yaw] of props){
    if(!kinds.has(kind))kinds.set(kind,[])
    const id='fixture-'+randomUUID()
    kinds.get(kind).push({id,geometry:point([x,z]),properties:{id}})
    cells.add([Math.floor(x/256),Math.floor(z/256)].join())
  }
  const readers=[]
  for(const [kind,rows] of kinds){
    const f=example('probe-a',kind)
    add(f,'props',snapshot,'survey',rows,rows.length,{variant:kind},{map:{id:'id'}})
    save(root,'probe-a',kind,f)
    run('build','probe-a',kind,{root})
    readers.push(readFamily('probe-a',kind,{root}))
  }
  const ids=new Set()
  for(const k of cells){
    const [a,b]=k.split(',').map(Number),rect=[a*256,b*256,a*256+256,b*256+256]
    const found=readers.flatMap(r=>r.query(rect))
    const expected=props.filter(([x,z])=>Math.floor(x/256)===a&&Math.floor(z/256)===b)
    eq(found.map(r=>[...r.anchor,r.variant]).sort(),expected.map(([x,z,k])=>[Math.round(x*100)/100,Math.round(z*100)/100,k]).sort())
    if(k==='0,-1')eq(found.length,20)
    for(const r of found){assert(!ids.has(r.id));ids.add(r.id)}
  }
  eq([ids.size,cells.size],[1106,92])
  eq([-25601,-25600,-1,0,25599,25600].map(cell),[-2,-1,-1,0,0,1])
  for(const osm of [false,true]){
    const dir=join(root,String(osm))
    save(dir,'probe-a','shapes',geometryExamples(osm))
    run('build','probe-a','shapes',{root:dir})
    const r=readFamily('probe-a','shapes',{root:dir})
    eq(r.query([0,0,256,256]).length,2);eq(r.query([11,11,19,19]),[])
    eq(r.query([-256,-256,512,512]).length,2)
  }
}
export const cases=[controls,isolation,faults,spatial]
