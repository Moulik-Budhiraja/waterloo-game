import {readFileSync,writeFileSync} from 'node:fs'
import {Group} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {inventory} from '../character-animation/inventory.mjs'
import {Bindings} from '../../../src/things/character-animation/rig.ts'
import {createRest,bearing} from '../../../src/things/sitting-leaning-lying-poses/index.ts'
import {tracks} from '../../../src/things/sitting-leaning-lying-poses/tracks.ts'
import {transfers} from '../../../src/things/sitting-leaning-lying-poses/transfers.ts'
import assert from 'node:assert/strict'
const rows=[]
for(const {name,path} of inventory()){
  const bytes=readFileSync('public/'+path)
  const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const group=new Group(),pool=new Bindings()
  group.add(model)
  const bind=model.getObjectByProperty('isSkinnedMesh',true).skeleton.boneInverses
  for(const {number:n,variant,fixture:f} of [...tracks,...transfers]){
    const body=pool.attach(name,rows.length+1,model,37)
    body.root=group
    const person={model,group,body,bones:body.bones}
    const s={key:'court',revision:1,slots:['1'],height:f.height-f.rise,floor:()=>-f.rise-(n===6?.4:0),rung:n===3?0:undefined,
      permitted:true,valid:()=>true,clear:()=>true,returns:[()=>true],jacket:()=>true}
    const service=createRest(),events=[]
    service.subscribeRest(e=>events.push([e.type,e.time,e.sample?.gaps]))
    const plan=service.planRest(person,s,{actor:name,generation:body.generation,token:'t',profile:n,variant,seed:37})
    assert(plan.ok&&service.startRest(plan,()=>true,0))
    const draw=t=>{group.position.z=service.travel('t',t)*.45;return service.sampleRest('t',t)}
    for(const t of [0,250,450,700,900,1050,1380,2040])draw(t)
    const hold=draw(2200)
    const ok=events.some(e=>e[0]==='supported')&&hold?.gaps.every(bearing)
    if(!ok)console.log(name,n,variant,JSON.stringify(events.at(-2)),hold?.gaps)
    rows.push({name,n,variant,events,ok,gaps:hold?.gaps})
    service.endRest('t','exit',2500);draw(4600)
    assert(!service.readRest('t')&&model.getObjectByProperty('isSkinnedMesh',true).skeleton.boneInverses===bind)
    service.dispose();pool.releaseBody(body)
  }
}
writeFileSync(process.argv[2],JSON.stringify(rows))
console.log(rows.length,rows.filter(r=>r.ok).length)
assert(rows.every(r=>r.ok))
