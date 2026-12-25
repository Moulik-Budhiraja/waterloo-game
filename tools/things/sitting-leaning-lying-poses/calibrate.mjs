// node --experimental-transform-types tools/things/sitting-leaning-lying-poses/calibrate.mjs ../calibration
// Exports measurements only. Feed the result to calibrate.py in Blender.
import {Group,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {Bindings} from '../../../src/things/character-animation/rig.ts'
import {poseTransfer} from '../../../src/things/sitting-leaning-lying-poses/weight.ts'
import {transfers} from '../../../src/things/sitting-leaning-lying-poses/transfers.ts'
const dir=resolve(process.argv[2])
if(dir.startsWith(process.cwd()+'/'))throw Error('Use external output')
mkdirSync(dir)
const bytes=readFileSync('public/assets/student.glb')
const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const group=new Group()
group.add(model)
const body=new Bindings().attach('student',1,model,37)
body.root=group
const person={group,model,body,bones:body.bones}
const skin=model.getObjectByProperty('isSkinnedMesh',true),g=skin.geometry
const points=()=>Array.from({length:g.attributes.position.count},(_,i)=>skin.getVertexPosition(i,new Vector3()).applyMatrix4(skin.matrixWorld).toArray())
group.updateMatrixWorld(true)
const reference=points()
const holds=transfers.map(t=>{
  const ms=t.keys.at(-1)[0]
  const sample=poseTransfer(person,{height:t.number>=16?1:0},t,ms,ms,0)
  const vertices=points()
  const markers={}
  for(const [i,p] of vertices.entries()){
    const name=skin.skeleton.bones[g.attributes.skinIndex.getX(i)].name
    const axis=t.number===15?2:1,sign=axis===2?-1:1
    if(!markers[name]||sign*p[axis]<sign*markers[name][axis])markers[name]=p
  }
  return {name:t.name+t.variant,sample,markers,...(t.number===11&&!t.variant?{vertices}:{})}
})
writeFileSync(dir+'/body.json',JSON.stringify({reference,holds,indices:Array.from(g.index.array),colors:Array.from({length:g.attributes.color.count},(_,i)=>new Vector3().fromBufferAttribute(g.attributes.color,i).toArray()).flat(),stride:3}))
