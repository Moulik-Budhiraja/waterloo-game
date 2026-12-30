import type {Definition,Furniture,Room,Vec} from '../furniture-asset-contract/index.ts'
import {origin,family} from './catalogue.ts'
import stock from '../../../public/assets/things/soft-furnishings/windows.json' with {type:'json'}

export const treatments=['lined','lace','vertical','venetian','roller','flag','foil'] as const
export type Treatment=typeof treatments[number]
export const fixed=(k:Treatment)=>k==='flag'||k==='foil'
export const pair=(k:Treatment)=>k==='lined'||k==='lace'
export function dimensions(kind:Treatment,w:number,h:number,f:number){
 if(!(Number.isFinite(f)&&f>=0&&f<=1))throw Error('Invalid closure')
 return {count:kind==='vertical'?Math.ceil(w/80):kind==='venetian'?Math.ceil(h/20):0,
  angle:90-75*f,gap:w*(1-f),drop:h*f,track:w+(pair(kind)?250:0)}
}
export function definition(api:Furniture,k:Treatment,w:number,h:number){
 const model=`${k}-${w}-${h}` as keyof typeof stock
 const rec=stock[model]
 if(!rec)return
 const [dryGrams,cents]=[[2400,6500],[1100,3800],[3200,8500],[2100,5000],[1500,4500],[450,1800],[300,500]][treatments.indexOf(k)]
 const {track}=dimensions(k,w,h,0)
 const width=Math.max(track,w+(k==='vertical'?90:k==='venetian'?30:k==='foil'?10:0))
 const height=h+450+(pair(k)?80:k==='venetian'?13:0)
 const size=[width,height,100],metric=(...a:number[])=>a.map(x=>x/1000) as Vec
 const sockets:Definition['asset']['sockets']=[]
 function socket(id:string,center:Vec,size:Vec=[.001,.001,.001]){
  sockets.push({id,part:'rail',center,size,rotation:origin.rotation})
  return id
 }
 const bearings=[-1,0,1].map((s,i)=>socket('hanger-'+i,metric(s*(track/2-50),450,0)))
 const stance=socket('stance',metric(0,100-h,400),[.7,2,.7])
 const hand=socket('hand',metric(pair(k)?w/2:k==='roller'?0:w/2+10,pair(k)?-h/2:k==='roller'?0:-800,45))
 const facing=socket('facing',metric(0,100-h,0))
 const roles=['rail','field'].map((id,i)=>({id,component:id,grams:dryGrams/2,breakable:true,removable:i===1,
  profile:!i||k==='foil'||k==='venetian'?'metal':k==='vertical'?'plastic':'upholstery',children:i?[]:['field']}))
 const parts=roles.map(({id,grams},i)=>({id,parent:i?'rail':null,slots:[i?'surface':'hardware'],pivot:[0,0,0],mass:grams/1000,
  anchor:'breakaway',intact:id,replacement:null,status:'solid',shapes:[{id:i?'sweep':'mount',type:'box',
   center:metric(0,i?(450-height)/2:225,0),size:metric(width,i?height-450:450,100),rotation:origin.rotation}]}))
 const result=api.define({version:1,item:family,model,reference:'campus-bench',origin:'support',budget:'prop',seed:0,
  sources:[{date:'2026-12-25',url:'https://www.ikea.com/ca/en/p/bergnejlika-lace-curtains-1-pair-white-with-heading-tape-60598138/',dimensions:rec.bounds[0]}],
  inputs:[],variants:[{id:'stock',outputs:Object.keys(rec.files),tint:{}}],levels:rec.bounds.map(bounds=>({bounds,maxInstances:56,eligible:true})),
  slots:[{id:'hardware'},{id:'surface'}],joints:[],clips:[],files:rec.files,sockets,parts},
  {version:1,variant:'stock',revision:1,family,kind:fixed(k)?'decorative':'functional',reason:'Fixed private hanging',
   mount:'fixed',supports:['ceiling','header'],bearings,installation:[],size,hands:2,dryGrams,cents,valuationRevision:1,roles,
   stores:[],slots:[],grips:[],levels:rec.bounds.map(()=>sockets),points:fixed(k)?[]:[{id:'draw',part:'rail',socket:hand,
    verb:'use',handler:'draw',profiles:['adult'],entry:[stance],exit:[stance],body:stance,required:['rail','field'],spaces:['draw'],
    targets:{hand,stance,facing}}]})
 if(!result.ok)throw Error(JSON.stringify(result.errors))
 return result.definition
}
export type Opening={singleAperture?:boolean,persistent?:boolean,endpoint?:()=>number,id:string,kind:Treatment,width:number,height:number,depth?:number,room:Room,
 changed?:(f:number,receipt:string,revision:number)=>void,approved:(depth:number)=>boolean,privateStudent?:boolean}
export function fitOpening(api:Furniture,o:Opening){
 const {kind,width,height,room}=o
 if(fixed(kind)&&!o.privateStudent)return
 const def=definition(api,kind,width,height)
 if(!def)return
 for(const depth of o.depth===undefined?Array.from({length:11},(_,i)=>500+i*10):[o.depth]){
  if(!Number.isFinite(depth)||depth<500||!o.approved(depth))continue
  const pose={...origin,center:[0,0,depth/1000] as Vec}
  const fit=api.fit(def,pose,room)
  if(fit.ok&&fit.sockets.filter(s=>def.data.bearings.includes(s.id)).every(s=>{
   const gap=room.support.gap(s.center)
   return gap!=null&&gap>=0&&gap<=.001
  }))return {def,depth,fit}
 }
}
export type Grant={reserve:()=>boolean,contact:()=>boolean,release:()=>void,clear:(from:number,to:number)=>boolean}
export function operation(kind:Treatment,initial:number,commit:(f:number,receipt:string)=>void,prior?:string){
 let f=initial,held:Grant|undefined,touched=false
 const receipts=new Map<string,number>()
 if(prior)receipts.set(prior,initial)
 function withdraw(){
  const g=held
  held=undefined;touched=false;g?.release()
 }
 function start(g:Grant){
  if(held||fixed(kind)||!g.clear(f,f)||!g.reserve())return false
  held=g;return true
 }
 function contact(g:Grant){
  if(g!==held||touched)return false
  if(!g.clear(f,f)||!g.contact()){withdraw();return false}
  return touched=true
 }
 function move(g:Grant,to:number,receipt:string){
  if(receipts.has(receipt))return receipts.get(receipt)===to
  if(!receipt||g!==held||!touched||!Number.isFinite(to)||to<0||to>1)return false
  if(!g.clear(f,to)){withdraw();return false}
  commit(to,receipt);f=to;receipts.set(receipt,to)
  if(!f||f===1)withdraw()
  return true
 }
 return {start,contact,move,withdraw,fraction:()=>f}
}

// A use token ends at contact. The activity owner holds the moving space until withdrawal.
export function furnitureGrant(api:Furniture,id:string,actor:string,operationId:string,
 evidence:()=>import('../furniture-asset-contract/index.ts').Evidence,
 activity:{claim:()=>boolean,release:()=>void,sweep:(a:number,b:number)=>boolean}):Grant{
 let token:ReturnType<Furniture['reserve']>['token'],active=false
 return {
  reserve(){
   const point=api.points(id,actor,'use',evidence()).find(p=>p.id==='draw'&&p.reason==='ready')
   if(!point||!activity.claim())return false
   active=true
   try{
    token=api.reserve({id,actor,target:'draw',expected:point.expected,producer:'window-life',operation:operationId},evidence()).token
    return !!token
   }finally{if(!token){active=false;activity.release()}}
  },
  contact(){
   if(!token)return false
   const result=api.contact(token,{...evidence(),confirmed:true,actor,target:'draw'})
   token=undefined
   return result.ok
  },
  clear(a,b){
   const e=evidence()
   return e.level&&e.clear&&e.stance&&e.reach&&activity.sweep(a,b)
  },
  release(){
   if(token)api.release(token,'withdraw')
   token=undefined
   if(active)activity.release()
   active=false
  }
 }
}
