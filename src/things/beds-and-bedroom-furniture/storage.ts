import {family,recipe,room,type Bed} from './index.ts'
import {smooth} from '../furniture-interactions/motion.ts'
import type {Furniture,Room,Placement,Pose} from '../furniture-asset-contract/index.ts'
import {itemId,type Inventory,type Request} from '../inventory-and-ownership/index.ts'

type Joint={fraction:number,goal:number,revision:number,receipt:string}
export type RecordV1={joints:Record<string,Joint>,folds:Record<string,number[]>,receipts:string[]}
export function empty():RecordV1{return {joints:{},folds:{},receipts:[]}}
export function accepts(value:unknown):value is RecordV1{
 const v=value as RecordV1
 return !!v&&!!v.joints&&!!v.folds&&Array.isArray(v.receipts)&&v.receipts.every(x=>typeof x==='string')&&
 Object.values(v.joints).every(j=>j&&Number.isFinite(j.fraction)&&j.fraction>=0&&j.fraction<=1&&[0,1].includes(j.goal)&&Number.isSafeInteger(j.revision)&&j.revision>0&&typeof j.receipt==='string')&&
 Object.values(v.folds).every(f=>Array.isArray(f)&&f.every(n=>[0,250,600].includes(n)))
}
export function wardrobeFit(zone:string,[w,d,h]:number[],at:number){
 return [w,d,h].every(n=>Number.isSafeInteger(n)&&n>0)&&Number.isInteger(at)&&at>=0&&
 (zone==='rail'?at<8&&w<=40&&d<=480&&h<=1100:at===0&&w<=340&&d<=500&&h<=(zone==='base'?305:zone==='shelf'?115:0))
}
export function surface(key:string,loads:number[],sign=1){
 if(!['stand','shelf'].includes(key)||loads.some(n=>!Number.isSafeInteger(n)||n<0))return
 const remaining=(key==='stand'?5000:2000)-loads.reduce((a,b)=>a+b,0)
 if(remaining>=0)return {remaining,lamp:key==='stand'?[-100*sign,-80]:null,clock:key==='stand'?[90*sign,70]:[0,0]}
}
export type Provider={
 placement:Placement,room:()=>Room,issue:(part:string,actor:string)=>boolean,
 clear:(actor:string,part:string,from:number,to:number)=>boolean
}
export function cabinet(api:Furniture,inventory:Inventory,b:Bed,saved:RecordV1,permanent=b.key,
 permit=(actor:string,_part:string):boolean=>actor==='P',checkpoint=()=>{},sound=(_id:string,_cue:string)=>{},provider?:Provider){
 const {asset,data}=recipe(b),r=api.define(asset,data)
 if(!r.ok)throw Error(JSON.stringify(r.errors))
 const def=r.definition
 let time=0,serial=0
 const events:{time:number,event:string,part:string}[]=[]
 const fault={blocked:false,hand:false,floor:false,denied:false,unfitted:false,occupied:false}
 const proof=()=>({profile:'adult',minute:720,reach:!fault.floor,level:!fault.floor,stance:!fault.unfitted,clear:!fault.blocked})
 const valid=(actor:string,id:string)=>permit(actor,id)&&!Object.values(fault).some(Boolean)
 const joints=new Map(data.stores.map(({id,closure})=>[id,saved.joints[JSON.stringify([permanent,id])]??
   {fraction:closure==='open'?1:0,goal:1,revision:1,receipt:''}]))
 type Token=NonNullable<ReturnType<Furniture['reserve']>['token']>
 type Action={part:string,actor:string,hit:number,end:number,start:number,goal:number,token?:Token,finish?:number,transfer?:()=>boolean}
 let action:Action|undefined
 const access=(id:string)=>joints.get(id)?.fraction===1&&!(action?.part===id&&action.token&&action.finish===undefined)
 function write(id:string,receipt=''){
   const j=joints.get(id)!
   j.revision++;j.receipt=receipt||j.receipt
   saved.joints[JSON.stringify([permanent,id])]={...j};checkpoint()
 }
 function geometry(){
   const parts:Record<string,Pose>={}
   for(const [id,,,,depth,,,,sign] of b.stores??[]){
     const f=joints.get(id)!.fraction
     if(sign){
       const a=sign*Math.PI*f/2,c=Math.cos(a),s=Math.sin(a),x=.398*sign
       parts[id]={center:[x*(1-c)-.3*s,0,.3*(1-c)+x*s],rotation:[0,Math.sin(a/2),0,Math.cos(a/2)]}
     }else if(id.startsWith('drawer')){
       const side=b.model==='captain'||b.model==='day'
       const slide=(z:number):Pose=>({center:side?[z,0,0]:[0,0,z],rotation:[0,0,0,1]})
       parts[id]=slide(depth*f/1000);parts['rail'+id.slice(-1)]=slide(depth*f/2000)
     }
   }
   return {...(provider?.room()??room(b)),parts}
 }
 const handle=api.bind(def,provider?.placement??{provider:family,key:permanent,revision:1,owner:'household',permitted:['P','R2'],
   place:{city:'Waterloo',level:1,room:'bedroom',anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1]}},
   {room:geometry,open:access,ready:()=>!fault.occupied,clear:()=>!fault.hand,dismount:()=>{},
    perform:(id,actor,receipt)=>{
     if(!action||action.actor!==actor||id!==action.part||!valid(actor,id))return false
     const j=joints.get(id)!
     j.fraction=action.goal;j.goal=1-action.goal;action.finish=time+300;write(id,receipt);return true
    }})
 const root=handle.id
 const items=(id:string)=>inventory.contents(root).filter(v=>'parent' in v.place&&v.place.slot===id)
   .sort((a,b)=>Number((a.place as {position?:string}).position)-Number((b.place as {position?:string}).position))
 const emit=(event:string)=>events.push({time,event,part:action!.part})
 function request(actor:string,part:string){
   const j=joints.get(part)
   if(action||!j||!valid(actor,part)||part.startsWith('bay'))return false
   if(provider&&(!provider.clear(actor,part,j.fraction,j.goal)||j.goal===1&&!provider.issue(part,actor)))return false
   const e=proof(),offer=api.points(root,actor,'use',e).find(p=>p.id===part)
   if(offer?.reason!=='ready')return false
   const {token}=api.reserve({id:root,actor,target:part,producer:family,operation:String(++serial),expected:offer.expected},e)
   if(!token)return false
   action={part,actor,hit:time+450,end:time+450+Math.round(400*Math.abs(j.goal-j.fraction)),start:j.fraction,goal:j.goal,token}
   emit('begin');return true
 }
 function transfer(actor:string,part:string,id:string,put=false){
   const row=b.stores?.find(r=>r[0]===part)
   if(!row||action||!access(part)||!valid(actor,part))return false
   const producer=family+'-goods',serial=inventory.serial(producer)
   const q:Request={producer,serial,actor,minute:720,expected:{},changes:[put?{kind:'stow',id,
     place:{parent:root,slot:part,position:String(items(part).length)}}:{kind:'hold',id}]}
   const check=()=>{
     const v=inventory.get(id),stack=items(part),record=api.read(root,actor)
     if(!v||!valid(actor,part)||!access(part)||!('available' in record)||!record.available.includes(part)||!record.rights.includes('storage'))return false
     if(!put)return stack.at(-1)?.id===id
     const [w,d,h]=v.def.size
     const height=h+stack.reduce((a,x)=>a+x.def.size[2],0)
     return v.holder===actor&&w<=row[3]-10&&d<=row[4]-10&&height<=row[5]-5&&(!row[8]||wardrobeFit('base',[w,d,height],0))
   }
   if(!check())return false
   const preview=put?api.stow(root,part,q,proof()):inventory.preview(q)
   if(!('status' in preview)||preview.status!=='valid')return false
   q.expected=preview.expected
   action={actor,part,hit:time+450,end:time+450,start:1,goal:1,transfer:()=>{
     if(!check())return false
     const result=put?api.stow(root,part,q,proof(),true):inventory.commit(q)
     return 'status' in result&&result.status==='committed'
   }}
   emit('begin');return true
 }
 function miss(){
   const a=action!
   if(a.token){api.release(a.token,'cancel');write(a.part)}
   emit('miss');a.finish=time+100
 }
 function advanceTo(end:number){
   if(!Number.isSafeInteger(end)||end<time)throw Error('Invalid time')
   while(time<end){
     const a=action
     if(!a){time=end;break}
     time=Math.min(end,time+10,a.finish??(time<a.hit?a.hit:a.end))
     if(a.finish!==undefined){if(time===a.finish){emit('finish');action=undefined}continue}
     const current=joints.get(a.part)!.fraction
     const next=time<a.hit?current:time>=a.end?a.goal:a.start+(a.goal-a.start)*smooth(time-a.hit,a.end-a.hit)
     if(!valid(a.actor,a.part)||provider&&!provider.clear(a.actor,a.part,current,next)){miss();continue}
     if(time<a.hit)continue
     if(time===a.hit){emit('contact');if(a.token)sound(a.part,'start')}
     if(a.transfer){if(!a.transfer())miss();else{emit('commit');a.finish=time+150}continue}
     if(time<a.end){
       const j=joints.get(a.part)!
       j.fraction=next
       saved.joints[JSON.stringify([permanent,a.part])]={...j}
       continue
     }
     const result=api.contact(a.token!,{...proof(),actor:a.actor,target:a.part,confirmed:true})
     if(result.ok){sound(a.part,'stop');emit('stop');emit('commit')}else miss()
   }
 }
 function inspect(actor='P'){
   const record=api.read(root,actor)
   const allowed=(id:string)=>'stores' in record&&record.stores.some(s=>s.id===id)&&access(id)&&valid(actor,id)
   return {time,events,gross:inventory.get(root)?.gross,parts:Object.fromEntries([...joints].filter(([k])=>permit(actor,k)).map(([id,j])=>
     [id,{...j,access:allowed(id),items:allowed(id)?items(id).map(v=>v.id):[]}]))}
 }
 return {def,handle,geometry,request,transfer,advanceTo,fault,inspect,joints,items,release(){
   if(action?.token&&!action.finish)api.release(action.token,'cancel')
   action=undefined;handle.release()
 }}
}

// Detached contents provider, never used by household publication.
export function supply(inventory:Inventory,parent:string,slot:string){
 const ids:string[]=[]
 for(const producer of ['teal','cream','rust']){
   const id=itemId(producer,'shirt')
   inventory.register(producer,1,{units:[{key:'shirt',owner:'P',def:{kind:'garment',size:[300,250,60],mass:350},place:{actor:'P',slot:'right'}}]})
   const request:Request={producer,serial:1,actor:'P',minute:720,expected:{},changes:[{kind:'stow',id,place:{parent,slot,position:String(ids.length)}}]}
   const preview=inventory.preview(request)
   if(preview.status!=='valid'||inventory.commit({...request,expected:preview.expected}).status!=='committed')throw Error(JSON.stringify(preview))
   ids.push(id)
 }
 return ids
}
