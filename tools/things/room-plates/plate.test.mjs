import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {MeshBasicMaterial} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {interior,where,plan,labels} from '../../../tests/world.mjs'
import {Room} from '../../../src/room.ts'
import {frames,candidates,enabled,fallback,separate,resolveDoor,parent,hall} from '../../../src/things/room-plates/inventory.ts'
import {inspectWall} from '../../../src/things/room-plates/contact.ts'
import {layout} from '../../../src/things/room-plates/print.ts'
import {readAsset,partsFor,shapesFor,costFor,socketsFor} from '../../../src/things/asset-pipeline/index.ts'
import {readRooms} from '../campus-room-registry/release.mjs'

const assets='public/assets/things/room-plates/'
const json=p=>JSON.parse(readFileSync(p))
const manifest=readAsset(json(assets+'plate/manifest.json'))
const near=(a,b,tolerance=.00005)=>assert(Math.abs(a-b)<=tolerance,a+' vs '+b)
const room=interior(where('DC'),1)
const before=room.m.indices.length
separate(room,new MeshBasicMaterial())
assert(!fallback.has(room))
assert.equal(room.m.indices.length,before)
enabled.add(room.gfx)
separate(room,new MeshBasicMaterial())
room.body=room.m.geometry()
room.glazing=room.glass.geometry()

test('Only the number, insert and obsolete backing leave the DC batch',()=>{
  const seen=candidates.get(room).filter(c=>c.role==='plate')
  assert.equal(seen.length,90)
  assert.equal(seen.filter(c=>c.text==='DC 1350').length,4)
  assert.equal(seen.filter(c=>c.text==='DC 1351').length,4)
  const old=fallback.get(room)
  assert.equal(old.geometry.index.count,4*3*36) // offline poster is a no-op
  assert.equal(room.m.indices.length+old.geometry.index.count,before)
  const mock=new Room(where('DC'),plan,labels,1)
  mock.m.frame(2,1,3,Math.PI/2,()=>{
    mock.plate('DC 1350',1,1,0)
    mock.label('DC 1350',1,1,0,.4,.12)
    mock.divider(0,0,4,0,0,0,false,3,'101')
    mock.divider(0,0,4,0,0,0,true,3,'102')
  })
  const entries=candidates.get(mock)
  assert.deepEqual(entries.map(c=>c.role),['plate','label','divider','plate','divider','plate'])
  near(entries[0].yaw,Math.PI/2)
  near(entries[0].z,2)
  near(entries[3].y,2.513)
  near(entries[5].y,3.525)
  separate(mock,new MeshBasicMaterial())
  assert(!fallback.has(mock))
})

test('Four stable IDs, two distinct thresholds and 20 real bearing points',()=>{
  const check=inspectWall(room)
  assert.equal(new Set(frames.map(f=>f.id)).size,4)
  assert.equal(new Set(frames.map(f=>f.door)).size,2)
  for(const f of frames){
    const {hits,position,jambGap}=check(f)
    assert.equal(hits.length,5)
    for(const distance of hits)near(distance,0,.001)
    near(position[1],5.495)
    near(jambGap,.2465)
    for(const fault of ['reverse','glass'])assert.throws(()=>check(f,fault),/Unsupported/)
    assert.throws(()=>check({...f,x:f.x+f.normal*.003}),/Unsupported/)
  }
})

test('Measured glyph bounds, leading zeroes, suffix and overflow',()=>{
  const cells=json(assets+'glyphs.json')
  const width=c=>cells[c][0]
  const bytes=readFileSync(assets+'glyphs.bin')
  assert.equal(bytes.length,512*512)
  for(const c of 'DC135024A'){
    const [,,x,y,w,h]=cells[c]
    assert(Math.max(w,h)<=24.00001)
    assert(bytes.subarray((y+10)*512+x,(y+10)*512+x+24).some(Boolean)||
      Array.from({length:24},(_,j)=>bytes.subarray((y+j)*512+x,(y+j)*512+x+24).some(Boolean)).some(Boolean))
  }
  for(const text of ['1350','0050','3522A'])assert.deepEqual(layout(text,width),[{text,size:32,y:3}])
  assert.equal(layout('123456',()=>.75,true)[0].size,32)
  assert.equal(layout('AAAAAAAAAAAAAAAAAA',width).length,2)
  assert.throws(()=>layout('A'.repeat(50),width),/Wider/)
})

async function meshes(name){
  const b=readFileSync(assets+'plate/'+name+'.glb')
  const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  const points={}
  scene.traverse(o=>{
    if(!o.isMesh)return
    const p=o.geometry.attributes.position
    points[o.material.name]=Array.from({length:p.count},(_,i)=>[p.getX(i),p.getY(i),p.getZ(i)].map(x=>x*1000))
  })
  return points
}
test('Independent UEB transcription and decoded relief cross sections in mm',async()=>{
  const {insert,raised,support}=await meshes('tactile-l0')
  const dots=insert.filter(v=>v[2]>19.01)
  const tips=[...new Map(dots.filter(v=>v[2]>19.74).map(v=>[v.join(','),v])).values()]
  assert.equal(tips.length,12)
  const cells=['','','','','']
  for(const [x,y,z] of tips){
    const column=Math.round((x+105.25)/6.2)
    const right=Math.round((x+105.25-6.2*column)/2.5)
    const row=Math.round((-35.5-y)/2.5)
    cells[column]+=String(1+row+right*3)
    near(x,-105.25+column*6.2+right*2.5,.05)
    near(y,-35.5-row*2.5,.05)
    near(z-19,.75,.05)
    const ring=insert.filter(([u,v])=>Math.hypot(x-u,y-v)<1)
    assert(ring.some(v=>v[2]<19.01))
    for(const [u,v,h] of ring)near(Math.hypot(x-u,y-v,h-19),.75,.05)
  }
  assert.deepEqual(cells.map(s=>[...s].sort().join('')),['3456','1','14','15','245'])
  near(Math.max(...raised.map(p=>p[2])),20,.05)
  const edge=z=>Math.min(...raised.filter(p=>Math.abs(p[2]-z)<.01).map(p=>p[0]))
  near(edge(19.75),-106,.05)
  near(edge(19.926777)-edge(19.75),.073223,.05)
  near(edge(20)-edge(19.75),.25,.05)
  for(const [i,size] of [240,122,14].entries())near(Math.max(...support.map(p=>p[i]))-Math.min(...support.map(p=>p[i])),size,.05)
  const printed=await meshes('printed-l0')
  assert(!printed.raised&&printed.insert.every(p=>p[2]<19.01))
})

test('Every export fits the small budget, one removable assembly, no owned collisions',()=>{
  for(const variant of ['printed','tactile'])for(const level of [0,1,2]){
    const state={instance:frames[0].id}
    assert.equal(partsFor(manifest,state).length,1)
    assert.equal(shapesFor(manifest,state).length,0)
    assert.deepEqual(socketsFor(manifest,state)[0].center,[0,0,0])
    const cost=costFor(manifest,variant,level,state,1)
    assert(cost.triangles<=[2000,500,100][level]&&cost.colourDraws<=[4,2,1][level])
    assert.equal(costFor(manifest,variant,level,{...state,removed:['plate']},1).triangles,0)
  }
})
const draft=process.env.PLATE_DRAFT
test('Offline draft, both directions, wrong floor, ambiguity and stale IDs',{skip:!draft},()=>{
  const {revision}=json(draft+'/release.json')
  assert.throws(()=>readRooms(revision,draft),/Incomplete/)
  const catalogue=readRooms(revision,draft,{test:true})
  assert(!catalogue.coverage().manifest.complete)
  const h=catalogue.open(parent)
  try{
    const actual=frames.map(f=>resolveDoor(room,h,f))
    assert(actual.every(row=>row.id===hall&&row.number==='1350'))
    assert.deepEqual(actual[0].doors.filter(a=>a.verified).map(a=>a.id).sort(),[...new Set(frames.map(f=>f.door))].sort())
    for(const wrong of [{...actual[0],parent:'other'},{...actual[0],retired:true},{...actual[0],levels:[2]}])
      assert.throws(()=>resolveDoor(room,{...h,byDoor:()=>[wrong]},frames[0]),/Unmatched/)
    assert.throws(()=>resolveDoor(room,{...h,byDoor:()=>actual},frames[0]),/Unmatched/)
    for(const id of ['1350A','1351'])assert.notEqual(h.find(id).record.id,hall)
    assert.deepEqual(catalogue.rows().filter(r=>['0050','3522A'].includes(r.number)).map(r=>r.number).sort(),['0050','3522A'])
  }finally{h.release()}
})
