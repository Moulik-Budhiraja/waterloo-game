import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compileFace,compileSet,fit,verifyFonts,pins} from './compile.mjs'
import {blade,stop,entries} from './entries.mjs'
import {describeFace,readCatalogue} from '../../../src/things/sign-face-generator/catalogue.ts'
import {costFor,partsFor,shapesFor,socketsFor,peakCost,readAsset} from '../../../src/things/asset-pipeline/index.ts'
import {inspect} from './verify.mjs'

const root='public/assets/things/sign-face-generator/'
const read=path=>JSON.parse(readFileSync(root+path))
const book=()=>readCatalogue(read('catalogue.json'))
test('fit rounds after reclaim, and only when the suffix exists',()=>{
  assert.deepEqual([609.9,610,610.1,914,922].map(x=>fit(x).width),[610,610,611,914,914])
  assert.equal(fit(922).gap,16)
  assert.throws(()=>fit(922.1),e=>Math.abs(e.required-e.available-.1)<1e-7)
  assert.throws(()=>fit(915,null,false),/does-not-fit/)
  assert.throws(()=>fit(600,915),/invalid length/)
  assert.equal(fit(615.25,610).gap,18.75)
})
test('fail malformed entries and unsupported plates before export',()=>{
  for(const bad of [{width:NaN},{id:'a--b'},{height:204},{units:'in'},{evidence:{}},{reverse:null},
    {source:null},{outline:[[0,0],[1,1],[0,1],[1,0]]},{outline:[[0,0],[0,1],[0,2]]}]){
    assert.throws(()=>compileFace({...entries[0],...bad}))
  }
  assert.throws(()=>compileSet([entries[1],entries[1]]),/duplicate-id/)
  assert.throws(()=>compileFace(blade('blank',' ','St')),/missing-content/)
  assert.throws(()=>compileFace(blade('missing','☃','St')),/missing-glyph/)
  assert.throws(()=>verifyFonts({...pins,[Object.keys(pins)[2]]:'bad'}),/bad-font-digest/)
  for(const size of [599,250])assert.throws(()=>compileFace(stop(size)),/minimum-width/)
  assert.throws(()=>compileFace(stop(600,199)),/minimum-cap/)
  assert.throws(()=>compileFace(stop(758,201)),/invalid Ra-1/)
  assert.throws(()=>compileFace(stop(601)),/invalid Ra-1/)
})
test('NFC, independent sides, directions, overflow and owner short names',()=>{
  const a=compileFace(blade('accent','é','St')),b=compileFace(blade('accent','e\u0301','St'))
  assert.equal(a.layoutDigest,b.layoutDigest);assert.notEqual(a.entry.front.name,b.entry.front.name)
  const entry=blade('test','King','St')
  entry.front.direction='N'
  entry.reverse=blade('bricker','Bricker','Ave').front
  const {layout}=compileFace(entry)
  assert.deepEqual(layout.sides.map(s=>s.runs.map(r=>r.literal)),[['King','St','N'],['Bricker','Ave']])
  assert.deepEqual(layout.sides.map(s=>s.right),[1,-1])
  const pommel=blade('pommel','Pommel Gate','Crescent')
  assert.throws(()=>compileFace(pommel),/does-not-fit/)
  for(const side of [pommel.front,pommel.reverse])side.short=[{suffix:'Cres'}]
  const short=compileFace(pommel)
  assert.equal(short.layout.width,914)
  assert.ok(Math.abs(short.fit[0].gap-22.005714)<.001)
  assert.equal(short.entry.front.suffix,'Crescent')
  assert.equal(short.layout.sides[0].runs[1].literal,'Cres')
  assert.equal(compileFace(blade('no-suffix','King',null)).fit[0].gap,0)
})
test('immutable reader rejects duplicate keys, revision and missing channels',()=>{
  const c=book(),face=describeFace(c,'king',1)
  assert.throws(()=>{face.layout.sides[0].runs[0].literal='Other'})
  assert.throws(()=>describeFace(c,'king',0),/revision/)
  assert.throws(()=>describeFace(c,'unknown',1),/Unknown/)
  assert.throws(()=>readCatalogue({...c,faces:[...c.faces,face]}),/duplicate/)
  const bad=structuredClone(c)
  bad.faces[0].levels[0].regions={}
  assert.throws(()=>readCatalogue(bad),/channel/)
})
test('checked sets reimport and fit panel plus clamp at all three budgets',async()=>{
  const c=book()
  assert.deepEqual(c.faces.map(f=>f.entry.id),entries.map(e=>e.id))
  const state={instance:'QA'}
  const clamp=readAsset(read(c.clamp.model+'/manifest.json'))
  for(const f of compileSet(entries)){
    const {model,levels,layoutDigest}=describeFace(c,f.entry.id,1)
    assert.equal(layoutDigest,f.layoutDigest)
    const asset=readAsset(read(model+'/manifest.json'))
    assert.equal(partsFor(asset,state)[0].id,'panel')
    assert.equal(socketsFor(asset,state)[0].id,'mount')
    assert.deepEqual(shapesFor(asset,state),[])
    assert.equal(peakCost(asset,f.entry.id).uniqueTextureBytes,0)
    for(let i=0;i<3;i++){
      assert.deepEqual(await inspect(root+model,asset,f,i),levels[i])
      const cost=costFor(asset,f.entry.id,i,state,1)
      assert.equal(cost.colourDraws,1);assert.equal(cost.shadowDraws,1)
      assert.ok(cost.triangles+costFor(clamp,'clamp',i,state,1).triangles<=[8000,2000,500][i])
      assert.equal(asset.levels[i].eligible,i===0)
    }
  }
})
