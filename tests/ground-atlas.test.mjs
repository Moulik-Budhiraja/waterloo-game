import assert from 'node:assert/strict'
import test from 'node:test'
import {isDeepStrictEqual} from 'node:util'
import {inRing} from '../src/geo.ts'
import {Ground} from '../src/height.ts'
import {Terrain} from '../src/terrain.ts'
import {Atlas,turf} from '../src/things/ground-surfaces/atlas.ts'
import {Surfaces} from '../src/things/ground-surfaces/index.ts'

function encode(parts){
 const view=new DataView(new ArrayBuffer(4096))
 let at=0
 function int(n){view.setInt32(at,n,true);at+=4}
 int(0x33444e47);int(-256);int(0);int(parts.length)
 for(const {id,code,rank,ring,holes=[]} of parts){
  const name=new TextEncoder().encode(id)
  view.setUint8(at++,code);view.setUint8(at++,name.length)
  view.setUint16(at,1+holes.length,true);at+=2
  int(rank)
  new Uint8Array(view.buffer,at,name.length).set(name);at+=name.length
  for(const loop of [ring,...holes]){
   int(loop.length)
   for(const [x,z] of loop){int(Math.round(x*1e5));int(Math.round(z*1e5))}
  }
 }
 return view.buffer.slice(0,at)
}

test('fixed-point parts preserve painter order, boundaries, holes and ownership',async()=>{
 const parts=[
  {id:'walk',code:4,rank:10,ring:[[-20,0],[-2,0],[-2,18],[-20,18]],holes:[]},
  {id:'jardin-été',code:2,rank:8,ring:[[-19,1],[-1,3],[-9.99999,18]],holes:[
   [[-16,3],[-13,3],[-13,6],[-16,6]],
   [[-10,6],[-8,6],[-10,8]]
  ]}
 ]
 const input=encode(parts),page=new Atlas('-1_0',input)
 new Uint8Array(input).fill(0)
 assert.deepEqual(JSON.parse(JSON.stringify(page.parts)),parts)
 const check=(x,z)=>{
  const i=parts.findLastIndex(p=>inRing(x,z,p.ring)&&!p.holes.some(h=>inRing(x,z,h)))
  assert.equal(page.resolve(x,z),i<0?turf:page.parts[i])
 }
 for(let x=-21;x<=0;x+=.25)for(let z=0;z<=19;z+=.25)check(x,z)
 for(const p of parts)for(const loop of [p.ring,...p.holes]){
  for(const [x,z] of loop)for(const d of [0,-1e-11,1e-11])check(x+d,z-d)
 }
 const chosen=page.resolve(-10,5)
 await Promise.resolve()
 assert.equal(chosen,page.parts[1])
 assert.equal(page.resolve(-10,5),chosen)
})

test('repeated scans of long outlines retain edge ties, holes and crowded crossings',()=>{
 const loop=(x,z,r,n)=>Array.from({length:n},(_,j)=>{
  const a=j*2*Math.PI/n
  return [Math.round((x+r*Math.sin(a))*1e5)/1e5,Math.round((z+r*Math.cos(a))*1e5)/1e5]
 })
 // Start at an exact integer height so queries straddle both band boundaries.
 const ring=loop(-128,100,95,60),hole=loop(-128,100,18,36).reverse()
 const teeth=Array.from({length:40},(_,i)=>[-188+i*3,i%2?120:80])
 const parts=[
  {id:'field',code:4,rank:2,ring,holes:[hole]},
  {id:'edge',code:3,rank:1,ring:[...teeth,[-71,75],[-188,75]],holes:[]}
 ]
 const bytes=encode(parts),page=new Atlas('-1_0',bytes)
 new Uint8Array(bytes).fill(0)
 function check(x,z){
  const i=parts.findLastIndex(p=>inRing(x,z,p.ring)&&!p.holes.some(h=>inRing(x,z,h)))
  assert.equal(page.resolve(x,z),i<0?turf:page.parts[i])
 }
 for(const p of parts)for(const line of [p.ring,...p.holes]){
  for(const [x,z] of line)for(const d of [0,-1e-11,1e-11])check(x+d,z-d)
 }
 for(const z of [100,99,101.99999,102,103,80,79.99999,80.00001,118,120,100]){
  for(let x=-226;x<=-30;x+=.25)check(x,z)
 }
})

test('mesh builds discard edge grids and recover both diagonals, with reversed repeats removed',()=>{
 const a=[-8,0],b=[-2,6],c=[-8,6],d=[-2,0]
 const parts=[[a,b,d],[b,a,c],[c,d,a]].map((ring,rank)=>({id:'road',rank,code:5,ring}))
 const page=new Atlas('-1_0',encode(parts)),first=page.edges()
 assert.deepEqual(first.at(-5,3),[[a,b],[c,d]])
 const second=page.edges()
 assert.notEqual(second,first)
 assert.deepEqual(second.cells,first.cells)
})

// Two surveys of one tile. Every road edge cuts the grid diagonally, so the
// edges of one survey under the parts of the other give a different mesh.
function street(shift){
 const road=Array.from({length:20},(_,i)=>{
  const x=-250+i*12+shift
  return {id:'road-'+i,code:5,rank:i+1,ring:[[x,3],[x+7.3,3],[x+17.3,251],[x+10,251]]}
 })
 return new Atlas('-1_0',encode(road))
}
function survey(page){
 const surfaces=new Surfaces(),ground=new Ground(new Int16Array(257*257).buffer)
 surfaces.pages.set('-1_0',page)
 return {surfaces,build:()=>Terrain.build(ground,-256,0,surfaces),shape:()=>new Terrain({tiles:[]},ground,{}).shape(-256,0,surfaces)}
}
const arrays=g=>[...Object.entries(g.attributes).map(([k,a])=>[k,a.array]),['index',g.index.array]]
// A failed deepEqual would print a diff of several hundred thousand numbers.
const same=(a,b)=>isDeepStrictEqual(arrays(a),arrays(b))
// An index decodes every ring of its page, so count the first ring.
function indexing(t,page){
 const rings=t.mock.getter(Object.getPrototypeOf(page.parts[0]),'ring')
 return ()=>rings.mock.calls.filter(c=>c.this===page.parts[0]).length
}

test('a tile paused between slices indexes its survey page once',async t=>{
 const page=street(0),tile=survey(page),reference=tile.shape(),indexed=indexing(t,page)
 let pauses=0,step
 for(const steps=tile.build();!(step=steps.next()).done;pauses++)await new Promise(setImmediate)
 assert.ok(pauses>40)
 assert.equal(indexed(),1)
 assert.ok(same(step.value,reference))
})

test('a page replaced while its tile is paused never lends its edges to the older parts',async t=>{
 const old=street(0),next=street(5),tile=survey(old),before=tile.shape(),after=survey(next).shape()
 assert.ok(!same(before,after))
 const first=indexing(t,old),steps=tile.build()
 let step
 do{step=steps.next();await new Promise(setImmediate)}while(!first()&&!step.done)
 assert.equal(step.done,false)
 tile.surfaces.pages.set('-1_0',next)
 while(!(step=steps.next()).done)await new Promise(setImmediate)
 assert.ok(same(step.value,before))
 assert.ok(same(tile.shape(),after))
})

test('malformed rings are rejected when loading, even if the mesh is never built',()=>{
 const part={id:'park',rank:1,code:1,ring:[[-12,2],[-4,2],[-8,10]]}
 const bytes=encode([{...part,holes:[part.ring]}])
 assert.throws(()=>new Atlas('-1_0',bytes.slice(0,-1)),RangeError)
 assert.throws(()=>new Atlas('-1_0',encode([{...part,holes:[[]]}])),/Degenerate/)
 assert.throws(()=>new Atlas('0_0',bytes),/Wrong ground page/)
 const extra=new Uint8Array(bytes.byteLength+1)
 extra.set(new Uint8Array(bytes))
 assert.throws(()=>new Atlas('-1_0',extra.buffer),/Trailing ground data/)
})
