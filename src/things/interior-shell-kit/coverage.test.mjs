import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {hash} from '../material-library/catalog.ts'
import {planShell,fixture,rect} from './plan.ts'
import {assignments,coverage,inventory,planRooms} from './inventory.ts'
import {selectShell} from './selection.ts'
import {adopt} from './changes.ts'
import {compact,internalFaces} from './detail.ts'
import {fit} from './fit.ts'
import {distributions,extra,reconcile} from '../../../tools/things/interior-shell-kit/audit.mjs'

const {floor,cover,substrate,crown,ceiling,era,wear,year,...request}=fixture()
test('every bucket interval, dated boundaries, precedence and distinct room records',()=>{
 assert.equal(distributions().draws,3700)
 assert.equal(extra().length,4)
 assert.equal(selectShell({...request,year:1988,finishYear:1943}).era,0)
 const low={floor:'hardwood'},mid={floor:'carpet'},high={floor:'linoleum'}
 const plan={...request,year:1975,seed:0,shop:true,palette:low}
 assert.equal(selectShell(plan).floor,low.floor)
 assert.equal(selectShell({...plan,evidence:mid}).floor,mid.floor)
 assert.equal(selectShell({...plan,evidence:mid,saved:high}).floor,high.floor)
 assert.throws(()=>selectShell(request,{floor:100}))
 assert.throws(()=>selectShell({...request,seed:-1}))
 assert.throws(()=>selectShell({...request,room:'invalid\0key'}))
})
test('survey exact address and shop IDs, plus new tags and unlisted requests',()=>{
 const campus=JSON.parse(readFileSync('public/assets/campus.json'))
 const result=reconcile(inventory(campus,[]))
 assert.equal(result.candidates,new Set(campus.blocks.filter(b=>b.shop||Object.hasOwn(result.counts,b.kind)).map(b=>b.id)).size)
 const block={id:33,kind:'unusual',shop:'store'}
 const rows=inventory({blocks:[block],shops:[block]},planRooms([request]))
 assert.equal(rows.candidates[0].id,33)
 assert.equal(rows.rooms.length,1)
 assert.throws(()=>inventory({blocks:[block,block],shops:[]},[]))
})
test('contiguous run keeps its finish across two rooms and a reload',()=>{
 const runIds={floor:'suite/floor',trim:'wall/trim'}
 const a=selectShell({...request,runIds})
 const b=selectShell({...request,runIds,room:'next',edge:'across'})
 assert.equal(a.wearByRun.floor,b.wearByRun.floor)
 assert.equal(a.wearByRun.trim,b.wearByRun.trim)
 assert.equal(a.floor,b.floor)
 const bucket=hash(request.building,runIds.floor+'/floor','wear',String(request.seed))%100
 assert.equal(a.wearByRun.floor,bucket<20?'clean':bucket<85?'used':'worn')
 const bill=planShell(a),saved=adopt(bill)
 assert.deepEqual(adopt(bill,JSON.parse(JSON.stringify(saved))),saved)
 assert.throws(()=>adopt(planShell({...a,wearByRun:{...a.wearByRun,trim:a.wearByRun.trim==='clean'?'used':'clean'}}),saved))
})
test('legacy frame stays empty, incoming hinged and folding requests fit their stock',()=>{
 assert.equal(planShell(fixture()).openings[0].leaf,undefined)
 assert.deepEqual(selectShell({...request,openings:[]}).openings,[])
 for(const [type,w] of [['compact',768],['large',818.8],['fold',812.8]]){
  const [bill]=planRooms([{...request,openings:[{...request.openings[0],type}]}])
  assert.equal(bill.openings[0].w,w)
  assert.equal(bill.openings[0].leaf==='bifold',type==='fold')
  assert.equal(new Set(assignments(bill)).size,3)
 }
})
test('a duplicate, a missing patch, a blocked opening and a second floor owner fail independently',()=>{
 const b=planShell(fixture()),face=b.solids.find(p=>p.id==='1/0/0/face')
 assert.throws(()=>coverage({...b,solids:b.solids.concat(face)}),/coverage/)
 assert.throws(()=>coverage({...b,solids:b.solids.concat(b.solids.find(s=>s.id.startsWith('panel/')))}),/duplicate ceiling/)
 assert.throws(()=>coverage({...b,solids:b.solids.filter(s=>s!==face)}),/coverage/)
 assert.throws(()=>coverage({...b,solids:b.solids.concat({...face,id:'frame/filler',polygon:rect(700,0,30,30)})}),/blocked/)
 assert.throws(()=>planRooms([request,{...request,edge:'second'}]),/duplicate/)
 assert.equal(coverage(planShell({...fixture(),lights:[rect(-1.8288,1.2192,.6096,1.2192)]})).length,4)
})
test('interior face culling is reversible and constrained to a single rigid link',()=>{
 const f=[[0,0,0],[1,0,0],[1,1,0],[0,1,0]].map(p=>new Vector3(...p))
 const a={hull:[f]},b={hull:[[...f].reverse()]}
 assert.equal(internalFaces([a,b]).size,2)
 assert.equal(internalFaces([a]).size,0)
 assert.equal(internalFaces([a,{...b,link:'leaf'}]).size,0)
})
test('render compaction keeps exposed damage, openings and authoritative shapes',async()=>{
 const b=planShell(fixture()),s=adopt(b),id='1/2/2/face',n=b.solids.length
 s.removed.push(id)
 const {bill,rails}=compact(b,s)
 assert.equal(b.solids.length,n)
 assert(bill.solids.length<b.solids.length)
 for(const face of bill.solids.filter(x=>x.id.startsWith('1/')&&x.id.endsWith('/face'))){
  assert(!face.polygon.every(([x,y],i,p)=>{
   const [u,v]=p[(i+1)%p.length]
   return (u-x)*(1016-y)-(v-y)*(-812.8-x)>0
  }))
 }
 const data=readFileSync('public/assets/things/interior-shell-kit/era0/cut-l2.glb')
 const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
 const rings=new Map(scene.children.filter(m=>m.isMesh).map(m=>[m.name.split('__')[1],m]))
 assert(fit(bill,rings,rails).length<fit(b,rings).length)
})

test('a wall-only request survives losing its anchor without moving other solids',async()=>{
 const {Group}=await import('three')
 const {physical}=await import('./physical.ts')
 const {PhysicsService}=await import('../physics-and-ragdoll/service.ts')
 const data=readFileSync('public/assets/things/interior-shell-kit/era0/cut-l0.glb')
 const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
 const rings=new Map(scene.children.filter(m=>m.isMesh).map(m=>[m.name.split('__')[1],m]))
 const b=planShell({...fixture(),surfaces:['wall'],openings:[]})
 const stock=fit(b,rings),physics=new PhysicsService()
 const binding=physical(physics,b.owner,new Group(),stock)
 try{
  const ray=()=>physics.ray([1,1,1],[1,1,-1]).map(h=>[h.part,h.point])
  const before=ray()
  assert(before.length)
  binding.replaceParts(stock.slice(1),1)
  assert.deepEqual(ray(),before)
  binding.replaceParts([],2)
  assert.equal(ray().length,0)
  binding.replaceParts(stock,3)
  assert.deepEqual(ray(),before)
 }finally{binding.release();physics.dispose()}
})
