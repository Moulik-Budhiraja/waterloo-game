import {define,type Extension,type Definition,type Vec} from '../furniture-asset-contract/index.ts'
export const item='patio-and-outdoor-furniture'
export const models=['shell','sling','pair','family','muskoka','wicker','shade','gas','kettle','tower'] as const
export type Model=typeof models[number]
type Asset=Definition['asset']
type Input={model:number[],parts:Record<string,{volume:number}>,feet:Record<string,Vec>}
export function variant(shape:number,finish:number){
 if(![shape,finish].every(n=>Number.isInteger(n)&&n>=0&&n<100))throw Error('Invalid draw')
 return [Number(shape>=60),Math.floor(finish/25)]
}
export function distribute(stock:Input['parts'],grams:number){
 const ids=Object.keys(stock),rest=grams-ids.length
 if(rest<0||!ids.length||!Number.isSafeInteger(grams)||ids.some(k=>!(stock[k].volume>0&&Number.isFinite(stock[k].volume))))throw Error('Invalid stock')
 const total=ids.reduce((a,k)=>a+stock[k].volume,0)
 const shares=ids.map(id=>{
   const share=rest*stock[id].volume/total
   return {id,grams:1+Math.floor(share),fraction:share%1}
 }).sort((a,b)=>b.fraction-a.fraction||a.id.localeCompare(b.id))
 const left=grams-shares.reduce((a,p)=>a+p.grams,0)
 return new Map(shares.map((p,i)=>[p.id,p.grams+Number(i<left)]))
}
const metric=(a:number[])=>a.map(x=>x/1000) as Vec
const sides=[-1,1]
export function extension(name:Model,a:Asset,raw:Input):Extension{
 const [w,h,d,dryGrams,cents]=raw.model,size:Vec=[w,h,d]
 const mass=distribute(raw.parts,dryGrams)
 const roles:Extension['roles']=a.parts.map(({id,slots})=>({
   id,component:id,grams:mass.get(id)!,breakable:true,children:[],
   removable:/^(leg|pad|pillow|board|rib|slat|wheel|lid|grate)/.test(id),
   profile:slots[0]==='cloth'?'upholstery':slots[0]==='wood'?'wood':['resin','weave','rubber'].includes(slots[0])?'plastic':
     ['gas','kettle','tower'].includes(name)?'steel':'metal'
 }))
 function socket(id:string,c:Vec,extent:Vec=[10,10,10],part='frame',yaw=0){
   a.sockets.push({id,part,center:metric(c),size:metric(extent),rotation:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]})
   return id
 }
 const legs=Object.keys(raw.feet),bearings=legs.map(k=>socket('bearing-'+k,raw.feet[k],undefined,k))
 const points:Extension['points']=[],slots:Extension['slots']=[],installation:string[]=[]
 const required=['frame',...legs]
 function slot(id:string,part:string,c:Vec,x:number,z:number,grams=5000){
   slots.push({id,plane:socket(id,c,[x,1,z],part),bounds:socket(id+'-load',[c[0],c[1]+100,c[2]],[x,200,z],part),grams})
 }
 function seat(id:string,part:string,x:number,y:number,z:number,depth:number,side=false){
   const front=depth/2,angle=side?Math.PI/2:0
   function mark(key:string,u:number,v:number,t:number,extent?:Vec,turn=0){
     const c:Vec=side?[x+t,v,z-u]:[x+u,v,z+t]
     return socket(id+'-'+key,c,extent,part,angle+turn)
   }
   const pelvis=mark('pelvis',0,y,0),targets:Record<string,string>={pelvis,facing:mark('facing',0,y,0),
     left:mark('left',-100,0,front+200),right:mark('right',100,0,front+200),stance:mark('stance',0,0,front+380),
     wait:mark('wait',0,0,front+1880)}
   for(const i of sides)targets[i<0?'thighL':'thighR']=mark(i<0?'thigh-l':'thigh-r',100*i,y+(name==='muskoka'?10:0),120,[120,1,160])
   const entry=[mark('front',0,1000,front+450,[600,2000,900])]
   if(name==='sling')for(const i of sides){
     const k=i<0?'west':'east'
     entry.push(mark(k,i*680,1000,0,[600,2000,900],i*Math.PI/2))
     targets[k]=mark(k+'-stance',i*610,0,0,undefined,i*Math.PI/2)
     targets[k+'Wait']=mark(k+'-wait',i*2110,0,0)
   }
   const chain=[...required,part,...roles.filter(r=>r.id.startsWith('slat-')||r.id==='base-'+id.at(-1)).map(r=>r.id)]
   points.push({id,part,socket:pelvis,verb:'sit',handler:'sit',profiles:[name==='sling'?'chair':'couch'],entry,exit:entry,
     body:mark('space',0,775,150,[600,1550,depth+300]),required:[...new Set(chain)],spaces:id==='seat-1'||id==='seat-3'?[id,'knee']:[id],targets})
 }
 function control(part:string,c:Vec,motion?:Extension['points'][number]['motion']){
   const side=part==='handle',yaw=side?Math.PI/2:0,[x,y,z]=c
   const pos=(f:number,v:number):Vec=>side?[x+400+f,v,z-100]:[x,v,z+440+f]
   const hand=socket(part+'-touch',c,[60,60,60],part)
   const lane=socket(part+'-lane',pos(600,1000),[600,2000,600],'frame',yaw)
   points.push({id:part,part,socket:hand,verb:'use',handler:part,profiles:['adult'],entry:[lane],exit:[lane],
     body:socket(part+'-body',pos(0,1000),[600,2000,600]),required:[...required,part,...motion?[motion.part]:[]],
     spaces:[part],targets:{hand,stance:socket(part+'-stand',pos(0,0)),facing:socket(part+'-face',pos(0,0),undefined,'frame',yaw+Math.PI),
     wait:socket(part+'-wait',pos(1500,0))},motion})
 }
 const chairs={shell:[370,490],sling:[460,440],muskoka:[406,540]}
 const chair=chairs[name as keyof typeof chairs]
 if(chair)seat('seat',name==='muskoka'?'slat-3':'seat',0,chair[0],0,chair[1])
 if(name==='wicker'){
   seat('seat-1','pad-1',45,390,-365,650);seat('seat-2','pad-2',685,390,-365,650);seat('seat-3','pad-3',-640,390,365,650,true)
   slot('tray','frame',[-640,390,-365],360,360)
 }
 if(name==='pair'||name==='family')for(const {x,z} of dining(name))slot('setting-'+slots.length,'top',[x,h,Math.sign(z)*(d/2-200)],360,300)
 if(name==='shade'){
   installation.push(socket('sail',[0,1690,0],[2700,1400,2700]))
   control('button',[0,900,1320],{part:'runner',kind:'slide',axis:[0,1,0],travel:-.22,sweep:socket('travel',[0,1460,0],[76,332,76])})
 }
 if(name==='gas'||name==='kettle'){
   const gas=name==='gas',y=gas?900:760,pivot=gas?-250:-275
   const sweep=socket('sweep',[0,y+310,0],[700,660,1120])
   control('handle',[gas?328:277,y+60,pivot+200],{part:'lid',kind:'hinge',axis:[1,0,0],travel:-Math.PI/2,sweep})
   for(const i of gas?sides:[0]){
     control(gas?'knob-'+(i+1):'vent',[i*130,gas?820:620,d/2])
     slot('cook-'+(i+1),'grate',[i*130,y,0],gas?220:300,gas?320:300,3000)
     socket('heat-'+(i+1),[i*130,gas?840:690,0],undefined,gas?'burner-'+(i+1):'bed')
   }
 }
 if(name==='tower'){control('knob',[0,1000,d/2]);socket('heat',[0,1560,0],undefined,'emitter')}
 if(name==='gas'||name==='tower')socket('fuel',name==='gas'?[0,477,-159]:[0,360,218],undefined,'socket')
 const single=chair||name==='pair'||name==='kettle'
 const operators=single?[sides.map(i=>socket('lift-'+(i+1),[i*225,chair?chair[0]-30:name==='pair'?h-30:650,chair?chair[1]/2-16:name==='pair'?350:170]))]:
   sides.map(i=>sides.map(j=>socket('carry-'+(i+1)+'-'+(j+1),[i*(['shade','tower'].includes(name)?180:w/2),600,j*180])))
 return {version:1,variant:'finish-0',revision:1,family:item,kind:chair?'chair':'functional',mount:'free',supports:['floor'],bearings,
   installation,size,hands:2,dryGrams,cents,valuationRevision:1,roles,points,stores:[],slots,grips:[{id:'lift',operators,rating:{size,grams:dryGrams}}],
   levels:a.levels.map(()=>a.sockets)}
}
export function dining(name:'pair'|'family'){
 return sides.flatMap(i=>(name==='pair'?[0]:[-400,400]).map(x=>({x,z:i*(name==='pair'?1000:1065),yaw:i>0?Math.PI:0})))
}
export function catalogue(rows:{asset:Asset,data:Extension}[]){
 const result=new Map<string,Definition>()
 for(const {asset,data} of rows)for(const {id:variant} of asset.variants){
   const r=define(asset,{...data,variant})
   if(!r.ok)throw Error(JSON.stringify(r.errors))
   if(result.has(r.definition.key))throw Error('Duplicate '+r.definition.key)
   result.set(r.definition.key,r.definition)
 }
 return result
}
