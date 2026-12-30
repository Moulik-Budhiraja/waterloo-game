import {Box3,Vector3} from 'three'
import {DamageModel} from '../damage-model/model.ts'
import {PhysicsService,type Definition,type Vec} from '../physics-and-ragdoll/service.ts'
import {BreakageService} from './service.ts'
import {recipe} from './field.ts'

export type Placement={key:string,level:number,family:string}
export function audit(declared:Placement[],bound:Placement[]){
 const missing:string[]=[],duplicate:string[]=[],orphan:string[]=[]
 const expected=new Map<string,Placement>(),seen=new Set<string>()
 for(const d of declared){
  if(expected.has(d.key))duplicate.push(d.key)
  expected.set(d.key,d)
 }
 for(const b of bound){
  if(seen.has(b.key))duplicate.push(b.key)
  const d=expected.get(b.key)
  if(!d||b.level!==d.level||b.family!==d.family)orphan.push(b.key)
  else seen.add(b.key)
 }
 for(const key of expected.keys())if(!seen.has(key))missing.push(key)
 return {missing,duplicate,orphan}
}
export const consumers=['building-destruction-layers','salvaging-materials','destructible-vegetation',
 'explosions-and-blasts','breakable-street-props','temporary-repair-props','vehicle-damage-and-deformation','wrecks-and-debris-cleanup']
export type Grid={grid:number,extra?:boolean,blast?:boolean,repeat?:boolean}
export function grid(options:Grid){
 const physics=new PhysicsService(),damage=new DamageModel(),service=new BreakageService(physics,damage)
 const keys:string[]=[],positions:Vec[]=[],visible=new Set<string>(),released=new Set<string>()
 let wakes=0,landings=0,peak=0,started=false,duplicate=false
 const add=(d:Omit<Definition,'owner'>)=>{
  const result=physics.registerBody({owner:'field',...d})
  if(!result.ok)throw Error(result.reason)
  return result.handle
 }
 physics.surface('hard','hard',{restitution:0,friction:.6})
 add({id:'plate',position:[0,.35,-5.75],group:'debris-support',parts:[{id:'plate',shape:{kind:'box',half:[5,.05,5]}}],mode:'static'})
 damage.bindOwner('field')
 for(let i=0;i<(options.extra?65:64);i++){
  const r=recipe(),key=r.key='grid/'+String(i).padStart(2,'0')
  const position:Vec=i===64?[4.35,1.48,-4]:[i%8-3.5,1.48,-2-Math.floor(i/8)]
  keys.push(key);positions.push(position);visible.add(key)
  const block={id:'stock',shape:{kind:'box' as const,half:[.3,.1,.25] as Vec}}
  for(const e of r.entries){
   if(e.parts.length)e.parts=[block]
   else e.released[0].parts=[block]
  }
  if(i<64)r.residue=[{kind:'dust',chip:true,offset:[0,0,-.375],radius:.1},{kind:'glass',offset:[0,0,.375],radius:.1}]
  damage.registerPart({key,source:r.source,owner:consumers[i>>3]??'field',kind:'fixture',profile:'wood',removable:true})
  service.register(r,{handle:add({id:key,position,parts:[block],mode:'static'}),crew:consumers[7],
   project(e){if(!e.parts.length)visible.delete(key)},mask(){},draw(){},remove(){}})
 }
 service.on('released',n=>released.add(n.id!))
 service.on('woke',()=>wakes++)
 service.on('impact',()=>landings++)
 function hit(targets:string[]){
  const first=damage.next('field')
  const result=damage.applyBatch(targets.map((target,i)=>({target,actor:'striker',producer:'field',serial:first+i,
   event:'hit/'+(first+i),incident:'fight',revision:damage.readPart(target)!.revision,cause:'tool',dose:100,
   zone:'torso',time:physics.tick*1000/120,point:positions[keys.indexOf(target)],normal:[0,0,-1]})))
  if(result.status!=='accepted')throw Error(result.reason)
 }
 const bounds=new Box3(new Vector3(-6,0,-11),new Vector3(6,4,0))
 function bodies(){return service.query(bounds,0,['wood']).filter(s=>'mode' in s)}
 function pulse(single=false){
  for(const s of bodies()){
   if(single&&s.key!==keys[24])continue
   const push=()=>service.submitImpulse(s.id,'blast/'+physics.tick,s.position,[0,3.924,0])
   if(push().status!=='accepted')throw Error('wake rejected '+s.id)
   if(single)duplicate=push().status==='rejected'
  }
 }
 function run(tick:number){
  if(!Number.isSafeInteger(tick)||tick<physics.tick)throw Error('invalid tick')
  if(!started){started=true;hit(keys.slice(0,options.grid));peak=service.cost().active.length}
  while(physics.tick<tick){
   physics.advance(Math.min(2-physics.tick%2,tick-physics.tick)/120)
   const t=physics.tick
   if(options.extra&&t===12)hit([keys[64]])
   if(options.blast&&t===132)pulse(true)
   if(options.repeat?t%120===0&&t<14400:!options.blast&&!options.extra&&t===240)pulse()
   peak=Math.max(peak,service.cost().active.length)
  }
 }
 function snapshot(){
  const pieces=bodies(),residue=service.query(bounds,0,['dust','glass']).filter(s=>'kind' in s)
  const clouds=physics.tick<31?keys.flatMap(k=>service.read(k)!.clouds):[]
  const anchors=keys.flatMap((k,i)=>visible.has(k)?[positions[i]]:[])
  return {tick:physics.tick,pieces,residue,clouds,anchors,wakes,landings,peak,duplicate,...service.cost()}
 }
 function inspect(){
  const rows=damage.manifest().map(d=>({key:d.key,level:0,family:d.owner}))
  const bound=rows.filter(d=>service.read(d.key))
  const counts=consumers.map((_,i)=>keys.slice(i*8,i*8+8).filter(key=>{
   const view=service.read(key)!,s=view.pieces[0]
   if(!s)return false
   if(i===1){
    const token=service.reserve(s.id,'salvage',view.revision)
    return token&&service.cancel(token)
   }
   if(i===2||i===6)return released.has(s.id)
   if(i===3||i===7)return bodies().some(x=>x.id===s.id)
   if(i===4)return !visible.has(key)&&!view.anchors.length
   return view.openings.includes('bay')
  }).length)
  return {counts,ok:audit(rows,bound),removed:audit(rows,bound.slice(1)),duplicate:audit(rows,[...bound,bound[1]]),
   level:audit(rows,bound.map((b,i)=>i===2?{...b,level:1}:b))}
 }
 return {run,snapshot,inspect,advance(t:number){run(t);return snapshot()},trace:()=>({
   wakes,landings,peak,colliders:physics.states().map(s=>s.id),
   cursors:service.save().parts.flatMap(p=>p.stock.map(x=>x.episodes?.length??0))
  }),
  dispose(){service.dispose();damage.stop();physics.dispose()}}
}
