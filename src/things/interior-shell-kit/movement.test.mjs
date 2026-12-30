import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {physical} from './physical.ts'
import {planShell,fixture} from './plan.ts'
import {fit} from './fit.ts'
import {readCuts,fitDoor,doorSockets,frames,home,posed,resolvePose} from './doors.ts'
import {intersects,occupied} from './clearance.ts'
import {adopt,applyChange,assembly,initialChanges} from './changes.ts'

async function load(key){
 const data=readFileSync('public/assets/things/interior-shell-kit/'+key+'-l0.glb')
 const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
 return new Map(scene.children.filter(m=>m.isMesh).map(m=>[m.name.split('__')[1],m]))
}
const cuts=readCuts(await load('joinery/stock')),rings=await load('era0/cut')
const setup=(opening={},plan={})=>{
 const p={...fixture(),...plan}
 Object.assign(p.openings[0],{leaf:'panelled'},opening)
 const b=planShell(p),o=b.openings[0],parts=fitDoor(o,cuts)
 return {b,o,parts}
}
const close=(a,b)=>assert(Math.abs(a-b)<.001,a+' vs '+b)
test('physical binding replaces the existing static compound without shifting it',()=>{
 const {b,o,parts}=setup(),stock=fit(b,rings).concat(parts),state=initialChanges(b)
 const a=assembly(b,stock,state),physics=new PhysicsService()
 const reg=physical(physics,'bay',new Group(),a.parts)
 const ray=x=>physics.ray([x,1,1],[x,1,-1]).map(v=>v.part)
 assert.equal(ray(o.x).length,1)
 const prior=ray(-.8128)
 state.doors[o.id]={angle:90,latched:false}
 reg.replaceParts(assembly(b,stock,state).parts,1)
 assert.deepEqual(ray(o.x),[])
 assert.deepEqual(ray(-.8128),prior)
 reg.release()
 assert.deepEqual(ray(-.8128),[])
 physics.dispose()
})
test('hinged sizes, hands, swings, solids and moving metal sockets',()=>{
 for(const type of ['large','compact'])for(const hand of ['left','right'])for(const swing of ['in','out'])for(const leaf of ['panelled','flush']){
  const {b,o,parts}=setup({type,hand,swing,leaf})
  const w=type==='large'?812.8:762,h=type==='large'?2032:1981.2
  const xs=parts.filter(p=>p.id.endsWith('/leaf')).flatMap(p=>p.hull.flat().map(v=>v.x))
  close(Math.min(...xs),0);close(Math.max(...xs),w)
  if(leaf==='panelled'){
   const fields=parts.filter(p=>p.stock==='field')
   assert.equal(fields.length,6)
   fields.forEach((p,i)=>{
    const q=p.hull.flat(),d=k=>Math.max(...q.map(v=>v[k]))-Math.min(...q.map(v=>v[k]))
    close(d('x')+.02,(w-250)/2)
    close(d('y')+.02,(h-460)*[3,4,1][i%3]/8)
    close(d('z'),22.925)
   })
  }else{
   const faces=parts.filter(p=>p.stock==='skin')
   assert.equal(faces.length,2)
   close(parts.filter(p=>p.stock==='rim'||p.stock==='skin'||p.stock==='comb').reduce((s,p)=>s+p.mass,0),w*h*12e-6)
  }
  for(const a of [0,45,90]){
   const moved=posed(parts,frames(o,b.depth,a))
   for(const s of doorSockets(o,b.depth,a,new Set()).filter(s=>/grip|reverse/.test(s.id))){
    const cube=occupied({centre:s.at,size:[1,1,1]})
    assert(moved.some(p=>p.id===s.part&&intersects(p.hull,cube)))
   }
  }
  const x=hand==='left'?o.a+19+3:o.b-19-3
  const corner=Math.hypot(w,34.925)
  assert((hand==='left'?o.b-19-x:x-o.a-19)-corner>2)
 }
})
test('a thin blocker catches only a handle between clear endpoints, in both directions',()=>{
 const {o,parts,b}=setup()
 const at=frames(o,b.depth,36.76)
 const middle=new Vector3(697.8,965,51).applyMatrix4(at.get(o.id+'/leaf'))
 const box={centre:middle.toArray(),size:[.05,.05,.05]}
 const collision=(a,list)=>posed(list,frames(o,b.depth,a)).some(p=>intersects(p.hull,occupied(box)))
 assert(!collision(0,parts)&&!collision(90,parts))
 const command={angle:90,receipt:'grip',cause:'push',velocity:1,contact:'accepted',obstacles:[box]}
 const result=resolvePose(o,b.depth,home(),command,parts,{},new Set())
 assert(result.obstructed&&result.angle<36.76&&!collision(result.angle,parts))
 const reverse=resolvePose(o,b.depth,{angle:90,latched:false},{...command,angle:0},parts,{},new Set())
 assert(reverse.obstructed&&reverse.angle>36.76&&!collision(reverse.angle,parts))
})
test('folding leaves stop together, resume and reverse at the last safe pose',()=>{
 const {o,parts,b}=setup({type:'fold',leaf:'bifold'})
 const obstacle={centre:[800,1000,150],size:[70,80,40]}
 const box=occupied(obstacle)
 const command={angle:90,receipt:'fold',cause:'push',velocity:1,contact:'accepted',obstacles:[obstacle]}
 const at=resolvePose(o,b.depth,home(),command,parts,{},new Set())
 assert(at.obstructed&&at.angle>0&&at.angle<45)
 assert(!posed(parts,frames(o,b.depth,at.angle)).some(p=>intersects(p.hull,box)))
 const continued=resolvePose(o,b.depth,at,{...command,obstacles:[]},parts,{},new Set())
 assert.equal(continued.angle,80)
 assert.equal(resolvePose(o,b.depth,continued,{...command,angle:Infinity},parts,{},new Set()),undefined)
 assert.equal(resolvePose(o,b.depth,at,{...command,angle:-1,obstacles:[],latch:true},parts,{},new Set()).latched,true)
})
function changes(opening,plan){
 const {o,b,parts}=setup(opening,plan),stock=fit(b,rings).concat(parts)
 let state=initialChanges(b)
 function change(id,cp,params={}){
  const revision=state.revision+1
  const result=applyChange(b,stock,assembly(b,stock,state),state,{id,cp,receipt:'r'+revision,cause:'strike',point:[0,0,0],revision,...params})
  if(result)state=adopt(b,JSON.parse(JSON.stringify(result.next)))
  return result
 }
 return {change,get state(){return state},read:()=>assembly(b,stock,state),o,b}
}
test('localized failure, duplicate and stale receipts, blocked repair and old neighbour',()=>{
 const kit=changes(),near='1/2/2/face',far='-1/2/2/face'
 const release=kit.change(near,0)
 close(release.released[0].mass,1.48644864)
 assert(!kit.change(far,0,{receipt:'r1'}))
 assert.throws(()=>kit.change(far,0,{revision:1}),/stale/)
 assert(!kit.change(near,100,{repair:true,obstacles:[{centre:[-812.8,1016,0],size:[50,50,50]}]}))
 kit.change(far,0)
 kit.change(near,100,{repair:true})
 assert.deepEqual(kit.state.removed,[far])
 assert(kit.state.conditions[near].clean)
 assert.throws(()=>adopt(kit.b,{...kit.state,stock:'bad'}))
 assert.throws(()=>adopt(kit.b,{...kit.state,conditions:{[near]:{cp:101,point:[0,0,0]}}}))
 const old=adopt(kit.b,{...kit.state,removed:[far,'unavailable']})
 assert(old.removed.includes('unavailable'))
})
test('support dependencies, failing latch, grip removal and final hinge',()=>{
 const kit=changes(),prefix=kit.o.id+'/'
 kit.change(prefix+'latch',24)
 assert(!kit.state.doors[kit.o.id].latched)
 kit.change(prefix+'front',0)
 assert(!kit.read().sockets.some(s=>s.id.endsWith('/grip')))
 assert(kit.read().sockets.some(s=>s.id.endsWith('/reverse')))
 for(const k of [0,1])kit.change(prefix+'hinge'+k,0)
 assert(!kit.read().missing.has(prefix+'leaf'))
 const releases=kit.change(prefix+'hinge2',0).released.map(r=>r.id)
 assert(releases.includes(prefix+'leaf')&&releases.includes(prefix+'back'))
 assert(!kit.change(prefix+'leaf',100,{repair:true}))
 kit.change(prefix+'hinge2',100,{repair:true})
 kit.change(prefix+'leaf',100,{repair:true})
 assert(kit.read().missing.has(prefix+'back'))
})
test('base trim loses only its cell, independent slab survives a finish failure',()=>{
 const kit=changes()
 const loose=kit.change('1/1/0/face',0).released
 assert(loose.some(r=>r.id.startsWith('1/base/')&&r.id.endsWith('@1/0')))
 const tile=kit.read().parts.find(p=>p.id.startsWith('floor/'))
 kit.change(tile.id,0)
 kit.change('support',0)
 assert(kit.read().parts.some(p=>p.id==='support'))
 assert(!kit.read().parts.some(p=>p.id===tile.id))
})
