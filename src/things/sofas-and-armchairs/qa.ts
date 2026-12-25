import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import type {Context} from '../feature-modules/index.ts'
import {loadLevel,costFor} from '../asset-pipeline/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {openMaterials} from '../material-library/index.ts'
import {type Frame,type Seating,type Obstacle} from './index.ts'
import {records} from './generated.ts'
import {fixture,furnished} from './room.ts'
import {upholster,type Cover} from './fabric.ts'

export function laboratory(ctx:Context,service:Seating){
 const renderer=graphics.get(ctx.gfx)!.renderer
 const scene=new T.Scene(),camera=ctx.camera.clone()
 const sun=new T.DirectionalLight(0xffb46b,1.45)
 sun.position.set(2,5,5)
 scene.background=new T.Color(0xebe6db)
 scene.add(sun,new T.HemisphereLight(0xf4f8ff,0xc2bfbb,2.05))
 let frame:Frame='track',input:Cover={recipe:0,colour:0,wear:0},generation=0
 let room:T.Group|undefined,actor:T.Object3D|undefined
 let materials:ReturnType<typeof openMaterials>|undefined,seat:ReturnType<typeof upholster>|undefined
 let binding:ReturnType<typeof furnished>|undefined
 let tables:Obstacle[]=[],level=0
 // Analytic contact under closed plinths, feet and table proxies. No private shadow map.
 const shadows=Array.from({length:4},()=>new T.Vector4())
 function shade(group:T.Group){
  const seen=new Set<T.Material>()
  group.traverse(o=>{
   if(!(o instanceof T.Mesh)||!o.name.startsWith('plank')||seen.has(o.material))return
   const m=o.material as T.MeshStandardMaterial
   seen.add(m)
   m.onBeforeCompile=shader=>{
    shader.uniforms.plinths={value:shadows}
    shader.vertexShader='varying vec2 groundXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\ngroundXZ=(modelMatrix*vec4(position,1.)).xz;')
    shader.fragmentShader='varying vec2 groundXZ;uniform vec4 plinths[4];\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float shade=0.;
     for(int i=0;i<4;i++){
      vec4 block=plinths[i];
      vec2 p=abs(groundXZ-block.xy)-block.zw;
      float distanceToEdge=max(p.x,p.y);
      float foot=length(p+.065);
      shade=max(shade,max(.76*(1.-smoothstep(.025,.125,foot)),(i<2?.61:.23)*(1.-smoothstep(-.12,.18,distanceToEdge))));
     }
     float grain=sin(groundXZ.y*790.+sin(groundXZ.x*4.)*2.);
     diffuseColor.rgb*=(1.-shade)*(1.+.025*grain*(1.-smoothstep(.002,.008,fwidth(groundXZ.y))));`)
   }
  })
 }
 let pressure:ReturnType<ReturnType<typeof upholster>['update']>|undefined
 const inspect=()=>{
  const fit=service.candidate(fixture(frame,tables))
  const contacts=fit.points.map(p=>({id:p.id,targets:Object.fromEntries(Object.entries(p.targets).map(([key,s])=>{
   const center=[...s.center]
   if(pressure&&s.part===pressure.pad)center[1]-=pressure.sag/1000
   return [key,center]
  }))}))
  return {frame,input,level,state:binding?.read(),fit,contacts}
 }
 function reset(){
  generation++;binding?.dispose();binding=undefined
  if(seat){seat.mesh.removeFromParent();seat.release();seat=undefined}
  actor?.traverse(o=>{if(o instanceof T.SkinnedMesh)o.skeleton.dispose()})
  actor?.removeFromParent();actor=undefined
  pressure=undefined;tables=[];input={recipe:0,colour:0,wear:0}
 }
 function obstacle(next:Obstacle[]){
  tables=next
  const [w,d]=records[frame].params
  shadows.forEach(v=>v.set(-5,-5,0,0))
  shadows[0].set(4,3,w/2000,d/2000)
  if(frame==='left'||frame==='right')shadows[1].set(frame==='left'?2.45:5.55,3.34,.45,.815)
  for(const [i,t] of next.slice(0,2).entries())if(t.type==='box')shadows[i+2].set(t.center[0],t.center[2],t.size[0]/2,t.size[2]/2)
  room?.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const id=['coffee','end'].find(k=>o.name.startsWith(k))
   if(!id)return
   const table=next.find(t=>t.id===id)
   o.visible=!!table
   const initial=o.userData.initial??=o.position.clone()
   if(table)o.position.copy(initial).add(new T.Vector3(table.center[0],0,table.center[2]))
  })
  return inspect()
 }
 function pose(view='C'){
  const entry=service.definition(frame).asset.sockets.find(s=>s.id===(['track','floral','left','right'].includes(frame)?'bay1-in':'bay0-in'))!
  const x=4+entry.center[0],z=3+entry.center[2]
  actor!.position.set(x,0,z)
  actor!.rotation.y=0
  camera.aspect=ctx.camera.aspect;camera.fov=68
  if(view==='C'){
   camera.position.set(x+.37,2.86,z+2.05)
   camera.rotation.set(-.53,0,0,'YXZ')
  }else{
   if(view==='rear')camera.position.set(1.2,2.7,1.2)
   else if(view==='detail')camera.position.set(5.3,1.25,4.8)
   else camera.position.set(6.8,2.7,6.8)
   camera.lookAt(4,.65,3)
  }
  actor!.visible=view!=='detail'
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 async function prepare(name:Frame='track',lod=0){
  reset();const ticket=generation
  frame=name;level=lod
  materials??=openMaterials(renderer)
  await materials.ready
  if(ticket!==generation)return
  if(!room){
   const loaded=await new GLTFLoader().loadAsync('/assets/things/sofas-and-armchairs/room.glb')
   if(ticket!==generation){free(loaded.scene);return}
   room=loaded.scene;shade(room);scene.add(room)
  }
  const def=service.definition(frame)
  const model=await loadLevel(def.asset,'home',level,ctx.signal)
  try{
   if(ticket!==generation)return
   binding=furnished(frame,()=>tables)
   seat=upholster(model,materials,input)
   seat.mesh.position.set(4,0,3)
   actor=clone(ctx.avatar.group)
   actor.visible=true
   scene.add(seat.mesh,actor)
   obstacle([]);pose()
   return {cost:costFor(def.asset,'home',level,{instance:'living'},1),triangles:seat.mesh.geometry.index!.count/3,fit:inspect().fit}
  }finally{model.release()}
 }
 function free(group:T.Group){
  group.removeFromParent()
  group.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}})
 }
 function dispose(){reset();if(room)free(room);room=undefined;materials?.release();materials=undefined}
 function record(view='C'){
  pose(view)
  renderer.render(scene,camera)
  return renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]
 }
 return {reset,prepare,pose,record,obstacle,inspect,dispose,
  force(change:Partial<Cover>){input={...input,...change};return pressure=seat!.update(input)},
  input:(key:string,down:boolean)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key,code:key}))}
}
