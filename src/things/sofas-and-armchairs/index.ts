import {survey,permanent,plan,finish,type Slot} from './demand.ts'
import {streaming} from './stream.ts'
import {cover as describeCover,type Cover} from './fabric.ts'
import {tracks} from './motion.ts'
import {itemId} from '../inventory-and-ownership/index.ts'
import {records} from './generated.ts'
import type {Furniture,Vec,Definition,Room,Pose,Placement,Providers,Filter} from '../furniture-asset-contract/index.ts'
import {matrix,overlaps,solid} from '../furniture-asset-contract/geometry.ts'
import {catalogue} from '../furniture-asset-contract/index.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'

export type Frame=keyof typeof records
export const family='sofas-and-armchairs'
export const frames=Object.keys(records) as Frame[]
const metric=(...a:number[])=>a.map(n=>n/1000) as Vec
const rotation:Pose['rotation']=[0,0,0,1]
export const origin:Pose={center:[0,0,0],rotation}
export function defineFrame(api:Furniture,name:Frame){
 const rec=records[name], [w,d,h,p,n,y,u,dryGrams,cents]=rec.params
 const side=name==='left'?-1:name==='right'?1:0,fold=name==='futon',high=name==='recliner'
 const size=[w+(side?900:0),h,side?1630:d],bounds=metric(...size)
 const keys=Object.keys(rec.parts).filter(k=>k!=='frame').sort()
 const half=Math.floor(dryGrams/2),rest=dryGrams-half
 const parts=['frame',...keys].map((id,i)=>{
  const [slot,x,b,z,W,H,D]=(rec.parts as unknown as Record<string,[string,...number[]]>)[id]
  const grams=i?Math.floor(rest/keys.length)+Number(i<=rest%keys.length):half
  const parent=id==='frame'?null:id.startsWith('welt')?'pad'+id.slice(4):id.startsWith('long-')&&id!=='long-frame'?'long-frame':'frame'
  return {id,parent,slots:[slot],mass:grams/1000,pivot:metric(x,b,z),anchor:i?'breakaway':'free',status:'solid',intact:id,replacement:null,
   shapes:[{id,type:'box',center:metric(x,b,z),size:metric(W,H,D),rotation}]}
 })
 const roles=parts.map(a=>({id:a.id,component:a.id,grams:Math.round(a.mass*1000),profile:a.slots[0],breakable:true,removable:!!a.parent,
  children:parts.filter(b=>b.parent===a.id).map(b=>b.id)}))
 const outputs=Object.keys(rec.files)
 // A single indexed batch is owned by the permanent root. All parts retain individual triangle counts.
 const files=Object.fromEntries(Object.entries(rec.files).map(([k,f])=>[k,{...f,textureBytes:0,parts:Object.fromEntries(
  Object.entries(f.triangles).map(([id,triangles])=>[id,{triangles,colourDraws:+(id==='frame'),shadowDraws:+(id==='frame')}]))}]))
 const sockets:Definition['asset']['sockets']=[]
 function socket(id:string,x:number,b:number,z:number,part='frame',W=10,H=10,D=10,angle=0){
  sockets.push({id,part,center:metric(x,b,z),rotation:[0,Math.sin(angle/2),0,Math.cos(angle/2)],size:metric(W,H,D)})
  return id
 }
 const bearings=parts.filter(a=>a.id.includes('foot')).map(a=>socket(a.id+'-base',a.pivot[0]*1000,0,a.pivot[2]*1000,a.id))
 const installation=[socket('rear',side*450,h/2,-d/2-(high?51:10),'frame',size[0],h,high?102:20)]
 const lip=d/2
 if(high||fold)installation.push(socket('travel',0,h/2,lip+(fold?215:419),'frame',fold?w:p,h,fold?430:838))
 const points:Definition['data']['points']=[]
 const spaces=Array.from({length:n},(_,i)=>'bay'+i)
 function needs(long=false){
  return ['frame',...(long?['long-frame','long-deck']:['deck']),...parts.filter(a=>a.id.startsWith(long?'long-foot':'foot')).map(a=>a.id)]
 }
 for(let i=0;i<n+Number(!!side);i++){
  const long=i===n,x=long?side*1550:(i-(n-1)/2)*p,z=lip-340
  const id=long?'chaise':spaces[i],part='pad'+(long?'long':fold?0:i)
  const entry=[socket(id+'-in',long?side*2350:x,1000,long?z:lip+350,'frame',700,2000,700)]
  const pelvis=socket(id+'-pelvis',x,y-12,z,part)
  const targets:Record<string,string>={pelvis,facing:pelvis,eye:socket(id+'-eye',x,y-12+760,z,part)}
  for(const sign of [-1,1]){
   const k=sign<0?'left':'right'
   targets[k]=socket(id+'-'+k,x+sign*100,long?y-12:0,long?z+720:lip+155,part)
   targets[k+'Thigh']=socket(id+'-'+k+'-thigh',x+sign*100,y-12,z+170,part)
  }
  points.push({id,part,socket:pelvis,verb:'sit',handler:'sit',profiles:['adult'],entry,exit:entry,
   body:socket(id+'-body',x,760,z+(long?300:155),'frame',490,1520,long?1100:840),spaces:[id],required:[...needs(long),part],targets})
  if(i>0&&!long&&!fold)socket('seam'+i,x-p/2,y-17.5,lip-u/2,part,8,35,40)
 }
 if(n===3||fold||high){
  const z=fold?700-lip:high?lip-40:lip-u/2,b=y-12,part=n===3?'pad1':'pad0'
  const entry=[socket('lie-in',0,1000,lip+350+(fold?430:0),'frame',700,2000,700)]
  const pelvis=socket('rest',0,b,z,part,10,10,10,high?0:Math.PI/2)
  const head=high?socket('headrest',0,b+560*Math.cos(50*Math.PI/180),lip-u+300-560*Math.sin(50*Math.PI/180),'head'):socket('pillow',-780,b,z,'pad0')
  const foot=socket('heels',high?0:850,b,high?lip+720:z,high?'calf':fold?'pad0':'pad2')
  socket('aim',high?0:-780,high?1040:y+110,high?-51:z,high?'head':'pad0')
  points.push({id:'lie',part,socket:pelvis,verb:'lie',handler:'lie',profiles:['adult'],entry,exit:entry,spaces,
   required:[...needs(),...(high?['pad0','head','back0','calf','west-link','east-link']:fold?['pad0','back0','slide','release']:['pad0','pad1','pad2'])],
   body:socket('span',0,b+260,z,'frame',high?520:1900,520,high?1580:520),targets:{pelvis,facing:pelvis,head,foot}})
 }
 if(fold||high){
  const z=fold?200-lip:0,hand=socket('handle',w/2,fold?280:686,z,'release',90,90,90)
  const entry=[socket('operate-in',w/2+350,1000,z,'frame',700,2000,700)]
  const stance=socket('stance',w/2+350,0,z,'frame',10,10,10,-Math.PI/2)
  points.push({id:'operate',part:'release',socket:hand,verb:'use',handler:'operate',profiles:['adult'],entry,exit:entry,spaces,
   body:entry[0],required:[...needs(),'release',...(fold?['slide','back0']:['west-link','east-link','calf'])],targets:{hand,stance,facing:stance},
   motion:{part:fold?'slide':'calf',kind:'slide',axis:[0,0,1],travel:fold?.43:.838,sweep:socket('sweep',0,h/2,fold?215:419,'frame',w,h,d+(fold?430:838))}})
 }
 const operators=[-1,1].map((sign,i)=>[-160,160].map((z,j)=>socket('grip'+i+j,sign*(side===sign?2000:w/2),240,z,side===sign?'long-frame':'frame')))
 socket('tag',side===1?2000:w/2-50,y-60,side===1?1155:lip)
 const result=api.define({version:1,item:family,model:name,reference:'campus-bench',origin:'floor',budget:'prop',seed:0,
  sources:[{date:'2026-12-25',url:'https://uwaterloo.ca/campus-housing/suite-style/columbia-lake-village-south',dimensions:bounds}],inputs:[],
  variants:[{id:'home',outputs,tint:{}}],levels:outputs.map((_,i)=>({bounds,eligible:i===0,maxInstances:8<<i})),
  slots:['wood','steel','upholstery'].map(id=>({id})),sockets,joints:[],clips:[],parts,files},
  {version:1,variant:'home',revision:1,family,kind:'chair',mount:'free',supports:['floor'],bearings,installation,size,hands:2,dryGrams,cents,valuationRevision:1,
   roles,points,stores:[],grips:[{id:'team',operators,rating:{grams:dryGrams,size}}],slots:[],levels:outputs.map(()=>structuredClone(sockets))})
 if(!result.ok)throw Error(JSON.stringify(result.errors))
 return result.definition
}

export type Obstacle=Room['obstacles'][number]
export function box(id:string,x:number,z:number,w:number,d:number,h:number,kind:Obstacle['kind']='solid'):Obstacle{
 return {id,type:'box',center:metric(x,h/2,z),rotation,size:metric(w,h,d),kind}
}
export type Request={frame:Frame,pose:Pose,room:Room,permitted:boolean,revision:number}
import {controller,ready,type Hooks} from './motion.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import {controls} from './controls.ts'
import {blank,mark,type History,type Receipt} from './history.ts'
export function seating(api:Furniture,saved:[string,History][]=[],checkpoint=()=>{},resolver?:InteractionArbitration){
 const census=survey(),stream=streaming()
 type Change={event:'ready'|'changed'|'removed'|'failed',id:string,reason:string,part?:string,before:number,after:number}
 const changes=new Set<(e:Change)=>void>()
 function publishChange(change:Change){
  const was=changing;changing=true
  try{for(const listener of changes)try{listener(freeze(change))}catch{/* observers do not own the transaction */}}
  finally{changing=was}
 }
 const enrolled=new Map<string,ReturnType<Furniture['bind']>>()
 let changing=false
 const histories=new Map(saved)
 const unbind=new Map<string,()=>void>()
 const sessions=new Map<string,ReturnType<typeof controller>>()
 function connect(id:string,hooks:Hooks){
  if(!live.has(id)||sessions.has(id))throw Error('Missing or busy seating')
  const r=histories.get(id)!
  const session=controller(api,id,r.frame,r.joint,hooks,checkpoint)
  if(resolver&&hooks.activity){
   const adapter=controls(resolver,id,live.get(id)!.handle.generation,definition(r.frame),session,
    ()=>read(id,'player')?.available??[],key=>{
     const [x,y,z]=api.sockets(id)(key)!.center
     return {x,y,z}
    })
   unbind.set(id,adapter.remove)
  }
  sessions.set(id,session)
  return session
 }
 const definitions=new Map<Frame,Definition>()
 function definition(frame:Frame){
  if(!definitions.has(frame))definitions.set(frame,defineFrame(api,frame))
  return definitions.get(frame)!
 }
 function candidate({frame,pose,room,permitted,revision}:Request){
  const def=definition(frame)
  const result=api.fit(def,pose,{...room,connected:room.connected&&permitted&&revision>0,required:def.data.points.map(p=>p.id)})
  const blocked=new Set(result.blocking)
  const tables=room.obstacles.filter(o=>/^(coffee|end)/.test(o.id))
  const protectedAreas=room.obstacles.filter(o=>o.kind==='path'||o.kind==='door')
  for(const table of tables){
   for(const area of [...protectedAreas,...tables])if(table!==area&&overlaps(solid(table),solid(area)))blocked.add(area.id)
   const [w,d]=records[frame].params
   const side=frame==='right'?1:frame==='left'?-1:0
   const modules=[[0,0,w,d],...(side?[[side*1550,340,900,1630]]:[])]
   for(const [x,z,W,D] of modules){
    const gaps=table.id.startsWith('coffee')?[box('front',x,z+D/2+225,W,450,2000)]:
     [-1,1].map(sign=>box('end-gap',x+sign*(W/2+50),z,100,D,2000))
    for(const gap of gaps)if(overlaps(solid(table),solid(gap,matrix(room.support.pose).multiply(matrix(pose)))))blocked.add(table.id)
   }
  }
  return freeze({...result,ok:result.ok&&!blocked.size,blocking:[...blocked].sort(),frame,revision})
 }
 function propose(request:Request,alternatives:Obstacle[][],optional:boolean){
  for(const tables of [...alternatives,...(optional?[[]]:[])]){
   const result=candidate({...request,room:{...request.room,obstacles:[...request.room.obstacles,...tables]}})
   if(result.ok)return freeze({result,tables:structuredClone(tables)})
  }
 }
 // The room owner supplies an issued identity and authoritative callbacks.
 const live=new Map<string,{frame:Frame,handle:ReturnType<Furniture['bind']>}>()
 function publish(request:Request,placement:Placement,providers:Providers){
  if(changing||placement.revision!==request.revision||placement.place.support!==request.room.support.id||
    placement.place.xyz.some((v,i)=>v!==request.pose.center[i])||placement.place.q.some((v,i)=>v!==request.pose.rotation[i])||
    !candidate(request).ok)return
  const key=itemId(placement.provider,placement.key,placement.issue)
  if(histories.has(key)&&histories.get(key)!.frame!==request.frame)return
  let id=''
  const handle=api.bind(definition(request.frame),placement,{...providers,ready:target=>{
   const r=histories.get(id)
   return (!r||ready(r.frame,r.joint,target)||target==='operate'&&sessions.get(id)?.snapshot().actors.some(a=>a.target==='operate')===true)&&providers.ready?.(target)!==false
  }})
  id=handle.id
  if(!histories.has(id))histories.set(id,blank(request.frame))
  if(histories.get(id)!.frame!==request.frame){handle.release();return}
  live.set(handle.id,{frame:request.frame,handle})
  return handle
 }
 function release(handle:ReturnType<Furniture['bind']>){
  if(changing||live.get(handle.id)?.handle!==handle)return
  unbind.get(handle.id)?.();unbind.delete(handle.id)
  sessions.get(handle.id)?.dispose();sessions.delete(handle.id)
  handle.release();live.delete(handle.id)
  stream.evict(handle.id)
  publishChange({event:'removed',id:handle.id,reason:'evicted',before:handle.generation,after:0})
  for(const [key,value] of enrolled)if(value===handle)enrolled.delete(key)
 }
 function read(id:string,observer:string){
  const item=live.get(id)
  if(!item)return
  const state=api.read(id,observer)
  if('available' in state)return freeze({...state,frame:item.frame})
 }
 function crevices(id:string,actor:string){
  const state=read(id,actor)
  if(!state?.rights.includes('use'))return []
  return definition(state.frame).asset.sockets.filter(s=>s.id.startsWith('seam')).map(s=>{
   const i=Number(s.id.slice(4)),spaces=['bay'+(i-1),'bay'+i]
   return freeze({socket:s,spaces,free:spaces.every(k=>state.available.includes(k))})
  })
 }
 function enroll(slot:Slot,request:Request,placement:Placement,providers:Providers,cover:Cover){
  const key=permanent(slot)
  const existing=enrolled.get(key)
  if(existing)return existing.id===itemId(placement.provider,placement.key,placement.issue)&&histories.get(existing.id)?.frame===request.frame?existing:undefined
  if(changing)return
  describeCover(cover)
  if(placement.place.city!==slot.city||placement.place.room!==slot.room||placement.key!==key)return
  const handle=publish(request,placement,providers)
  if(!handle){
   const reason=!request.permitted||!request.room.connected?'inaccessible':'undersized'
   census.include(slot,{reason})
   publishChange({event:'failed',id:key,reason,before:0,after:0})
   return
  }
  const r=histories.get(handle.id)!
  r.cover??=structuredClone(cover)
  enrolled.set(key,handle)
  const places=read(handle.id,placement.owner)!.available.filter(p=>p.startsWith('bay')||p==='chaise').length
  census.include(slot,{id:handle.id,frame:request.frame,cover:r.cover,places})
  checkpoint()
  publishChange({event:'ready',id:handle.id,reason:'published',before:0,after:handle.generation})
  return handle
 }
 function display(frame:Frame){
  const def=definition(frame)
  return freeze({tag:def.asset.sockets.find(s=>s.id==='tag')!,cents:def.data.cents,trial:'use',sale:'transfer'})
 }
 function collision(id:string){
  const r=histories.get(id)
  if(!r)return
  const {slide,angle,extension}=tracks(r.frame,r.joint)
  const [w,d,h]=records[r.frame].params
  const extra=r.frame==='futon'?slide:extension,side=r.frame==='left'?-1:r.frame==='right'?1:0
  return freeze({slide,angle,extension,front:d/2+extra,envelope:box('assembly',0,extra/2,w,d+extra,h),
   chaise:side?box('chaise',side*1550,340,900,1630,h):undefined})
 }
 return {enroll,plan,finish,display,collision,audit:census.audit,unmet:(slot:Slot,reason:'missing source'|'undersized'|'inaccessible'|'incompatible')=>census.include(slot,{reason}),
  stream,on(fn:(change:Change)=>void){changes.add(fn);return ()=>changes.delete(fn)},connect,save:()=>structuredClone([...histories]),history:(id:string)=>structuredClone(histories.get(id)),
  mark(id:string,q:Receipt,confirm:()=>boolean){
   const r=histories.get(id)
   if(!r||changing)return false
   changing=true
   try{
    const before=r.serial
    if(!mark(r,q,confirm))return false
    if(before!==r.serial){
     checkpoint()
     publishChange({event:'changed',id,part:q.part,reason:q.kind,before,after:r.serial})
    }
    return true
   }finally{changing=false}
  },definition,candidate,preview:candidate,propose,publish,release,read,crevices,
  rests:(id:string,actor:string)=>read(id,actor)?.available.filter(p=>p==='lie')??[],
  catalogue:(filter?:Filter)=>catalogue(frames.map(definition),filter),
  stats:()=>({...stream.stats(),roots:live.size,definitions:definitions.size}),
  clear(){changes.clear();stream.dispose();for(const {handle} of live.values())release(handle);definitions.clear()}}
}
export type Seating=ReturnType<typeof seating>
