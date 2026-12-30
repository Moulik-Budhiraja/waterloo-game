import {audit as cityAudit,propose,verifyBatch} from './programme.ts'
import {damage,pane as glazing,budget} from './detail.ts'
import {Group,Mesh,MeshStandardMaterial,Vector3,Box3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Thing,Context} from '../feature-modules/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {catalogue,fit,drawer,stock,unit,board,sockets,extractJar} from './index.ts'
import {binding,recovery} from './binding.ts'
import {capacity,contained,exposed} from './storage.ts'
import {stations} from '../furniture-interactions/fronts.ts'
import {library} from './models.ts'

import {transfers,takeout,dryPortions} from './transfer.ts'
import {reach} from './reach.ts'
import type {FoodItems} from '../food-and-drink-items/index.ts'
function lab(ctx:Context,api:ReturnType<typeof transfers>){
 const food=ctx.get<FoodItems>('food-and-drink-items')
 let active:ReturnType<typeof reach>|undefined,pane:Box3|undefined
 let pieces:ReturnType<typeof drawer>["pieces"]=[],confirmed=false
 function loose(mode:string){
  if(stageName!=='tin-1'||active)throw Error('Missing loose tin')
  active=reach(ctx,api,group.children[1],mode,generation)
  clean.push(active.dispose)
  return active.sample()
 }
 function age(minutes:number){
  if(stageName!=='takeout-1')throw Error('Missing takeout')
  const state=takeout(minutes)
  food.current(stageName)!.value.pose(state.left,false,state.condition!=='fresh')
  return state
 }
 function slide(fraction:number,covered=false){
  if(stageName!=='drawer')throw Error('Missing tray')
  group.translateZ((fraction*300-travel)/1000)
  const joint=stations.get(ctx.rooms.active!)?.find(q=>q.kind==='drawer'&&q.key.includes('/fixture/')&&!q.disposed)
  travel=fraction*300
  confirmed=!!joint?.state.closing&&joint.state.fraction===1
  pane=covered?new Box3(new Vector3(-192,60,0),new Vector3(192,64,300)):undefined
  group.updateMatrixWorld(true)
  return sample()
 }
 const materials=ctx.get<{open():Materials}>('material-library').open()
 const models=library(materials,ctx.get('furniture-asset-contract'),ctx.get('food-and-drink-items'),ctx.signal)
 const group=new Group(),yaw=-.836163
 group.rotation.y=yaw
 const clean:(()=>void)[]=[]
 let now=0,stageName='',generation=0,travel=0
 let fixture:Group|undefined
 const sample=()=>({now,generation,stageName,travel,
  exposed:exposed(pieces,travel,confirmed,(x,y,z,w,d)=>!!pane?.intersectsBox(
   new Box3(new Vector3(x-w/2,y,z-d/2),new Vector3(x+w/2,y+120,z+d/2)))),units:group.children.map(o=>({id:o.name,pose:o.position.toArray(),...o.userData}))})
 function reset(){
  active=undefined;pane=undefined;pieces=[];confirmed=false;generation++;now=travel=0
  group.removeFromParent();group.clear()
  while(clean.length)clean.pop()!()
 }
 async function stage(key:string,settings=6,width=384){
  reset()
  const token=generation
  stageName=key
  await materials.ready
  if(token!==generation||ctx.signal.aborted)throw Error("stale")
  fixture??=(await new GLTFLoader().loadAsync('/assets/things/kitchenware-and-pantry/support.glb')).scene
  if(token!==generation||ctx.signal.aborted)throw Error("stale")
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
    const slot=binding<Awaited<ReturnType<typeof models.load>>>()
    clean.push(slot.release)
    await slot.load(()=>models.load(unit(id)))
    asset=slot.current
    if(!asset)throw Error('stale')
    if(token!==generation||ctx.signal.aborted){asset.release();throw Error('stale')}
    cache.set(id,asset)
   }
   const root=asset.root.parent?asset.root.clone():asset.root
   root.name=copy;root.userData={id,top,metrics:asset.metrics}
   root.position.set(x/1000,y/1000,z/1000)
   group.add(root)
  }
  if(isDrawer){
   const plan=drawer(settings,width)
   pieces=plan.pieces
   if(plan.placed){
    await add('tray-1',0,1092.5,-153.5)
    for(const p of plan.pieces)await add(p.key,p.x,1092.5+p.y,-153.5,p.id,p.top)
   }
  }else if(tins){
   for(const p of stock(settings))await add(p.key,p.x,1058,-180)
  }else if(key==='budget'){
   for(const k of ['jar-1','rack-1','knife-1'])await add(k,0,1058,-180)
  }else if(key.startsWith('profile/')){
   const [,dish,pack]=key.split('/')
   await add(dish,-107,1058,-200)
   await add(pack,110,1058,-200)
  }else if(['loaded','missing','damaged'].includes(key)){
   await add('rack-1',0,1058,-180)
   if(key==='damaged')damage(group.children[1] as Group,{part:3,cp:0})
   for(const [i,p] of sockets.entries())if(i!==1||key!=='missing')await add('jar-'+(i+1),p.x,1058+p.y,-180)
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
  confirmed=mm===300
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
 return {group,pane:glazing,budget,propose,verifyBatch,cityAudit,reset,stage,sample,force,inject,audit,dispose,recovery:(reject:boolean)=>{now=0;return recovery(reject,ms=>{while(now<ms)now+=Math.min(10,ms-now)})},contained,age,slide,loose,dryPortions,
  grip:()=>active?.sample(),touch:()=>active?.touch(),fault:()=>active?.fault(),reload:()=>active?.reload(),stats:()=>({variants:catalogue().map(r=>r.key)}),
  advanceTo(ms:number){if(ms<now)throw Error('clock');while(now<ms)now+=Math.min(10,ms-now);return sample()}}
}
export default {
 id:'kitchenware-and-pantry',requires:['food-and-drink-items','inventory-and-ownership','furniture-asset-contract','material-library'],
 setup(ctx){
  const api=transfers()
  const food=ctx.get<FoodItems>('food-and-drink-items')
  // A displayed serving alone confers no right to open or consume it.
  if(food.serial('kitchenware-and-pantry')!==undefined){
   const consumer=food.consumer('kitchenware-and-pantry',{allows:()=>false})
   ctx.onCleanup(consumer.release)
  }
  if(typeof window!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const qa=lab(ctx,api)
   const expose=()=>{
    const w=(window as unknown as {walk?:object}).walk
    if(ctx.signal.aborted)return
    if(!w){requestAnimationFrame(expose);return}
    Object.assign(w,{pantryQA:qa})
    ctx.onCleanup(()=>Reflect.deleteProperty(w,'pantryQA'))
   }
   expose();ctx.onCleanup(qa.dispose)
  }
  return {service:{...api,propose,audit:cityAudit,stats:()=>({variants:catalogue().length,installed:0,visible:0}),catalogue,fit,drawer,stock,exposed,dryPortions}}
 }
} satisfies Thing
