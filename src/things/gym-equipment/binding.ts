import {tracks,type Kind} from './station.ts'
import {cost} from './cost.ts'
import {define,type Furniture,type Placement,type Vec,type Providers} from '../furniture-asset-contract/index.ts'
import {itemId,type Inventory,type Change,type Place} from '../inventory-and-ownership/index.ts'

export const entries:Record<Kind,Vec>={
  treadmill:[0,262,1009],elliptical:[-214,270,250],bike:[0,900,200],rower:[0,360,-40],
  'power-rack':[0,80,1200],bench:[0,492,0],'dumbbell-rack':[0,758,0],
  'cable-machine':[0,510,550],kettlebell:[0,284,0],mat:[0,6,885],'punching-bag':[0,1430,180]
}
export const side=(k:Kind)=>k==='elliptical'?-1:['bike','rower','bench'].includes(k)?1:0
export function stance(k:Kind):Vec{
  const [w,,d]=tracks[k],s=side(k)
  return s?[s*(w/2+350),0,entries[k][2]]:[0,0,d/2+350]
}
const slots=(k:Kind)=>k==='bench'?['left','right']:k==='dumbbell-rack'?
  Array.from({length:21},(_,i)=>'rack-'+(1+Math.floor(i/7))+'-'+(1+i%7)):[]
export const metres=(v:Vec)=>v.map(n=>n/1000) as Vec
export function definition(k:Kind,register:typeof define=define){
  const [w,h,d,dryGrams,cents]=tracks[k],size:Vec=[w,h,d],bounds=metres(size)
  const rotation=[0,0,0,1],sockets:{id:string,center:Vec,size:Vec,rotation:number[],part:string}[]=[]
  function socket(id:string,mm:Vec,extent:Vec=[10,10,10]){
    sockets.push({id,center:metres(mm),size:metres(extent),rotation,part:'frame'})
    return id
  }
  const bearings=[-1,1].flatMap((a,i)=>[-1,1].map((b,j)=>socket('foot-'+i+'-'+j,[a*(w/2-15),0,b*(d/2-15)])))
  const base=stance(k),entry=[socket('approach',[base[0],900,base[2]],[700,1800,700])]
  const body=socket('working',[0,1100,0],[Math.max(w,900),2200,Math.max(1300,d)])
  const targets={stance:socket('stance',base),hand:socket('handle',entries[k]),facing:'handle'}
  const exercise={id:'exercise',verb:'use',handler:'exercise',part:'frame',socket:'handle',entry,exit:entry,
    required:['frame'],profiles:['adult'],body,spaces:['station'],targets}
  const stores=slots(k).map(id=>({id,point:id,anchor:'home-'+id,types:['dumbbell'],closure:'open',lock:null,
    inside:[330,210,210],opening:[330,210,210],grams:5000,volume:330*210*210,count:1,rotations:[0]}))
  const points=[exercise,...stores.map(({id},i)=>{
    const center:Vec=k==='bench'?[i?290:-290,365,-352]:[(i%7-3)*377,416+342*Math.floor(i/7),115-115*Math.floor(i/7)]
    const hand=socket(id,center)
    return {...exercise,id,socket:hand,store:id,targets:{...targets,hand}}
  })]
  const outputs=[0,1,2].map(i=>'club-l'+i+'.glb'),{triangles,...file}=cost[k]
  const asset={version:1,item:'gym-equipment',model:k,reference:'room',origin:'floor',budget:k==='kettlebell'?'small':'prop',seed:0,
    sources:[{date:'2026-12-25',url:'https://athletics.uwaterloo.ca/',dimensions:bounds}],inputs:[],
    variants:[{id:'club',outputs,tint:{}}],levels:outputs.map((_,i)=>({bounds,eligible:i===0,maxInstances:1})),
    slots:[{id:'finish'}],sockets,joints:[],clips:[],
    parts:[{id:'frame',parent:null,slots:['finish'],pivot:[0,0,0],mass:dryGrams/1000,anchor:'free',status:'solid',intact:'frame',
      replacement:null,shapes:[{id:'base',type:'box',center:[0,h/2000,0],rotation,size:bounds}]}],
    files:Object.fromEntries(outputs.map((name,i)=>[name,{...file,textureBytes:0,parts:{frame:{triangles:i?0:triangles,colourDraws:i?0:2,shadowDraws:0}}}]))}
  const result=register(asset,{version:1,variant:'club',revision:1,family:asset.item,kind:'functional',
    mount:['bike','bench','kettlebell','mat'].includes(k)?'free':'fixed',supports:['floor'],bearings,installation:[],size,hands:2,dryGrams,cents,valuationRevision:1,
    roles:[{id:'frame',component:'frame',grams:dryGrams,profile:k==='mat'||k==='punching-bag'?'upholstery':'steel',children:[],breakable:true,removable:false}],
    points,stores,grips:[],slots:[],levels:outputs.map(()=>structuredClone(sockets))})
  if(!result.ok)throw Error(k+JSON.stringify(result.errors))
  return result.definition
}

export function bind(api:Furniture,inv:Inventory,k:Kind,p:Placement,h:Providers){
  const def=definition(k,api.define),root=itemId(p.provider,p.key),names=slots(k)
  const units=names.map((key,i)=>({key,owner:p.owner,permitted:p.permitted,
    def:{kind:'dumbbell',mass:k==='bench'?4000:5000-1000*Math.floor(i/7),size:[320,200,200] as Vec,hands:1 as const},
    place:{parent:root,slot:key}}))
  if(!inv.get(root))inv.register(p.provider,p.revision,{units:[api.registration(def,p),...units]})
  const handle=api.bind(def,p,h)
  function children(slot='rack-2-4'){
    return k==='kettlebell'?[root]:names.filter(n=>k==='bench'||n===slot).map(n=>itemId(p.provider,n))
  }
  const home=(id:string):Place=>id===root?p.place:{parent:root,slot:JSON.parse(id)[1]}
  const ready=(slot?:string)=>children(slot).every(id=>{
    const current=inv.get(id)?.place,expected=home(id)
    return current&&('parent' in expected?'parent' in current&&current.parent===root&&current.slot===expected.slot:
      'anchor' in current&&current.anchor===p.place.anchor)
  })
  function transfer(actor:string,mode:'hold'|'return',slot?:string){
    const ids=children(slot)
    if(!ids.length)return true
    if(actor!==p.owner&&!p.permitted?.includes(actor))return false
    if(ids.some(id=>{
      const item=inv.get(id)
      return !item||item.owner!==p.owner||item.sealedBy||item.holder&&item.holder!==actor
    }))return false
    if(mode==='hold'&&!ready(slot))return false
    const changes:Change[]=ids.map(id=>mode==='hold'?{id,kind:'hold'}:{id,kind:'move',place:home(id)})
    const q={actor,producer:p.provider,serial:inv.serial(p.provider),expected:{},minute:0,changes}
    const plan=inv.preview(q)
    return plan.status==='valid'&&inv.commit({...q,expected:plan.expected}).status==='committed'
  }
  return {handle,children,ready,transfer}
}
