import {stageView} from './view.ts'
import {levels,grid} from './measure.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import type {Context} from '../feature-modules/index.ts'
import {loadLevel,costFor} from '../asset-pipeline/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {openMaterials} from '../material-library/index.ts'
import {type Frame,type Seating,type Obstacle} from './index.ts'
import {records} from './generated.ts'
import {fixture,furnished,programmes} from './room.ts'
import {upholster,type Cover} from './fabric.ts'

import {createResolver} from '../interaction-arbitration/index.ts'
import {controls} from './controls.ts'
import {settle} from './pose.ts'
import type {Receipt} from './history.ts'
export function laboratory(ctx:Context,service:Seating,registration:(enabled:boolean)=>void){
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
 let resolver:ReturnType<typeof createResolver>|undefined,adapter:ReturnType<typeof controls>|undefined
 let target='bay1'
 const residents=new Map<string,T.Object3D>()
 function at(key:string){
  const s=service.definition(frame).asset.sockets.find(s=>s.id===key)!
  return new T.Vector3(...s.center).add(new T.Vector3(4,0,3))
 }
 function attach(saved?:ReturnType<NonNullable<typeof binding>['checkpoint']>){
  resolver?.dispose();binding?.dispose()
  binding=furnished(frame,()=>tables,saved,event=>{
   const audio=ctx.sound.engine
   if(audio?.active)audio.tone(event==='click'?830:frame==='recliner'?108:155,.04,event==='click'?.04:.13,0,.5)
  })
  resolver=createResolver(binding.activity)
  adapter=controls(resolver,binding.id,generation,service.definition(frame),binding.motion,()=>binding!.read()?.available??[],key=>at(key))
 }
 function refreshView(){
  const m=binding!.motion.snapshot(),feet=adapter!.point(target).stance
  resolver!.advance(m.time)
  const {present:select}=resolver!
  return select({serial:m.time,time:m.time,actor:'player',item:'fists',revision:1,feet,
   lens:camera.position.clone(),ray:camera.getWorldDirection(new T.Vector3()),yaw:camera.rotation.y,
   matrix:new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements,
   fov:camera.fov,width:960,height:540,device:'keyboard',clear:()=>binding!.flags.route})
 }
 function edge(key:string,down=true,repeat=false){
  if(!binding)return
  const m=binding.motion
  if(key==='KeyE')resolver!.input({slot:'interact',control:key,device:'keyboard',down,repeat})
  else if(down&&!repeat){
   if((key==='KeyD'||key==='KeyA')&&m.snapshot().actors.some(a=>a.actor==='player'&&a.phase==='rest'&&a.target!=='lie'))m.shift('player',key==='KeyD'?1:-1)
   else if(['Space','KeyW','KeyS','KeyA','KeyD','Escape'].includes(key))m.interrupt('player')
  }
 }
 function keyEvent(e:KeyboardEvent){
  if(!binding||!['KeyE','Space','KeyW','KeyS','KeyA','KeyD','Escape'].includes(e.code))return
  e.stopImmediatePropagation();e.preventDefault();edge(e.code,e.type==='keydown',e.repeat)
 }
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
  const measurements=actor?{feet:actor.position.toArray(),heading:actor.rotation.y,
   hand:actor.getObjectByName('HandR')?.getWorldPosition(new T.Vector3()).toArray()??null}:null
  const motion=binding?.motion.snapshot(),state=binding?.read()
  return {frame,input,level,measurements,fit,contacts,history:binding?.history()??null,requests:binding?.requests()??null,
   motion:motion?{...motion,actors:motion.actors.map(a=>({...a,next:a.next??null}))}:null,
   state:state?{...state,condition:state.condition.map(c=>({...c,cause:c.cause??null}))}:null}
 }
 function reset(){
  generation++
  window.removeEventListener('keydown',keyEvent,true);window.removeEventListener('keyup',keyEvent,true)
  resolver?.dispose();resolver=undefined
  residents.forEach(r=>{r.removeFromParent();r.traverse(o=>{if(o instanceof T.SkinnedMesh)o.skeleton.dispose()})});residents.clear()
  binding?.dispose();binding=undefined
  held?.();held=undefined;failed=false
  service.stream.evict(slot)
  if(seat?.mesh.parent){seat.mesh.removeFromParent();seat.release()}
  seat=undefined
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
  const entry=at(target+'-in'),{x,z}=entry
  const m=binding!.motion.snapshot()
  const load=m.actors.find(a=>a.actor==='player')
  seat!.animate(input,binding!.history(),m)
  const place=binding!.read()?.place
  seat!.mesh.rotation.y=place&&'xyz' in place&&place.q[1]===1?Math.PI:0
  actor!.position.set(x,0,z);actor!.rotation.y=target==='operate'?Math.PI/2:0
  if(load)settle(actor!,frame,load,at)
  else{
   actor!.traverse(o=>{if(o instanceof T.Bone){const src=ctx.avatar.group.getObjectByName(o.name);if(src){o.position.copy(src.position);o.quaternion.copy(src.quaternion)}}})
  }
  residents.forEach(r=>r.visible=false)
  for(const a of m.actors)if(a.actor!=='player'){
   if(!residents.has(a.actor)){const r=clone(ctx.avatar.group);residents.set(a.actor,r);scene.add(r)}
   const r=residents.get(a.actor)!;r.visible=true;settle(r,frame,a,at)
  }
  camera.aspect=ctx.camera.aspect;camera.fov=68
  if(view==='C'){
   camera.position.set(x+.37,2.86,z+2.05)
   camera.rotation.set(-.53,0,0,'YXZ')
   if(target==='operate')camera.position.set(x+1.95,2.18,z+.37)
   if(target==='operate'||target==='lie'||target.startsWith('bay'))camera.lookAt(at(target==='lie'?'aim':target==='operate'?'handle':target+'-pelvis'))
  }else{
   if(view==='rear')camera.position.set(1.2,2.7,1.2)
   else if(view==='detail')camera.position.set(5.3,1.25,4.8)
   else camera.position.set(6.8,2.7,6.8)
   camera.lookAt(4,.65,3)
  }
  actor!.visible=view!=='detail'
  camera.updateProjectionMatrix();camera.updateMatrixWorld();if(view==='C')refreshView()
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
   target=['track','floral','left','right'].includes(frame)?'bay1':'bay0'
   attach()
   window.addEventListener('keydown',keyEvent,true);window.addEventListener('keyup',keyEvent,true)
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
 async function measure(stress=false){
  pose('W')
  const original=camera.clone(),ticket=generation
  const models=[seat!],hidden:T.Object3D[]=[]
  try{
   for(const lod of [1,2]){
    const model=await loadLevel(service.definition(frame).asset,'home',lod,ctx.signal)
    try{
     if(ticket!==generation)throw Error('Obsolete')
     const item=upholster(model,materials!,input)
     models.push(item)
     item.mesh.position.copy(seat!.mesh.position)
     item.animate(input,binding!.history(),binding!.motion.snapshot());scene.add(item.mesh)
    }finally{model.release()}
   }
   if(stress){
    hidden.push(room!,actor!,...models.map(m=>m.mesh))
   }else room!.traverse(o=>{if(o.name.startsWith('wall')&&o.visible)hidden.push(o)})
   hidden.forEach(o=>o.visible=false)
   camera.far=1000;camera.updateProjectionMatrix()
   const view={renderer,scene,camera,models,frame}
   return stress?grid(view):levels(view)
  }finally{
   camera.copy(original)
   hidden.forEach(o=>o.visible=true)
   models[0].mesh.visible=true
   for(const item of models.slice(1)){item.mesh.removeFromParent();item.release()}
  }
 }
 let held:(()=>void)|undefined,failed=false
 const slot='qa/track'
 function replace(stall=false){
  const old=seat!,b=binding!
  return new Promise<void>((resolve,reject)=>{
   let done=false
   const off=service.stream.on(e=>{
    if(e.id!==slot||done)return
    done=true;off()
    if(e.reason==='ready')resolve()
    else reject(Error(e.reason))
   })
   stageView(service,materials!,{id:slot,frame,cover:input,width:960,scene,
    refresh:failed?async()=>false:undefined,
    afterDecode:stall?()=>new Promise<void>(resume=>{held=resume;resolve()}):undefined,
    clear:()=>!b.motion.snapshot().actors.length,
    prepare(next){next.mesh.position.copy(old.mesh.position);next.animate(input,b.history(),b.motion.snapshot())},
    installed(next){
     if(old.mesh.parent===scene&&!service.stats().loaded){old.mesh.removeFromParent();old.release()}
     seat=next
    }})
  })
 }
 async function programme(city:'Waterloo'|'Kitchener'){
  const demo=programmes()
  try{
   const rows=demo.tile().filter(r=>r.city===city)
   await prepare(rows[0].frame)
   input=rows[0].cover
   obstacle(city==='Waterloo'?demo.tables:[])
   for(const row of rows.slice(1)){
    await new Promise<void>((resolve,reject)=>{
     const id=row.handle.id
     const off=demo.owner.stream.on(e=>{
      if(e.id!==id)return
      off()
      if(e.reason==='ready')resolve()
      else reject(Error(e.reason))
     })
     stageView(demo.owner,materials!,{id,frame:row.frame,cover:row.cover,width:960,scene,
      clear:()=>true,installed(){},prepare(model){
       model.mesh.position.fromArray(row.pose.center)
       model.mesh.quaternion.fromArray(row.pose.rotation)
      }})
    })
   }
   const images=['C','W','detail'].map(record)
   return {images,audit:demo.owner.audit(city)}
  }finally{demo.dispose()}
 }
 return {programme,replace,resume(){held?.();held=undefined},registration,audit:service.audit,levels:()=>measure(),stress:()=>measure(true),
  stats:()=>({...service.stats(),memory:{...renderer.info.memory},materials:materials?.stats()}),
  delay:(ms:number)=>service.stream.advance(ms),fail:(value:boolean)=>{failed=value},
  reset,prepare,pose,record,obstacle,inspect,dispose,
  force(change:Partial<Cover>){input={...input,...change};return pressure=seat!.update(input)},
  aim(key:string){target=key;pose();const p=at(key==='lie'?'aim':key==='operate'?'handle':key+'-pelvis').project(camera);return [p.x,p.y]},
  touch(x:number,y:number){resolver!.tap(x,y,'finger','screen')?.(x,y)},
  actor:(id:string,key:string,end?:number)=>binding!.decisions.decide(id,key,end),
  receipt:(q:Receipt)=>binding!.receipt(q),move:(team:string[])=>binding!.move(team),
  interrupt:(id='player')=>binding!.motion.interrupt(id),
  nap:()=>binding!.motion.nap('player'),wake:()=>binding!.wake(),
  checkpoint:()=>({...binding!.checkpoint(),cover:{...input}}),
  restore(saved:ReturnType<NonNullable<typeof binding>['checkpoint']>&{cover:Cover}){input={...saved.cover};attach(saved)},
  flags:(patch:Partial<NonNullable<typeof binding>['flags']>)=>{Object.assign(binding!.flags,patch)},
  advance(ms:number){binding!.motion.advance(ms);binding!.decisions.update();return binding!.motion.snapshot()},
  input:edge}
}
