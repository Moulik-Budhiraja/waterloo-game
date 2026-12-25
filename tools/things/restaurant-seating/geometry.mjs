import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Vector3,Raycaster} from 'three'
import assert from 'node:assert/strict'
import {register} from '../../../src/things/restaurant-seating/catalogue.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
const defs=register(furniture(new AbortController().signal))
const loader=new GLTFLoader()
for(const [key,{asset:a,data:d}] of defs)for(const [l,file] of a.variants[0].outputs.entries()){
  const bytes=readFileSync('public/assets/things/restaurant-seating/'+a.model+'/'+file)
  assert.equal(createHash('sha256').update(bytes).digest('hex'),a.files[file].sha256)
  const {scene}=await loader.parseAsync(Uint8Array.from(bytes).buffer,'')
  const bounds=new Box3().setFromObject(scene,true)
  for(const part of a.parts)assert.ok(scene.getObjectByName('part__'+part.id+'__'+part.id+'__l'+l))
  const dimensions=bounds.getSize(new Vector3()).toArray()
  assert.ok(dimensions.every((v,i)=>Math.abs(v-a.levels[l].bounds[i])<=.001),key+dimensions)
  if(!l)for(const p of d.points){
    for(const k of ['pelvis','thighL','thighR','left','right','back']){
      const s=a.sockets.find(s=>s.id===p.targets[k])
      if(!s.center[1])continue
      const direction=k==='back'?new Vector3(0,0,-1):new Vector3(0,-1,0)
      const hit=new Raycaster(new Vector3(...s.center).addScaledVector(direction,-.02),direction,0,.04).intersectObject(scene)[0]
      assert.ok(hit&&Math.abs(hit.distance-.02)<=.002,key+k)
    }
  }
}
