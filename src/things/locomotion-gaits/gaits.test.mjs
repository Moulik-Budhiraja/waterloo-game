import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {Person} from '../../people.ts'
import {Walker} from '../../physics.ts'
import {sides,sole} from '../character-animation/rig.ts'
import {loadLevel,readAsset} from '../asset-pipeline/index.ts'
import {Steps} from './steps.ts'
import {library} from './clips.ts'
import {demand,pad,speeds} from './drive.ts'
const near=(v,t)=>assert(Math.abs(v-t)<1e-8,v+' vs '+t)
test('both axes share the same curve, permissions and radial hardware dead zone',()=>{
  for(const [m,v] of [[0,0],[.125,.7],[.25,1.4],[.375,2.2],[.5,3],[.705,4.4],[.91,5.8],[.955,6.4],[1,7]]){
    const input={source:'touch',forward:m,right:0,run:m>.91}
    near(demand(input).speed,v)
    near(demand({...input,explicit:true}).speed,7*m)
    near(demand({...input,runAllowed:false}).speed,1.4*m)
    near(pad(0,-(.1+.9*m))[1],m)
  }
  near(pad(1,1)[0],Math.SQRT1_2)
  near(demand({source:'keyboard',right:.5,forward:0,run:true,explicit:false}).speed,.7)
})
test('Blender clips retarget to the student and hold the same loaded pivot through each stance',async()=>{
  const before=globalThis.document,fetch=globalThis.fetch
  globalThis.document={createElement:()=>createCanvas(96,96)}
  globalThis.fetch=url=>Promise.resolve(new Response(readFileSync('public'+url)))
  try{
    const bytes=readFileSync('public/assets/student.glb')
    const model=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
    const actor=new Person(model.scene)
    actor.body=await actor.bindings.bindBody('student',1,actor.model,37,new AbortController().signal)
    const asset=readAsset(JSON.parse(readFileSync('public/assets/things/locomotion-gaits/forward/manifest.json')))
    const level=await loadLevel(asset,'student',0,new AbortController().signal)
    const clips=library(actor.body,level.animations,level.parts.get('rig').userData.tracks)
    level.release()
    for(const [speed,span] of [[2.2,1.97],[4.4,3.23],[6.4,3.885]])near(clips.profile(speed).span,span)
    for(const speed of speeds){
      const p=new Walker(),steps=new Steps(clips),anchors={},plants=[]
      actor.feet.reset();actor.feet.gaitDirection=new Vector3(0,0,-1);actor.feet.gait=()=>steps.pose()
      let min=Infinity,drift=0,lost=0
      for(let i=0;i<=228;i++){
        const v=speed*Math.min(1,i/36,Math.max(0,(204-i)/24))
        const d=(v+p.speed)/240
        p.z-=d;p.speed=v;p.elapsed=i/120;p.phase+=d*2*Math.PI/clips.profile(v).span
        p.moving=Math.min(1,v/1.4);p.running=Math.max(0,Math.min(1,(v-2.3)/3.1))
        const side=steps.advance(v,p.phase,d,i<=180?speed:0)
        if(side)plants.push([i,side])
        actor.pose(p,()=>0);actor.group.updateWorldMatrix(true,true)
        if(i===36&&speed>=3){
          // A display sample behind the solved root must not reverse the free shoe.
          const display={...p,z:p.z+d}
          actor.pose(display,()=>0)
          assert(actor.bones.FootL.getWorldPosition(new Vector3()).z>display.z)
          actor.pose(p,()=>0)
          actor.group.updateWorldMatrix(true,true)
        }
        for(const [j,s] of sides.entries()){
          const lock=actor.feet.locks[s]
          const points=sole.map(z=>new Vector3(j?.004:-.004,-.094,z).applyMatrix4(actor.bones['Foot'+s].matrixWorld))
          min=Math.min(min,...points.map(v=>v.y))
          if(steps.feet[s].planted&&!lock)lost++
          if(!lock){delete anchors[s];continue}
          if(anchors[s]?.pivot!==lock.pivot)anchors[s]={pivot:lock.pivot,initial:lock.point.clone()}
          drift=Math.max(drift,points[lock.pivot].distanceTo(anchors[s].initial))
        }
      }
      console.log({speed,min,drift,lost,plants})
      assert.equal(plants[0][0],36)
      assert(min>=-.002&&drift<=.005&&!lost)
    }
  }finally{globalThis.document=before;globalThis.fetch=fetch}
})
