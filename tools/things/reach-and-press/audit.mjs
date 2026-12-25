import {venues,interior,site} from '../../../tests/world.mjs'
import {storeys} from '../../../src/levels.ts'
import {parts,preview,rotation} from '../../../src/things/reach-and-press/fit.ts'
import {calls} from '../../../src/things/reach-and-press/surfaces.ts'
import {Bindings} from '../../../src/things/character-animation/rig.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Group,Vector3 as V} from 'three'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=readFileSync('public/assets/student.glb')
const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
const rig=new Bindings(),body=rig.attach('student',1,scene,37)
body.root=new Group();body.root.add(scene)
const manifest=[],totals={},seen=new Set(),families={},collections={}
let clinics=0
function checkClinic(part){
  const {room,point}=part,display=room.group.getObjectByName('HS number')
  const button=room.group.getObjectByName('HS button'),slip=room.group.getObjectByName('HS ticket')
  const start=button.position.clone()
  const tones=[]
  point.clinic.contact=()=>false
  assert.equal(part.effect((...a)=>tones.push(a)),false)
  assert.equal(point.clinic.contact,undefined)
  assert.equal(tones.length,0)
  assert(!slip.visible)
  for(const [before,after] of [[1,2],[98,99],[99,1]]){
    point.clinic.display(before)
    let calls=0
    point.clinic.contact=n=>{calls++;return n}
    assert(part.effect((...a)=>tones.push(a)))
    assert.equal(display.userData.number,after)
    assert.equal(tones[0][3],.005)
    assert(!part.guard())
    room.activity.tick(.1)
    assert(Math.abs(button.position.distanceTo(start)-.031)<1e-6)
    room.activity.tick(.1)
    assert(button.position.distanceTo(start)<1e-6)
    assert(slip.visible)
    room.activity.tick(3)
    assert.equal(calls,1)
    assert(part.guard()&&!slip.visible)
  }
  clinics++
}
function inspect(scope,q,family){
  assert(!seen.has(q))
  seen.add(q)
  const part=parts.get(q)
  let status=q.validator?'reader':part?part.inferred?'inferred':'measured':
    family==='lift'?'no registered call face':/swing|chimes|wheel/i.test(q.label)?'activity':
    /door control/i.test(q.label)?'door owner':/mine/i.test(q.label)?'floor switch':
    /mastodon/i.test(q.label)?'exhibit without control':'no matching worktop or panel'
  const record={scope,family,label:q.label,base:[q.x,q.y,q.z],status}
  if(part){
    if(q.clinic)checkClinic(part)
    record.center=part.center.toArray()
    const test=(side,stance)=>preview(body,part,side,stance,()=>undefined)!==undefined
    record.fit=['R','L'].some(s=>test(s,new V(q.x,q.y,q.z))||[.42,.37,.47,.52,.57].some(d=>
      test(s,new V(s==='R'?-.19:.19,0,d).applyMatrix4(rotation(part.yaw)).add(part.center).setY(q.y))))
    if(!record.fit)record.reason='limb or clearance pose outside rig limits'
  }
  families[family]=(families[family]??0)+1
  totals[status]=(totals[status]??0)+1
  manifest.push(record)
}
function scan(scope,activity){
  const list=new Set([...activity.points.cells.values()].flat())
  for(const q of list){
    const family=q.validator?'validator':q.product?'product':q.refill?'refill':q.motion
    if(['validator','product','refill','push','press'].includes(family))inspect(scope,q,family)
  }
  collections[scope]=list.size
  return list.size
}
const outside=scan('site',site)
let floors=0,rooms=0,lifts=0
for(const l of venues)for(const level of storeys(l)){
  const room=interior(l,level),scope=l.b.id+'/'+level
  floors++;rooms+=scan(scope,room.activity)
  for(const lift of room.elevators){
    lifts++
    for(const q of calls.get(lift)??[ {...lift,label:lift.name,y:room.y} ])inspect(scope,q,'lift')
  }
}
const summary={outside,floors,rooms,lifts,clinics,families,totals,unfit:manifest.filter(r=>r.fit===false).length}
console.log(summary)
writeFileSync(process.argv[2],JSON.stringify({summary,collections,manifest},null,2))
assert(outside&&rooms&&floors&&lifts&&clinics)
assert.equal(totals.reader,4)
rig.releaseBody(body)
