import test from 'node:test'
import assert from 'node:assert/strict'
import {Work,manual,clear} from '../../../src/things/tools-and-yard-equipment/work.ts'
import {station} from '../../../src/things/tools-and-yard-equipment/custody.ts'
for(const cancel of [649,651,0])test('withdrawal '+cancel,()=>{
  const s=station(),w=new Work('drill',s)
  assert.equal(s.reserve('drill'),false);assert(s.reserve('tub'));w.advance(200);w.begin('tub')
  if(cancel)w.advance(cancel,()=>w.cancel('interrupted'))
  w.advance(800);assert.equal(s.read().rack,cancel===649?13700:10500)
  if(cancel)return
  assert.equal(s.read().grip,2);assert(s.reserve('place'));w.advance(900);w.begin('place');w.advance(1500)
  s.revoke();assert(!s.reserve('drill'));assert(s.reserve('take'));w.advance(2200);w.begin('take');w.advance(2800)
  s.reload(JSON.parse(JSON.stringify(s.save())));const before=s.read();s.replay();assert.deepEqual(s.read(),before)
  assert.equal(before.drill,'P');assert.equal(before.thefts,1);assert.equal(before.owner,'R');assert.equal(before.tub,1400)
})
for(const model of manual)test(model+' unbuffered',()=>{
  const w=new Work(model);w.advance(100);w.begin();w.advance(150,()=>w.release());w.advance(250);assert(!w.begin());w.advance(300);assert.equal(w.state.results,1);w.advance(900);assert(!w.busy)
})
for(const t of [149,150,151,200,201,550,551])test('release '+t,()=>{
  const w=new Work('drill');w.begin();w.advance(t,()=>w.release());assert.equal(w.samples,Math.max(0,Math.ceil((t-150)/50)));assert.equal(w.state.results,+(t>550))
})
test('lost contact resets uninterrupted duration',()=>{
  const w=new Work('chainsaw');w.begin();w.advance(349);w.facts.miss=true;w.advance(351);w.facts.miss=false;w.advance(799);assert.equal(w.state.results,0);w.advance(900);assert.equal(w.state.results,1)
})
for(const m of ['push','rider'])test(m+' sweep',()=>{
  const w=new Work(m);w.advance(100);w.begin();w.advance(250);w.drive=1;w.advance(1250);w.drive=0;w.advance(1300,()=>w.release());assert.equal(Object.keys(w.state.cells).length,m==='push'?160:660)
  w.drive=-1;w.steer=1;w.advance(2300);assert(Math.abs(w.state.pose.yaw+(m==='push'?.324:.375))<1e-8)
})
test('stop before corner strike and unsupported turn',()=>{
  const w=new Work('push',{obstacles:[{x:.33,z:-.6,w:.03,d:.02}]});w.drive=1;w.begin();w.advance(1000);assert(!w.power);assert(w.state.pose.travel<=.2055);assert(clear('push',w.state.pose,w.facts));assert(!clear('push',w.state.pose,{supported:x=>x<.3}))
})
test('partial hinge and occupied rung',()=>{
  const w=new Work('ladder');w.begin();w.advance(200);w.advance(350);w.cancel('blocked');assert.equal(w.state.joint,.5);w.begin();w.advance(700);assert.equal(w.state.joint,1);w.advance(1000);w.facts.occupied=true;assert(!w.begin())
})
test('cancel on the exact half-way edge checkpoints the hinge and resumes once',()=>{
  let writes=0
  const w=new Work('ladder',{changed:()=>writes++});w.advance(100);w.begin();w.advance(450,()=>w.cancel('interrupt'))
  assert.equal(w.state.joint,.5);assert.equal(w.state.goal,1);assert(writes)
  w.advance(500);w.begin();w.advance(849);assert(w.state.joint<1);w.advance(850);assert.equal(w.state.joint,1)
})
test('partial deck sweep survives release without an additional powered sample',()=>{
  const w=new Work('push');w.begin();w.advance(150);w.drive=1;w.advance(190,()=>w.release())
  assert.equal(w.samples,1);assert.equal(Object.keys(w.state.cells).length,10);assert(!w.power)
})
test('stand to tray without lifting',()=>{
  const s=station(),w=new Work('barrow',s);assert(s.reserve('load'));w.begin();w.advance(850);assert.equal(s.read().barrow,52500);assert(s.reserve('empty'));w.begin();w.advance(1400);assert.equal(w.tip,1);assert.equal(s.read().barrow,12500);assert(!station(40001).reserve('load'))
})

// Run the capture timelines without a renderer too. Use the actual rig, fitted poses,
// manifests and DamageModel. Clone observations across the same boundary as Playwright.
import {readFileSync} from 'node:fs'
import {Scene} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Person} from '../../../src/people.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {prepare,roomFor,owner,root} from '../../../src/things/tools-and-yard-equipment/index.ts'
import {workingStage} from '../../../src/things/tools-and-yard-equipment/stage.ts'
import {cases} from './cases.mjs'
import {profile} from '../../../src/things/tools-and-yard-equipment/runtime.ts'
import {validate} from '../../../src/things/held-props-and-grips/profiles.ts'
test('fitted equipment timelines',async t=>{
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync('public'+url)))
  const load=async url=>(await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync('public'+url)).buffer,'')).scene
  // Only Person's cosmetic foot-shadow canvas needs DOM in the geometry-only pass.
  globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
  t.after(()=>{delete globalThis.document})
  const avatar=new Person(await load('/assets/student.glb')),props=await load(root+'work-fixture.glb'),room=await load(root+'fixture.glb')
  for(const n of [3,4,5,6])await t.test('case '+n,async sub=>{
    let stage,release,worstPosition=0,worstAngle=0,observations=0
    async function qa(method,...args){
      if(method==='fixture'){
        release?.()
        const options=args[0],signal=new AbortController().signal,scene=new Scene(),damage=new DamageModel(),inventory=createInventory()
        const api=furniture(signal,{inventory,damage}),ticket=await prepare(options.model,signal,{pack:{arrays:[]},attach:()=>()=>{}})
        scene.add(room.clone(),ticket.mesh)
        const place={provider:owner,key:options.model,owner:'G',permitted:['P'],revision:1,place:{city:'Waterloo',room:'shed',anchor:'slab',support:'floor',level:0,xyz:[0,0,-2],q:[0,0,0,1]}}
        const {d}=ticket;validate(profile(d));api.define(d.asset,d.data);inventory.register(owner,1,{units:[api.registration(d,place)]})
        const h=api.bind(d,place,{room:()=>roomFor({}),ready:()=>true,open:()=>true,clear:()=>true,dismount:()=>{}})
        stage=workingStage(ticket,scene,props.clone(),avatar,options,damage,h.keys,h.id)
        release=()=>{stage.release();h.release();api.clear();ticket.release()};return
      }
      if(method==='advanceTo'){stage.advance(...args);return {trial:structuredClone(stage.inspect())}}
      return stage[method](...args)
    }
    try{await cases(n,qa,name=>{
      const trial=structuredClone(stage.inspect())
      for(const contact of trial.contacts){
        assert(contact.fitted,name+' '+JSON.stringify(contact))
        worstPosition=Math.max(worstPosition,...contact.errors);worstAngle=Math.max(worstAngle,...contact.angles)
        observations++
      }
      if(['withdraw','restored','half','delivery','turn-angle','push-cut','rider-cut','drill649-stop','chainsaw649-stop','drill651-stop','chainsaw651-stop'].includes(name)){
        const {time,stock,cp,samples,state,power}=trial
        sub.diagnostic(JSON.stringify({name,time,cp,samples,power,results:state.results,joint:state.joint,pose:state.pose,cells:Object.keys(state.cells).length,stock}))
      }
      return {trial}
    });assert(observations>0);sub.diagnostic(JSON.stringify({worstPosition,worstAngle,observations}))}finally{release?.()}
  })
})
