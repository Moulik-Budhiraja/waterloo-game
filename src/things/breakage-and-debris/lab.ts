import {Box3,Sprite,SpriteMaterial,Vector4,Group,Mesh,MeshStandardMaterial,Vector3,type WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {bind,registerCost,scope} from '../performance-budget/index.ts'
import {field,type Options,type Command} from './field.ts'

export const breakageLabs=new WeakMap<object,ReturnType<typeof lab>>()
export function lab(ctx:Context){
 const group=new Group(),objects=new Map<string,Mesh>()
 const {scene,player,camera,id}=ctx
 let trial:ReturnType<typeof field>|undefined,token=0,control=false,replay:unknown
 const masks=[new Vector4(),new Vector4()]
 let cloud:Sprite|undefined
 function sync(){
  if(!cloud||!trial)return
  const {residue,clouds}=trial.snapshot()
  for(const [i,kind] of ['dust','glass'].entries()){
   const p=residue.find(t=>t.kind===kind&&t.support?.id==='plate')
   if(p)masks[i].set(p.position[0],p.position[2],p.radius,1)
   else masks[i].w=0
  }
  const c=clouds[0]
  cloud.visible=!!c&&c.weight>0
  if(c){cloud.position.fromArray(c.position);cloud.scale.setScalar(c.radius*2);cloud.material.opacity=c.weight}
 }
 const origin=new Vector3()
 function clear(){
  token++;trial?.dispose();trial=undefined
  for(const m of objects.values()){
   m.geometry.dispose()
   ;(m.material as MeshStandardMaterial).dispose()
  }
  cloud?.material.dispose();cloud=undefined
  objects.clear();group.clear();group.removeFromParent()
 }
 async function reset(options:Options={}){
  clear()
  const generation=token
  const asset=await new GLTFLoader().loadAsync('/assets/campus-bench.glb')
  const source=asset.scene.getObjectByName('TableTimber') as Mesh
  try{
   ctx.signal.throwIfAborted()
   if(generation!==token)throw Error('stale field')
   origin.set(player.x,player.y,player.z)
   group.position.copy(origin)
   const sizes:Record<string,number[]>={plate:[10,.1,10],anchor:[1.2,.2,.5],board:[1.2,.2,.5],cube:[.2,.2,.2]}
   const size=new Box3().setFromBufferAttribute(source.geometry.attributes.position as import('three').BufferAttribute).getSize(new Vector3())
   const original=(source.material as MeshStandardMaterial).color.clone()
   for(const [name,dims] of Object.entries(sizes)){
    const mesh=new Mesh(source.geometry.clone().center(),(source.material as MeshStandardMaterial).clone())
    mesh.scale.fromArray(dims).divide(size)
    mesh.visible=false;mesh.castShadow=mesh.receiveShadow=true
    bind(id,mesh.geometry,'timber');bind(id,mesh.material,'finish')
    objects.set(name,mesh);group.add(mesh)
   }
   if(options.residue){
    const material=objects.get('plate')!.material as MeshStandardMaterial
    material.onBeforeCompile=shader=>{
     shader.uniforms.deposits={value:masks}
     shader.vertexShader='varying vec3 fieldPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfieldPoint=position*vec3('+[10/size.x,.1/size.y,10/size.z].join(',')+')+vec3(0.,.35,-5.75);')
     shader.fragmentShader='uniform vec4 deposits[2]; varying vec3 fieldPoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      if(fieldPoint.y>.398){
       if(deposits[0].w>0. && distance(fieldPoint.xz,deposits[0].xy)<=deposits[0].z)diffuseColor.rgb*=.5;
       if(deposits[1].w>0. && distance(fieldPoint.xz,deposits[1].xy)<=deposits[1].z)diffuseColor.rgb=min(vec3(1.),diffuseColor.rgb*2.);
      }`)
    }
    cloud=new Sprite(new SpriteMaterial({color:0xbca589,transparent:true,depthWrite:false}))
    group.add(cloud);bind(id,cloud.material,'finish')
   }
   trial=field(options,(name,state,finish)=>{
    const m=objects.get(name)!
    m.visible=!!state
    if(!state)return
    m.position.fromArray(state.position);m.quaternion.fromArray(state.orientation!)
    ;(m.material as MeshStandardMaterial).color.copy(original).multiplyScalar(finish)
   })
   scene.add(group);trial.present();sync()
   return trial.snapshot()
  }catch(error){if(generation===token)clear();throw error}
  finally{
   asset.scene.traverse(o=>{
    if(o instanceof Mesh){o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}
   })
  }
 }
 function advance(tick:number){return scope(id,'field',()=>{const state=trial!.advance(tick);sync();return state})}
 const api={get ready(){return !!trial},reset,fixture:reset,advance,
  reload:()=>trial!.reload(),stream:()=>trial!.stream(),work:(action:string)=>trial!.work(action),
  exposure:(w:import('./aftermath.ts').Water)=>trial!.exposure(w),
  schedule:(c:Command)=>trial!.schedule(c),snapshot:()=>trial!.snapshot(),trace:()=>trial!.trace(),
  fault:(kind:'missing'|'duplicate')=>trial!.fault(kind),dispose:clear}
 function attach(render:()=>void,renderer:WebGLRenderer){
  return {...api,get ready(){return !!trial},record(wide=false){
   trial!.present();sync()
   const save=camera.clone(),tick=trial!.snapshot().tick
   try{
    camera.fov=wide?70:55
    if(wide){
     camera.position.set(8+Math.min(1,tick/120),8,7).add(origin)
     camera.lookAt(origin.clone().add(new Vector3(0,1,-5)))
    }
    camera.updateProjectionMatrix();render()
    return renderer.domElement.toDataURL('image/jpeg',.92)
   }finally{camera.copy(save)}
  }}
 }
 ctx.onCleanup(clear)
 ctx.onCleanup(registerCapture(id,{
  prepare:async params=>{await reset((params??{}) as Options);return params??{}},
  async ready(){if(!trial)throw Error('field not ready')},
  observe:()=>control?replay:trial?JSON.parse(JSON.stringify(trial.snapshot())):null,dispose:clear
 }))
 ctx.onCleanup(registerCost(id,{cases:['field'],peak:64,resources:['timber','finish'],batches:['field'],
  active:()=>[...objects].filter(([,m])=>m.visible).map(([name])=>name),
  control(){control=true;group.visible=false;return ()=>{control=false;group.visible=true;replay=undefined}},
  replay(_,data){replay=data}
 }))
 return {attach}
}
