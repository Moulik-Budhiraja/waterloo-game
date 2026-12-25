import type {Extension,Room,Vec,Pose,Furniture} from '../furniture-asset-contract/index.ts'
import type {Asset} from '../furniture-asset-contract/geometry.ts'
import type {RecordV1} from './storage.ts'
import {approach} from '../furniture-interactions/motion.ts'
export const family='beds-and-bedroom-furniture'
export const catalogue=['single','short','captain','floor','high','child','crib','day','double','wide','queen','king','bunk','loft']
export const variants=catalogue.flatMap(k=>['floor','high','child','crib','bunk','loft'].includes(k)?[k]:[k,k+'-raised'])
export const student=(draw:number,raised=false)=>raised?'high':draw<.15?'floor':'single'
export const fold=(tidy:number)=>tidy<1/3?600:tidy<2/3?250:0
export const cases=['dresser','vanity','chest','stand','wardrobe','mirror','low','shelf']
export type BinRow=[string,number,number,number,number,number,number,number,number]
export type Bed={stores?:BinRow[],key:string,model:string,size:Vec,insert:Vec,kg:number,dollars:number,places:[number,number][],
  files:Asset['files'],shapes:Record<string,Asset['parts'][number]['shapes']>,volume:Record<string,number>}
export const origin=(gap=0):Pose=>({center:[0,gap,0],rotation:[0,0,0,1]})
export function recipe(b:Bed,storage=true){
 const {key,model,size,insert,kg,dollars,places,files,shapes,volume}=b
 const [W,H,L]=size,[w,,l]=insert,day=model==='day',cot=model==='crib',child=model==='child'
 const bounds=size.map(v=>v/1000) as Vec
 const sockets:Asset['sockets']=[],ids=Object.keys(shapes),root=ids[0]
 function socket(id:string,center:Vec,dim:Vec=[10,10,10],part=root){
   sockets.push({...origin(),id,part,center:center.map(n=>n/1000) as Vec,size:dim.map(n=>n/1000) as Vec})
   return id
 }
 const bearings=[-1,1].flatMap((x,i)=>[-1,1].map((z,j)=>socket('base-'+i+'-'+j,[x*(W/2-22),0,z*(L/2-22)])))
 const operators=[-1,1].map((z,i)=>[-150,150].map((x,j)=>socket('grip-'+i+'-'+j,[x,Math.min(750,H/2),z*L/2])))
 const dryGrams=kg*1000
 const weight=ids.map(k=>volume[k]*(k==='linen'?.1:k==='glass'?3:k.startsWith('rail')?10:1))
 const total=weight.reduce((a,b)=>a+b,0),shares=weight.map(v=>v*(dryGrams-ids.length)/total)
 const grams=shares.map(n=>1+Math.floor(n))
 const order=ids.map((_,i)=>i).sort((a,b)=>shares[b]%1-shares[a]%1||ids[a].localeCompare(ids[b]))
 for(const i of order.slice(0,dryGrams-grams.reduce((a,b)=>a+b,0)))grams[i]++
 const roles:Extension['roles']=ids.map((id,i)=>({id,component:id,grams:grams[i],
    profile:id==='linen'?'upholstery':id==='glass'?'glass':id.startsWith('rail')?'metal':'wood',children:[],breakable:true,removable:id!==root}))
 const parts:Asset['parts']=roles.map(({id,grams})=>({id,parent:id===root?null:root,slots:[id],pivot:[0,0,0],mass:grams/1000,
    anchor:'free',status:'solid',intact:id,replacement:null,shapes:shapes[id]}))
 const points:Extension['points']=[]
 function point(id:string,x:number,y:number,z:number,sides:number[],sit=false){
   const add=(k:string,v:Vec,d?:Vec)=>socket(id+'-'+k,v,d,'linen')
   const entry=sides.map(s=>add(s<0?'west':'east',[s*(W/2+350),1000,z],[700,2000,700]))
   const pelvis=add('pelvis',[x,y,z]),facing=add('facing',[x+(sit?100:0),y,z+(sit?0:100)])
   const targets:Record<string,string>={pelvis,facing}
   if(sit){
     targets.left=add('left',[W/2+150,0,z-100]);targets.right=add('right',[W/2+150,0,z+100])
   }else{
     targets.head=add('head',[x,y+(cot?0:child?70:100),-l/2+(child?150:190)])
     targets.foot=add('foot',[x,y,l/2-100])
   }
   points.push({id,part:'linen',socket:pelvis,verb:sit?'sit':'lie',handler:sit?'sit':'lie',
     profiles:[cot?'infant':child?'child':'adult'],entry,exit:entry,
     body:sit?add('body',[x,y+450,z],[550,900,550]):add('body',[x,y+280,0],[550,560,l]),
     required:ids.filter(k=>k===root||k==="linen"),spaces:day&&!sit?['seat-a','seat-b']:[id],targets})
 }
 for(const [x,y] of places){
   const upper=y===1520,lower=model==='bunk'&&!upper
   point(upper?'upper':lower?'lower':x<0?'west':x>0?'east':'centre',x,y,0,
     upper||day||cot||x>0?[1]:lower||x<0?[-1]:[-1,1])
 }
 if(day){point('seat-a',300,places[0][1],-450,[1],true);point('seat-b',300,places[0][1],450,[1],true)}
 if(places.some(([,y])=>y===1520)){
   for(let j=1;j<=5;j++)socket('rung-'+j,[490,j*250,0],[30,30,400])
   socket('rail-a',[490,1750,-270]);socket('rail-b',[490,1750,270])
   socket('transfer',[490,2020,0],[500,1000,500])
 }
 const stores:Extension['stores']=[],slots:Extension['slots']=[]
 const side=day||model==='captain',face=side?500:L/2
 for(const [id,x,y,width,depth,height,grams,count,sign] of storage?b.stores??[]:[]){
   const bay=id.startsWith('bay'),part=bay?root:id,inside:Vec=[width,depth,height]
   const map=(u:number,h:number,v:number):Vec=>side?[v,h,-u]:[u,h,v]
   const handle=sign?sign*(model==='mirror'&&sign<0?21:52):x
   const hand=socket(id+'-pull',map(handle,y,face),undefined,part)
   const stance=socket(id+'-entry',map(sign?-348*sign:x,1000,face+350+(sign||bay?0:depth)),[700,2000,700])
   const entry=[stance]
   if(sign){
     parts.find(p=>p.id===id)!.pivot=[.398*sign,0,.3]
     for(const u of [-348*sign-150,-348*sign+150,x])
       entry.push(socket(id+'-alt-'+entry.length,[u,1000,u===x?1046:650],[700,2000,700]))
     if(sign<0&&model==='mirror')parts.find(p=>p.id==='glass')!.parent=id
   }
   const motion:Extension['points'][number]['motion']=bay?undefined:{
     part,kind:sign?'hinge':'slide',axis:sign?[0,1,0]:side?[1,0,0]:[0,0,1],travel:sign?sign*Math.PI/2:depth/1000,
     sweep:socket(id+'-sweep',map(x,sign?950:y,face+(sign?188:-16)),
       sign?[450,1900,430]:side?[2*depth+32,260,610]:[W,260,2*depth+32])}
   points.push({id,part,socket:hand,verb:'use',handler:'storage',profiles:['adult'],entry,exit:entry,body:stance,
     required:bay?[root]:[root,id,...(sign?[]:['rail'+id.slice(-1)])],spaces:[id],targets:{hand,stance,facing:hand},motion,store:id})
   stores.push({id,point:id,anchor:id,inside,opening:inside,grams,count,volume:width*depth*height,rotations:[0],
     types:['garment','parcel','shoes'],closure:bay?'open':'moving',lock:null})
 }
 if(model==='stand'||model==='shelf'){
   const shelf=model==='shelf'
   slots.push({id:'top',plane:socket('plane',[0,H,0]),bounds:socket('patch',[0,H,0],shelf?[320,1,200]:[380,1,340]),grams:shelf?2000:5000})
 }
 const levels=[0,1,2]
 const asset:Asset={version:1,item:family,model:key,reference:'campus-bench',origin:'floor',budget:Math.max(...bounds)<=.5?'small':'prop',seed:421,
   sources:[{date:'2026-12-25',url:'https://uwaterloo.ca/campus-housing/residences/v1',dimensions:bounds}],inputs:[],
   variants:[{id:'standard',outputs:levels.map(n=>'standard-l'+n+'.glb'),tint:{}}],
   levels:levels.map(n=>({bounds,eligible:n===0,maxInstances:1})),parts,slots:ids.map(id=>({id})),sockets,joints:[],clips:[],files}
 const data:Extension={version:1,variant:'standard',revision:1,family,kind:'functional',mount:'free',supports:['floor'],
   bearings,installation:[],size,hands:2,dryGrams,cents:dollars*100,valuationRevision:1,roles,points,stores,
   grips:[{id:'lift',operators,rating:{grams:100000,size:[2200,2200,2200]}}],slots,levels:levels.map(()=>structuredClone(sockets))}
 return {asset,data}
}
export type Conditions={gap?:number,wall?:number,sign?:number,ceiling?:number,returning?:boolean,ladder?:boolean,
  wet?:boolean,provider?:number,blocked?:boolean}
export function room(b:Bed,c:Conditions={},required:string[]=[]):Room{
 const sign=c.sign??1
 return {instance:'bed-'+b.key,support:{id:'floor',pose:origin(),ancestors:[],gap:([,y])=>y<0?undefined:y},
  required,connected:!c.blocked,route:(id,s,dir)=>(dir==='entry'||c.returning!==false)&&
   (id!=='upper'||c.ladder!==false)&&(c.sign===undefined||s.endsWith(sign===1?'east':'west')||required.length===0),
  obstacles:c.wall===undefined?[]:[{...origin(),id:'wall',kind:'solid',type:'box',
    center:[sign*(b.size[0]/2000+.75+c.wall),1,0],size:[.1,2,3]}]}
}
export function supported(b:Bed,i:number,c:Conditions){
 const y=b.places[i][1]
 return !(b.model==='floor'&&c.wet)&&(!c.provider||c.provider===y)&&
   (y!==1520||c.ladder!==false)&&(c.ceiling??2600)>=y+1000
}
export function station(api:Furniture,b:Bed,tidy=1,c:Conditions={},state?:RecordV1,permanent=b.key,checkpoint=()=>{}){
 const {asset,data}=recipe(b,false),result=api.define(asset,data)
 if(!result.ok)throw Error(JSON.stringify(result.errors))
 const def=result.definition
 const ready=(id:string)=>supported(b,Math.max(0,data.points.findIndex(p=>p.id===id))%b.places.length,c)
 const fit=(id:string,test:Conditions)=>supported(b,data.points.findIndex(p=>p.id===id)%b.places.length,test)&&
   api.fit(def,origin(test.gap),room(b,test,[id])).ok
 const binding=api.bind(def,{provider:family,key:permanent,revision:1,owner:'household',permitted:['P','R2','third'],
    place:{city:'Waterloo',level:1,room:'bedroom',anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1]}},
    {room:()=>room(b,c),ready,clear:()=>!c.blocked&&active.size===0,dismount:actor=>{const a=active.get(actor);if(a){api.release(a.ticket,"physics");active.delete(actor);events.push({actor,time,event:"handoff",id:data.points[a.index].id},{actor,time,event:"cancel",id:data.points[a.index].id})}}})
 const folds=b.places.map((_,i)=>b.model==='crib'?0:state?.folds[permanent]?.[i]??fold(tidy))
 function persist(){
   if(state){state.folds[permanent]=[...folds];checkpoint()}
 }
 const made=new Set<string>(state?.receipts)
 const events:{actor:string,time:number,event:string,id:string}[]=[]
 type Ticket=NonNullable<ReturnType<Furniture['reserve']>['token']>
 const active=new Map<string,{ticket:Ticket,start:number,exit?:number,blocked?:boolean,loaded:boolean,done:boolean,index:number,variant:number}>()
 let time=0,serial=0
 function request(actor:string,id:string,profile='adult',variant=0,distance=0){
   const index=data.points.findIndex(p=>p.id===id),p=data.points[index]
   if(!p||active.has(actor)||!Number.isInteger(variant)||distance<0||distance>1.77||!Number.isFinite(distance)||variant<0||variant>2)return false
   const e={profile,minute:720,reach:true,level:true,stance:true,clear:true}
   const offer=api.points(binding.id,actor,p.verb,e).find(o=>o.id===id)
   if(offer?.reason!=='ready')return false
   const {token}=api.reserve({id:binding.id,actor,target:id,producer:family,operation:String(++serial),expected:offer.expected},e)
   if(!token)return false
   active.set(actor,{ticket:token,start:time+approach(distance),loaded:false,done:false,index,variant})
   events.push({actor,time,event:'begin',id})
   return true
 }
 function exit(actor:string){
   const a=active.get(actor)
   if(!a?.done||a.exit!==undefined)return false
   a.exit=time;return true
 }
 function advanceTo(end:number){
   if(!Number.isSafeInteger(end)||end<time)throw Error('Invalid clock')
   while(time<end){
     time++
     for(const [actor,a] of active){
       const p=data.points[a.index],low=b.model==='floor',sit=p.verb==='sit',elapsed=time-a.start
       const emit=(event:string)=>events.push({actor,time,event,id:p.id})
       if(a.exit!==undefined){
         if(c.returning===false){if(!a.blocked)emit('exitBlocked');a.blocked=true;a.exit++;continue}
         if(time-a.exit===(sit?350:low?2040:1490)){
           api.release(a.ticket,'exit');active.delete(actor)
           if(!sit&&b.model!=='crib'){folds[a.index]=600;persist()}
           emit('vacated');emit('commit');emit('finish')
         }
         continue
       }
       if(a.done)continue
       if(!ready(p.id)||c.blocked||c.returning===false){
         api.release(a.ticket,a.loaded?'physics':'cancel');active.delete(actor);emit('cancel');continue
       }
       if(low&&elapsed===450)emit('brace')
       if(elapsed===(low?700:250)){
         const contact=api.contact(a.ticket,{actor,target:p.id,confirmed:true,profile:p.profiles[0],minute:720,level:true,reach:true,stance:true,clear:true})
         if(!contact.ok){api.release(a.ticket,a.loaded?'physics':'cancel');active.delete(actor);emit('cancel');continue}
         a.loaded=true;emit('contact')
       }
       if(elapsed===(low?900:450))emit(low?'gather':'edge')
       if(!sit&&elapsed===(low?1380:930))emit('crest')
       if(elapsed===(sit?450:low?2040:1590)){a.done=true;emit('occupied');emit('commit');emit('finish')}
     }
   }
 }
 function make(i:number,receipt:string){
   const key=JSON.stringify([permanent,receipt])
   if(!receipt||made.has(key)||!folds[i]||[...active.values()].some(a=>a.index===i))return false
   made.add(key);state?.receipts.push(key);folds[i]=0;persist();return true
 }
 return {binding,def,fit,request,advanceTo,exit,make,events,active,folds,now:()=>time,
   inspect:()=>({time,events,folds,record:api.read(binding.id,'household'),actors:[...active.keys()]}),
   release(){for(const a of active.values())api.release(a.ticket,a.loaded?'exit':'shutdown');active.clear();binding.release()}}
}
