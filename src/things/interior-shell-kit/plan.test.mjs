import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readAsset} from '../asset-pipeline/index.ts'
import {planShell,fixture,rect,area,split,floors} from './plan.ts'
import {fit} from './fit.ts'
const plan=p=>planShell({...fixture(),...p})
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
test('stock recuts and complete opening over a course boundary',()=>{
 assert.deepEqual(split(3657.6),[3657.6])
 assert.deepEqual(split(3657.7),[1828.85,1828.85])
 assert.deepEqual(split(3707.6),[3657.6,50])
 assert.throws(()=>split(49))
 const b=plan({height:3,openings:[{...fixture().openings[0],height:2.7}]})
 assert.equal(b.courses.length,2)
 assert.equal(b.openings[0].h,2700)
 assert(!b.solids.some(s=>Math.min(...s.polygon.map(p=>p[1]))<2438.4-1e-6&&Math.max(...s.polygon.map(p=>p[1]))>2438.4+1e-6&&s.id.endsWith('/face')))
})
test('framing, substrate weights and reverse face',()=>{
 const b=plan({openings:[]})
 assert.equal(b.solids.filter(s=>s.id.startsWith('frame/')).length,12)
 assert.equal(b.solids.filter(s=>s.id.endsWith('/face')).length,108)
 close(b.solids.find(s=>s.id==='1/0/0/face').mass,1.48644864)
 assert(Object.isFrozen(b.solids[0].polygon))
 close(plan({back:'plaster'}).depth,123.7)
 close(plan({substrate:'plaster'}).depth,133)
 const margin=m=>plan({openings:[{...fixture().openings[0],x:(1400.4-m)/1000}]})
 assert.throws(()=>margin(37))
 assert(!margin(38).solids.some(s=>s.id==='frame/end'))
})
test('angled cuts preserve area on both faces, finishes and support',()=>{
 const cut=[[-1,.4],[-.5,.4],[-.75,.8]],b=plan({holes:[cut],wallCuts:[cut],openings:[]})
 for(const f of ['1/','-1/','support','floor/']){
  const sum=b.solids.filter(q=>q.id.startsWith(f)).reduce((a,q)=>a+area(q.polygon),0)
  close(sum,3657.6*2438.4-1e5)
 }
 for(const floor of floors)assert(plan({floor}).solids.some(p=>p.finish===floor&&p.hi===0))
})
test('reject corrupt plans, duplicate ownership, insufficient plenum and overlapping cuts',()=>{
 for(const p of [{seed:-1},{yaw:NaN},{room:''},{height:0},{surfaces:['floor','floor']},{plenum:.199},
  {outline:[[0,0],[1,1],[1,0],[0,1]]},{holes:[rect(0,0,1,1),rect(.5,.5,1,1)]},{openings:Array(2).fill(fixture().openings[0])}])
  assert.throws(()=>plan(p))
})
test('panel pitch, replacement and spanning light clear the inner tee',()=>{
 for(const [ceiling,n] of [['square',24],['rect',12]])assert.equal(plan({ceiling}).solids.filter(s=>s.id.startsWith('panel/')).length,n)
 const b=plan({lights:[rect(-1.8288,1.2192,1.2192,1.2192)]})
 assert.equal(b.solids.filter(s=>s.id.startsWith('panel/')).length,10)
 for(const q of b.solids.filter(s=>s.id.startsWith('tee/'))){
  const [x,z]=[-1219.2,1800]
  assert(!q.polygon.every(([a,c],i)=>{const [d,e]=q.polygon[(i+1)%q.polygon.length];return (d-a)*(z-c)>(e-c)*(x-a)}))
 }
})
for(let era=0;era<4;era++)test('checked rings and fitted stock for era '+era,async()=>{
 const root='public/assets/things/interior-shell-kit/era'+era+'/'
 const a=readAsset(JSON.parse(readFileSync(root+'manifest.json')))
 for(const [file,record] of Object.entries(a.files)){
  const data=readFileSync(root+file)
  assert.equal(createHash('sha256').update(data).digest('hex'),record.sha256)
  const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
  const parts=new Map(scene.children.filter(m=>m.isMesh).map(m=>[m.name.split('__')[1],m]))
  for(const [name,m] of parts)assert.equal(m.geometry.index.count/3,record.parts[name].triangles)
  const fitted=fit(plan({era}),parts)
  const jamb=fitted.filter(s=>s.id.startsWith('1/casing/400.4/0@')).flatMap(s=>s.hull.flat().map(v=>v.x))
  close(Math.max(...jamb),400.4)
  close(Math.max(...jamb)-Math.min(...jamb),[89,57,64,70][era])
  const corners=fit(plan({era,corners:{front:[Math.PI/2,Math.PI/2]}}),parts)
  for(const piece of corners.filter(p=>p.id.startsWith('1/base/')||p.id.startsWith('1/crown/')))
   for(const v of piece.hull.flat())assert(Math.abs(v.x)+v.z<=1828.800001)
  assert(fitted.every(s=>s.mass>=0&&s.hull.length>=4))
  for(const part of fitted.filter(s=>s.id.includes('/base/')))for(const v of part.hull.flat())
   assert(v.x<=400.4-[89,57,64,70][era]+1e-6||v.x>=1225.2+[89,57,64,70][era]-1e-6)
 }
})
