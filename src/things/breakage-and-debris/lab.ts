import {grid,type Grid} from './grid.ts'
import {InstancedMesh,PlaneGeometry,MeshBasicMaterial,Matrix4,Quaternion,Box3,Sprite,SpriteMaterial,Vector4,Group,Mesh,MeshStandardMaterial,Vector3,type WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {bind,registerCost,scope,limits,observe,type Observation} from '../performance-budget/index.ts'
import {field,type Options,type Command} from './field.ts'

export const breakageLabs=new WeakMap<object,ReturnType<typeof lab>>()
export function lab(ctx:Context){
 const group=new Group(),objects=new Map<string,Mesh>()
 const {scene,player,camera,id}=ctx
 let trial:ReturnType<typeof field>|undefined,token=0,control=false,replay:unknown
 let fight:ReturnType<typeof grid>|undefined,blocks:InstancedMesh|undefined,plumes:InstancedMesh|undefined
 const deposits=Array.from({length:128},()=>new Vector4())
 function paint(){
  if(!fight||!blocks||!plumes)return
  const {pieces,anchors,residue,clouds}=fight.snapshot()
  const m=new Matrix4(),q=new Quaternion(),v=new Vector3(),one=new Vector3(1,1,1)
  blocks.count=0
  for(const s of pieces)blocks.setMatrixAt(blocks.count++,m.compose(v.fromArray(s.position),q.fromArray(s.orientation!),one))
  for(const p of anchors)blocks.setMatrixAt(blocks.count++,m.makeTranslation(...p))
  blocks.instanceMatrix.needsUpdate=true
  blocks.boundingSphere=null
  for(const d of deposits)d.w=0
  for(const p of residue){
   const i=Number(p.key.slice(-2))*2+Number(p.kind==='glass')
   deposits[i].set(p.position[0],p.position[2],p.radius,1)
  }
  plumes.count=0
  for(const c of clouds)if(c.weight>0)plumes.setMatrixAt(plumes.count++,m.compose(v.fromArray(c.position),camera.quaternion,one.setScalar(c.radius*2)))
  plumes.instanceMatrix.needsUpdate=true;plumes.boundingSphere=null
  plumes.visible=!!plumes.count
  ;(plumes.material as MeshBasicMaterial).opacity=clouds[0]?.weight??0
 }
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
  fight?.dispose();fight=undefined;blocks?.dispose();plumes?.dispose();blocks=plumes=undefined
  token++;trial?.dispose();trial=undefined
  for(const m of objects.values()){
   m.geometry.dispose()
   ;(m.material as MeshStandardMaterial).dispose()
  }
  cloud?.material.dispose();cloud=undefined
  objects.clear();group.clear();group.removeFromParent()
 }
 async function reset(options:Options & Partial<Grid>={}){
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
    if(options.grid&&name!=='plate')continue
    const mesh=new Mesh(source.geometry.clone().center(),(source.material as MeshStandardMaterial).clone())
    mesh.scale.fromArray(dims).divide(size)
    mesh.visible=false;mesh.castShadow=mesh.receiveShadow=true
    bind(id,mesh.geometry,'timber');bind(id,mesh.material,'finish')
    objects.set(name,mesh);group.add(mesh)
   }
   if(options.grid){
    const plate=objects.get('plate')!
    plate.visible=true;plate.position.set(0,.35,-5.75)
    const material=plate.material as MeshStandardMaterial
    material.onBeforeCompile=shader=>{
     shader.uniforms.deposits={value:deposits}
     shader.vertexShader='varying vec3 fieldPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfieldPoint=position*vec3('+[10/size.x,.1/size.y,10/size.z].join(',')+')+vec3(0.,.35,-5.75);')
     shader.fragmentShader='uniform vec4 deposits[128]; varying vec3 fieldPoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      if(fieldPoint.y>.398){
       ivec2 cell=ivec2(floor(vec2(fieldPoint.x+4.,-fieldPoint.z-1.5)));
       if(all(greaterThanEqual(cell,ivec2(0)))&&all(lessThan(cell,ivec2(8)))){
        int i=(cell.x+8*cell.y)*2;
        vec4 d=deposits[i],g=deposits[i+1];
        if(d.w>0. && distance(fieldPoint.xz,d.xy)<=d.z)diffuseColor.rgb*=.5;
        if(g.w>0. && distance(fieldPoint.xz,g.xy)<=g.z)diffuseColor.rgb=min(vec3(1.),diffuseColor.rgb*2.);
       }
      }`)
    }
    blocks=new InstancedMesh(source.geometry.clone().center().scale(.6/size.x,.2/size.y,.5/size.z),(source.material as MeshStandardMaterial).clone(),65)
    blocks.castShadow=blocks.receiveShadow=true
    plumes=new InstancedMesh(new PlaneGeometry(),new MeshBasicMaterial({color:0xbca589,transparent:true,depthWrite:false}),64)
    for(const [name,m] of [['blocks',blocks],['plumes',plumes]] as const){
     group.add(m);objects.set(name,m)
     bind(id,m.geometry,'timber');bind(id,m.material,'finish');bind(id,m.instanceMatrix,'field')
    }
    fight=grid(options as Grid);scene.add(group);paint()
    return fight.snapshot()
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
 function advance(tick:number){return scope(id,'field',()=>{if(fight){const state=fight.advance(tick);paint();return state}const state=trial!.advance(tick);sync();return state})}
 const latest=new Map<string,Observation>()
 ctx.onCleanup(observe(event=>{
  if(event.owner===id)latest.set(event.type,event)
 }))
 function cost(device?:string){
  const state=fight!.snapshot()
  return {...state,observations:[...latest.values()],limits:device?limits(device,'field',id):undefined,
   buffers:[blocks,plumes].map(m=>m!.instanceMatrix.array.byteLength),
   dust:state.residue.filter(p=>p.kind==='dust').length,glass:state.residue.filter(p=>p.kind==='glass').length}
 }
 const api={get ready(){return !!trial||!!fight},reset,fixture:reset,advance,
  grid:(options:Grid)=>reset(options),audit:()=>fight!.inspect(),cost,
  reload:()=>trial!.reload(),stream:()=>trial!.stream(),work:(action:string)=>trial!.work(action),
  exposure:(w:import('./aftermath.ts').Water)=>trial!.exposure(w),
  schedule:(c:Command)=>trial!.schedule(c),snapshot:()=>fight?.snapshot()??trial!.snapshot(),trace:()=>fight?.trace()??trial!.trace(),
  fault:(kind:'missing'|'duplicate')=>trial!.fault(kind),dispose:clear}
 function attach(render:()=>void,renderer:WebGLRenderer){
  return {...api,get ready(){return !!trial||!!fight},record(wide=false){
   trial?.present();sync()
   const save=camera.clone(),tick=api.snapshot().tick
   try{
    camera.fov=wide?70:55
    if(wide){
     camera.position.set(8+Math.min(1,tick/120),8,7).add(origin)
     camera.lookAt(origin.clone().add(new Vector3(0,1,-5)))
    }
    camera.updateProjectionMatrix();paint();render()
    return renderer.domElement.toDataURL('image/jpeg',.92)
   }finally{camera.copy(save)}
  }}
 }
 ctx.onCleanup(clear)
 const output=()=>control?replay:fight?fight.snapshot():trial?JSON.parse(JSON.stringify(trial.snapshot())):null
 ctx.onCleanup(registerCapture(id,{
  prepare:async params=>{await reset((params??{}) as Options);return params??{}},
  async ready(){if(!trial&&!fight)throw Error('field not ready')},
  observe:output,dispose:clear
 }))
 ctx.onCleanup(registerCost(id,{cases:['field'],peak:64,resources:['timber','finish','field'],batches:['field'],
  active:()=>fight?fight.snapshot().pieces.map(p=>p.id):[...objects].filter(([,m])=>m.visible).map(([name])=>name),
  sampleOutput:output,
  control(){control=true;group.visible=false;return ()=>{control=false;group.visible=true;replay=undefined}},
  replay(_,data){replay=data}
 }))
 return {attach}
}
