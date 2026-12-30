import {createStore} from '../save-state/store.ts'
import type {Thing} from '../feature-modules/index.ts'
import {accepts,type Saved,type Water} from './aftermath.ts'
import {accepts as damageAccepts,DamageModel} from '../damage-model/model.ts'
import {bands,type Profile} from '../damage-model/parts.ts'
import type {Contact} from '../damage-model/body.ts'
import {PhysicsService,type Definition,type Event,type Part,type Vec,type State} from '../physics-and-ragdoll/service.ts'
import {BreakageService,type Allocation,type Binding,type Recipe} from './service.ts'

const part=(half:Vec):Part=>({id:'stock',shape:{kind:'box',half}})
const block=part([.6,.1,.25])
const key='field/timber'
export type Options={residue?:boolean,failSwap?:boolean,profile?:Profile,cube?:boolean,miss?:boolean,offset?:number}
export type Command={action?:string,water?:Water,tick:number,dose?:number,replay?:boolean,remove?:boolean,threshold?:'speed'|'spin'}
export function recipe():Recipe{
 return {key,generation:1,source:'field/1',mass:2,material:'hard',entries:bands.map((stage,i)=>({
  stage,finish:(5-i)/5,parts:i===4?[]:[block],anchors:i===4?[]:['base'],effects:[],sockets:[],
  openings:i===4?['bay']:[],retained:i===4?0:2,
  released:i===4?[{id:'board',mass:2,parts:[block],offset:[0,0,0],cut:'TableTimber'}]:[]
 }))}
}
export function field(options:Options={},draw?:(name:string,s:State|null,finish:number)=>void){
 const physics=new PhysicsService()
 let damage=new DamageModel(),service=new BreakageService(physics,damage)
 let water:Water={source:'drain',mm:0,flow:'runoff',connected:true}
 let denied=false,clear=false,fail=options.failSwap,token='',mass=0,charges=0,epoch=0,stale=0
 let old:{id:string,revision:number}[]=[]
 const backend=new Map<string,string>(),id='breakage-and-debris'
 const store=createStore([{id,version:1,accepts,setup:()=>({})},{id:'damage-model',version:1,accepts:damageAccepts,setup:()=>({})}] satisfies Thing[],()=>({
  getItem:k=>backend.get(k)??null,setItem(k,v){if(denied&&k.endsWith(id))throw Error('denied');backend.set(k,v)}
 }))
 function checkpoint(){
  store.write('damage-model',{version:1,data:damage.save()})
  store.write(id,{version:1,data:service.save()})
 }
 const events:unknown[]=[],commands:Command[]=[]
 let original:Contact|undefined,allocation:Allocation|undefined,impact:Event|undefined,finish=1
 function add(d:Omit<Definition,'owner'>){
  const result=physics.registerBody({owner:'field',...d})
  if(!result.ok)throw Error(result.reason)
  return result.handle
 }
 physics.surface('hard','hard',{restitution:0,friction:.6})
 physics.surface('wall','hard',{restitution:0,friction:0})
 const plate=add({id:'plate',position:[0,.35,-5.75],parts:[part([5,.05,5])],mode:'static'})
 const makeAnchor=()=>add({id:'anchor',position:[1.2,1.48,-4],parts:[block],mode:'static'})
 let anchor=makeAnchor()
 const cube=options.cube?add({id:'cube',position:[options.miss?2.2:1.2,1.48,-2.5],mass:60,gravity:false,
  parts:[part([.1,.1,.1])],velocity:[0,0,-23],material:'wall'}):undefined
 let masked=false
 const binding:Binding={handle:anchor,mask(v){masked=v},project(e){finish=e.finish},allocation:()=>allocation,
  restore(){return anchor=makeAnchor()},beforeReplace(){if(fail){fail=false;throw Error('injected exchange failure')}},
  draw(_,state){draw?.('board',state,1)},remove(){draw?.('board',null,1)}}
 function install(){
  epoch++
  damage.bindOwner('field')
  damage.registerPart({key,source:'field/1',owner:'field',kind:'fixture',profile:options.profile??'wood',removable:true},{clear:()=>clear})
  binding.handle=anchor
  const r=recipe()
  if(options.residue)r.residue=[{kind:'dust',offset:[0,0,-.6]},{kind:'glass',offset:[0,0,.6]}]
  service.bindExposure(()=>[water])
  service.register(r,binding)
  service.on('*',event=>events.push(event))
 }
 install()
 function suspend(){
  epoch++;service.dispose();damage.stop()
  if(physics.read(anchor))physics.remove(anchor)
 }
 function resume(generation=epoch){
  if(generation!==epoch)return false
  const d=store.read('damage-model')?.data
  if(!damageAccepts(d))throw Error('invalid damage')
  damage=new DamageModel(d)
  service=new BreakageService(physics,damage,store.read(id)?.data as Saved)
  anchor=makeAnchor();install()
  return true
 }
 function reload(){checkpoint();suspend();resume()}
 function work(action:string){
  const view=service.read(key)!,piece=view.pieces[0]!
  if(action==='reserve'){
   token=service.reserve(piece.id,'worker',view.revision)!
   old=view.residue.map(({id,revision})=>({id,revision}))
  }else if(action==='cancel')service.cancel(token)
  else if(action==='transfer'||action==='repeat'){
   const result=service.transfer(token,'inventory/1')
   if(action==='transfer')mass+=result.mass??0
   events.push({kind:'inventory',result})
  }else if(['glass','sweep','old'].includes(action)){
   if(action==='glass'&&!old.length)old=view.residue.filter(p=>p.kind==='glass').map(({id,revision})=>({id,revision}))
   const result=service.clear(action,action==='sweep'?[{id:piece.id,revision:view.revision}]:old,'field')
   events.push({kind:'work',result})
  }else if(action==='reload')reload()
  else if(action==='deny'||action==='retry'||action==='conflict'){
   denied=action==='deny'
   if(action==='conflict')backend.set('waterloo.thing.1.'+id,'concurrent')
   checkpoint()
  }else if(action==='restart'){
   checkpoint();const request=epoch
   suspend();suspend();resume()
   if(resume(request))stale++
  }else{
   clear=action==='finish'
   const serial=damage.next('field'),q={producer:'field',incident:'work',actor:'crew',target:key,revision:view.revision,
    authorizedBy:'field',serial,receipt:'work/'+serial,job:'replace'}
   const result=action==='book'?damage.beginRepair(q):action==='working'?damage.advanceRepair({...q,phase:'working'}):
    damage.finishRepair({...q,amount:1,replacement:true,clear:true})
   if(clear&&result.status==='accepted')charges++
   events.push({kind:action,result})
  }
 }
 physics.on('impact',e=>{
  if(cube&&[e.a,e.b].includes(cube)&&[e.a,e.b].includes(anchor))impact=e
 })
 function hit(command:Command,e?:Event){
  const serial=damage.next('field'),event='hit/'+serial
  const contact:Contact={target:key,actor:'striker',producer:'field',serial,event,incident:event,
   revision:damage.readPart(key)!.revision,cause:e?'impact':'tool',zone:'torso',time:(e?.time??physics.tick/120)*1000,
   point:e?.point??[1.2,1.48,-3.75],normal:[0,0,-1],...(e?{impact:{mass:60,speed:e.closing!,down:false,episode:e.episode}}:{dose:command.dose})}
  if(e){
   const impulse=e.impulse!
   allocation={reaction:[0,0,-impulse],fraction:4/impulse,point:[1.2+(options.offset??0),1.48,-3.75],
    work:e.energy??0,episode:e.episode!}
   events.push({kind:'strike',event:e})
  }
  if(!command.replay)original=contact
  const receipt=damage.applyBatch([original!])
  if(receipt.status==='rejected')throw Error(receipt.reason)
  events.push({kind:'receipt',id:receipt.id,dose:receipt.results[0]?.dose})
 }
 function dispatch(){
  while(commands[0]?.tick===physics.tick){
   const c=commands.shift()!
   if(c.water){water=c.water;service.exposure()}
   else if(c.action)work(c.action)
   else if(c.remove)physics.remove(plate)
   else if(c.threshold){
    const body=physics.states().find(s=>s.owner==='breakage-and-debris')!
    const handle=physics.ray([1.2,1.2,-4],[1.2,.4,-4])[0].body
    const spin=c.threshold==='spin'
    const amount=spin?.05*body.inertia[4]/.2:.03*body.mass
    const point=[...body.position] as Vec
    if(spin)point[0]+=.2
    physics.impulseAt(handle,point,[0,0,-amount])
    if(spin)physics.impulseAt(handle,body.position,[0,0,amount])
   }else hit(c)
  }
 }
 function present(){
  draw?.('plate',physics.read(plate),1)
  draw?.('anchor',masked?null:physics.read(anchor),finish)
  draw?.('cube',cube?physics.read(cube):null,1)
  service.present()
 }
 function snapshot(){
  return {mass,charges,stale,storage:store.status(id),protected:backend.get('waterloo.thing.1.'+id)==='concurrent',
   tick:physics.tick,cp:damage.readPart(key)!.cp,finish,...service.read(key)!,
   cube:cube&&physics.read(cube),plate:physics.read(plate),
   ray:physics.ray([1.2,1.48,-2.5],[1.2,1.48,-6],{ignore:masked?[anchor]:[]}).map(h=>[h.body.id,h.point[2]])}
 }
 function advance(tick:number){
  if(!Number.isSafeInteger(tick)||tick<physics.tick)throw Error('invalid deadline')
  dispatch()
  while(physics.tick<tick)physics.advance(Math.min(2,tick-physics.tick)/120,()=>{
   if(impact){
    const e=impact;impact=undefined
    if(options.offset&&cube)physics.remove(cube)
    hit({tick:physics.tick},e)
   }
   dispatch()
  })
  present()
  return snapshot()
 }
 return {work,reload,exposure(w:Water){water=w;return service.exposure()},
  async stream(){
   checkpoint();suspend();const request=epoch
   await new Promise(resolve=>setTimeout(resolve,1000))
   if(resume(request)){resume(request);present()}
  },advance,snapshot,present,trace:()=>structuredClone(events),
  schedule(c:Command){
   if(!Number.isSafeInteger(c.tick)||c.tick<physics.tick)throw Error('invalid step')
   commands.push({...c});commands.sort((a,b)=>a.tick-b.tick)
  },
  fault(kind:'missing'|'duplicate'){
   const candidate=recipe()
   if(kind==='missing')candidate.entries.pop()
   const test=new BreakageService(physics,damage)
   try{
    if(kind==='duplicate')test.register(candidate,binding)
    test.register(candidate,binding)
    return false
   }catch(error){return String(error)}finally{test.dispose()}
  },
  dispose(){suspend();physics.dispose()}}
}
