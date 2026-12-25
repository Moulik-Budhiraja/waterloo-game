import {Box3,Scene,Group,Mesh,DirectionalLight,HemisphereLight,Vector3,WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import type {Plumbing} from './index.ts'
import {trial} from './trials.ts'
import {stock} from './stock.ts'

export function fixture(ctx:Context,service:Plumbing){
 const scene=new Scene(),sun=new DirectionalLight(0xfff3dc,2),loader=new GLTFLoader()
 sun.position.set(2,4,3)
 scene.add(sun,new HemisphereLight(0xf3faff,0xffdfc9,1.65))
 const cache=new Map<string,Group>()
 let key='',ms=0,generation=0,fraction=0,selected='near'
 const room=new Group()
 scene.add(room)
 function destroy(g:Group){
  g.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}})
 }
 async function load(path:string){
  if(!cache.has(path)){
   const epoch=generation,g=(await loader.loadAsync('/assets/things/plumbing-fixtures/'+path+'.glb')).scene
   if(ctx.signal.aborted||epoch!==generation){destroy(g);throw new DOMException('Stopped','AbortError')}
   cache.set(path,g)
  }
  return cache.get(path)!
 }
 function reset(){room.clear();ms=0;key='';fraction=0;generation++}
 function preview(t:number){
  fraction=t
  const g=cache.get(key+'/stock-l0')!
  for(const o of g.children){
   if(o.name.startsWith('drawer'))o.position.z=.1875*t
   if(o.name.startsWith('pane'))o.position.x=Number(o.name[4])*.4*t
  }
  g.updateMatrixWorld(true)
 }
 async function stage(id:string){
  const s=stock[id],g=await load(id+'/stock-l0'),shell=await load('room')
  const suffix=s.hand===1?'-right':''
  const host=s.kind==='kitchen'?await load('counter'+suffix):['alcove','bath'].includes(s.kind)?await load('returns'+suffix):undefined
  room.clear();key=id;room.position.x=3;room.add(shell,g)
  g.position.z=s.kind==='kitchen'?.03:host?.003175:0
  if(host){host.position.z=s.kind==='kitchen'?0:g.position.z;room.add(host)}
  preview(0)
  const b=new Box3().setFromObject(g,true),size=b.getSize(new Vector3()).multiplyScalar(1000)
  if(Math.abs(size.x-s.width)>.01||Math.abs(size.z-s.depth)>1.01||Math.abs(b.max.y*1000-s.height)>.01)throw Error(id+' bounds '+size.toArray())
  return {id,size:size.toArray(),checks:[trial(service,id).audit(),trial(service,id,Math.PI/2).audit()]}
 }
 function record(renderer:WebGLRenderer,wide=false,detail=false){
  const s=stock[key],cam=ctx.camera.clone(),group=ctx.avatar.group,parent=group.parent,old=group.matrix.clone()
  const visible=group.visible,model=ctx.avatar.model.visible
  const depth=s.kind==='kitchen'?.6:s.depth/1000
  const x=3+(s.points.valve?.[0]??s.points.stand?.[0]??0)/1000,z=depth+.36
  try{
   scene.add(group);group.position.set(x,0,z);group.rotation.set(0,0,0);group.visible=ctx.avatar.model.visible=true
   if(detail){
    group.visible=false
    const high=s.height>1500
    cam.position.set(3-s.hand*(high?1.15:.82),high?1.85:1.58,depth+(high?1.95:1.13))
    cam.lookAt(3,high?1.04:.66,depth*.59);cam.fov=high?52:49
   }else if(wide){cam.position.set(4.6,2.55,4.9);cam.lookAt(3,1,.6);cam.fov=65}
   else{
    cam.position.set(x-s.hand*.96,2.36,z+1.55);cam.lookAt(3,1.04,depth*.56);cam.fov=55
   }
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   renderer.render(scene,cam)
   return renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]
  }finally{
   group.removeFromParent();parent?.add(group);old.decompose(group.position,group.quaternion,group.scale)
   group.visible=visible;ctx.avatar.model.visible=model;group.updateMatrixWorld(true)
  }
 }
 return {reset,stage,record,preview,advanceTo(t:number){if(t<ms)throw Error('time reversal');ms=t},
  force(level:string){selected=level;return 'near'}, // Reduced meshes await visual qualification.
  aim:(id:string)=>stock[key].points[id],fault:(c:Parameters<ReturnType<typeof trial>['fit']>[0])=>trial(service,key).fit(c),
  audit:()=>Object.keys(stock),stats:()=>({key,ms,fraction,selected,...service.stats()}),
  dispose(){reset();for(const g of cache.values())destroy(g);cache.clear()}}
}
