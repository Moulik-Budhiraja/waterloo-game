import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {bounds,Grid} from '../src/geo.ts'
import {Ground} from '../src/height.ts'
import {Terrain} from '../src/terrain.ts'
import {Atlas} from '../src/things/ground-surfaces/atlas.ts'
import {Surfaces} from '../src/things/ground-surfaces/index.ts'
import {Corridor} from '../src/things/ground-surfaces/ring.ts'

const asset=name=>readFileSync(new URL('../public/assets/'+name,import.meta.url))
const bytes=name=>{
 const b=asset(name)
 return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
}
const data=JSON.parse(asset('campus.json'))

test('the survey and fallback agree at the road, curb and lawn across page replacement',()=>{
 const base=new Ground(bytes('ground.bin'),bytes('cover.bin'))
 const index=base.surfaces=new Surfaces(data,base),terrain=new Terrain(data,base,{})
 const key='0_-2',dir='things/ground-surfaces/'
 const page=new Atlas(key,bytes(dir+key+'.bin'),JSON.parse(asset(dir+'manifest.json')).splits?.[key])
 const sample=()=>{
  const g=terrain.shape(0,-512)
  try{
   const hits=[78.829,79.829,80.829].map(x=>index.groundAt(x,-300))
   assert.deepEqual(hits.map(h=>h.code),[5,3,1])
   assert.equal(hits[1].part,'curb-317-0')
   return hits.map(h=>h.y)
  }finally{g.dispose()}
 }
 index.pages.set(key,page)
 const surveyed=sample()
 assert.equal(index.ring.cuts,undefined)
 assert.equal(index.ring.roadsOnly,true)
 index.pages.delete(key)
 assert.deepEqual(sample(),surveyed)
 index.pages.set(key,page)
 assert.deepEqual(sample(),surveyed)
 assert.equal(index.tiles.size,0)
})

test('all corridor cells preserve survey order, padded edges and tile discovery order',()=>{
 const ring=new Corridor(data)
 const check=(index,reference,equal)=>{
  const size=reference.size
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
  for(const key of reference.cells.keys()){
   const i=Math.round(key/16384),j=key-i*16384
   left=Math.min(i,left);right=Math.max(i,right);top=Math.min(j,top);bottom=Math.max(j,bottom)
  }
  // Include empty cells in the same broad bucket as a survey polygon.
  for(let i=left-1;i<=right+1;i++)for(let j=top-1;j<=bottom+1;j++){
   const x=i*size,z=j*size,list=reference.at(x,z),found=index.at(x,z)
   assert.equal(found?.length,list?.length)
   if(list)assert.ok(list.every((v,k)=>equal(v,found[k])))
  }
  for(const [x,z] of [[-256,0],[0,-512],[79.829,-300],[256,-256]]){
   assert.deepEqual([...index.around(x,z,4)],[...reference.around(x,z,4)])
   assert.equal(index.at(x,z)?.length,reference.at(x,z)?.length)
  }
 }
 const regions=new Grid(2),edges=new Grid(2),band=new Grid(8)
 for(const part of ring.regions.values){
  regions.addBox(part,bounds(part.ring))
  for(const [i,a] of part.ring.entries()){
   const e=[a,part.ring[(i+1)%part.ring.length]]
   edges.addBox(e,bounds(e),.153)
  }
 }
 function line(points,pad){
  for(let i=1;i<points.length;i++){
   const edge=[points[i-1],points[i]]
   band.addBox(edge,bounds(edge),pad)
  }
 }
 for(const road of data.streets)if(road.name==='Ring Road'&&road.type==='road')line(road.p,24)
 for(const points of ring.runs.keys())line(points,1)
 const sameEdge=(a,b)=>a[0]===b[0]&&a[1]===b[1]
 check(ring.regions,regions,(a,b)=>a===b)
 check(ring.edges,edges,sameEdge)
 check(ring.band,band,sameEdge)
 const tiles=new Set()
 for(const k of band.cells.keys()){
  const i=Math.round(k/16384),j=k-i*16384
  tiles.add(Math.floor(i/32)+'_'+Math.floor(j/32))
 }
 assert.deepEqual([...ring.tiles],[...tiles])
})
