import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {Matrix4,PerspectiveCamera} from 'three'
import {compileFace} from './compile.mjs'
import {panels,ontario} from './panels.mjs'
import {index,manual,reconcile,pattern,elevation} from './patterns.mjs'
import {specimens} from './coverage.mjs'
import {faults,compare} from './final.mjs'
import {fixtures} from '../../../src/things/sign-face-generator/fixtures.ts'
import {ownership,budget} from '../../../src/things/sign-face-generator/owners.ts'
import {condition} from '../../../src/things/sign-face-generator/condition.ts'
import {signature,qualifies} from '../../../src/things/sign-face-generator/detail.ts'
import {readCatalogue,describeFace} from '../../../src/things/sign-face-generator/catalogue.ts'

const stock=readCatalogue(JSON.parse(readFileSync('public/assets/things/sign-face-generator/catalogue.json')))
const face=id=>describeFace(stock,id,1)
const entry=id=>structuredClone(panels.find(p=>p.id===id))
test('published and manual indices, every declared side through the compiler',()=>{
  assert.deepEqual(index.sources.map(p=>p.count),[310,244,168])
  assert.deepEqual(manual.sources.map(p=>p.pages),[138,168,580])
  assert.ok(manual.mentions.every(m=>m.kind!=='unmatched'))
  assert.deepEqual(manual.mentions.find(m=>m.code==='tc-23b').targets,['tc-23a'])
  const audit=reconcile(),layouts=specimens()
  assert.equal(audit.required,1066)
  assert.equal(new Set(layouts.map(p=>p.id)).size,audit.required)
  for(const key of ['missing','duplicates','extra','incomplete'])assert.deepEqual(audit[key],[])
  const injected=faults()
  assert.equal(injected.duplicate[0].split('/')[1],'Rb-25L')
  assert.ok(injected.missing.every(k=>k.includes('/Wb-1/')))
  assert.throws(()=>pattern('TC-23B',[750,750]),/Unknown pattern/)
  const p=pattern('TC-10AL',[450,450])
  assert.equal(elevation(p,[450,450]).layers.length,10)
  assert.equal(elevation(p,[300,450]).layers.length,2)
  const left=compileFace(ontario('TC-18L',[450,600])),right=compileFace(ontario('TC-18R',[450,600]))
  const x=f=>f.layout.sides[0].parts[0].layers[0].rings[0][0][0]
  assert.equal(x(left),-x(right))
  assert.equal(left.entry.source.page,292)
  assert.equal(compileFace(ontario('Ra-6TAC',[1200,200])).entry.width,1400/Math.SQRT2)
})
test('district body, band, bilingual drawing, map aspect, route and failed fitting',()=>{
  for(const id of ['market-king','market-cedar']){
    const e=entry(id),f=compileFace(e)
    assert.deepEqual(f.fit[0].band,[10,65])
    assert.equal(f.fit[0].crown/f.fit[0].shoulders,75/260)
    assert.ok(f.fit[0].length<=940)
    delete e.reverse.district
    assert.throws(()=>compileFace(e),/missing-observed-district/)
  }
  const paddle=entry('tc-22-en-450-450')
  paddle.reverse.paddle='stop'
  assert.throws(()=>compileFace(paddle),/invalid paddle/)
  const bi=compileFace(ontario('TC-22',[450,450],'bi'))
  assert.deepEqual(bi.fit.map(s=>s.side),['front','reverse'])
  const map=entry('map-phr')
  map.front.map=[3,2]
  assert.deepEqual(compileFace(map).fit[0].map,[-270,410,540,360])
  const route=entry('route-one')
  route.front.colour='#ebc655'
  assert.equal(compileFace(route).layout.sides[0].regions.find(r=>r.key==='route').colour,'#ebc655')
  delete route.front.colour
  assert.throws(()=>compileFace(route),/missing-route-colour/)
  const board=entry('uw-dc')
  board.front.name=['Computer Research Centre'.repeat(2)]
  assert.throws(()=>compileFace(board),/does-not-fit/)
  assert.equal(condition(face('wb-1-en-750-750'),'test',{wear:'used',stickerBucket:0}).omissions,1)
})
test('typed consumer data survives independent assembly limits and identity checks',()=>{
  const all=fixtures()
  assert.equal(new Set(all.map(x=>x.record.owner)).size,23)
  for(const {record} of all){
    const copy=ownership(record,record.owner,501,[730,722,484])
    assert.deepEqual(copy.record,record)
    assert.notEqual(copy.record.content,record.content)
    assert.throws(()=>ownership(record,'wrong',501,[1,1,1]),/ownership/)
  }
  const count=[4,4,4],support=[12,12,12]
  assert.equal(budget(500,count,support,[1988,488,88]).peak,10400)
  assert.equal(budget(501,count,support,[7988,1988,488]).peak,42000)
  assert.throws(()=>budget(500,count,support,[1988,488,89]),/assembly L2/)
  for(const maximum of [undefined,[],[0,0,0],[1,2,-1]])assert.throws(()=>budget(501,maximum,support,[1,1,1]),/maximum/)
})
test('owner polygon and measured rows keep lit windows separate from film',()=>{
  const e={...entry('uw-dc'),family:'profile',id:'qa-only',outline:[[-450,0],[450,0],[450,330],[360,360],[-450,360]],
    window:{colour:'#fff8c4',intensity:.5},front:{field:'charcoal',language:'fr',
      layers:[{id:'price',ink:'window',rings:[[[115,30],[420,30],[420,290],[115,290]]]}],
      runs:[{literal:'Étage',cap:40,font:'inter-600',x:-200,baseline:145,ink:'white',align:'centre',width:340}]}}
  const side=compileFace(e).layout.sides[0]
  assert.deepEqual(side.regions.find(r=>r.key==='window'),{key:'window',colour:'#fff8c4',light:.5,film:0})
  assert.equal(side.runs[0].literal,'Étage')
  e.front.runs[0].x=-448
  assert.throws(()=>compileFace(e),/ink enters cut edge/)
  e.outline.reverse()
  ;[e.outline[1],e.outline[2]]=[e.outline[2],e.outline[1]]
  assert.throws(()=>compileFace(e),/crossed-outline/)
})
test('proof is bound to asset, viewer, pass, exact transform, condition and physical extent',()=>{
  const f=face('stop-758'),m=new Matrix4()
  const v={camera:new PerspectiveCamera(),width:1440,height:900,profile:'fine',pass:'eye',signature:'W'}
  const p={level:1,full:f.levels[0].digest,digest:f.levels[1].digest,extent:44,signature:signature(v,m,'clean')}
  assert.ok(qualifies(p,f,v,m,'clean',44))
  for(const n of [45,-1,Infinity,NaN])assert.ok(!qualifies(p,f,v,m,'clean',n))
  for(const patch of [{pass:'shadow'},{signature:'B'},{profile:'touch'},{width:720}])
    assert.ok(!qualifies(p,f,{...v,...patch},m,'clean',40))
  assert.ok(!qualifies(p,face('stop-750'),v,m,'clean',44))
  assert.ok(!qualifies(p,f,v,m,'wet',44))
  assert.ok(!qualifies(p,f,v,m.clone().makeRotationX(.01),'clean',44))
  const zero=new Uint8Array(8),mask=Uint8Array.of(1)
  assert.ok(compare(zero,Uint8Array.of(0,0,2,0,0,0,0,0),mask,mask).pass)
  assert.ok(!compare(zero,Uint8Array.of(0,0,0,0,3,0,0,0),mask,mask).pass)
  assert.ok(!compare(zero,zero,mask,Uint8Array.of(0)).pass)
})
