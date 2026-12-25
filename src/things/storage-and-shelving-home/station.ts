import {furniture,type Definition,type Placement,type Vec,type Pose} from '../furniture-asset-contract/index.ts'
import {createInventory,itemId,type Batch,type Request,type Data,type Change} from '../inventory-and-ownership/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {approach,smooth} from '../furniture-interactions/motion.ts'
import {matrix,solid,overlaps,type Shape} from '../furniture-asset-contract/geometry.ts'
import {fixture} from './fixture.ts'
import {family} from './catalogue.ts'
import {plan,type Assignment,type Good} from './stock.ts'

type Leaf={fraction:number,to:number,revision:number}
type Save={version:1,model:string,inventory:Data,damage:ReturnType<DamageModel['save']>,leaves:Record<string,Leaf>,sequence:number,time:number}
export type Command={action:'front'|'take'|'return'|'place'|'reserve',target:string,actor?:string,repeat?:boolean,distance?:number,serial?:number,vertical?:number,queueMs?:number}
const evidence={profile:'adult',minute:720,reach:true,level:true,stance:true,clear:true,confirmed:true}
export function station(def:Definition,line:Assignment,tub?:Definition,saved?:Save,seed=0){
 const model=def.asset.model,provider=family+'/'+model,uid=(key:string)=>itemId(provider,key)
 if(saved&&(saved.version!==1||saved.model!==model))throw Error('Unmapped placement')
 const inventory=createInventory(saved?.inventory),damage=new DamageModel(saved?.damage)
 const api=furniture(new AbortController().signal,{inventory,damage})
 const context=fixture(def),support=context.room.support.id
 const placement:Placement={provider,key:model,revision:1,owner:'H',permitted:line==='media'?['P']:['P','R'],
  place:{city:line==='media'?'Kitchener':'Waterloo',level:0,room:'home',anchor:support,support,xyz:context.pose.center,q:context.pose.rotation}}
 if(line==='media')placement.grants=[{actor:'R',uses:['use'],lender:'H'}]
 const root=uid(model),stock=plan(def,line,seed)
 const units:Batch['units']=[api.registration(def,placement)]
 for(const g of stock){
  const place={parent:root,slot:g.bay,position:g.key}
  if(g.kind==='tub'){
   if(!tub)throw Error('Missing tub')
   units.push({...api.registration(tub,{...placement,key:g.key}),place})
   if(line==='hobby')units.push({key:'kit',owner:'P',place:{parent:uid(g.key),slot:'bay-0',position:'first'},
    def:{kind:'hobby',mass:600,size:[220,80,160]}})
  }else units.push({key:g.key,owner:'P',place,def:{kind:g.kind,size:g.size,mass:g.mass}})
 }
 if(!saved)inventory.register(provider,1,{units})
 if(!inventory.get(root)||units.some(u=>!inventory.get(uid(u.key))))throw Error('Missing original')
 const leaves:Record<string,Leaf>=structuredClone(saved?.leaves??{})
 const points=def.data.points
 for(const p of points)if(p.motion)leaves[p.motion.part]??={fraction:0,to:1,revision:0}
 const motion=(id:string)=>points.find(p=>p.id===id)?.motion
 const access=(id:string)=>{const m=motion(id);return !m||leaves[m.part].fraction===1}
 function transforms(){
  const parts:Record<string,Pose>={}
  for(const p of points)if(p.motion){
   const {part,travel}=p.motion,a=travel*leaves[part].fraction
   const [x,,z]=def.asset.parts.find(v=>v.id===part)!.pivot
   parts[part]={center:[x-x*Math.cos(a)-z*Math.sin(a),0,z+x*Math.sin(a)-z*Math.cos(a)],rotation:[0,Math.sin(a/2),0,Math.cos(a/2)]}
  }
  return parts
 }
 let time=saved?.time??0,sequence=saved?.sequence??0,disposed=false,invalidations=0
 let obstacles:Shape[]=[]
 // Bound the travel between samples by inflating the rotated panel by
 // the maximum distance of its outer corner in one degree.
 function sweep(bay:string,from:number,to:number){
  const m=motion(bay)
  if(!m||!obstacles.length)return true
  const leaf=leaves[m.part],old=leaf.fraction
  const steps=Math.max(1,Math.ceil(Math.abs(to-from)*90)),fixed=obstacles.map(o=>solid(o))
  const padding=(def.data.size[0]/2+18)*Math.PI/180000
  try{
   for(let i=0;i<=steps;i++){
    leaf.fraction=from+(to-from)*i/steps
    const transform=matrix(transforms()[m.part])
    for(const p of def.asset.parts)if(p.id===m.part||p.parent===m.part)for(const shape of p.shapes){
     const b=solid(shape.type==='box'?{...shape,size:shape.size.map(n=>n+2*padding) as Vec}:shape,transform)
     if(fixed.some(other=>overlaps(b,other)))return false
    }
   }
   return true
  }finally{leaf.fraction=old}
 }
 const faults=new Set<string>(),events:{time:number,event:string,target:string}[]=[]
 const binding=api.bind(def,placement,{room:()=>({...context.room,parts:transforms()}),open:access,
  ready:()=>!faults.has('support'),perform:()=>true,clear:()=>!faults.has('blocked'),dismount:()=>{}})
 const off=damage.bindOwner(provider)
 const condition=(bay:string)=>damage.readPart(binding.keys[def.asset.sockets.find(s=>s.id===def.data.stores.find(s=>s.id===bay)!.anchor)!.part])!
 const get=(g:Good)=>inventory.get(uid(g.key))!
 const stored=(g:Good)=>{const p=get(g).place;return 'parent' in p&&p.parent===root}
 const pending=(g:Good)=>stored(g)&&condition(g.bay).broken
 function clear(g:Good){
  if(!access(g.bay)||condition(g.bay).broken)return false
  return !stock.some(b=>b!==g&&stored(b)&&b.bay===g.bay&&
   (g.cover===b.key||Math.abs(g.center[0]-b.center[0])*2000<g.size[0]+b.size[0]&&
    b.center[2]>g.center[2]&&Math.abs(g.center[1]-b.center[1])*2000<g.size[1]+b.size[1]))
 }
 type Token=NonNullable<ReturnType<typeof api.reserve>['token']>
 type Job={c:Command,actor:string,bay:string,token?:Token,request?:Request,hit:number,end:number,finish:number,from:number,leaf?:Leaf,committed:boolean,touched:boolean}
 let job:Job|undefined
 const emit=(event:string)=>events.push({time,event,target:job!.c.target})
 function cancel(){
  if(!job)return
  if(job.token)api.release(job.token,'cancel')
  emit(job.committed?'cancel':'miss');job=undefined
 }
 api.subscribe({id:root},e=>{
  invalidations+=e.invalidated.length
  if(job?.token&&e.invalidated.some(t=>t.serial===job!.token!.serial)){emit('miss');job=undefined}
 })
 function request(actor:string,change:Change):Request{
  return {actor,minute:720,producer:provider,serial:inventory.serial(provider),changes:[change],expected:{}}
 }
 const floor=(xyz:Vec)=>({...placement.place,xyz,anchor:'floor',support:'floor'})
 function command(c:Command){
  if(disposed||job||c.repeat||faults.size||c.serial!==undefined&&c.serial!==sequence+1)return false
  const actor=c.actor??'P',distance=c.distance??0
  if(!(distance>=0&&distance<=1.77)||!(Math.abs(c.vertical??0)<=.79)||!((c.queueMs??0)<10000)||!['P','R'].includes(actor))return false
  const g=stock.find(g=>g.key===c.target),bay=g?.bay??c.target,m=motion(bay)
  const leaf=c.action==='front'&&m?leaves[m.part]:undefined
  if(leaf&&!sweep(bay,leaf.fraction,leaf.to))return false
  if(c.action==='front'&&!leaf||c.action!=='front'&&!g)return false
  let q:Request|undefined
  if(g&&c.action!=='reserve'){
   const v=get(g)
   if(v.owner!==actor&&!v.permitted?.includes(actor))return false
   if(c.action==='take'){
    if(!stored(g)||!clear(g))return false
    q=request(actor,{id:v.id,kind:'hold',holder:null})
   }else if(c.action==='return'){
    if(v.holder!==actor||!clear(g))return false
    q=request(actor,{id:v.id,kind:'stow',place:{parent:root,slot:bay,position:g.key}})
   }else if(c.action==='place'&&g.kind==='tub'&&v.holder===actor){
    q=request(actor,{id:v.id,kind:'drop',place:floor([1,0,1])})
   }else return false
   const preview=c.action==='return'?api.stow(root,bay,q,evidence):inventory.preview(q)
   if(!('status' in preview)||preview.status!=='valid')return false
   q={...q,expected:preview.expected}
  }
  const point=api.points(root,actor,'use',evidence).find(p=>p.id===bay)
  if(!point||point.reason!=='ready')return false
  const {token}=api.reserve({actor,id:root,target:bay,producer:provider,operation:String(++sequence),expected:point.expected},evidence)
  if(!token)return false
  const hit=time+approach(distance)+150,from=leaf?.fraction??0
  const end=hit+(leaf?Math.round(400*Math.abs(leaf.to-from)):0)
  job={actor,c:{...c},bay,token,request:q,from,leaf,hit,end,finish:end+(leaf?300:150),committed:false,touched:false}
  emit('begin');return true
 }
 function advanceTo(ms:number){
  if(disposed||!Number.isSafeInteger(ms)||ms<time)throw RangeError('time')
  while(time<ms){
   const j=job
   if(!j){time=ms;break}
   time=Math.min(ms,time+10,...[j.hit,j.end,j.finish].filter(t=>t>time))
   if(faults.size){cancel();continue}
   if(j.c.action==='reserve')continue
   if(time===j.hit){
    const result=api.contact(j.token!,{...evidence,actor:j.actor,target:j.bay})
    j.token=undefined
    if(!result.ok){cancel();continue}
    j.touched=true;emit('contact')
    if(j.leaf)emit('catch')
   }
   if(j.touched&&!j.committed){
    const l=j.leaf
    if(l){
     const next=j.from+(l.to-j.from)*smooth(time-j.hit,j.end-j.hit)
     if(!sweep(j.bay,l.fraction,next)){cancel();continue}
     l.fraction=next
    }
    if(time===j.end){
     if(l){l.fraction=l.to;l.to=1-l.to;l.revision++;emit('stop')}
     if(j.request){
      const result=j.c.action==='return'?api.stow(root,j.bay,j.request,evidence,true):inventory.commit(j.request)
      if(!('status' in result)||result.status!=='committed'){cancel();continue}
     }
     j.committed=true;emit('commit')
    }
   }
   if(time===j.finish){emit('finish');job=undefined}
  }
 }
 function fault(name:string,on=true){
  if(name==='cancel'){cancel();return}
  if(on)faults.add(name);else faults.delete(name)
 }
 function hit(bay:string,dose:number,replay=false){
  const p=condition(bay),serial=damage.next(provider)-Number(replay)
  return damage.applyBatch([{producer:provider,serial,target:p.key,revision:p.revision-Number(replay),actor:'P',incident:'shelf',
   event:'hit'+serial,cause:'explicit',dose,zone:'torso',point:[0,0,0],normal:[0,1,0],time}])
 }
 function spill(key:string){
  const g=stock.find(g=>g.key===key)
  if(!g||!pending(g)||faults.size)return false
  const q=request('P',{kind:'move',id:uid(key),place:floor([.7,0,.7])})
  const r=inventory.preview(q)
  return r.status==='valid'&&inventory.commit({...q,expected:r.expected}).status==='committed'
 }
 function repair(bay:string){
  if(faults.size||stock.some(g=>g.bay===bay&&pending(g)))return false
  const terms=()=>{const p=condition(bay),serial=damage.next(provider)
   return {producer:provider,serial,target:p.key,revision:p.revision,actor:'P',authorizedBy:root,incident:'fix',job:'replace',receipt:'work'+serial}}
  return damage.beginRepair(terms()).status==='accepted'&&damage.advanceRepair({...terms(),phase:'working'}).status==='accepted'&&
   damage.finishRepair({...terms(),amount:100,replacement:true,clear:true}).status==='accepted'
 }
 function inspect(){
  return {time,sequence,busy:!!job,invalidations,events:[...events],leaves:structuredClone(leaves),parts:transforms(),
   gross:inventory.get(root)!.gross,loads:inventory.load(root),cp:def.data.stores.map(s=>condition(s.id).cp),
   goods:stock.map(g=>({...g,id:uid(g.key),owner:get(g).owner,place:get(g).place,held:get(g).holder,mass:get(g).gross,
    exposed:stored(g)&&clear(g),pending:pending(g),stored:stored(g),children:inventory.contents(uid(g.key)).map(c=>c.id)}))}
 }
 function checkpoint():Save{
  return structuredClone({version:1,model,inventory:inventory.save(),damage:damage.save(),leaves,sequence,time})
 }
 function dispose(){if(!disposed){cancel();binding.release();api.clear();off();disposed=true}}
 return {obstruct:(shapes:Shape[])=>{obstacles=structuredClone(shapes)},command,advanceTo,inspect,checkpoint,dispose,hit,repair,spill,fault,inventory,api,root}
}
