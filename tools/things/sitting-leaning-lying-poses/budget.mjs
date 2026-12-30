import {readFileSync} from 'node:fs'
import {brotliCompressSync,constants} from 'node:zlib'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Bindings} from '../../../src/things/character-animation/rig.ts'
import {createRest} from '../../../src/things/sitting-leaning-lying-poses/index.ts'
import {tracks} from '../../../src/things/sitting-leaning-lying-poses/tracks.ts'
import {transfers} from '../../../src/things/sitting-leaning-lying-poses/transfers.ts'
const files=['seats-v1','transfers-v1'].map(k=>readFileSync('public/assets/things/sitting-leaning-lying-poses/'+k+'.glb'))
const bytes=files.reduce((sum,f)=>{
  const g=JSON.parse(f.subarray(20,20+f.readUInt32LE(12)))
  assert(!g.textures?.length)
  return sum+g.buffers.reduce((n,b)=>n+b.byteLength,0)
},0)
const compressed=files.reduce((sum,f)=>sum+brotliCompressSync(f,{params:{[constants.BROTLI_PARAM_QUALITY]:5}}).length,0)
assert(bytes<=8000000)
const f=readFileSync('public/assets/student.glb')
const {scene}=await new GLTFLoader().parseAsync(f.buffer.slice(f.byteOffset,f.byteOffset+f.length),'')
const clips=[...tracks,...transfers]
for(const count of [44,27]){
  const service=createRest(),actors=[]
  for(let i=0;i<count;i++){
    const model=clone(scene),group=new Group(),pool=new Bindings(),id=String(i)
    group.add(model)
    const body=pool.attach(id,1,model,i)
    body.root=group
    const t=clips[i%clips.length],{height,rise}=t.fixture
    const plan=service.planRest({body,model,group,bones:body.bones},{key:id,slots:[id],revision:1,
      height:height-rise,floor:()=>-rise,jacket:()=>true,permitted:true,valid:()=>true,clear:()=>true,returns:[()=>true]},
      {actor:id,generation:1,profile:t.number,variant:t.variant,token:id,seed:i})
    assert(plan.ok&&plan.track===t&&service.startRest(plan,()=>true,0))
    assert(service.sampleRest(id,2200))
    actors.push({body,pool,id})
  }
  service.dispose()
  for(const {body,pool,id} of actors){
    pool.releaseBody(body)
    assert(!pool.active.size&&!body.listeners.size&&!body.history.length&&!service.readRest(id))
  }
  console.log({count,bytes,compressed,sharedTracks:clips.length})
}
