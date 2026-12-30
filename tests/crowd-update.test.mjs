import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {PerspectiveCamera} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import town from '../public/assets/population.json' with {type:'json'}
import {Crowd} from '../src/crowd.ts'
import {Person} from '../src/people.ts'
import {createResidents,accepts} from '../src/things/resident-model/index.ts'
import {calendarBook,resolve} from '../src/things/game-clock/calendar.ts'
import {moods} from '../src/things/moods-and-emotions/index.ts'

test('numeric routes follow a reassignment while named slots and saved crosswalks stay distinct',()=>{
  const r=createResidents(120,town)
  const batch=aliases=>({people:[],households:[],fleet:[],edges:[],aliases})
  const ids=s=>[s.resolve('city',8),s.resolve('city','8'),s.resolve('other',8)]
  const fallback=r.role('city',8)
  assert.equal(r.resolve('city',8),fallback)
  r.register('casting',1,batch([['city',8,'p0003'],['city','8','p0004'],['other',8,'p0005']]))
  assert.deepEqual(ids(r),['p0003','p0004','p0005'])
  r.alias(8,'p0006')
  assert.deepEqual(ids(r),['p0006','p0004','p0005'])
  const release=r.bind('p0006','walk',{})
  const change=()=>r.register('casting',2,batch([['city',8,'p0007']]))
  assert.throws(change,/Conflicting resident crosswalk/)
  release()
  assert.ok(change())
  const data=r.save()
  assert.ok(accepts(data))
  assert.equal(data.links['["city",8]'],'p0007')
  assert.deepEqual(ids(createResidents(120,town,data)),['p0007','p0004','p0005'])
})

test('students share exam boundaries but still follow their own timetable and assignments',()=>{
  let now=Date.parse('2026-12-15T13:00:00-05:00')
  const start=Math.floor(now/60000),r=createResidents(start,town),book=calendarBook()
  const a=r.role('test',1,'A','student'),b=r.role('test',2,'B','student'),c=r.role('test',3)
  const calls=new Map(),finished=new Set([a])
  const calendar={at:t=>book.at(t),calendar:book.calendar,resolve(date,minute){
    const k=date+'/'+minute
    calls.set(k,(calls.get(k)??0)+1)
    return resolve(date,minute)
  }}
  const m=moods(r,{calendar,now:()=>now,weather:()=>undefined,sittings(id){
    const start=now+(finished.has(id)?-1:1)*86400000
    return [{start,end:start+3600000}]
  }})
  const stress=id=>m.service.readMood(id).stressed
  assert.equal(stress(a),0)
  assert.ok(stress(b)>0)
  finished.delete(a)
  m.refresh(a)
  assert.ok(stress(a)>0)
  assert.equal(stress(c),0)
  const value={provider:'course',key:'term',start,end:start+2,primary:true,duty:'student',place:'campus'}
  assert.equal(r.commit('course',1,{[c]:0},[{kind:'assignment',id:c,value}]).status,'committed')
  assert.ok(stress(c)>0)
  assert.ok(calls.size>0)
  assert.equal(Math.max(...calls.values()),1)
  now+=120000
  r.advanceTo(start+2)
  assert.equal(stress(c),0)
  assert.ok(stress(b)>0)
  assert.equal(Math.max(...calls.values()),2)
  m.stop()
})

test('a walker reuses only the final route height and probes each foot independently',()=>{
  const samples=[],poses=[]
  const plan={at:()=>undefined,floor(x,z){samples.push([x,z]);return x+z/2}}
  const phys={plan,vehicles:{adjust:(x,y,z)=>[x,z]},wet:()=>false,blocked:()=>false}
  const bones=Object.fromEntries(['Spine','Chest','Head'].map(name=>[name,{rotation:{x:0,y:0,z:0}}]))
  const person={group:{scale:{y:1}},ambient:{},footShade:{},bones,pose(q,floor){
    poses.push([q.x,q.y,q.z,floor(q.x,q.z),floor(q.x+.125,q.z)])
  }}
  const route={path:[[10,9],[10,19]],times:[0,10],points:2,span:10,speed:1,time:0}
  const s={id:17,action:'walk',x:10,y:0,z:9,actor:{person},route}
  const active=new Map(),camera=new PerspectiveCamera()
  const crowd=Object.assign(Object.create(Crowd.prototype),{next:Infinity,selected:[s],phys,encounters:{active},
    guidance:new Map(),passing:new Map(),flee:new Map(),dogs:{reset(){},show(){}}})
  const tick=()=>{
    samples.length=0
    crowd.tick({x:0,y:0,z:0,elapsed:1},{},camera)
    return poses.pop()
  }
  assert.deepEqual(tick(),[10,15,10,15,15.125])
  assert.deepEqual(samples,[[10,10],[10.125,10]])
  phys.vehicles.adjust=(x,y,z)=>[x+1,z]
  assert.deepEqual(tick(),[11,16,10,16,16.125])
  assert.deepEqual(samples,[[10,10],[11,10],[11.125,10]])
  phys.wet=x=>x===11
  assert.deepEqual(tick(),[10,15,10,15,15.125])
  phys.vehicles.adjust=(x,y,z)=>[x,z]
  crowd.station={residents:[{x:14,z:12},{x:10,z:10}]}
  const [x,y,z,center]=tick()
  assert.deepEqual([x,y,z,center],[10.52,15.52,10,15.52])
  active.set(17,{mode:'return',phase:.5,speed:.5,x:10,y:16,z:10,a:0,hits:1,recoil:true})
  assert.deepEqual(tick(),[10,16,10,15,15.125])
})

test('seated and speaking poses reset both arms and knees after a stride',async()=>{
  const bytes=Uint8Array.from(readFileSync('public/assets/pedestrian.glb'))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer,'')
  const saved=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{
    const actor=new Person(scene,2).owner('city',42),b=actor.bones
    const p={x:0,y:0,z:0,phase:.9,elapsed:.7,moving:1,grounded:true,running:0,vy:0,land:0,heading:.1}
    actor.pose(p,()=>0)
    for(const action of ['seated','study','dining','talk','counter']){
      for(const s of ['L','R'])b['Shin'+s].rotation.set(.2,.5,-.3)
      actor.pose(p,()=>0,true,action)
      for(const [side,sign] of [['L',-1],['R',1]]){
        const shin=b['Shin'+side].rotation,arm=b['Arm'+side].rotation,fore=b['Fore'+side].rotation
        assert.deepEqual([shin.y,shin.z],[0,0])
        if(action==='talk'||action==='counter'){
          const t=action==='counter'?.33+.17*Math.sin(p.elapsed*2.15+sign):.77*Math.max(0,Math.sin(p.elapsed*1.371+sign*2))
          assert.deepEqual([arm.x,fore.x,fore.z],[.016+t*.219,.304+t*1.044,0])
        }else{
          assert.deepEqual([arm.x,arm.y,fore.z],[action==='seated'?.29:.628,sign*.113,-sign*.24])
        }
      }
    }
    actor.releaseRig()
  }finally{globalThis.document=saved}
})
