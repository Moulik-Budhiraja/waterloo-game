import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene} from 'three'
import {Encounters} from '../src/encounters.ts'
import {Satchels} from '../src/satchels.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'

const body=readFileSync(new URL('../public/assets/satchel.glb',import.meta.url)),turn=()=>new Promise(resolve=>setTimeout(resolve,20))
// The loader expects a browser.
const browser={self:globalThis,ProgressEvent:class extends Event{constructor(type,o){super(type);Object.assign(this,o)}},
  Request:class{constructor(url,o){this.url=String(url);Object.assign(this,o)}}}

test('picking up a bag whose model did not load lets the player walk on and keeps the bag',async t=>{
  for(const [name,value] of Object.entries(browser)){
    const old=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{value,configurable:true,writable:true})
    t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]})
  }
  let requests=0,lost=2
  t.mock.method(globalThis,'fetch',async()=>{
    requests++
    if(lost-->0)throw new TypeError('Failed to fetch')
    return new Response(body)
  })
  t.mock.method(console,'warn',()=>{});t.mock.method(console,'error',()=>{})
  const satchels=new Satchels(),activity=satchels.activity=createActivity()
  registerOwners(activity)
  await turn()
  assert.equal(satchels.model,undefined)
  const p={elapsed:10,x:0,y:0,z:0,heading:0},encounters=new Encounters()
  const bag={id:7,x:.5,y:0,z:.5,angle:0,contents:['laptop']},crowd={selected:[],dogs:{visible:new Set()},encounters}
  encounters.bags.set(7,bag)
  const input={forward:1,right:0,run:false,jump:false}
  function frame(){
    p.elapsed+=1/60
    const walking=satchels.movement(p,input).forward>0,token=satchels.move?.token
    satchels.draw(p,{group:{rotation:{y:0}}},crowd,new Scene(),false,false,()=>true)
    // As connections.ts does once the pickup has ended.
    if(token&&!satchels.move)activity.finish(token)
    return walking
  }
  satchels.begin(p,7,false)
  assert.ok(satchels.move.token)
  satchels.move.source=bag
  let held=0
  for(let i=0;i<120;i++)if(!frame())held++
  assert.ok(held<=1,'Held for '+held+' of 120 frames')
  assert.equal(activity.read().action??null,null)
  assert.equal(activity.can('travel',{owner:'map'}).allowed,true)
  assert.equal(encounters.carrying,undefined)
  assert.equal(encounters.bags.get(7),bag)
  assert.deepEqual(bag.contents,['laptop'])
  // The model is asked for again after some seconds of play, until it arrives.
  assert.equal(requests,1)
  for(let i=0;i<600;i++)frame()
  await turn()
  assert.equal(requests,2)
  for(let i=0;i<620;i++)frame()
  await turn()
  assert.equal(requests,3)
  assert.ok(satchels.model)
})
