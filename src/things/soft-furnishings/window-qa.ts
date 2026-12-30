import {aperture} from './portal.ts'
import {Group,Mesh,PointLight,DoubleSide,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import type {SoftFurnishings} from './index.ts'
import {origin} from './catalogue.ts'
import {type Opening,type Treatment,type Grant} from './opening.ts'
import {bind} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'

export function windowQA(ctx:Context,service:SoftFurnishings){
 const id='isolated-222365343',parent=new Group(),lamp=new PointLight(0xffd7a3,60,5)
 const hidden:Group['children']=[]
 let fixture:Group,pane:Mesh,blocker:Mesh,grant:Grant,release:()=>void
 let fraction=0,kind:Treatment='roller',claims=0,floor=false,serial=0
 let view:Awaited<ReturnType<typeof service.openings.mount>>
 const opening:Opening={id,width:1200,height:1200,kind,privateStudent:true,approved:()=>true,
  changed:f=>fraction=f,room:{instance:id,support:{id:'ceiling',pose:origin,ancestors:[],gap:p=>.45-p[1]},
   connected:true,required:[],obstacles:[],route:()=>!floor}}
 async function prepare(){
  fixture=(await new GLTFLoader().loadAsync('/assets/things/soft-furnishings/opening.glb')).scene
  parent.position.set(-243.094784,6.55,548.840903);parent.rotation.y=Math.atan2(13.12,-18.2)
  lamp.position.set(0,.85,1.5)
  parent.add(fixture,lamp)
  pane=fixture.getObjectByName('pane') as Mesh
  blocker=fixture.getObjectByName('blocker') as Mesh;blocker.visible=false
  const library=ctx.get<{open:()=>Materials}>('material-library').open()
  await library.ready
  if(Array.isArray(pane.material))throw Error('Single pane required')
  pane.material.side=DoubleSide
  const binding=bind(pane as Parameters<typeof bind>[0],{owner:id,part:'pane',family:'glass',opacity:.18},library)
  release=()=>{binding.release();library.release()}
  for(const child of ctx.scene.children){
   if(!child.visible||'isLight' in child)continue
   hidden.push(child);child.visible=false
  }
  ctx.scene.add(parent)
 }
 let restore:(()=>void)[]=[]
 function detail(mode:string){
  for(const off of restore.splice(0))off()
  if(mode!=='full')restore=[view.field,view.rail].map(mesh=>aperture(mesh,parent,1.2,1.2))
 }
 function reset(){
  detail('full')
  service.openings.release(id)
  parent.removeFromParent()
  for(const child of hidden.splice(0))child.visible=true
  release?.()
  fixture?.traverse(m=>{if(m instanceof Mesh){m.geometry.dispose();m.material.dispose()}})
  parent.clear()
 }
 async function load(fail=false){
  view=await service.openings.mount({...opening,kind},parent,fraction,kind==='roller'?27:9,
   fail?async()=>{throw Error('Refresh fault')}:undefined)
 }
 function request(){
  grant={reserve:()=>claims===0&&++claims===1,release:()=>{claims--},contact:()=>!floor,
   clear:(a,b)=>!floor&&view.field.visible&&(!blocker.visible||Math.max(a,b)*1200<610)}
  return view.motion.start(grant)
 }
 function state(){
  const world=(z:number)=>parent.localToWorld(new Vector3(.017,.033,z)).toArray()
  return {fraction,claims,revision:view.revision(),size:service.openings.size(),
   visible:view.field.visible,pane:pane.visible,coverage:service.sample(id,{from:world(-1),to:world(1)})}
 }
 async function act(action:string,value=0){
  const m=view.motion
  switch(action){
   case 'request':return request()
   case 'cancel':m.withdraw();break
   case 'contact':return m.contact(grant)
   case 'half':return m.move(grant,.5,'half')
   case 'close':return m.move(grant,1,'close')
   case 'obstruct':blocker.visible=true;break
   case 'clear':blocker.visible=false;break
   case 'reload':service.openings.release(id);await load();break
   case 'break':view.damage('rail',0);break
   case 'repair':await load();break
   case 'fault':try{await load(true);return false}catch(e){if(String(e)!=='Error: Refresh fault')throw e}break
   case 'floor':floor=true;break
   case 'pane':floor=false;pane.visible=false;view.weather(false,false);break
   case 'rain':view.weather(false,true,1);break
   case 'light':lamp.intensity=value;break
   case 'force':
    if(!request())return false
    if(!m.contact(grant)||!m.move(grant,value,'sample-'+ ++serial))throw Error('Pose refused')
    m.withdraw();break
  }
  return state()
 }
 return {detail,visible:(show:boolean)=>{view.root.visible=show},prepare,reset,state,act,async stage(k:Treatment){kind=k;fraction=0;await load();return state()}}
}
