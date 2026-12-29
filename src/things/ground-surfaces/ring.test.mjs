import assert from 'node:assert/strict'
import test from 'node:test'
import {ground,data,phys} from '../../../tests/world.mjs'
import {Surfaces} from './index.ts'
import {Terrain} from '../../terrain.ts'
import {Refresh,stageGround} from './refresh.ts'
import {Walker} from '../../physics.ts'
const index=ground.surfaces=new Surfaces(data,ground)
const t=new Terrain(data,ground,{})
const key='0_-2',mesh={geometry:t.shape(0,-512)}
t.tiles.set(key,{key,mesh})
const r=new Refresh(index,t)
test('one sweep sees the narrow stone between the road and lawn',()=>{
 const hits=index.sweepGround([78.829,-300],[80.829,-300])
 assert.deepEqual([...new Set(hits.map(h=>h.code))],[5,3,1])
 assert.ok(hits.every((h,i)=>!i||hits[i-1].distance<=h.distance))
 assert.ok(Math.abs(phys.height(79.829,-300)-4.599369)<.001)
 const player=new Walker(),changes=[]
 const off=index.groundContactChanged(e=>changes.push(e.current?.code))
 player.teleport(78.829,phys.height(78.829,-300),-300,-Math.PI/2)
 for(let i=0;i<240;i++)player.tick(1/120,{right:0,forward:i<180?1:0,run:false,jump:false},-Math.PI/2,phys)
 off();off()
 assert.deepEqual(changes,[5,3,1])
 assert.ok(Math.abs(player.x-81.670444)<.01)
})
test('all station top faces and their limiting edges remain supported',()=>{
 for(const blend of [0,.5,1,undefined]){
  assert.equal(r.start(blend).state,'ready')
  const rows=new Set([...index.tiles.get(key).values()].flat().filter(f=>f.part.id==='curb-317-0'))
  let count=0,miss=0,max=0,buried=0
  for(const {v} of rows){
   for(const w of [[1/3,1/3,1/3],[.5,.5,0],[0,.5,.5],[.5,0,.5]]){
    const [x,y,z]=[0,1,2].map(j=>w.reduce((s,a,i)=>s+a*v[i][j],0)),hit=index.groundAt(x,z)
    if(!hit||hit.y<y-.001)miss++
    if(hit)max=Math.max(max,Math.abs(hit.y-y))
    if(y<ground.at(x,z)-.001)buried++
    count++
   }
  }
  console.log({blend,count,miss,max,buried})
  assert.ok(count>1000&&!miss&&max<.001&&!buried)
 }
})
test('failed, cancelled and stale builds preserve the live revision',()=>{
 const start=mesh.geometry
 for(const fault of ['missing','nonfinite','duplicate']){
  r.fault=fault;assert.equal(r.start().state,'groundFailed');assert.equal(mesh.geometry,start)
 }
 r.fault='stall';r.start();assert.equal(r.advance(8).state,'waiting');assert.equal(r.advance(2).state,'pending')
 r.cancel();r.fault=undefined;r.start()
 const saved=mesh.geometry;r.late();assert.equal(mesh.geometry,saved)
 r.fault='stall';r.start();assert.equal(r.advance(18).state,'groundFailed');assert.equal(mesh.geometry,saved)
 const a=stageGround(index,t,index.revision,[{owner:'street',id:'curb-317-0'}])
 const b=stageGround(index,t,index.revision,[{owner:'street',id:'curb-317-0'}])
 a.commit();assert.throws(()=>b.commit(),/Retired/)
 mesh.geometry.dispose();assert.equal(index.tiles.size,0)
})

test('every Ring Road segment has continuous support through tile changes',()=>{
 const roads=data.streets.filter(l=>l.name==='Ring Road'&&l.type==='road')
 const points=new Map()
 for(const {p} of roads)for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],[u,v]=p[i],n=Math.ceil(Math.hypot(u-x,v-z))
  for(let j=0;j<n;j++){
   const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
   const key=Math.floor(a/256)+'_'+Math.floor(b/256)
   if(!points.has(key))points.set(key,[])
   points.get(key).push([a,b])
  }
 }
 assert.ok(roads.length>50&&index.ring.links.size>0)
 for(const k of index.ring.tiles){
  const g=t.shape(...k.split('_').map(n=>Number(n)*256))
  assert.ok(g.userData.extra<=65536)
  for(const [x,z] of points.get(k)??[]){
   const hit=index.groundAt(x,z)
   assert.ok(hit&&Number.isFinite(hit.y),[x,z].join())
   assert.equal(index.heightAt(x,z),hit.y)
   assert.equal(hit.code,ground.surface(x,z))
  }
  points.delete(k);g.dispose()
 }
 assert.equal(points.size,0)
 assert.equal(index.tiles.size,0)
})
