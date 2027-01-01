import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group,Vector3} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Person} from '../src/people.ts'
import {Walker} from '../src/physics.ts'
import {PetWalk} from '../src/pet-walk.ts'
import {command} from '../src/care.ts'
import {Bindings,recordBody} from '../src/things/character-animation/rig.ts'
import {bindLegacy} from '../src/things/held-props-and-grips/legacy.ts'

const [student,scholar,fern]=await Promise.all(['student','scholar','dog'].map(async name=>{
  const b=await readFile('public/assets/'+name+'.glb')
  return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
}))
const dt=.01

// The shipped models, walk and lead grip on flat ground, in the order the
// game updates them: step, pose the player, draw the pair, then the grips.
function outing(t){
  const storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null,setItem(){}}})
  globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
  t.after(()=>{
    if(storage)Object.defineProperty(globalThis,'localStorage',storage)
    else delete globalThis.localStorage
  })
  t.mock.method(GLTFLoader.prototype,'load',(url,done)=>done(fern))
  const phys={plan:{floor:()=>0,at:()=>undefined},blocked:()=>false,wet:()=>false}
  const people={phys,group:new Group(),models:[,,scholar.scene],selected:[],
    dogs:{routes:new Map(),visible:new Map()},encounters:{active:new Map()}}
  const avatar=new Person(student.scene),player=new Walker()
  avatar.body=new Bindings().attach('student',1,avatar.model,37)
  const pets=new PetWalk(people,avatar)
  delete globalThis.document
  const grips=bindLegacy({city:{life:{pets}},player,people,avatar,physics:phys,onCleanup(){}},{get(){}},{cancel(){}},()=>undefined)
  player.teleport(696.05,0,447.5,-.95)
  const s=pets.s,palm=o=>o.bones.HandL.localToWorld(new Vector3(0,-.064,-.018))
  const walk={pets,s,grips,forward:0,last:undefined,worst:{}}
  walk.frame=()=>{
    if(!pets.step(dt,player,walk.forward,690)){player.elapsed+=dt;player.moving=0}
    avatar.pose(player,()=>0)
    pets.draw(player)
    grips.update(dt)
    for(const o of [avatar,pets.owner]){o.group.updateMatrixWorld(true);recordBody(o.body,player.elapsed)}
    const [model,line]=pets.slots[0].root.children,ends=line.geometry.attributes.position
    assert(line.visible&&pets.owner.group.visible)
    const now={lead:new Vector3().fromBufferAttribute(ends,0),collar:new Vector3().fromBufferAttribute(ends,12),
      dog:model.position.clone(),player:palm(avatar),Mina:palm(pets.owner)}
    for(const key in now)if(walk.last?.[key]){
      const step=now[key].distanceTo(walk.last[key])
      if(step>(walk.worst[key]?.step??0))walk.worst[key]={step,phase:s.phase,reach:s.reach,release:s.release}
    }
    walk.last=now
  }
  walk.run=n=>{for(let i=0;i<n;i++)walk.frame()}
  walk.until=done=>{for(let i=0;i<6000&&!done();i++)walk.frame();assert(done(),'stuck in '+s.phase)}
  walk.act=(...keys)=>{for(const key of keys)assert(command(s,key,s.revision),key)}
  walk.take=()=>{walk.run(30);walk.act('talk','offer','promise','take')}
  walk.handed=()=>walk.until(()=>s.phase==='walking'&&!s.release)
  // Check 16a of design/specs/animal-behaviour-framework.md allows 6 cm in 10 ms.
  walk.smooth=()=>{for(const [key,v] of Object.entries(walk.worst))assert(v.step<.06,key+' '+JSON.stringify(v))}
  return walk
}

test('the hand, lead and dog move continuously through the first handoff',t=>{
  const w=outing(t)
  w.take();w.handed();w.run(60)
  assert.equal(w.s.pets[0].handler,'player')
  w.smooth()
})

for(const reach of [.7,1.3])test(`a handoff cancelled ${reach} s into the reach draws both arms back`,t=>{
  const w=outing(t)
  w.take();w.until(()=>w.s.reach>reach)
  w.pets.leave()
  assert.equal(w.s.phase,'waiting')
  w.frame()
  assert(w.s.reach>0&&!w.pets.offer({x:696.05,y:0,z:447.5}))
  w.run(150)
  assert.equal(w.s.reach,0)
  assert.equal(w.s.pets[0].handler,'Mina')
  w.smooth()
})

test('calling Mina during the release hands the lead straight back without a jump',t=>{
  const w=outing(t)
  w.take();w.until(()=>w.s.phase==='walking');w.run(20)
  w.pets.leave()
  w.until(()=>w.s.phase==='covered'&&!w.s.release);w.run(100)
  w.smooth()
})

test('calling Mina while Fern is walking moves the lead over without a jump',t=>{
  const w=outing(t)
  w.take();w.handed();w.act('check')
  w.forward=1;w.run(70);w.pets.leave()
  w.until(()=>w.s.phase==='covered'&&!w.s.release);w.run(100)
  assert.equal(w.s.pets[0].handler,'Mina')
  assert(w.pets.moving)
  w.smooth()
})

test('a lead knocked from the hand falls and is picked up without a jump',t=>{
  const w=outing(t)
  w.take();w.handed();w.act('check')
  w.forward=1;w.run(70);w.grips.hit()
  w.run(60)
  assert(w.last.lead.y<.02)
  w.until(()=>w.s.phase==='covered'&&!w.s.release);w.run(100)
  assert.equal(w.s.end,undefined)
  w.smooth()
})
