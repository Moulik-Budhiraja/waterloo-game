// A fresh game document owns this size comparison. Discard the page after capture.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
window.lineup=async()=>{
 const {animals:a,plan,scene}=walk
 fresh();a.only([])
 console.log('QA reference')
 const data=await (await fetch('/assets/dog.glb')).arrayBuffer()
 const dog=(await new GLTFLoader().parseAsync(data,'/assets/')).scene
 dog.position.set(68,plan.floor(68,32),32)
 scene.add(dog)
 await addBody('rabbit',69,32,{},-Math.PI/2)
 await addBody('squirrel',69.65,32,{},-Math.PI/2)
 await addBody('goose',70.5,32,{},-Math.PI/2)
 await addBody('deer',72,32,{},-Math.PI/2)
 a.view([70,1.3,37],[70,.7,32])
 const scale=shot()
 dog.removeFromParent()
 fresh();a.only([])
 for(const [i,state] of ['feed','alert','crouched','neckLow','half','full','sitting','lying'].entries())
  await addBody('goose',61+1.85*i,28,{state},-Math.PI/3)
 a.view([67.5,2.8,43],[67.5,.45,28])
 return {scale,poses:shot()}
}
