import {operations,accepts,type Saved} from './operations.ts'
import type {Owners} from '../furniture-asset-contract/index.ts'
import {blocksFold,type Load} from './use.ts'
import * as T from 'three'
import type {Context,Thing} from '../feature-modules/index.ts'
import {furniture,type Furniture} from '../furniture-asset-contract/index.ts'
import {createInventory,freeze} from '../inventory-and-ownership/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {graphics} from '../material-library/bridge.ts'
import {catalogue,design,family} from './catalogue.ts'
import {layout,type Request} from './layout.ts'
import {assemble,enclosure,contents} from './render.ts'
import {session,kneel} from './seating.ts'
import {deadline,selection,reconcile,occasional,sharedKitchen} from './coverage.ts'
import {stress} from './probe.ts'

type Library=Parameters<typeof assemble>[3]
type Ticket={id:string,request:Request,city:string,floor:number,scene:T.Object3D,permission:boolean,
 afterDecode?:()=>Promise<void>,register?:()=>boolean,now?:()=>number}
function service(api:Furniture,lib:Library,signal:AbortSignal,owners:Owners,saved:Saved={},checkpoint=()=>{}){
 let suspended=false
 function changed(id:string){publishEvent('changed',id);checkpoint()}
 const pending=new Map<string,AbortController>(),live=new Map<string,Awaited<ReturnType<typeof stage>>>()
 const timers=new Map<string,ReturnType<typeof deadline>>()
 const listeners=new Set<(event:string,id:string)=>void>()
 function publishEvent(event:string,id:string){for(const fn of listeners)try{fn(event,id)}catch{/* isolate observers */}}
 async function stage(t:Ticket,ctrl:AbortController){
  const g=layout(t.request),render=await assemble(g,t.request,api,lib,ctrl.signal)
  try{
   ctrl.signal.throwIfAborted()
   if(t.afterDecode){
    ctrl.signal.addEventListener('abort',render.dispose,{once:true})
    try{await t.afterDecode()}finally{ctrl.signal.removeEventListener('abort',render.dispose)}
   }
   ctrl.signal.throwIfAborted();signal.throwIfAborted()
   if(t.permission!==true||t.register&&!t.register())throw Error('Registration denied')
   ctrl.signal.throwIfAborted()
   const seats=session(api,g,render.defs,t.floor,t.city,t.id,saved)
   let work:ReturnType<typeof operations>
   try{work=operations(api,owners,seats,render,g,t.id,t.floor,t.city,saved,()=>changed(t.id))}catch(error){seats.dispose();throw error}
   render.root.position.y=t.floor
   t.scene.add(render.root)
   return {g,render,seats,work,city:t.city,dispose(){work.dispose();seats.dispose();render.dispose()}}
  }catch(e){render.dispose();throw e}
 }
 function release(id:string){
  timers.get(id)?.stop();timers.delete(id)
  pending.get(id)?.abort();pending.delete(id)
  const group=live.get(id)
  if(group){group.dispose();live.delete(id);publishEvent('removed',id)}
 }
 return {selection,reconcile,occasional,sharedKitchen,pause(value:boolean){suspended=value;for(const timer of timers.values())timer.pause(value)},
  tick(){for(const timer of timers.values())timer.tick()},save:()=>structuredClone(saved),catalogue:(filter:{era?:string,name?:string}={})=>freeze(catalogue.filter(m=>(!filter.era||m.era===filter.era)&&(!filter.name||m.name===filter.name)).sort((a,b)=>a.model.localeCompare(b.model))),
  candidate:(r:Request)=>freeze(layout(r)),preview:(_:string,r:Request)=>freeze(layout(r)),
  async publish(t:Ticket){
   if(live.has(t.id)||pending.has(t.id))throw Error('Duplicate group')
   const ctrl=new AbortController()
   signal.throwIfAborted()
   pending.set(t.id,ctrl)
   const timer=deadline(ctrl,t.now);timer.pause(suspended);timers.set(t.id,timer)
   const stop=()=>ctrl.abort()
   signal.addEventListener('abort',stop,{once:true})
   try{
    const cancelled=new Promise<never>((_,reject)=>ctrl.signal.addEventListener('abort',()=>reject(ctrl.signal.reason),{once:true}))
    const result=await Promise.race([stage(t,ctrl),cancelled])
    if(ctrl.signal.aborted||signal.aborted){result.dispose();throw Error('Cancelled')}
    live.set(t.id,result);publishEvent('ready',t.id);checkpoint();return result
   }catch(e){if(pending.get(t.id)===ctrl)publishEvent('failed',t.id);throw e}finally{
    timer.stop();signal.removeEventListener('abort',stop)
    if(pending.get(t.id)===ctrl){pending.delete(t.id);timers.delete(t.id)}
   }
  },release,places:(id:string)=>freeze(structuredClone(live.get(id)?.g.seats??[])),
  surface(id:string){const p=live.get(id)?.g.pieces.find(p=>design(p.name).load)
   if(p)return freeze({...p,...design(p.name,p.era),...live.get(id)?.work.pieces[live.get(id)!.g.pieces.indexOf(p)]?.inspect()})},
  on(fn:(event:string,id:string)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
  audit:(city:string)=>[...live].filter(([,g])=>g.city===city).map(([id])=>id).sort(),
  stats:()=>({groups:live.size,pending:pending.size,listeners:listeners.size,bindings:[...live.values()].reduce((n,g)=>n+g.seats.handles.size,0)}),
  dispose(){for(const k of [...pending.keys(),...live.keys()])release(k);listeners.clear()}
 }
}
function lab(ctx:Context,lib:Library){
 const renderer=graphics.get(ctx.gfx)!.renderer,scene=new T.Scene(),camera=new T.PerspectiveCamera(68,16/9,.02,100)
 const floor=3.099
 scene.background=new T.Color(0xc5d8e2)
 const sun=new T.DirectionalLight(0xfff3df,2.2)
 sun.position.set(6,9,5)
 scene.add(new T.HemisphereLight(0xfff9ef,0xb1a59c,1.5),sun)
 let owners={inventory:createInventory(),damage:new DamageModel()}
 let api=furniture(ctx.signal,owners),owner=service(api,lib,ctx.signal,owners)
 let request:Request={},pressed=false,departures=0
 const piece=(i=0)=>group!.work.pieces[i]!

 let operator:typeof ctx.avatar|undefined,miss:number|undefined
 function bar(weight:number){
  operator??=ctx.people.createBody(ctx.avatar.model,-1).identify(family,'operator')
  if(!operator.group.parent)scene.add(operator.group)
  miss=kneel(operator,floor,weight)
  return miss<=.005
 }
 let props:Awaited<ReturnType<typeof contents>>|undefined
 let room:Awaited<ReturnType<typeof enclosure>>|undefined,group:Awaited<ReturnType<typeof owner.publish>>|undefined
 let current:ReturnType<ReturnType<typeof session>['actor']>|undefined,n=0
 const bodies=new Map<string,typeof ctx.avatar>()
 function reset(){
  operator?.group.removeFromParent();miss=undefined;pressed=false;departures=0;current?.dispose();current=undefined
  if(group)owner.release('home-'+n)
  group=undefined
 }
 function pose(i=0,actor='player'){
  current?.dispose()
  if(!bodies.has(actor))bodies.set(actor,ctx.people.createBody(actor==='player'?ctx.avatar.model:ctx.people.models[0],actor==='player'?-1:0).identify(family,actor))
  const body=bodies.get(actor)!
  scene.add(body.group);body.group.visible=true
  current=group!.seats.actor(group!.g.seats[i],body,actor)
  current.draw()
  return current.inspect()
 }
 let pixels:Uint8Array|undefined
 function record(mode='wide',compare?:'full'|'auto'|'reduced'){
  const active=group?.work.pieces[0]?.inspect()
  if(props&&active){
   props.arrange(active.loads,floor+(active.surface?active.size[1]/1000:0))
   if(request.kind==='study'&&active.loads.length)for(const o of room!.scene.children)if(o.name.startsWith('computer'))o.visible=false
  }
  if(active?.joint.inverted&&operator?.group.parent)bar(active.active&&['contact','latch'].includes(active.events.at(-1)?.name??'')?1:0)
  const p=current?.p
  camera.fov=mode==='chase'?68:76
  if(mode==='wide'){camera.position.set(6.8,floor+2.7,7.5);camera.lookAt(4,floor+.88,4)}
  else if(mode==='pane'||mode==='far'){camera.position.set(mode==='pane'?13:58,floor+1.6,4);camera.lookAt(4,floor+.9,4)}
  else if(mode==='flight'||mode==='roof'){camera.position.set(4,floor+18,4);camera.up.set(0,0,-1);camera.lookAt(4,floor,4);camera.up.set(0,1,0)}
  else if(mode==='close'){camera.position.set(5.42,floor+1.31,5.66);camera.lookAt(4,floor+.57,4)}
  else if(mode==='detail'){camera.position.set(2.32,floor+1.37,5.91);camera.lookAt(3.78,floor+.76,4.47)}
  else{
   const yaw=p?.heading??0
   camera.position.set((p?.x??4)+Math.sin(yaw)*2.2,floor+1.7,(p?.z??7.5)+Math.cos(yaw)*2.2)
   camera.rotation.set(-.14,yaw,0,'YXZ')
  }
  if(operator?.group.parent&&mode==='chase'){
   camera.position.set(4.52,floor+1.49,6.35);camera.lookAt(4,floor+.26,4.28)
  }
  camera.updateProjectionMatrix()
  const roof=mode==='roof'?room!.scene.children.find(o=>o.name==='floor')?.clone():undefined
  if(roof){roof.position.y=floor+3.05;scene.add(roof)}
  const auto=renderer.autoClear,old=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(null);renderer.autoClear=true;renderer.info.reset()
   renderer.render(scene,camera)
   let delta=0,different=0
   if(compare){
    const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,bytes=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
    if(compare==='full')pixels=bytes
    else if(!pixels||pixels.length!==bytes.length)throw Error('Missing comparison frame')
    else for(let i=0;i<bytes.length;i++)if(bytes[i]!==pixels[i]){different++;delta=Math.max(delta,Math.abs(bytes[i]-pixels[i]))}
   }
   return {image:!compare||compare==='full'?renderer.domElement.toDataURL('image/jpeg',.93):undefined,delta,different,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
  }finally{roof?.removeFromParent();renderer.autoClear=auto;renderer.setRenderTarget(old)}
 }
 let gate:(()=>void)|undefined,denied=false,clock=0,staged=false
 return {reset,force:layout,pose,record,catalogue,
  levels:(level:'full'|'reduced'|'auto')=>group!.render.levels(level),
  stress:()=>stress(renderer,camera,api,lib,ctx.signal,floor),
  audit:(city:string)=>owner.audit(city),stats:()=>({...owner.stats(),staged,memory:{...renderer.info.memory}}),
  fail(value:boolean){denied=value},delay(ms:number,paused:boolean){owner.pause(paused);clock+=ms;owner.tick()},
  async pending(key:string,hold:boolean,permission=true){
   staged=false
   const result=await owner.publish({id:key,request:{single:'wood-800'},city:'Waterloo',floor,scene,permission,now:()=>clock,
    register:()=>!denied,afterDecode:async()=>{staged=true;if(hold)await new Promise<void>(resolve=>{gate=resolve})}})
   return result.work.pieces[0]!.inspect().id
  },cancel:(key:string)=>owner.release(key),resume(){gate?.();gate=undefined},
  async prepare(r:Request={},city?:string){
   reset();request=r
   props??=await contents();props.scene.visible=true;scene.add(props.scene)
   room??=await enclosure();room.update(r);scene.add(room.scene);room.scene.position.y=floor
   group=await owner.publish({id:'home-'+ ++n,request:r,permission:true,city:city??(['formal','counter'].includes(r.kind??'')?'Kitchener':'Waterloo'),floor,scene})
   const bounds=new T.Box3().setFromObject(group.render.root,true).getSize(new T.Vector3()).toArray()
   return {...group.g,bounds,fixturesUsed:['Dining','Furnishings','room layout','household permission','isolated Inventory and DamageModel']}
  },
  claim:(q:Load)=>piece().claim(q),release:(id:string)=>piece().release(id),
  invert:(v=true)=>piece().invert(v),interrupt:()=>piece().interrupt(),
  receipt:(k:string,s:number,x?:number,z?:number)=>piece().receipt(k,s,x,z),
  impact(part:string,dose:number,serial:number,index=0){
   const ok=piece(index).impact(part,dose,serial)
   if(group!.seats.lost.size&&current){current.dispose();current=undefined;departures++;group!.seats.lost.clear()}
   return ok
  },
  repair:(part:string,clear:boolean,index=0)=>piece(index).repair(part,clear),
  item:(index=0)=>({...piece(index).inspect(),departures}),
  leave(){
   const v=piece().inspect()
   if(v.holder||!('xyz' in v.place))throw Error('Not settled')
   const route=[]
   // The apron connects two copies through their open, two-metre doorways.
   for(let step=0;step<=360;step++){
    const z=7.5+step/60
    if(Math.abs(v.place.xyz[0]-4)<.35+v.size[0]/2000&&Math.abs(v.place.xyz[2]-z)<.35+v.size[2]/2000)throw Error('Exit obstructed')
    route.push([4,floor,z])
   }
   reset()
   if(room)for(const o of room.scene.children)if(/^(kitchen|cabinet|computer|counter|sofa)/.test(o.name))o.visible=false
   if(props)props.scene.visible=false
   return route
  },
  checkpoint:()=>JSON.stringify({request,n,saved:owner.save(),inventory:owners.inventory.save(),damage:owners.damage.save()}),
  durable(write:boolean){
   const bytes=this.checkpoint()
   const key=family+'/qa-checkpoint'
   if(write&&sessionStorage.getItem(key)!==bytes)sessionStorage.setItem(key,bytes)
   return sessionStorage.getItem(key)===bytes
  },
  async restore(bytes:string){
   const data=JSON.parse(bytes)
   if(!accepts(data.saved))throw Error('Invalid state')
   reset();owner.dispose();api.clear()
   owners={inventory:createInventory(data.inventory),damage:new DamageModel(data.damage)}
   api=furniture(ctx.signal,owners);owner=service(api,lib,ctx.signal,owners,data.saved)
   n=data.n-1
   return this.prepare(data.request)
  },
  compete:(id:string)=>current!.compete(id),traverse:(back=false)=>current!.traverse(back),input(key:string,down=true){
   if(current)return current.input(key,down)
   if(key==='E'){const edge=down&&!pressed;pressed=down;if(!edge||!piece().inspect().joint.inverted||!bar(1))return false
    return piece().fold()}
  },
  obstacle:(kind:string)=>current?current.obstacle(kind):piece().block(kind==='cube'?blocksFold({x:370-705/Math.SQRT2,y:45+705/Math.SQRT2,z:-370,w:10,h:10,d:10}):kind!=='open'),advance:(ms:number)=>current?current.advance(ms):piece().advance(ms),inspect:()=>current?.inspect()??owner.stats(),
  dispose(){reset();pixels=undefined;if(operator){operator.releaseRig();operator.material.dispose();operator=undefined}props?.dispose();props=undefined;room?.dispose();room=undefined;for(const b of bodies.values()){b.releaseRig();b.material.dispose()}bodies.clear()},
  stop(){this.dispose();owner.dispose();api.clear()}}
}
export default {id:'tables-and-chairs-home',scope:'world',version:1,accepts,requires:['inventory-and-ownership','damage-model','furniture-asset-contract','furniture-interactions','material-library'],
 setup(ctx){
  const api=ctx.get<Furniture>('furniture-asset-contract'),lib=ctx.get<Library>('material-library')
  ctx.get('furniture-interactions')
  const owner=service(api,lib,ctx.signal,{inventory:ctx.get<Owners['inventory']>('inventory-and-ownership'),damage:ctx.get<DamageModel>('damage-model')},accepts(ctx.saved)?structuredClone(ctx.saved):{},ctx.checkpoint)
  ctx.onCleanup(owner.dispose)
  const visibility=()=>owner.pause(document.hidden)
  visibility();document.addEventListener('visibilitychange',visibility,{signal:ctx.signal})
  if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const host=window as unknown as {walk?:{homeTablesQA?:ReturnType<typeof lab>}}
   let frame=0
   const attach=()=>{
    if(!host.walk){frame=requestAnimationFrame(attach);return}
    const qa=host.walk.homeTablesQA=lab(ctx,lib)
    ctx.onCleanup(()=>{qa.stop();if(host.walk?.homeTablesQA===qa)delete host.walk.homeTablesQA})
   }
   attach();ctx.onCleanup(()=>cancelAnimationFrame(frame))
  }
  return {service:owner,save:owner.save}
 }
} satisfies Thing
