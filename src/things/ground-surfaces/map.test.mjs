import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {data,ground,phys} from '../../../tests/world.mjs'
import {Terrain} from '../../terrain.ts'
import {Surfaces} from './index.ts'
import {Atlas} from './atlas.ts'
import {floorType} from '../../sound.ts'
import {lawnAt} from '../../grass.ts'
import {lotAt,lotGround} from '../../tatham-lot.ts'
import {lakeCrossings} from '../../park-lake-plan.ts'
import {boardwalkSpans} from '../../park-boardwalk.ts'

test('the active map shares drawn owners, soles, grass and sound',async t=>{
 const index=ground.surfaces=new Surfaces(data,ground)
 const terrain=new Terrain(data,ground,{})
 const manifest=JSON.parse(readFileSync(new URL('../../../public/assets/things/ground-surfaces/manifest.json',import.meta.url)))
 const meshes=new Map()
 t.after(()=>{for(const g of meshes.values())g.dispose();ground.surfaces=undefined})
 function load(x,z){
  const i=Math.floor(x/256),j=Math.floor(z/256),key=i+'_'+j
  if(!meshes.has(key)){
   const b=readFileSync(new URL('../../../public/assets/things/ground-surfaces/'+key+'.bin',import.meta.url))
   const bytes=b.buffer.slice(b.byteOffset,b.byteOffset+b.length)
   assert.throws(()=>new Atlas('wrong',bytes),/Wrong ground page/)
   index.pages.set(key,new Atlas(key,bytes,manifest.splits?.[key]))
   meshes.set(key,terrain.shape(i*256,j*256))
   assert.ok(meshes.get(key).userData.extra<=65536)
  }
  return meshes.get(key)
 }
 for(const [x,z,code,sound] of [[112.4,152.5,2,'grass'],[113.4,150.3,2,'grass'],
    [...lotAt(8,12),5,'asphalt'],[...lotAt(-1.3,10),3,'paving'],
    [405.70,-320.32,3,'paving'],[79.829,-300,3,'paving'],[57.8,58.1,4,'paving']]){
  const g=load(x,z),hit=index.groundAt(x,z)
  assert.equal(hit?.code,code,JSON.stringify({x,z,part:hit?.part,got:hit?.code}))
  assert.equal(ground.surface(x,z),code)
  assert.equal(floorType(ground,x,z),sound)
  assert.equal(lawnAt(phys,x,z),false)
  assert.ok(Math.abs(phys.height(x,z)-hit.y)<.001)
  const id=Number(hit.triangle.split('/')[1])
  for(let j=0;j<3;j++)assert.equal(g.attributes.surface.getX(g.index.getX(id*3+j)),code)
  if(code===2)assert.equal(lotGround(x,z,ground),'bed')
 }
 // Replay the Porter cross path and E3 returns on the compiled map.
 for(const [x,z,code] of [[-38.75,-23.75,4],[-36.75,-24.25,5],[-37.75,-21.75,5],
  [-40.75,-20.25,4],[-55.75,-15.25,5],[-42,-26,1],[-37,-19,1],
  [91.25,-269.25,3],[17.25,-218.25,5],[40.25,-232.75,1],[102.75,-257.75,1]]){
  load(x,z)
  assert.equal(ground.surface(x,z),code,'cross path '+[x,z])
  assert.equal(floorType(ground,x,z),code===1?'grass':code===5?'asphalt':'paving')
 }
 assert.equal(index.groundAt(405.7,-320.32).part,'curb-211-0')
 assert.ok(Math.abs(index.groundAt(405.7,-320.32).y-9.359776)<.001)
 assert.ok(Math.abs(index.groundAt(79.829,-300).y-4.599369)<.001)
 assert.ok(index.groundRegion([405.6,-320.4,405.8,-320.3]).polygons.some(p=>p.part==='curb-211-0'))
 for(const [i,q] of lakeCrossings.entries()){
  const span=Array.from(boardwalkSpans(q))[0]
  const v=span.panel(0)
  const [x,y,z]=[0,1,2].map(k=>(v[0][k]+v[1][k]+v[2][k])/3)
  load(x,z)
  const hit=index.groundAt(x,z,'deck-'+i)
  assert.ok(hit&&Math.abs(hit.y-y)<.001,'deck-'+i)
  assert.equal(index.groundAt(x,z,'deck-'+(i+1)),null)
 }
 await index.groundReady([...meshes.keys()])
 for(const g of meshes.values())g.dispose()
 assert.equal(index.tiles.size,0)
 await assert.rejects(index.groundReady(['0_0']),/Missing ground/)
})
