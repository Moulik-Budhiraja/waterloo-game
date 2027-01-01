import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {gunzipSync,gzipSync} from 'node:zlib'
import {pack,unpack} from '../../../src/things/placement-data/packed.ts'
import {cellRows} from '../../../src/things/placement-data/decode.ts'
import {createService} from '../../../src/things/placement-data/service.ts'
import {json,hash} from './records.mjs'
import {run,readFamily} from './cli.mjs'

const layer='example/homes'
const through=v=>unpack(JSON.parse(JSON.stringify(pack(v,layer))))
test('a packed value unpacks to the same canonical JSON',()=>{
  const wall=[[1.25,-3],[1.25,4.1],[9,4.1],[1.25,-3]],rule={reason:'Measured eave',donors:['example/homes/a','example/homes/b']}
  const value={z:1,a:[wall,wall,[[125,-300],[125,410]],[[.001,2],[1,2]],[[1,2]],[[1,2,3],[1,2,3]]],rules:[rule,{...rule},{...rule,donors:[]}],empty:{},none:null,
    flags:[true,false,0,-1.5,1e-7,12345678901],text:['~home','~~','example/homes/c','example/homes/','short','plain sentence'],skip:undefined,nested:[[[0,0],[10,0]],[]]}
  assert.equal(json(through(value)),json(value))
  assert.deepEqual(Object.keys(through({b:1,a:2})),['a','b'])
  // Equal values are one shared object, so a reader holds them once.
  const {rules}=through({rules:[rule,{...rule}]})
  assert.equal(rules[0],rules[1])
  for(const bad of [NaN,Infinity])assert.throws(()=>pack({bad},layer),/nonfinite/)
})
test('a packed file that points outside itself or around in a circle is rejected',()=>{
  const file={packed:1,layer,shapes:[['a']],table:[[1],[0]]}
  for(const value of [[0],[7],[0,1,2],[3,1],[-9],['x'],[-2,1]])assert.throws(()=>unpack({...file,value}),/Invalid packed file/)
  assert.throws(()=>unpack({...file,shapes:[['__proto__']],value:[0,1]}),/Invalid/)
  assert.throws(()=>unpack({...file,packed:2,value:1}),/Invalid/)
})
const source={publisher:'Town',kind:'municipal',url:'https://example.org',locator:'homes',credit:'Town',date:'2026',meaning:'edit',retrieved:'2026-05-01'}
const home=x=>({id:'h'+x,geometry:{type:'Polygon',coordinates:[[[x,0],[x+8,0],[x+8,9],[x,9],[x,0]]]},anchor:[x+1,1],
  properties:{id:'house-'+x,attributes:{type:'detached',basis:{type:{source:'town',reason:'Register subcategory and occupancy'}}}}})
function family(root,extra={}){
  const dir=join(root,'tools/things/example/placements/homes')
  fs.mkdirSync(dir,{recursive:true})
  const rows=[0,40,...Array.from({length:30},(_,i)=>600+i*10),250].map(home)
  const config={version:1,owner:'example',family:'homes',sources:{town:source,map:{...source,kind:'osm'}},decisions:{},coverage:[],review:[],
    inputs:[{source:'town',file:'rows.json.gz',adapter:'survey',count:33,map:{id:'id',attributes:'attributes'},
      defaults:{support:{kind:'ground',offset:0},city:'Waterloo',variant:'footprint',confidence:'interpreted'}}],...extra}
  fs.writeFileSync(join(dir,'rows.json.gz'),gzipSync(JSON.stringify(pack(rows,layer))))
  fs.writeFileSync(join(dir,'links.json.gz'),gzipSync(JSON.stringify([['map','way/1','same',[['house-0','']]],['map','way/2','parts',[['house-0','east'],['house-40','west']]],['map','way/3','excluded']])))
  fs.writeFileSync(join(dir,'family.json'),json(config))
  return dir
}
test('a packed family reads the same as a plain one and names linked features',async t=>{
  const root=fs.mkdtempSync('../packed-')
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const plain=join(root,'plain'),small=join(root,'small')
  family(plain,{links:'links.json.gz'});family(small,{links:'links.json.gz',packed:true})
  for(const r of [plain,small])run('build','example','homes',{root:r})
  const [a,b]=[plain,small].map(r=>readFamily('example','homes',{root:r,audit:true}))
  assert.equal(json(a.rows()),json(b.rows()))
  assert.equal(json(a.audit),json(b.audit))
  assert.deepEqual(a.query([0,0,300,9]).map(r=>r.id),b.query([0,0,300,9]).map(r=>r.id))
  assert.equal(b.byAlias('map','way/1').id,layer+'/house-0')
  assert.equal(b.byAlias('map','way/2','west').id,layer+'/house-40')
  assert.equal(b.byAlias('map','way/3'),undefined)
  assert.equal(run('check','example','homes',{root:small}).revision,b.revision)
  // The game decodes both to equal placements, in cells that are smaller packed.
  const cells=r=>{const dir=join(r,'public/assets/things/example/placements/homes');return JSON.parse(fs.readFileSync(join(dir,'manifest.json'))).cells.map(c=>[c,fs.readFileSync(join(dir,c.file))])}
  const decode=list=>Promise.all(list.map(async([c,bytes])=>(await cellRows(Uint8Array.from(bytes).buffer,layer,c)).map(r=>r.value)))
  const [p,q]=[plain,small].map(cells)
  assert.deepEqual(await decode(p),await decode(q))
  const size=list=>list.reduce((n,[,bytes])=>n+bytes.length,0)
  assert(size(q)<size(p)*.6,size(q)+' of '+size(p)+' bytes')
  // So does a query of the running game, which reads the manifest first.
  const stop=new AbortController(),service=createService({signal:stop.signal})
  t.mock.method(globalThis,'fetch',async url=>new Response(fs.readFileSync(join(small,'public',url))))
  service.register('example','homes')
  const handle=await service.query(layer,[0,0,300,9],stop.signal)
  assert.deepEqual(handle.rows,b.query([0,0,300,9]))
  handle.release();stop.abort()
  // A later revision keeps the earlier row in its packed history.
  const dir=join(small,'tools/things/example/placements/homes'),next=JSON.parse(fs.readFileSync(join(dir,'family.json')))
  next.sources.town.locator='homes, second edition'
  fs.writeFileSync(join(dir,'family.json'),json(next))
  run('build','example','homes',{root:small})
  const later=readFamily('example','homes',{root:small,audit:true})
  assert.equal(later.audit.history[layer+'/house-0'].length,2)
})
test('a packed family stores each row once, in its cells, and splits its history by ID',t=>{
  const root=fs.mkdtempSync('../history-')
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const dir=family(root,{packed:true}),file=join(dir,'family.json'),id=layer+'/house-40'
  const build=(options={})=>run('build','example','homes',{root,...options}),whole=()=>readFamily('example','homes',{root,audit:true}).audit
  // Every file but the index, by the first two digits of the ID hashes it holds.
  const audit=()=>fs.readdirSync(join(dir,'audit')).sort(),parts=()=>audit().filter(f=>f[2]==='_'),slot=id=>hash(id).slice(0,2)
  const stored=()=>parts().map(f=>({slot:f.slice(0,2),...unpack(JSON.parse(fs.readFileSync(join(dir,'audit',f))))}))
  build()
  assert.equal(audit().length,1)
  const edit=change=>{const config=JSON.parse(fs.readFileSync(file));change(config);fs.writeFileSync(file,json(config))}
  // Retire one house while its source still lists it, then drop it from the source.
  const active=whole().records.find(r=>r.id===id)
  edit(c=>{c.decisions['house-40']={retired:{date:'2026-06-01',reason:'Demolished'}}})
  build()
  assert.deepEqual(stored().map(p=>[p.slot,p.records.map(r=>[r.id,r.status]),Object.keys(p.history)]),[[slot(id),[[id,'retired']],[id]]])
  assert.deepEqual(whole().history[id].map(s=>s.row.status).sort(),['active','retired'])
  assert.deepEqual(whole().history[id].find(s=>s.row.status==='active').row,active)
  const drop=id=>{
    const rows=unpack(JSON.parse(gunzipSync(fs.readFileSync(join(dir,'rows.json.gz'))))).filter(r=>r.id!==id)
    fs.writeFileSync(join(dir,'rows.json.gz'),gzipSync(JSON.stringify(pack(rows,layer))))
    edit(c=>{c.inputs[0].count=rows.length})
  }
  drop('h40')
  const before=readFamily('example','homes',{root}).revision,files=audit()
  assert.throws(()=>build({beforeSwitch(){throw Error('stopped')}}),/stopped/)
  assert.deepEqual([readFamily('example','homes',{root}).revision,audit()],[before,files])
  build()
  // Three later editions never lose or repeat what was recorded.
  for(const locator of ['second','third','second'])edit(c=>{c.sources.town.locator=locator}),build()
  assert.equal(whole().records.find(r=>r.id===id).status,'retired')
  const all=whole().records.map(r=>r.id),split=stored()
  assert.deepEqual(split.map(p=>p.slot),[...new Set(all.map(slot))].sort())
  for(const p of split)assert.deepEqual(Object.keys(p.history).sort(),all.filter(id=>slot(id)===p.slot))
  // One amended house rewrites its own part and leaves the others as they are.
  const kept=parts()
  edit(c=>{c.decisions['house-0']={fields:{variant:{source:'town',reason:'Checked'}}}})
  build()
  assert.deepEqual(kept.filter(f=>!parts().includes(f)).map(f=>f.slice(0,2)),[slot(layer+'/house-0')])
  assert.deepEqual(whole().history[layer+'/house-0'].map(s=>s.sources.town.locator).sort(),['homes','second','second','third'])
  assert.equal(run('check','example','homes',{root}).revision,readFamily('example','homes',{root}).revision)
  // An unexplained disappearance still fails, and so does a damaged history.
  drop('h0')
  assert.throws(()=>build(),/unexplained disappearance example\/homes\/house-0/)
  fs.appendFileSync(join(dir,'audit',parts()[0]),' ')
  assert.throws(()=>readFamily('example','homes',{root,audit:true}),/digest/)
})
test('a link must name a published footprint and a declared source',t=>{
  const root=fs.mkdtempSync('../links-')
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const dir=family(root,{links:'links.json.gz'}),write=rows=>fs.writeFileSync(join(dir,'links.json.gz'),gzipSync(JSON.stringify(rows)))
  for(const bad of [['map','way/1','same',[['house-9','']]],['other','way/1','same',[['house-0','']]]]){
    write([bad])
    assert.throws(()=>run('build','example','homes',{root}),/link to/)
  }
  write([['map','way/1','same',[['house-0','']]],['map','way/1','same',[['house-40','']]]])
  assert.throws(()=>run('build','example','homes',{root}),/duplicate alias/)
})
