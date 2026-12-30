import {compare} from './compare.ts'
import {grid} from './grid.ts'
import {stockFor,programme,type Demand} from './programme.ts'
import {station,type Command} from './station.ts'
import {display} from './display.ts'
import type {Assignment} from './stock.ts'
import {Chase} from '../../camera.ts'
import {Look} from '../third-person-camera/look.ts'
import type {Walker,Physics} from '../../physics.ts'
import * as T from 'three'
import type {Context as Host} from '../feature-modules/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {bind,openMaterials,describe,sampleSurface,surfaceAt,registerFinish} from '../material-library/index.ts'
import {loadLevel,costFor} from '../asset-pipeline/index.ts'
import {fixture,type Controls} from './fixture.ts'
import {family} from './catalogue.ts'
import {height,type HomeStorage,type Context} from './index.ts'
import type {Definition} from '../furniture-asset-contract/index.ts'

export function stage(ctx:Host,open:()=>Promise<ReturnType<typeof HomeStorage>>){
 const scene=new T.Scene(),camera=ctx.camera.clone()
 const observer=new Chase()
 observer.follow={look:new Look(),emit:()=>{},present:()=>{}}
 observer.camera.aspect=ctx.camera.aspect
 observer.place(0,.25)
 observer.tick(0,{x:0,y:0,z:3.2,heading:0,running:0} as Walker,{
  current:{doors:[]},stairs:[],
  cameraLimit:(_x:number,y:number,z:number,_dx:number,dy:number,dz:number,max:number)=>
   Math.min(max,dy>0?(2.55-y)/dy:max,dz>0?(4.95-z)/dz:max)
 } as unknown as Physics,true)
 const renderer=graphics.get(ctx.gfx)!.renderer
 const base=new T.Vector3(-379.511470,3.099,81.553753)
 const root=new T.Group()
 root.position.copy(base);scene.add(root)
 scene.background=new T.Color(0xd5d8d9)
 scene.environment=ctx.scene.environment
 const light=new T.DirectionalLight(0xfff1dc,2.1)
 light.position.set(2,4,3);light.target=root
 light.castShadow=true;light.shadow.mapSize.set(1024,1024)
 Object.assign(light.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:10})
 light.shadow.normalBias=.001
 root.add(light,new T.HemisphereLight(0xf1f6ff,0xcabbab,1.65))
 function plane(w:number,h:number,colour:number){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color:colour}))
  m.receiveShadow=true;root.add(m);return m
 }
 const floor=plane(10,10,0xae9275),wall=plane(10,2.6,0xe5dfd3),ceiling=plane(10,10,0xf3f1ee)
 floor.rotation.x=-Math.PI/2;ceiling.rotation.x=Math.PI/2;ceiling.position.y=2.6
 wall.position.y=1.3
 const sides=[-1,1].map(s=>{
  const side=plane(10,2.6,0xd6d2c9)
  side.position.set(5*s,1.3,0);side.rotation.y=-s*Math.PI/2
  return side
 })
 let probe:T.WebGLRenderTarget|undefined
 let extra:Partial<Context>={}
 let model='',time=0,generation=0,controls:Controls={},info:unknown
 let service:ReturnType<typeof HomeStorage>,def:Definition
 let line:Assignment|undefined,active:ReturnType<typeof station>|undefined
 let visual:Awaited<ReturnType<typeof display>>|undefined,save:ReturnType<ReturnType<typeof station>['checkpoint']>|undefined
 let subject:T.Object3D
 const release:(()=>void)[]=[]
 function reset(){
  active?.dispose();active=undefined;visual=undefined;save=undefined;line=undefined;generation++;time=0;controls={};extra={};info=undefined
  for(const fn of release.splice(0).reverse())fn()
 }
 function inspect(){
  const result=service.candidate(model,{...fixture(def,controls),...extra})
  return {state:active?.inspect(),time,model,info,ok:result.ok,reason:result.ok?null:result.reason,
   points:result.ok?result.fit.points.length:0}
 }
 async function prepare(){
  const token=generation
  function check(){if(token!==generation||ctx.signal.aborted)throw new DOMException('Stopped','AbortError')}
  const owner=await open();check()
  service=owner;def=service.get(model)!
  const a=def.asset,ref=openMaterials(renderer)
  release.push(ref.release)
  await ref.ready;check()
  if(!scene.environment){
   const pmrem=new T.PMREMGenerator(renderer)
   wall.position.z=-.22
   scene.updateMatrixWorld(true)
   try{
    probe=pmrem.fromScene(scene,.03,.05,12,{position:base.clone().add(new T.Vector3(0,1,.2)),size:128})
    scene.environment=probe.texture
   }finally{pmrem.dispose()}
  }
  const level=await loadLevel(a,'square',0,ctx.signal)
  if(token!==generation||ctx.signal.aborted){level.release();check()}
  release.push(level.release)
  const samples=[]
  for(const [id,obj] of level.parts){
   if(!(obj instanceof T.Mesh))continue
   const m=obj.material as T.MeshStandardMaterial
   const name=m.name==='steel'?'metals':m.name==='plastic'?'plastics':m.name
   const key=family+'-'+model+'-'+name
   release.push(registerFinish(key,name,{}))
   if(name==='plastics'){m.transparent=true;m.depthWrite=false;m.opacity=.35}
   const descriptor={owner:family,part:id,family:key,wear:'clean' as const,seed:0,
    opacity:name==='plastics'?.35:describe(name).opacity,
    frame:{origin:[0,0,0] as T.Vector3Tuple,u:[1,0,.2] as T.Vector3Tuple,v:[0,1,.35] as T.Vector3Tuple}}
   const h=bind(obj,descriptor,ref)
   // The Blender face chart is already in metres. Preserve each independent
   // board's grain direction within the shared material draw.
   const compile=m.onBeforeCompile
   m.onBeforeCompile=(shader,gl)=>{
    compile.call(m,shader,gl)
    shader.vertexShader=shader.vertexShader.replace(/mlRest=vec3\(dot\(coord,[^;]+;/,'mlRest=vec3(uv,0.);')
   }
   m.customProgramCacheKey=()=>family+'-metric'
   const {position,uv}=obj.geometry.attributes,index=obj.geometry.index!
   let error=0
   for(let i=0;i<index.count;i++){
    const a=index.getX(i),b=index.getX(i%3===2?i-2:i+1)
    const length=Math.hypot(position.getX(a)-position.getX(b),position.getY(a)-position.getY(b),position.getZ(a)-position.getZ(b))
    error=Math.max(error,Math.abs(length-Math.hypot(uv.getX(a)-uv.getX(b),uv.getY(a)-uv.getY(b))))
   }
   release.push(h.release)
   obj.castShadow=name!=='glass';obj.receiveShadow=true
   const sample=sampleSurface(descriptor,{position:[0,0]},[[.001,0],[0,.001]],renderer,ref)
   const repeated=sampleSurface(descriptor,{position:[describe(name).side,0]},[[.001,0],[0,.001]],renderer,ref)
   samples.push({error,surface:surfaceAt({object:obj}),period:describe(name).side,sample,repeated})
  }
  level.scene.position.y=height(model)/1000
  if(line){
   const bin=owner.get('tub')!
   const next=station(def,line,bin)
   try{
    const view=await display(level,owner.recipe(model),next.inspect(),bin,ctx.signal)
    if(token!==generation||ctx.signal.aborted){view.release();check()}
    visual=view;release.push(view.release);active=next
   }catch(e){next.dispose();throw e}
  }
  subject=level.scene;root.add(subject)
  wall.position.z=-def.data.size[2]/2000-(height(model)?0:.02)
  const bounds=new T.Box3().setFromObject(level.scene,true)
  info={samples,size:bounds.getSize(new T.Vector3()).toArray(),cost:costFor(a,'square',0,{instance:model},1)}
  return inspect()
 }
 function capture(view:string){
  if(active)visual?.update(active.inspect())
  const close=view==='detail',wide=view==='wide'
  const [w,h,d]=def.data.size.map(n=>n/1000)
  camera.fov=wide?55:close?42:68
  if(wide){camera.position.set(3,2.4,4);camera.lookAt(0,.85,0)}
  else if(close){
   const r=Math.max(h,w/camera.aspect,.45)
   camera.position.set(.42*r,height(model)/1000+h*.65+.32,d/2+1.42*r)
   camera.lookAt(0,height(model)/1000+h/2,0)
  }else{
   camera.copy(observer.camera)
  }
  camera.position.add(base);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const shadows=renderer.shadowMap.enabled,auto=renderer.shadowMap.autoUpdate
  try{
   renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=true
   renderer.render(scene,camera)
   return renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
  }finally{renderer.shadowMap.enabled=shadows;renderer.shadowMap.autoUpdate=auto}
 }
 async function renderGrid(names:string[]){
  const models=new Map<string,T.Object3D>(),held:(()=>void)[]=[]
  try{
   for(const key of names){
    reset();model=key;line=stockFor(key)
    await prepare()
    visual!.update(active!.inspect())
    subject.removeFromParent()
    models.set(key,subject)
    held.push(...release.splice(0))
   }
   const ref=openMaterials(renderer)
   try{
    await ref.ready
    const materials=ref.stats()
    return [false,true].map(stress=>({...grid(renderer,models,stress),materials}))
   }finally{ref.release()}
  }finally{reset();for(const fn of held.reverse())fn()}
 }
 return {reset,grid:renderGrid,open:async()=>{service=await open()},
  audit:(rows:Demand[])=>({decisions:programme(service,rows,(_,m)=>fixture(service.get(m)!)),cache:service.audit('both')}),
  compare:(z:number,pane:boolean)=>{
   visual?.update(active!.inspect())
   return compare(renderer,scene,root,subject,ceiling,z,pane)
  },fixture:(key:string,assignment?:Assignment)=>{reset();model=key;line=assignment},
  command:(c:Command)=>active!.command(c),
  fault:(name:string,on=true)=>active!.fault(name,on),
  hit:(bay:string,dose:number,replay=false)=>active!.hit(bay,dose,replay),
  repair:(bay:string)=>active!.repair(bay),spill:(key:string)=>active!.spill(key),
  checkpoint:(fail=false)=>{
   const bytes=JSON.stringify(active!.checkpoint())
   if(fail)return false
   save=JSON.parse(bytes);return true
  },
  reload:()=>{
   if(!save||!line)throw Error('No checkpoint')
   const next=station(def,line,service.get('tub'),save)
   active?.dispose();active=next;time=save.time;return inspect()
  },force:(c:Controls,patch:Partial<Context>={})=>{controls=c;extra=patch},prepare,settled:inspect,
  advanceTo(ms:number){if(ms<time||!Number.isSafeInteger(ms))throw RangeError('time');active?.advanceTo(ms);time=ms;return inspect()},
  inspect,capture,dispose(){
   reset();light.shadow.dispose();probe?.dispose()
   for(const p of [floor,wall,ceiling,...sides]){p.geometry.dispose();p.material.dispose()}
  }}
}
