import {action as words} from '../localized-text-system/controls.ts'
import {Matrix4,PerspectiveCamera,Vector3} from 'three'
import {createResolver,type Handle,type Offer} from '../interaction-arbitration/index.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {approach} from '../furniture-interactions/motion.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import {clearances,screened,type Block} from './index.ts'
type Station={api:Furniture,preview:(id:string,blocks:Block[])=>ReturnType<Furniture['fit']>|undefined}
type Ticket={generation:number,plan:import('./index.ts').Plan,pieces:{id:string,kind:string,def?:import('../furniture-asset-contract/index.ts').Definition,binding?:{id:string}}[],blocks:Block[]}
type Token=NonNullable<ReturnType<Furniture['reserve']>['token']>
export function operate(service:Station,t:Ticket,fit:(lift:boolean)=>boolean,sound:(name:string)=>void){
 const {api}=service,p=t.plan,lift=p.kind==='lift',piece=p.kind==='table'?t.pieces[3]:t.pieces.find(o=>o.kind===(lift?'lift':'chair'))!
 const offset=p.kind==='reception'?-.8:0,edge=p.kind==='table'?-.55:0
 let driver='',broken=false
 const id=piece.binding!.id,target=lift?'operate':'seat',low=p.mobility?800:740
 const activity=createActivity(),resolver=createResolver(activity)
 activity.register('life',{sit:0,stand:0,use:1})
 let now=0,serial=0,time=0,height=low,goal=1080,start=low,A=300,side=-1
 let powered=true,granted=true,pelvis=true,level=true,occupant='',actor='',stage='idle',running=false
 let token:Token|undefined,action:string|undefined,handle:Handle|undefined
 const events:{at:number,event:string,actor:string}[]=[]
 const emit=(event:string)=>events.push({at:now,event,actor})
 function access(){
  const f=service.preview(piece.id,t.blocks)
  if(p.visitor){
   const desk=t.pieces[0].def,x=p.visitor==='high'?-.55:1.05
   if(!desk||screened(desk,[x,1.55,1.2],[offset,.461,-.34])||screened(desk,[x,.9,1.2],[offset,.461,-.34]))return []
  }
  if(broken||driver||!f?.ok||!level||!granted||!clearances(p,t.blocks))return []
  const point=f.points[0]
  if(!point?.usable)return []
  if(lift){
   if(!powered||!p.park&&!p.mobility||(p.display??0)>10000||(p.display??0)<0||(p.slack??400)<Math.abs(goal-height))return []
   if(p.display&&t.blocks.some(([x,y,z,w,h,d])=>Math.abs(x)<276+w/2&&Math.abs(z-475)<98+d/2&&y+h/2>Math.min(goal,height)&&y-h/2<Math.max(goal,height)+459))return []
   return [1]
  }
  return point.entry.map(k=>k==='west'?-1:1).filter(s=>!t.blocks.some(([x,y,z,w,h,d])=>
   y+h/2>0&&y-h/2<1800&&Math.abs(z+345)<355+d/2&&s*x+w/2>0&&s*x-w/2<690))
 }
 const evidence=()=>({profile:'adult',minute:720,clear:access().includes(side),reach:true,stance:true,level})
 function finish(reason:string){
  if(running){running=false;sound('stop')}
  if(reason!=='finish'){
   if(action)activity.cancel(action,reason)
   handle?.report(reason==='miss'?'miss':'cancel')
   emit(reason)
  }else if(action)activity.finish(action)
  handle?.report('finish');handle=undefined;action=undefined
  if(!occupant&&token){api.release(token,reason);token=undefined}
  stage=occupant?'seated':'idle';emit('finish')
 }
 const intent=()=>occupant?'stand':lift?'use':'sit'
 function begin(who:string,h?:Handle){
  const routes=access()
  if(!routes.length||stage!=='idle'&&stage!=='seated'||occupant&&occupant!==who)return false
  side=routes[0];actor=who
  if(!occupant){
   const e=evidence(),q=api.points(id,actor,lift?'use':'sit',e).find(o=>o.id===target)
   if(q?.reason!=='ready')return false
   token=api.reserve({actor,id,producer:'office-furniture',operation:t.generation+'-'+piece.id+'-'+ ++serial,expected:q.expected,target},e).token
   if(!token)return false
  }
  action=activity.begin(intent(),{owner:'life',target:id,movement:'cancel-on-move'})
  if(!action){if(!occupant&&token)api.release(token,'busy');return false}
  handle=h;time=now;stage=occupant?'standing':lift?'press':'sitting';A=approach(0);emit('begin')
  return true
 }
 const aim=()=>new Vector3(lift?.55:offset,lift?(height-15)/1000:.461,lift?0:edge-.34)
 const feet=()=>new Vector3(lift?.55:offset+side*.69,0,edge-.35)
 function offer():Offer{
  const point=aim()
  return {id:'station',generation:t.generation,verb:intent(),revision:serial,slot:'interact',intent:intent(),context:{owner:'life',target:id},priority:90,
   ...words(occupant?'interaction.prompt.stand':lift?'interaction.prompt.adjust-desk':'interaction.prompt.sit'),kind:'office',space:{aim:point,base:new Vector3(point.x,0,point.z),reach:1.77,allowance:.79,radius:lift?.04:.317}}
 }
 resolver.register({id:'office',query:()=>[offer()],begin:h=>begin('player',h)?'pending':false})
 function input(key='E',who='player'){
  if(key==='move'||key==='jump'){
   if(stage==='sitting'||stage==='press')finish('cancel')
   else if(stage==='seated')begin(occupant)
   return
  }
  if(who==='resident'){if(!begin(who))events.push({at:now,event:'refusal',actor:who});return}
  const camera=new PerspectiveCamera(55,16/9,.01,100),lens=feet().add(new Vector3(0,1.55,-1))
  camera.position.copy(lens);camera.lookAt(aim());camera.updateMatrixWorld()
  const refresh=resolver.present
  refresh({serial,time:now,actor:who,item:'',revision:1,feet:feet(),lens,ray:aim().sub(lens).normalize(),
   matrix:new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(),yaw:Math.PI,fov:55,width:960,height:540,device:'keyboard',
   clear:()=>level&&access().length>0})
  const count=events.length
  resolver.input({slot:'interact',device:'keyboard',control:'KeyE',down:key!=='up',repeat:key==='repeat'})
  if(key==='E'&&count===events.length)events.push({at:now,event:'refusal',actor:who})
 }
 function recheck(){
  if((stage==='sitting'||stage==='press'||stage==='standing')&&!access().includes(side))finish('cancel')
  if(running&&!access().length)finish(powered?'blocked':'power')
 }
 function step(){
  const elapsed=now-time
  if((stage==='sitting'||stage==='press')&&elapsed>=A+(lift?150:250)){
   const confirmed=pelvis&&fit(lift)
   const result=api.contact(token!,{...evidence(),actor,target,confirmed})
   if(!result.ok){finish('miss');return}
   handle?.report('contact');emit('contact')
   if(lift){stage='motor';start=height;running=true;sound('click');sound('motor')}
   else{
    occupant=actor;stage='settling';sound('seat');emit('occupied')
    handle?.report('commit');activity.commit(action!,{seat:id});emit('commit')
   }
  }
  if(stage==='settling'&&elapsed>=A+450)finish('finish')
  if(stage==='standing'){
   if(elapsed===150)emit('unload')
   if(elapsed>=350){
    api.release(token!,'exit');token=undefined;occupant='';emit('vacated')
    handle?.report('commit');activity.commit(action!,{seat:null});emit('commit');finish('finish')
   }
  }
  if(running){
   if(elapsed>=A+300&&action){
    emit('withdraw');activity.commit(action,{finish:true});action=undefined
   }
   const travel=Math.min(Math.abs(goal-start),(elapsed-A-150)*.04)
   height=start+Math.sign(goal-start)*travel
   if(height===goal){goal=goal===low?1080:low;handle?.report('commit');emit('commit');finish('finish')}
  }
 }
 function advanceTo(ms:number){
  if(!Number.isSafeInteger(ms)||ms<now)throw Error('invalid clock')
  while(now<ms){
   const stops=[150,350,A+150,A+250,A+300,A+450,A+150+Math.round(Math.abs(goal-start)/.04)]
   now=Math.min(ms,now+10,...stops.map(v=>v+time).filter(v=>v>now))
   step()
  }
 }
 function inspect(){return {driver,broken,now,stage,elapsed:now-time,A,height,occupant,side,events:[...events],running,demand:running?120:0,access:access(),actor}}
 return {input,advanceTo,inspect,
  ride(who:string,clear:boolean,stable:boolean,stop=false){
   if(stop){
    if(!driver||driver!==who||!stable)return false
    driver='';emit('stopped');return true
   }
   if(!clear||!stable||!who||driver||broken||stage!=='seated'||!occupant||!granted)return false
   driver=who;emit('handoff');return true
  },
  invalidate(){
   if(broken)return
   broken=true;driver='';emit('invalidated')
   if(token){api.release(token,occupant?'physics':'cancel');token=undefined}
   if(occupant){occupant='';emit('vacated')}
   finish('cancel')
  },
  pose(){side=access()[0]??-1},
  obstacle(blocks:Block[]){t.blocks=blocks;recheck()},
  grant(value:boolean){granted=value;recheck()},
  force(options:{power?:boolean,pelvis?:boolean,level?:boolean}){
   powered=options.power??powered;pelvis=options.pelvis??pelvis;level=options.level??level;recheck()
  },
  dispose(){if(token)api.release(token,occupant?'exit':'cancel');if(running)sound('stop');resolver.dispose();activity.dispose()}}
}
