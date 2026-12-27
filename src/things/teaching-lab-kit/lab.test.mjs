import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readAsset,loadLevel,shapesFor} from '../asset-pipeline/index.ts'
import {planLab,basement,capacity,sizes,intersects} from './plan.ts'
import {retry} from './load.ts'
import {Box3,Vector3,Quaternion,Ray} from 'three'
const read=m=>readAsset(JSON.parse(readFileSync('public/assets/things/teaching-lab-kit/'+m+'/manifest.json')))
const shapes=m=>shapesFor(read(m),{instance:m})
test('measured door routes and operator spaces',()=>{
 const items=basement()
 assert.equal(new Set(items.map(p=>p.id)).size,5)
 for(const p of items.filter(p=>!p.y)){
  for(const q of items.filter(q=>q!==p))assert(!intersects(p,q)&&!intersects(p.approach,q))
  for(const [x,z,w] of [[-66.92,12.92,1.02],[-61.02,12.92,1.02],[-52.92,-14.42,1.03]])
   assert(!intersects(p,{x,z,w,d:1.2}))
 }
})
test('L0, L1 and L2 exports roundtrip the pipeline',async()=>{
 const fetch=globalThis.fetch
 try{
  globalThis.fetch=async path=>new Response(readFileSync('public'+path))
  for(const m of Object.keys(sizes))for(const l of [0,1,2]){
   const handle=await loadLevel(read(m),'standard',l,new AbortController().signal)
   assert.equal(handle.parts.size,read(m).parts.length)
   handle.release()
  }
 }finally{globalThis.fetch=fetch}
})
test('closed shape probes and service voids',()=>{
 for(const m of Object.keys(sizes))for(const s of shapes(m)){
  const q=new Quaternion(...s.rotation),centre=new Vector3(...s.center)
  const bounds=new Box3().setFromCenterAndSize(new Vector3(),new Vector3(...s.size))
  for(let i=0;i<3;i++)for(const sign of [-1,1])for(const delta of [-.001,.001]){
   if(s.size[i]<=.001)continue
   const p=new Vector3().setComponent(i,sign*(s.size[i]/2+delta)).applyQuaternion(q).add(centre)
   assert.equal(bounds.containsPoint(p.sub(centre).applyQuaternion(q.clone().invert())),delta<0)
  }
 }
 const ray=new Ray(new Vector3(.12,1.8,.1),new Vector3(0,-1,0))
 const hits=shapes('sink').map(s=>ray.intersectBox(new Box3().setFromCenterAndSize(new Vector3(...s.center),new Vector3(...s.size)),new Vector3())).filter(Boolean)
 assert(Math.abs(Math.max(...hits.map(h=>h.y))-.66)<.001)
 for(const s of shapes('shower')){
  const [x,y,z]=s.center,[w,h]=s.size
  if(y-h/2<1.8)assert(Math.hypot(x,z)-w/2>.30)
 }
 for(const m of ['wet','wet-right']){
  const bottles=read(m).parts.filter(p=>p.id.startsWith('bottle'))
  assert.equal(bottles.length,11)
  for(const p of bottles){
   const s=p.shapes[0]
   assert(Math.abs(s.center[1]-s.size[1]/2-(p.parent==='shelf0'?1.23:1.56))<.001)
  }
 }
})
test('standard templates, wall arithmetic, no partial orders',()=>{
 const request={city:'Waterloo',building:'C2',level:0,room:'060',height:2.6,polygon:[[-3,-2.5],[3,-2.5],[3,2.5],[-3,2.5]],doors:[{x:0,z:2.5,w:1.2,d:.1}],windows:[],holes:[],inventory:[],forbidden:[],date:'2026-12-26',seed:37,use:'wet'}
 const wet=planLab(request).placements
 assert.equal(wet.length,6);assert.equal(wet[0].x,-1.65)
 assert.equal(wet.reduce((n,p)=>n+p.bottles,0),22)
 assert.equal(planLab({...request,use:'electronics'}).placements.length,4)
 assert.equal(planLab({...request,holes:[{x:0,z:0,w:6,d:5}]}).rejected.length,6)
 assert.deepEqual([0,1.599,1.60,3.199,3.2,6.399,6.4,10].map(w=>capacity(w,4)),[0,0,1,1,2,3,4,4])
 for(const v of [-1,NaN,Infinity])assert.throws(()=>capacity(v,4))
})
test('late completion after cancellation never publishes',async()=>{
 let resolve
 const discarded=[]
 const ctrl=new AbortController(),first=retry(ctrl.signal,()=>new Promise(r=>resolve=r),8000,2000,t=>discarded.push(t))
 ctrl.abort()
 const second=await retry(new AbortController().signal,async()=>2)
 resolve(1)
 await assert.rejects(first,/abort/i)
 assert.equal(second,2)
 assert.deepEqual(discarded,[1])
})
test('C2 basement corners, supports, chairs, soffits and work faces',async()=>{
 const {interior,venues}=await import('../../../tests/world.mjs')
 const r=interior(venues.find(l=>l.b.ref==='C2'),0)
 for(const p of basement().filter(p=>!p.y)){
  const lowest=Math.min(...shapes(p.model).map(s=>s.center[1]-s.size[1]/2))
  assert(Math.abs(lowest)<.001)
  for(const f of [p,p.approach]){
   assert(r.fits(f.x,f.z,f.w,f.d,0,0,false))
   for(let i=0;i<=24;i++)for(let j=0;j<=24;j++){
    const x=f.x+(i/24-.5)*f.w,z=f.z+(j/24-.5)*f.d,[u,v]=r.world(x,z)
    assert(r.headroom(x,z)>=p.height)
    assert(!r.barriers.blocked(u,r.y+.001,v,0,f===p?p.height:1.8),p.id)
   }
  }
 }
})
test('an aborted timeout cannot arm the second fetch',async()=>{
 const ctrl=new AbortController()
 let count=0
 await assert.rejects(retry(ctrl.signal,async signal=>{
  count++
  await new Promise((_,reject)=>signal.addEventListener('abort',()=>{ctrl.abort();reject(signal.reason)},{once:true}))
 },8,2))
 assert.equal(count,1)
})
