import {Group,Mesh,MeshStandardMaterial,Vector3,Box3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Thing,Context} from '../feature-modules/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {catalogue,fit,drawer,stock,unit,board,sockets,extractJar} from './index.ts'
import {capacity} from './storage.ts'
import {stations} from '../furniture-interactions/fronts.ts'
import {library} from './models.ts'

function lab(ctx:Context){
 const materials=ctx.get<{open():Materials}>('material-library').open()
 const models=library(materials,ctx.get('furniture-asset-contract'),ctx.get('food-and-drink-items'),ctx.signal)
 const group=new Group(),yaw=-.836163
 group.rotation.y=yaw
 const clean:(()=>void)[]=[]
 let now=0,stageName='',generation=0,travel=0
 let fixture:Group|undefined
 const sample=()=>({now,generation,stageName,travel,
  exposed:stageName==='drawer'&&travel===300?group.children.filter(o=>o.userData.top&&o.name.includes('/')).map(o=>o.name):[],units:group.children.map(o=>({id:o.name,pose:o.position.toArray(),...o.userData}))})
 function reset(){
  generation++;now=travel=0
  group.removeFromParent();group.clear()
  while(clean.length)clean.pop()!()
 }
 async function stage(key:string,settings=6,width=384){
  reset()
  const token=generation
  stageName=key
  await materials.ready
  fixture??=(await new GLTFLoader().loadAsync('/assets/things/kitchenware-and-pantry/support.glb')).scene
  const isDrawer=key==='drawer',tins=key==='tins'
  const origin=new Vector3(-379.263249,ctx.rooms.active!.y,80.918527)
  if(isDrawer)origin.set(-379.51147-.63*Math.sin(yaw)-.12*Math.cos(yaw),origin.y,81.553753-.63*Math.cos(yaw)+.12*Math.sin(yaw))
  group.position.copy(origin)
  const host=ctx.rooms.active!.group.children.find(o=>o instanceof Mesh&&o.getWorldPosition(new Vector3()).distanceTo(origin)<.002)
  if(!host)throw Error('missing staged appliance')
  if(!isDrawer){
   const visible=host.visible;host.visible=false;clean.push(()=>{host.visible=visible})
   const size=tins?340:key==='wok-1'?500:436
   const ledge=fixture.getObjectByName('ledge'+size)!.clone() as Mesh
   const mat=new MeshStandardMaterial({color:0xb58b61,roughness:.57})
   ledge.material=mat;clean.push(()=>mat.dispose())
   ledge.position.set(0,1.044,tins?-.18:-.214);ledge.receiveShadow=true;group.add(ledge)
  }
  const cache=new Map<string,Awaited<ReturnType<typeof models.load>>>()
  async function add(id:string,x:number,y:number,z:number,copy=id,top=true){
   let asset=cache.get(id)
   if(!asset){
    asset=await models.load(unit(id))
    if(token!==generation||ctx.signal.aborted){asset.release();throw Error('stale')}
    cache.set(id,asset);clean.push(asset.release)
   }
   const root=asset.root.parent?asset.root.clone():asset.root
   root.name=copy;root.userData={id,top,metrics:asset.metrics}
   root.position.set(x/1000,y/1000,z/1000)
   group.add(root)
  }
  if(isDrawer){
   const plan=drawer(settings,width)
   if(plan.placed){
    await add('tray-1',0,1092.5,-153.5)
    for(const p of plan.pieces)await add(p.key,p.x,1092.5+p.y,-153.5,p.id,p.top)
   }
  }else if(tins){
   for(const p of stock(settings))await add(p.key,p.x,1058,-180)
  }else if(key==='loaded'){
   await add('rack-1',0,1058,-180)
   for(const [i,p] of sockets.entries())await add('jar-'+(i+1),p.x,1058+p.y,-180)
  }else{
   const r=unit(key),pose=fit(r,{...board,width:key==='wok-1'?500:436})
   if(!pose.ok)throw Error(key+' '+pose.reason)
   await add(key,pose.x,1058,-180)
  }
  ctx.scene.add(group);group.updateMatrixWorld(true)
  return sample()
 }
 function force(mm:number){
  if(stageName!=='drawer'||mm<0||mm>300)throw Error('travel')
  const joint=stations.get(ctx.rooms.active!)?.find(q=>q.kind==='drawer'&&q.key.includes('/fixture/')&&!q.disposed)
  if(!joint?.paint)throw Error('missing test joint')
  const before=joint.state.fraction
  clean.push(()=>{joint.state.fraction=before;joint.paint?.(joint.state,0)})
  joint.state.fraction=mm/300
  joint.paint(joint.state,0)
  group.translateZ((mm-travel)/1000);travel=mm
  group.updateMatrixWorld(true)
  return sample()
 }
 function audit(){
  const results=[capacity(),capacity(75),capacity(76,1772,3),capacity(76,1771)]
  return {results,original:[stock(2215),stock(2214)],settings:[drawer(6),drawer(7),drawer(6,349),drawer(6,384,260)],
   drain:[200,238].map(n=>fit({...unit('side-1'),size:[n,20,n]},{...board,drain:220})),
   wok:[436,500].map(width=>fit(unit('wok-1'),{...board,width})),jars:[extractJar(122),extractJar(123)]}
 }
 function inject(gap:number){
  const ledge=group.children[0]
  ledge.position.y=1.044-gap/1000
  const top=new Box3().setFromObject(ledge,true).max.y
  const base=new Box3().setFromObject(group.children[1],true).min.y
  const measured=Math.round((base-top)*1e5)/100
  return {measured,pose:fit(unit(stageName),{...board,width:500,gap:measured})}
 }
 function dispose(){
  reset();models.dispose();materials.release()
  fixture?.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();o.material.dispose()}})
 }
 return {reset,stage,sample,force,inject,audit,dispose,stats:()=>({variants:catalogue().map(r=>r.key)}),
  advanceTo(ms:number){if(ms<now)throw Error('clock');while(now<ms)now+=Math.min(10,ms-now);return sample()}}
}
export default {
 id:'kitchenware-and-pantry',requires:['food-and-drink-items','inventory-and-ownership','furniture-asset-contract','material-library'],
 setup(ctx){
  if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const qa=lab(ctx)
   const expose=()=>{
    const w=(window as unknown as {walk?:object}).walk
    if(ctx.signal.aborted)return
    if(!w){requestAnimationFrame(expose);return}
    Object.assign(w,{pantryQA:qa})
    ctx.onCleanup(()=>Reflect.deleteProperty(w,'pantryQA'))
   }
   expose();ctx.onCleanup(qa.dispose)
  }
  return {service:{catalogue,fit,drawer,stock}}
 }
} satisfies Thing
