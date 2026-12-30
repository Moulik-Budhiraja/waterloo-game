import * as T from 'three'
import type {Context} from '../feature-modules/index.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {cabinet,supply,empty} from './storage.ts'
import {display} from './display.ts'
import {station,type Conditions} from './index.ts'
import type {prepare} from './thing.ts'
import type {Assignment,plan} from './supply.ts'
import {compare,stress} from './verification.ts'
import {smooth} from '../furniture-interactions/motion.ts'
import {createRest,planRest} from '../sitting-leaning-lying-poses/index.ts'
import type {Person} from '../../people.ts'
type Ticket=Awaited<ReturnType<typeof prepare>>
type Service={prepare:(key:string,signal:AbortSignal)=>Promise<Ticket>,release:(t:Ticket)=>void,audit:()=>object,stats:()=>object,
 plan:(rows:readonly Assignment[],signal:AbortSignal)=>ReturnType<typeof plan>}

export function stage(ctx:Context,service:Service){
 const {frame,...main}=instance(ctx,service)
 let auto:ReturnType<typeof instance>|undefined
 async function pair(key:string,wear:'clean'|'worn'){
   auto??=instance(ctx,service)
   async function setup(scene:typeof main){
     const result=await scene.fixture(key,wear==='clean'?1:0)
     scene.wear(wear);scene.advanceTo(100)
     if(key==='mirror'){
       if(!scene.request('P','left'))throw Error('Mirror trial refused')
       scene.advanceTo(750)
     }
     return result
   }
   const result=await setup(main)
   await setup(auto)
   return result
 }
 function stopPair(){auto?.dispose();auto=undefined}
 function reset(){stopPair();main.dispose()}
 function fixture(...args:Parameters<typeof main.fixture>){stopPair();return main.fixture(...args)}
 return {...main,fixture,prepare:fixture,pair,reset,dispose:reset,
   plan:(rows:Assignment[])=>service.plan(rows,ctx.signal),compare(view:string,capture=false){
   if(!auto)throw Error('Prepare comparison pair first')
   const renderer=(window as unknown as {walk:{renderer:T.WebGLRenderer}}).walk.renderer
   return compare(renderer,frame(),auto.frame(),view,capture)
 }}
}
function instance(ctx:Context,service:Service){
 let ticket:Ticket|undefined,api:ReturnType<typeof furniture>|undefined,bed:ReturnType<typeof station>|undefined
 let scene:T.Scene,rest=createRest(),conditions:Conditions={},base:Float32Array,controller=new AbortController()
 const people=new Map<string,Person>(),samples=new Map<string,unknown>()
 let drawn=-1
 const bearings=new Map<string,T.Vector3>()
 const markers:{time:number,type:string,token:string}[]=[]
 let store:ReturnType<typeof cabinet>|undefined,visual:Awaited<ReturnType<typeof display>>|undefined
 let inv=createInventory(),damage=new DamageModel(),saved=empty()
 const clock=()=>store?.inspect().time??bed!.now()
 function breakPart(part:string){
   const target=(store?.handle??bed!.binding).keys[part],producer='furniture-asset-contract',serial=damage.next(producer)
   return damage.applyBatch([{target,actor:'P',producer,serial,event:'damage'+serial,incident:'test',revision:damage.readPart(target)!.revision,
      point:[0,.2,0],normal:[1,0,0],zone:'torso',time:clock(),cause:'explicit',dose:100}])
 }
 async function reload(){
   const key=ticket!.b.key
   return fixture(key,1,!!store,false,{inventory:inv.save(),damage:damage.save(),state:structuredClone(saved)})
 }
 function reset(){

   for(const [key,p] of people){
     rest.endRest(key,'dispose',clock());p.releaseRig();p.group.removeFromParent()
     p.material.dispose()
   }
   drawn=-1;bearings.clear();people.clear();samples.clear();rest=createRest();markers.length=0
   rest.subscribeRest(({time,type,token})=>markers.push({time,type,token}))
   visual?.dispose();visual=undefined;store?.release();store=undefined
   bed?.release();api?.clear();bed=undefined;api=undefined
   controller.abort();controller=new AbortController()
   if(ticket)service.release(ticket)
   ticket=undefined;conditions={}
   for(const o of scene?.children??[])if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}
 }
 function person(actor:string){
   const p=ctx.people.createBody(0,actor==='R2'?3:-1).identify('bedroom',actor,421)
   p.group.scale.setScalar(1);scene.add(p.group);people.set(actor,p)
   return p
 }
 function place(p:Person,x:number,y:number,z:number,heading:number){
   p.pose({x,y,z,heading,moving:0,running:0,elapsed:clock()/1000,grounded:true,phase:0,land:0,vy:0},()=>y,true,'standing')
   p.group.position.set(x,y,z);p.group.rotation.set(0,heading,0);p.group.updateMatrixWorld(true)
 }
 const linen=()=>ticket!.model.parts.get('linen') as T.Mesh
 async function fixture(key:string,tidy=1,storage=false,stock=false,restore?:{inventory:ReturnType<typeof inv.save>,damage:ReturnType<typeof damage.save>,state:typeof saved}){
   reset()
   const signal=controller.signal
   const loaded=await service.prepare(key,signal)
   if(signal.aborted){service.release(loaded);signal.throwIfAborted()}
   ticket=loaded
   inv=createInventory(restore?.inventory);damage=new DamageModel(restore?.damage);saved=restore?.state??empty()
   api=furniture(signal,{inventory:inv,damage})
   if(storage||!ticket.b.places.length){
     store=cabinet(api,inv,ticket.b,saved)
     if(stock)supply(inv,store.handle.id,'drawer2')
     const result=await display(ticket,store,signal)
     if(signal.aborted){result.dispose();signal.throwIfAborted()}
     visual=result
   }else{
     bed=station(api,ticket.b,tidy,conditions,saved)
   }
   scene=new T.Scene()
   scene.background=new T.Color(0xd6d0c4)
   scene.environment=ctx.scene.environment
   const floor=new T.Mesh(new T.BoxGeometry(16,.02,16),new T.MeshStandardMaterial({color:0x978779,roughness:.93}))
   floor.position.y=-.01;scene.add(floor,ticket.model.scene)
   const sky=new T.HemisphereLight(0xfff9ed,0xc1b4a9,1.65),sun=new T.DirectionalLight(0xfff1d9,2)
   sun.position.set(-3,5,2);scene.add(sky,sun)
   place(person('observer'),0,0,3.5,0)
   if(bed)base=new Float32Array(linen().geometry.attributes.position.array)
   const dims=new T.Box3().setFromObject(ticket.model.scene,true).getSize(new T.Vector3()).toArray()
   return {dims,size:ticket.b.size,points:(store??bed!).def.data.points,places:ticket.b.places,providers:service.audit(),cost:ticket.cost}
 }
 function request(actor:string,target:string,variant=0){
   if(store)return store.request(actor,target)
   if(!bed||!ticket)return false
   if(target==='exit'){
     if(!bed.exit(actor))return false
     rest.endRest(actor,'exit',clock());return true
   }
   const i=bed.def.data.points.findIndex(p=>p.id===target)
   if(i<0||bed.def.data.points[i].profiles[0]!=='adult'||bed.active.has(actor))return false
   const p=people.get(actor)??person(actor),body=p.body!
   const sit=target.startsWith('seat'),low=ticket.b.model==='floor'
   const support={key:target,slots:bed.def.data.points[i].spaces,revision:1,height:ticket.b.places[sit?0:i][1]/1000,
     floor:()=>0,furniture:!low,permitted:true,valid:()=>!conditions.blocked,clear:()=>true,returns:[()=>conditions.returning!==false]}
   const plan=planRest(p,support,{actor:body.id,generation:body.generation,token:actor,seed:421,profile:sit?1:14,variant})
   if(!plan.ok||!bed.request(actor,target,'adult',variant))return false
   if(!rest.startRest(plan,()=>true,clock()+300))throw Error('Rejected transfer')
   return true
 }
 function draw(){
   if(store){visual!.draw(!!store.handle.keys.glass&&damage.readPart(store.handle.keys.glass)?.cp===0);return}
   if(drawn===clock())return
   drawn=clock()
   const {b}=ticket!,s=bed!,g=linen().geometry,pos=g.attributes.position,color=g.attributes.color
   const low=b.model==='floor',now=clock(),lift=low?900:450
   const panels=new Map<number,Float32Array>()
   for(const [key,p] of people){
     if(key==='observer')continue
     const a=s.active.get(key)
     p.group.visible=!!a
     const previous=bearings.get(key)
     if(previous){p.bones.Head.position.copy(previous);bearings.delete(key)}
     if(!a){rest.sampleRest(key,now);continue}
     const pt=s.def.data.points[a.index],sit=pt.verb==='sit',side=pt.id==='lower'||pt.id==='west'||pt.id==='centre'&&b.model!=='day'?-1:1
     const [x,y]=b.places[sit?0:a.index]
     const t=now-a.start,up=y===1520
     // The couch turn crosses the shins on a prone landing. At the
     // settled edge hand the recline to Flat in mattress coordinates.
     const prone=!low&&!sit&&a.variant===2&&t>=450
     if(prone&&!markers.some(m=>m.type==='flat'&&m.token===key)){
       rest.endRest(key,'dispose',now)
       const body=p.body!
       const support={key:pt.id,slots:pt.spaces,revision:1,height:y/1000,floor:()=>y/1000,
         permitted:true,valid:()=>!conditions.blocked,clear:()=>true,returns:[()=>conditions.returning!==false]}
       const plan=planRest(p,support,{actor:body.id,generation:body.generation,token:key,seed:421,profile:14,variant:2})
       if(!plan.ok||!rest.startRest(plan,()=>true,a.start-450))throw Error('Unsupported prone transfer')
       markers.push({type:'flat',time:now,token:key})
     }
     const u=smooth(t,low?700:250)
     const z=sit?(pt.id==='seat-a'?-.45:.45):0
     const heading=sit?-Math.PI/2:low||prone?Math.PI:-Math.PI/2
     const edge=side*(b.size[0]/2000+.35)
     const end=sit?.3:x/1000+(low||prone?0:.52)
     const rise=smooth(t-lift,480)
     const ground=up?1.059:0
     const origin=sit?0:prone?y/1000:ground+rise*(y/1000-ground-(low?0:.152))
     place(p,edge+(end-edge)*u,origin,z,heading)
     p.footShade.visible=false;p.shadow.forEach(q=>q.visible=false)
     if(t>=0)samples.set(key,rest.sampleRest(key,now))
     if(!sit&&rise>0){
       // Fit the pillow to the loaded head and gather a conservative skin
       // height field in the same local frame as the panel.
       const down=smooth(t-lift-480,660)
       const head=p.bones.Head
       if(down&&head.parent){
         bearings.set(key,head.position.clone())
         const q=head.getWorldPosition(new T.Vector3())
         q.y+=.10*down;head.position.copy(head.parent.worldToLocal(q))
       }
       const mesh=p.model.getObjectByProperty('isSkinnedMesh',true) as T.SkinnedMesh
       p.group.updateMatrixWorld(true)
       const h=new Float32Array(41*65),q=new T.Vector3()
       const width=b.insert[0]/(b.insert[0]>1000?2000:1000)
       for(let i=0;i<mesh.geometry.attributes.position.count;i++){
         mesh.getVertexPosition(i,q).applyMatrix4(mesh.matrixWorld)
         const u=Math.round(((q.x-x/1000)/width+.5)*40),v=Math.round((q.z+1)*32)
         if(u>=0&&u<=40&&v>=0&&v<=64)h[v*41+u]=Math.max(h[v*41+u],q.y-y/1000)
       }
       panels.set(a.index,h)
     }
   }
   if(b.model==='crib')return
   for(let i=0;i<pos.count;i++){
     if(!color||color.getY(i)>.24||color.getZ(i)>.19)continue
     const x=base[3*i],y=base[3*i+1],z=base[3*i+2]
     const j=b.places.findIndex(([cx,h])=>(!cx||Math.sign(cx)===Math.sign(x))&&y>=h/1000-.00001&&y<h/1000+.021)
     if(j<0)continue
     const a=[...s.active.values()].find(a=>a.index===j)
     const t=a?(a.exit===undefined?now-a.start:lift+1140-(now-a.exit)):-1
     const arc=smooth(t-lift,480),down=smooth(t-lift-480,660)
     const length=b.insert[2]/1000-(b.model==='child'?.3:.38)
     const f=(b.insert[2]/2000-z)/length
     const exposed=((a?.exit!==undefined?600:s.folds[j])/1000*(1-smooth(t,250))+.6*smooth(t,250))*(1-arc)
     const ridge=exposed*.15*Math.sin(2*Math.PI*f)**2
     const dx=Math.abs(x-b.places[j][0]/1000)
     const half=b.insert[0]/(b.insert[0]>1000?4000:2000)
     const envelope=1-smooth(dx-.18,half-.18)
     const zz=z+exposed*f+arc*((.84-.56*down)*f-.32*(1-f))
     let height=arc*(.46-.25*down)*envelope
     const field=panels.get(j)
     if(field){
       const width=b.insert[0]/(b.insert[0]>1000?2000:1000)
       const u=Math.round(((x-b.places[j][0]/1000)/width+.5)*40),v=Math.round((zz+1)*32)
       for(let r=Math.max(0,v-3);r<=Math.min(64,v+3);r++)
         for(let k=Math.max(0,u-4);k<=Math.min(40,u+4);k++)
           height=Math.max(height,field[r*41+k]+.005)
       if(dx>half-.001&&half>.43)height=.004
     }
     pos.setXYZ(i,x,y+ridge+height,zz)
   }
   pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
 }
 function inspect(){if(store)return store.inspect();return {...bed!.inspect(),markers,samples:Object.fromEntries(samples)}}
 function capture(view:string){
   draw()
   const c=new T.PerspectiveCamera(view==='normal'?68:55,16/9,.02,60)
   if(view==='eye'){c.position.set(-.55,1.45,2.2);c.lookAt(-.20,1.1,.30)}
   else if(view==='drawer'){c.position.set(.79,1.21,1.32);c.lookAt(0,.58,.26)}
   else if(view==='normal'){c.position.set(.46,2.27,6.1);c.rotation.x=-.25}
   else if(view==='wide'){c.position.set(3,2.4,4);c.lookAt(0,.75,0)}
   else{c.position.set(1.63,1.56,1.86);c.lookAt(0,.47,0)}
   const renderer=(window as unknown as {walk:{renderer:T.WebGLRenderer}}).walk.renderer
   renderer.render(scene,c)
   return {image:renderer.domElement.toDataURL('image/jpeg',.94),eye:c.position.toArray(),cost:{...renderer.info.render}}
 }
 const renderer=()=>(window as unknown as {walk:{renderer:T.WebGLRenderer}}).walk.renderer
 async function loadTest(view:string,fraction:number){
   const loaded:Ticket[]=[]
   try{
     for(const key of ['bunk','mirror','stand'])loaded.push(await service.prepare(key,controller.signal))
     return stress(renderer(),scene,loaded,view,fraction)
   }finally{loaded.reverse().forEach(service.release)}
 }
 async function withheld(){
   const prior=ticket,abort=new AbortController(),pending=service.prepare('bunk',abort.signal)
   abort.abort()
   try{service.release(await pending);throw Error('Published revoked detail')}
   catch(e){if(!(e instanceof DOMException&&e.name==='AbortError'))throw e}
   return {intact:ticket===prior&&prior?.model.scene.parent===scene,stats:service.stats()}
 }
 return {audit:service.audit,stress:loadTest,withheld,frame:()=>{draw();return {scene,ticket:ticket!}},
   wear:(value:'clean'|'worn')=>ticket!.wear(value),stats:service.stats,reset,fixture,prepare:fixture,settled:()=>!!bed||!!store,request,advanceTo:(ms:number)=>(store??bed!).advanceTo(ms),
   reload,breakPart,student:(x:number)=>place(people.get('student')??person('student'),x,0,1.8,0),
   transfer:(...a:Parameters<ReturnType<typeof cabinet>['transfer']>)=>store!.transfer(...a),
   force:(id:string,c:Conditions)=>bed!.fit(id,c),fault:(c:Conditions)=>Object.assign(store?.fault??conditions,c),
   make:(i:number,r:string)=>{drawn=-1;return bed!.make(i,r)},inspect,capture,dispose:reset}
}
