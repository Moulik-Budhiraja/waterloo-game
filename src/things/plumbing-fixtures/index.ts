import type {Furniture,Room,Pose,Vec,Extension,Definition,Placement} from '../furniture-asset-contract/index.ts'
import {kitchen} from './host.ts'
import {stock} from './stock.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'

export type Stock={kind:string,hand:number,width:number,depth:number,height:number,grams:number,cents:number,
 points:Record<string,Vec>,parts:Record<string,{volume:number,material:string,boxes:number[][],triangles:number}>,
 files:Record<string,{sha256:string,bytes:number,triangles:Record<string,number>}>}
export const origin:Pose={center:[0,0,0],rotation:[0,0,0,1]}
const metres=(v:number[])=>v.map(x=>x/1000) as Vec
const profiles:Record<string,string>={Glaze:'masonry',Steel:'metal',Brass:'metal',Oak:'wood',Glass:'tempered',Cloth:'upholstery',Pleat:'upholstery'}
export function describe(api:Furniture,key:string){
 const s=stock[key],{width:w,height:h,depth:d,points:q,kind:k}=s
 const support=k==='wall'?'wall':k==='kitchen'?'worktop':'floor'
 const sockets:Definition['asset']['sockets']=[]
 function socket(id:string,center:Vec,size:Vec=[10,10,10],part=base){
  sockets.push({id,center:metres(center),size:metres(size),part,rotation:origin.rotation})
  return id
 }
 const ids=Object.keys(s.parts).sort(),base=s.parts.shell?'shell':'tray'
 const parts=ids.map(id=>({id,parent:null,pivot:id==='seat'&&k==='level'?[-.8,.46,.75]:[0,0,0],mass:0,anchor:'bolted',
  slots:['surface'],intact:id,replacement:null,status:'solid',
  shapes:s.parts[id].boxes.map((b,i)=>({id:id+'-'+i,type:'box',center:metres(b.slice(0,3)),size:metres(b.slice(3)),rotation:origin.rotation}))}))
 const total=ids.reduce((n,id)=>n+s.parts[id].volume,0)
 const roles=ids.map(id=>({id,component:id,profile:profiles[s.parts[id].material]??'plastic',children:[],breakable:true,removable:false,
  grams:1+Math.floor((s.grams-ids.length)*s.parts[id].volume/total)}))
 for(let i=0,left=s.grams-roles.reduce((n,r)=>n+r.grams,0);i<left;i++)roles[i].grams++
 const bearings:string[]=[]
 const bear=(v:Vec)=>bearings.push(socket('bearing-'+bearings.length,v))
 if(k==='wall')for(const x of [-220,220])bear([x,760,0])
 else if(k==='kitchen')for(const x of [-232.5,232.5])bear([x,900,260])
 else for(const p of parts)for(const b of p.shapes)if(Math.abs(b.center[1]-b.size[1]/2)<1e-7)bear(b.center.map((n,i)=>i===1?0:n*1000) as Vec)
 for(const [id,v] of Object.entries(q))socket(id,v,[20,20,20],s.parts[id]?id:id==='fold'?'seat':id==='screen'?k==='glass'?'pane2':'pull':base)
 const points:Extension['points']=[],installation:string[]=[]
 for(const id of ['seat','valve','plug','drawer','screen','mixer','fold','isolator']){
  if(!q[id])continue
  const [x,,z]=q[id],part=sockets.find(t=>t.id===id)!.part
  const inside=id==='mixer'||id==='fold',sit=id==='seat'
  const approach=d+(k==='kitchen'?110:0)+360+(id==='drawer'?187.5:0)
  const [ax,ay,az]=inside?q.stand:sit?[x,0,z]:[x,0,approach]
  const stance=socket(id+'-stance',[ax,ay,az])
  const foot=(side:number)=>socket(id+(side<0?'-left':'-right'),[ax+side*100,ay,sit?d+160:az])
  const entry=[socket(id+'-entry',[inside?q.stand[0]:x,1000,approach],[700,2000,700])]
  const p:Extension['points'][number]={id,part,socket:id,handler:id,verb:sit?'sit':'use',entry,exit:entry,
   required:[...new Set([base,part])],profiles:['adult'],spaces:['fixture'],
   body:socket(id+'-body',[ax,ay+(sit?850:1000),az],[600,sit?1700:2000,600]),
   targets:{stance,hand:id,pelvis:id,facing:id,left:foot(-1),right:foot(1)}}
  if(id==='drawer'){
   p.store='drawer'
   p.motion={part,kind:'slide',axis:[0,0,1],travel:.1875,sweep:socket('drawer-sweep',[x,550,d-56.75],[w/2,200,488.5])}
  }
  if(id==='fold')p.motion={part,kind:'hinge',axis:[0,0,1],travel:Math.PI/2,sweep:socket('fold-sweep',[-570,675,750],[460,490,450])}
  if(id==='screen')installation.push(socket('screen-sweep',[0,1068,d-34],[w,2110,68]))
  points.push(p)
 }
 const outputs=Object.keys(s.files),bounds=metres([w,h,d])
 const files=Object.fromEntries(outputs.map(name=>{
  const {triangles,...f}=s.files[name]
  return [name,{...f,textureBytes:0,parts:Object.fromEntries(ids.map(id=>{
   const draws=Number(id===base||id==='pane0')
   return [id,{triangles:triangles[id],colourDraws:draws,shadowDraws:draws}]
  }))}]
 }))
 const asset={version:1,item:'plumbing-fixtures',model:key,reference:'stock',origin:'floor',budget:'prop',seed:0,
  sources:[{date:'2026-12-25',url:'https://uwaterloo.ca/campus-housing/residences/uwp',dimensions:bounds}],inputs:[],
  variants:[{id:'stock',outputs,tint:{}}],levels:outputs.map((_,i)=>({bounds,eligible:i===0,maxInstances:1})),
  slots:[{id:'surface'}],sockets,parts,joints:[],clips:[],files}
 const result=api.define(asset,{version:1,variant:'stock',revision:1,family:asset.item,kind:'functional',mount:'fixed',
  supports:[support],bearings,installation,size:[w,h,d].map(Math.ceil),hands:2,dryGrams:s.grams,cents:s.cents,valuationRevision:1,
  roles,points,grips:[],slots:[],levels:outputs.map(()=>structuredClone(sockets)),
  stores:q.drawer?[{id:'drawer',anchor:'drawer',point:'drawer',opening:[180,160,250],inside:[180,160,250],grams:3000,
   count:4,volume:7200000,rotations:[0],closure:'moving',types:['item'],lock:null}]:[]})
 if(!result.ok)throw Error(key+JSON.stringify(result.errors))
 return result.definition
}

export type Context={room:Room,envelope:Vec,branch:number[],service:Vec,backing:boolean,
 cut?:Vec,side?:number,circulation:number,turn:number,occupied?:boolean,profiles?:{radius:number,height:number}[]}
export function plumbing(api:Furniture,signal:AbortSignal){
 const defs=new Map<string,Definition>()
 function definition(key:string){
  if(!defs.has(key))defs.set(key,describe(api,key))
  return defs.get(key)!
 }
 function fit(def:Definition,pose:Pose,c:Context){
  const s=stock[def.asset.model],{room}=c
  const result=api.fit(def,pose,{...room,required:def.data.points.map(p=>p.id),
   obstacles:room.obstacles.map(o=>o.kind==='transient'?{...o,kind:'solid' as const}:o)})
  const reasons=new Set(result.reasons)
  if([s.width,s.height,s.depth].some((v,i)=>!(v<=c.envelope[i])))reasons.add('envelope')
  if(!c.branch.length||c.branch.some(v=>!Number.isFinite(v)||v<0)||c.branch.reduce((a,b)=>a+b,0)>2400)reasons.add('branch')
  const service=result.sockets.find(x=>x.id==='service')
  if(!service||!(Math.hypot(...service.center.map((v,i)=>v-c.service[i]))<=.0010000001))reasons.add('service')
  if(!c.backing)reasons.add('unsupported')
  if(!(c.turn>=900&&c.circulation>=900)||c.profiles?.some(p=>!(p.radius<=350&&p.height<=2000)))reasons.add('unavailable')
  if(s.kind==='kitchen'&&(!c.cut||!kitchen(s.hand,c.cut).valid||c.side!==s.hand))reasons.add('cutout')
  if(s.kind==='level'&&c.occupied)reasons.add('occupied')
  return freeze({...result,ok:!reasons.size,reasons:[...reasons].sort()})
 }
 type Input={key:string,pose:Pose,context:Context,placement:Placement}
 function prepare(input:Input,abort:AbortSignal){
  signal.throwIfAborted();abort.throwIfAborted()
  const def=definition(input.key),result=fit(def,input.pose,input.context)
  return {input,abort,def,result}
 }
 type Ticket=ReturnType<typeof prepare>
 const live=new Map<string,{ticket:Ticket,handle:ReturnType<Furniture['bind']>}>(),closed=new WeakSet<Ticket>()
 function publish(ticket:Ticket){
  signal.throwIfAborted();ticket.abort.throwIfAborted()
  const {def,input:{placement,pose,context}}=ticket
  if(closed.has(ticket)||live.has(placement.key)||!ticket.result.ok||!fit(def,pose,context).ok)return false
  const handle=api.bind(def,placement,{room:()=>context.room,dismount:()=>{},open:()=>false})
  live.set(placement.key,{ticket,handle});return true
 }
 function release(t:Ticket){
  closed.add(t)
  const key=t.input.placement.key,b=live.get(key)
  if(b?.ticket===t){live.delete(key);b.handle.release()}
 }
 function read(key:string,observer:string){
  const b=live.get(key)
  if(b)return api.read(b.handle.id,observer)
 }
 const catalogue=(kind?:string)=>Object.keys(stock).sort().filter(k=>!kind||stock[k].kind===kind).map(definition)
 return {fit,prepare,publish,release,read,catalogue,definition,stats:()=>({installed:live.size,definitions:defs.size}),
  audit:(city:string)=>[...live].filter(([,b])=>b.ticket.input.placement.place.city===city).map(([k])=>k).sort(),
  dispose(){for(const b of live.values())release(b.ticket)}}
}
export type Plumbing=ReturnType<typeof plumbing>
