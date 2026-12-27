import assert from 'node:assert/strict'
import test from 'node:test'
import {inRing} from '../src/geo.ts'
import {Atlas,turf} from '../src/things/ground-surfaces/atlas.ts'

function encode(parts){
 const view=new DataView(new ArrayBuffer(2048))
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

test('mesh builds discard edge grids and recover both diagonals, with reversed repeats removed',async()=>{
 const a=[-8,0],b=[-2,6],c=[-8,6],d=[-2,0]
 const parts=[[a,b,d],[b,a,c],[c,d,a]].map((ring,rank)=>({id:'road',rank,code:5,ring}))
 const page=new Atlas('-1_0',encode(parts)),first=page.edges
 assert.equal(page.edges,first)
 assert.deepEqual(first.at(-5,3),[[a,b],[c,d]])
 await Promise.resolve()
 assert.notEqual(page.edges,first)
 assert.deepEqual(page.edges.cells,first.cells)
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
