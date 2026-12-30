import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {Group,Box3,Vector3} from 'three'
import {plan,labPlan,legacy} from './plan.ts'
import {readAsset,partsFor,shapesFor,socketsFor,costFor} from '../asset-pipeline/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {interior} from '../damage-model/catalogue.ts'
import {connect} from './state.ts'

const path='public/assets/things/computer-lab-kit/'
const assets=new Map([...new Set(plan.items.map(p=>p.model))].map(model=>
 [model,readAsset(JSON.parse(readFileSync(path+model+'/manifest.json')))]))
test('ordered stepped banks and fixed screens',()=>{
 assert.equal(labPlan('MC',3,'3008'),undefined)
 assert.equal(labPlan('CPH',1,'1346'),plan)
 assert.equal(plan.items.filter(p=>p.model==='fixed').length,120)
 assert.equal(plan.items.filter(p=>p.model==='portable').length,40)
 assert.equal(new Set(plan.items.map(p=>p.id)).size,193)
 const fixed=plan.items.filter(p=>p.model==='fixed')
 assert.deepEqual(fixed.slice(0,3).map(p=>p.tile),[4,0,2])
 for(const [k,n] of Object.entries({cad:36,code:36,terminal:24,idle:24}))assert.equal(fixed.filter(p=>p.screen===k).length,n)
 for(let i=0;i<10;i++){
  const row=plan.items.filter(p=>p.y===i*.253&&p.screen!==undefined)
  assert.equal(row.length,16)
  assert.equal(row.filter(p=>p.model==='portable').length,i<4?10:0)
 }
})
test('all level digests and amortized row budget',()=>{
 for(const [model,asset] of assets)for(const [file,meta] of Object.entries(asset.files)){
  const data=readFileSync(path+model+'/'+file)
  assert.equal(data.length,meta.bytes)
  assert.equal(createHash('sha256').update(data).digest('hex'),meta.sha256)
 }
 for(const level of [0,1,2]){
  const cost=model=>costFor(assets.get(model),'standard',level,{instance:'test'},1).triangles
  assert(cost('fixed')+cost('row3')/3<=[2400,1200,480][level])
  assert(cost('portable')+cost('row10')/10<=[800,400,200][level])
  for(const model of ['projector','roll'])assert(cost(model)<=[1200,600,340][level])
  assert(plan.items.reduce((n,p)=>n+cost(p.model),0)<=323600)
 }
})
function mock(saved){
 const room={group:new Group(),world:(x,z)=>[x,z],y:0,l:{b:{id:1}},level:1},draws=new Map(),events=[],m=new DamageModel(saved)
 const walls=[[130,237],[131.103,237],[131.103,239.158],[130,239.158]]
 const partition={w:1.199,d:2.8}
 room.barriers={blocked:()=>false,grid:{cells:new Map([[1,walls.map((a,i)=>({a,b:walls[(i+1)%4],partition,segment:i}))]])}}
 const parent=interior(room)[0].def
 m.registerPart(parent)
 legacy.set(room,{available:true})
 const inventory=plan.items.map(p=>{
  const asset=assets.get(p.model),state={instance:p.id},parts=partsFor(asset,state)
  for(const {id} of parts)draws.set(p.id+'/'+id,()=>{})
  return {p,parts,shapes:shapesFor(asset,state),sockets:socketsFor(asset,state)}
 })
 const link=connect(room,{draws,inventory},m,ids=>events.push(ids))
 return {link,m,events,parent}
}
test('glass blocks until broken, backing stays, reload and idempotent release',()=>{
 const {link,m,events}=mock()
 const first=link.stations()[0],key=first.id+'/face',p=plan.items.find(p=>p.id===first.id)
 const from=[p.x+.092,.983,p.z],ray=obstacles=>link.ray(from,[1,0,0],.32,obstacles)
 assert.equal(ray(),key)
 for(const d of [.004,.06])assert.equal(ray([new Box3().setFromCenterAndSize(new Vector3(from[0]+.15,.983,p.z),new Vector3(d,1,1))]),undefined)
 m.contact(key,'player','tool',{dose:19,bare:false});assert.equal(m.readPart(key).cp,5)
 assert.equal(ray(),key)
 m.contact(key,'player','tool',{dose:1,bare:false});assert.equal(ray(),first.id+'/case')
 assert.equal(events.length,2);assert.equal(m.hp,100)
 const next=mock(m.save())
 assert.equal(next.link.stations().filter(s=>s.working).length,159)
 assert.equal(next.events.length,0)
 link.release();link.release();assert.equal(m.manifest().length,1)
 next.link.release()
})
test('stale sessions and repeat power changes',()=>{
 const {link}=mock(),{id}=link.stations()[0]
 assert.equal(link.update(id,0,['code','terminal']),undefined)
 assert.equal(link.update(id,0,['terminal']).screen,'terminal')
 assert.equal(link.update(id,1,false).working,false)
 assert.equal(link.update(id,2,['code']),undefined)
 assert.equal(link.update(id,2,true).screen,'terminal')
 assert.equal(link.update(id,1,null),undefined)
 assert.equal(link.update(id,3,null).screen,'cad')
 link.release()
})

test('a withdrawn room partition suppresses only its three stations',()=>{
 const {link,m,parent}=mock()
 m.contact(parent.key,'player','tool',{dose:100,bare:false})
 const rows=link.stations()
 assert.equal(rows.filter(s=>!s.working).length,3)
 assert.deepEqual(rows[0].sockets,[])
 assert.equal(link.ray([130.6435,.983,237.133],[1,0,0],.32),undefined)
 assert.equal(m.readPart(rows[0].id+'/face').cp,100)
 link.release()
})
