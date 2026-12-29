// A disposable outdoor placement. Its inventory, damage producer and input
// edge stream are deliberately isolated from city saves and live permissions.
import {PerspectiveCamera,Matrix4,Vector3,Box3,Ray} from 'three'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {furniture,type Definition} from '../furniture-asset-contract/index.ts'
import {createResolver} from '../interaction-arbitration/index.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {TraversalService} from '../traversal-markup/service.ts'
import {connect,socket} from './input.ts'
import {station,type Site,type Notice} from './station.ts'
import {pose} from './layout.ts'
import {item} from './catalogue.ts'

export type Setup={point:string,resident?:boolean,open?:number,target?:number,grams?:number,lit?:boolean,wind?:number,clearance?:number,pan?:boolean}
export function trial(definition:Definition,options:Setup){
 const controller=new AbortController(),damage=new DamageModel(),inventory=createInventory(),api=furniture(controller.signal,{damage,inventory})
 const actor=options.resident?'resident':'player',k=options.point,model=definition.asset.model.split('-')[0]
 const point=definition.data.points.find(p=>p.id===k)
 const trace:Notice[]=[]
 let glass:Box3|undefined,returns:Box3[]=[],limit=1,hands=2
 const site:Site={definition,now:0,placement:{provider:item,key:'sample',owner:'host',revision:1,permitted:['player','resident'],
   place:{city:'Waterloo',room:'outside',level:0,xyz:[0,0,0],q:[0,0,0,1],anchor:'floor',support:'floor'}},
   room:()=>({instance:'sample',required:[],connected:true,route:()=>true,support:{id:'floor',pose:pose(),ancestors:[],gap:([,y])=>y},obstacles:[]}),
   proof:(_,key,phase,fraction)=>{
     const {aim,stance}=socket(site,key,fraction),distance=Math.hypot(stance.x-feet.x,stance.z-feet.z)
     const origin=feet.clone().setY(1.35),ray=new Ray(origin,aim.clone().sub(origin).normalize())
     const hit=glass&&ray.intersectBox(glass,new Vector3())
     const blocked=hit&&hit.distanceTo(origin)<aim.distanceTo(origin)
     const noExit=returns.length>0&&marks.every(p=>returns.some(box=>box.containsPoint(p)))
     return {profile:definition.data.points.find(p=>p.id===key)?.profiles[0]??'adult',minute:1023,level:feet.y===0,
       stance:distance<.001,reach:Math.hypot(aim.x-feet.x,aim.z-feet.z)<=1.77,clear:!blocked&&!(phase==='exit'&&noExit),
       hands,distance,gap:0,penetration:0,angle:0}
   },weather:()=>({speed:options.wind??0,snow:false}),dismount:()=>true,sweep:(_,to)=>to<=limit,
   initial:{fraction:options.open??0,target:options.target??(options.open===1?0:1)},
   bay:{approved:true,levelPad:true,noncombustible:true,openSky:true,sheltered:true,privateFallback:false,combustible:options.clearance??3,
     openings:3,authorised:true,covered:false}}
 const {stance:feet,aim:target}=socket(site,k,site.initial!.fraction)
 const marks=[feet,...['west','east'].flatMap(side=>{
   const s=definition.asset.sockets.find(s=>s.id===point?.targets[side])
   return s?[new Vector3(...s.center)]:[]
 })].map(p=>p.clone().setY(.15))
 const physics=new PhysicsService(),traversal=new TraversalService(physics)
 const unit=station(api,site,traversal),activity=createActivity(),resolver=createResolver(activity)
 activity.register('life',{sit:0,stand:0,use:1})
 const input=connect(unit,site,resolver,activity,'player')
 unit.subscribe(e=>trace.push(e))
 if(options.grams!==undefined&&!unit.burner.supply({serial:'issued',container:'tank',kind:model==='kettle'?'charcoal':'gas',grams:options.grams,litEvent:options.lit?'event':undefined}))throw Error('Fuel refused')
 if(options.pan){
   if(!unit.burner.toggle('knob-0',1)||!unit.burner.place({slot:k,id:'portion',owner:actor,grams:450}))throw Error('Pan refused')
 }
 function aim(touch=false){
   const s=unit.state(),{aim}=socket(site,k,s.fraction)
   const camera=new PerspectiveCamera(55,1060/648,.01,200),axis=feet.clone().sub(aim);axis.y=0;axis.normalize()
   camera.position.copy(feet).addScaledVector(axis,4.5);camera.position.y=2.9;camera.lookAt(aim);camera.updateMatrixWorld()
   resolver.present({serial:s.now+1,time:s.now,actor:'player',item:'empty',revision:1,feet,lens:camera.position,ray:camera.getWorldDirection(new Vector3()),
     matrix:new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(),yaw:Math.atan2(axis.x,axis.z),fov:55,width:1060,height:648,
     device:touch?'finger':'keyboard',clear:()=>!glass})
   return resolver.current().interact?.key
 }
 function key(code:string,down=true,repeat=false){
   if(code==='Space'||code==='KeyW'){if(down&&!repeat)return options.resident?unit.cancel(actor):input.leave();return}
   if(code==='resident')return unit.request('resident',k)
   const winner=aim(code==='touch')
   if(code==='touch')resolver.tap(0,0,'finger','touch')?.(0,0)
   else resolver.input({slot:'interact',device:'keyboard',control:'KeyE',down,repeat})
   return winner
 }
 const producer='furniture-asset-contract'
 function damagePart(repair:boolean){
   const target=unit.keys[point?.required.find(p=>p.startsWith('leg')||p.startsWith('foot'))??'frame']
   function terms(){const serial=damage.next(producer);return {serial,actor:'player',producer,target,revision:damage.readPart(target)!.revision,
     incident:'maintenance',authorizedBy:unit.id,job:'replace',receipt:'work'+serial}}
   if(repair){
     damage.beginRepair(terms());damage.advanceRepair({...terms(),phase:'working'})
     damage.finishRepair({...terms(),amount:100,replacement:true,clear:true})
   }else damage.applyBatch([{target,revision:damage.readPart(target)!.revision,actor:'player',producer,serial:damage.next(producer),
     event:'loss',incident:'impact',point:[0,0,0],normal:[0,1,0],zone:'torso',time:unit.state().now,cause:'explicit',dose:200}])
   if(unit.state().grade!==(repair?100:0))throw Error('Condition not applied')
 }
 return {unit,site,trace,actor,feet,aim,key,advanceTo:unit.advance,
   obstacle(kind:string,on:boolean){
     if(kind==='glass')glass=on?new Box3().setFromCenterAndSize(feet.clone().lerp(target,.5).setY(1),k==='seat-3'?new Vector3(.01,2,1):new Vector3(1,2,.01)):undefined
     if(kind==='returns')returns=on?marks.map(p=>new Box3().setFromCenterAndSize(p,new Vector3(.3,.3,.3))):[]
     if(kind==='stop')limit=on?.5:1
   },
   force(kind:string){if(kind==='break'||kind==='repair')damagePart(kind==='repair');if(kind==='tip')unit.burner.tip();if(kind==='loss')unit.burner.loss();if(kind==='busy')hands=0},
   read:()=>({...unit.state(),trace:[...trace],activity:activity.read().body}),
   dispose(){input.dispose();resolver.dispose();activity.dispose();unit.dispose();traversal.stop();physics.dispose();controller.abort()}}
}
