import type {Furniture,Definition,Extension,Vec,Room,Pose} from '../furniture-asset-contract/index.ts'
type Asset=Definition['asset']
const prices={
 beam:[2100,860,560,41000,105000],chair:[520,860,540,9000,28000],
 table:[600,480,500,12000,19000],round:[980,553,980,12000,19000],magazine:[200,6,270,180,800]
}
export type Model=keyof typeof prices
export type Index=Record<Model,Pick<Asset,'files'|'levels'>&{recipe:Record<string,Pick<Extension['roles'][number],'grams'|'profile'>&Pick<Asset['parts'][number],'shapes'>>}>
export const family='waiting-room-furniture'
export const identity:Pose['rotation']=[0,0,0,1]
export function define(api:Furniture,index:Index,model:Model){
 const {recipe,...info}=index[model],fixed=model==='beam'||model==='round',paper=model==='magazine'
 const [w,h,d,dryGrams,cents]=prices[model]
 const stores:Extension['stores']=[]
 const sockets:Asset['sockets']=[],points:Extension['points']=[],slots:Extension['slots']=[],bearings:string[]=[]
 const slotsUsed=paper?['paper']:['base','plastic','wood','steel','upholstery']
 const roles=Object.entries(recipe).map(([id,{grams,profile}])=>({id,component:id,grams,profile,breakable:true,removable:!fixed||id!=='frame',children:[]}))
 const parts=roles.map(({id,grams})=>({id,parent:id==='frame'||paper?null:'frame',slots:slotsUsed,pivot:[0,0,0],
  mass:fixed?0:grams/1000,anchor:fixed?'bolted':'free',status:'solid',intact:id,replacement:null,shapes:recipe[id].shapes}))
 function socket(id:string,center:Vec,size:Vec=[.001,.001,.001],part=paper?'paper':'frame'){
  sockets.push({id,center,size,part,rotation:identity})
  return id
 }
 for(const shape of parts.find(p=>p.parent===null)!.shapes){
  const low=shape.type==='box'?-shape.size[1]/2:shape.type==='hull'?Math.min(...shape.vertices.map(v=>v[1])):0
  if(Math.abs(shape.center[1]+low)<1e-6)bearings.push(socket('base-'+bearings.length,[shape.center[0],0,shape.center[2]]))
 }
 if(model==='beam'||model==='chair')for(const [i,x] of (model==='beam'?[-.7,0,.7]:[0]).entries()){
  const id='seat-'+i,part='pan-'+i,entry=[socket(id+'-in',[x,1,.76],[.7,2,.7])]
  const pelvis=socket(id,[x,.46,0],undefined,part)
  points.push({id,part,entry,exit:entry,verb:'sit',handler:'sit',profiles:['adult'],required:['frame',part],spaces:[id],
   socket:pelvis,body:socket(id+'-body',[x,1,.4425],[.7,2,1.335]),targets:{pelvis,facing:pelvis,
    left:socket(id+'-l',[x-.105,0,.405]),right:socket(id+'-r',[x+.105,0,.405]),
    thighl:socket(id+'-tl',[x-.105,.46,.13],undefined,part),thighr:socket(id+'-tr',[x+.105,.46,.13],undefined,part)}})
 }
 if(model==='table'||model==='round')for(const x of [-.13,.13]){
  const id=x<0?'left':'right'
  // Inventory represents exposed supports as open bins. No enclosed capacity.
  const entry=[socket(id+'-entry',[x,1,.85],[.7,2,.7])]
  const hand=socket(id+'-hand',[x,h/1000,.135],undefined,'top')
  points.push({id,part:'top',verb:'use',handler:'browse',socket:hand,entry,exit:entry,body:entry[0],required:['frame','top'],
   profiles:['adult'],spaces:[id],targets:{hand,facing:hand,stance:entry[0]},slot:id,store:id})
  stores.push({id,anchor:id,point:id,types:[family,'parcel'],closure:'open',lock:null,inside:[230,12,310],
   opening:[230,12,310],grams:500,count:1,volume:230*12*310,rotations:[0]})
  slots.push({id,plane:socket(id,[x,h/1000,0],[.23,.001,.31],'top'),
   bounds:socket(id+'-bounds',[x,h/1000+.006,0],[.23,.012,.31],'top'),grams:500})
 }
 const grips=fixed?[]:[{id:'carry',operators:[paper?[socket('edge',[.1,.003,0])]:
  [-1,1].map((s,i)=>socket('grip-'+i,model==='chair'?[s*.23,.39,0]:[s*.27,.45,0]))]}]
 const asset={...info,version:1,item:family,model,reference:'campus-bench',origin:paper?'underside':'floor',budget:paper?'small':'prop',seed:421,
  sources:[{date:'2025-01-01',url:'https://files.globalfurnituregroup.com/files/resources/pricelist_cdn/seating/EN_Seating_Full_Version_06_01_25.pdf#page=123',dimensions:[w,h,d].map(n=>n/1000)}],
  inputs:[],variants:[{id:'stock',outputs:[0,1,2].map(i=>'stock-l'+i+'.glb'),tint:{}}],slots:slotsUsed.map(id=>({id})),
  parts,sockets,joints:[],clips:[],batches:paper?[]:[{id:'body',parts:parts.map(p=>p.id)}]}
 const result=api.define(asset,{version:1,variant:'stock',revision:1,family,kind:points.length?'chair':'functional',
  mount:fixed?'fixed':'free',supports:[paper?'surface':'floor'],bearings,installation:[],size:[w,h,d],hands:paper?1:2,
  dryGrams,cents,valuationRevision:1,roles,points,stores,grips,slots,levels:[0,1,2].map(()=>structuredClone(sockets))})
 if(!result.ok)throw Error(model+JSON.stringify(result.errors))
 return result.definition
}
export type Host={key:string,city:'Waterloo'|'Kitchener',level:number,x:number,y:number,z:number,yaw:number,
 kind:'clinic'|'hs',route:(x:number,z:number)=>boolean,obstacles:Room['obstacles'],gap:(p:Vec)=>number|undefined}
export function plan(host:Host,pitch=700){
 if(pitch!==700)throw Error('Unsupported seat pitch')
 const rows:{model:Model,x:number,z:number,y:number,yaw:number,side?:number}[]=[]
 const add=(model:Model,u:number,v:number,yaw=0,y=0,side?:number)=>{
  const c=Math.cos(host.yaw),s=Math.sin(host.yaw)
  rows.push({model,x:host.x+u*c+v*s,z:host.z+v*c-u*s,y:host.y+y,yaw:host.yaw+yaw,side})
 }
 const hs=host.kind==='hs',z=hs?-9.433:3
 if(!hs){
  for(const x of [-1.75,.35])add('beam',x,3,Math.PI)
  for(const x of [1.75,2.45])add('chair',x,3,Math.PI)
 }
 for(const x of hs?[-4.63,4.63]:[-3.95,-3.1]){
  add(hs?'round':'table',x,z)
  for(const side of [-1,1])add('magazine',x+side*.13,z,side>0?Math.PI/45:0,hs?.553:.48,side)
 }
 return {host,rows}
}
