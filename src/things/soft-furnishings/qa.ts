import {Group,Mesh,Quaternion,Vector3,type Object3D} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import {berth,type Fold} from './hosts.ts'
import {origin,bedding,type Model,type SoftFurnishings,type Request} from './index.ts'
type Ticket=Awaited<ReturnType<SoftFurnishings['stage']>>
// RSH Games room's BOARD finish is 10 mm above the walking plane
// (west-jerome-residence.ts, games). Fixtures retain the original kit origin.
export const gamesFinish=.010
export function laboratory(ctx:Context,service:SoftFurnishings){
 const group=new Group(),tickets:Ticket[]=[],controls:ReturnType<typeof berth>[]=[]
 let kit:Object3D|undefined,host:Group|undefined
 let folds:Fold[]=[],trial='',tidy=1
 function reset(){
  tickets.splice(0).forEach(service.release)
  controls.length=0
  group.removeFromParent()
  if(kit)kit.visible=true
  kit=undefined
  host?.traverse(m=>{if(m instanceof Mesh){m.geometry.dispose();for(const a of [m.material].flat())a.dispose()}})
  host?.removeFromParent();host=undefined
 }
 async function stage(name:string,t=1,reload=false){
  reset()
  trial=name;tidy=t
  const sofa=['folded','cushion-500'].includes(name)
  const x=sofa?-379.306347:-378.984596,z=sofa?80.721633:81.077829
  kit=ctx.scene.children.find(o=>Math.abs(o.position.x-x)<.001&&Math.abs(o.position.z-z)<.001&&o.getObjectByName('frame'))
  if(!kit)throw Error('Kit not staged')
  group.position.copy(kit.position);group.rotation.copy(kit.rotation)
  const support=sofa?'shelf':name==='drape'?'rail':name
  host=(await new GLTFLoader().loadAsync('/assets/things/soft-furnishings/'+support+'.glb')).scene
  host.position.x=sofa?1.45:name==='drape'?1.4:0
  group.add(host)
  if(!sofa&&name!=='drape')kit.visible=false
  async function add(model:Model,id:string,centre:Request['pose']['center'],angle:number,pattern:number,
   base:string,exposure:Fold=0,offset=0){
   const q=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),angle)
   const p=service.plan({id,model,city:'Waterloo',building:'RSH',unit:'test',level:1,room:'R',slot:id,
    beneficiary:'fixture',date:'2026-12-25',confidence:'test',pattern,wear:'used',phase:[offset,0],
    pose:{center:centre,rotation:q.toArray()},exposure},{
    parent:group,consent:()=>true,capacity:5000,approved:()=>true,extrema:[],rail:{radius:20,endsClear:true},
    room:{instance:'fixture-'+id,support:{pose:origin,id:base,ancestors:[],gap:v=>v[1]-(base==='floor'?gamesFinish:centre[1])},connected:true,required:[],obstacles:[],route:()=>true}})
   if(!p)throw Error('Unsupported '+model)
   const ticket=await service.stage(p,ctx.signal)
   service.publish(ticket);tickets.push(ticket)
   return ticket
  }
  if(sofa){
   await add('rug-1168','rug',[0,gamesFinish,2],Math.PI/2,81,'floor')
   await add(name as Model,'shelf',[1.45,.65,0],0,name==='folded'?66:57,'shelf')
  }else if(name==='drape'){
   await add('drape','rail',[1.4,.9,0],Math.PI/2,18,'rail')
  }else{
   const single=name==='single',tag=single?'914-1981':'1350-1890',sheet='sheet-'+tag as Model
   const plan=bedding(sheet,t)
   await add(sheet,'sheet',[0,.461,0],Math.PI/2,192,'mattress')
   if(!reload)folds=plan.panels.map(p=>p.exposed as Fold)
   for(const [i,p] of plan.panels.entries()){
    const piece=await add('panel-'+tag as Model,'side-'+i,[.19,.461,-p.centre/1000],Math.PI/2,3,'mattress',folds[i],i*p.width)
    controls.push(berth({berth:j=>folds[j],surface:()=>({surface:461,ceiling:2600,stacked:false,ladder:false,
     transfer:true,gap:0,slip:0,penetration:0,hand:0,clear:true}),setFold(j,e){folds[j]=e;return true}},i,
     (e,h)=>{piece.fold(e);piece.root.position.y=.461+h/1000}))
   }
  }
  ctx.scene.add(group)
  return sample()
 }
 function sample(){return {trial,folds:[...folds],states:controls.map(c=>c.state()),stats:service.stats(),
  records:tickets.map(t=>t.record),cost:tickets.map(t=>t.cost)}}
 async function fault(){
  const current=tickets.at(-1)!
  let resume!:()=>void,bound!:()=>void
  const stall=new Promise<void>(r=>resume=r),ready=new Promise<void>(r=>bound=r)
  const ctrl=new AbortController()
  const pending=service.stage({...current.p,context:{...current.p.context,afterBinding(){bound();return stall}}},ctrl.signal)
   .then(()=>false,e=>e.name==='AbortError')
  await ready
  ctrl.abort()
  await stage(trial,tidy,true)
  resume()
  return {aborted:await pending,...sample()}
 }
 return {reset,stage,sample,fault,observe:sample,dispose:reset,ready:async()=>{},
  prepare:(p:unknown)=>stage((p as {name:string}).name),
  target:():[number,number,number]=>group.position.toArray(),reload:()=>stage(trial,tidy,true),
  receipt:(side:number,action:string,crest=0)=>controls[side].sample(action,action+'-'+side,{crest,cloth:crest+(action==='rest'?0:5)}),
  force:(index:number)=>tickets.at(-1)!.set(index),pose:()=>group.matrixWorld.toArray(),cost:()=>sample().cost,
  drained:()=>service.stats().pending===0}
}
