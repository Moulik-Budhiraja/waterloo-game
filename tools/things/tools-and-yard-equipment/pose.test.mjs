// Fit the real student and packed master with no renderer. Camera evidence is
// separate and always comes from check.mjs on the standard game build.
import {readFileSync} from 'node:fs'
import test from 'node:test'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {play} from '../../../src/things/tools-and-yard-equipment/stage.ts'
import {prepare} from '../../../src/things/tools-and-yard-equipment/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {trials} from './trials.mjs'

test('fitted actor, working faces and transfer clock',async t=>{
  const document=globalThis.document
  // Only the under-foot shadow uses a canvas here.
  globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync('public'+url)))
  const loader=new GLTFLoader()
  const load=async p=>(await loader.parseAsync(Uint8Array.from(readFileSync('public/assets/'+p+'.glb')).buffer,'')).scene
  const student=await load('student'),base='things/tools-and-yard-equipment/',props=await load(base+'work')
  const fixture=await load(base+'fixture')
  let p,ticket
  function release(){p?.release();ticket?.release()}
  async function qa(method,...args){
    if(method==='fixture'){
      release()
      const [f]=args,model=f.model
      ticket=await prepare(model,new AbortController().signal,{pack:{arrays:[]},attach:()=>()=>{}})
      const group=fixture.clone()
      const damage=new DamageModel()
      damage.registerPart({key:'grip',owner:'tools',kind:'furniture',source:'tool',profile:'plastic'},{clear:()=>true,project(){}})
      p=play(new T.Scene(),group,props,student,ticket,damage,{grip:'grip'},!!f.storage,f)
      return
    }
    if(method==='inspect')return {work:structuredClone(p.inspect())}
    return p[method](...args)
  }
  try{await trials(36,qa,()=>qa('inspect'))}
  finally{release();globalThis.document=document}
})
