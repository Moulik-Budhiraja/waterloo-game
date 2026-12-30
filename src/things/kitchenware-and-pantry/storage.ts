import {createInventory,itemId} from '../inventory-and-ownership/index.ts'
import type {Furniture,Pose} from '../furniture-asset-contract/index.ts'
import type {readAsset} from '../asset-pipeline/index.ts'
import {unit,utensils,type Unit} from './index.ts'

function capacityGraph(width:number,grams:number,count:number){
 const graph=createInventory(),cabinet=itemId('test','cabinet')
 const inside:[number,number,number]=[340,160,100]
 try{
  graph.register('test',1,{units:[
   {key:'cabinet',owner:'home',def:{kind:'store',fixed:true,size:[380,200,140],mass:4000,
    bins:{row:{inside,opening:[width,160,100],count,grams,volume:340*160*100,rotations:[0]}}},
    place:{anchor:'wall',city:'Kitchener',room:'test',level:0,xyz:[0,0,0],q:[0,0,0,1]}},
   ...Array.from({length:4},(_,i)=>{
    const r=unit('tin-'+(i+1))
    return {key:String(i),owner:'home',permitted:['player'],place:{parent:cabinet,slot:'row',position:String(i)},
     def:{kind:'tin',size:r.size,mass:r.mass}}
   })]})
  return graph
 }catch(error){
  if(['cabinet','0','1','2','3'].some(k=>graph.get(itemId('test',k))))throw Error('partial batch')
  throw error
 }
}
export function contained(){
 const graph=capacityGraph(76,1772,4),id=itemId('test','0')
 const request={actor:'player',producer:'test',serial:1,expected:{},minute:720,changes:[{id,kind:'hold' as const}]}
 const plan=graph.preview(request)
 if(plan.status!=='valid'||graph.commit({...request,expected:plan.expected}).status!=='committed')throw Error('Contained hold failed')
 const restored=createInventory(JSON.parse(JSON.stringify(graph.save())))
 return {unit:restored.get(id),load:restored.load(itemId('test','cabinet'))}
}
export function capacity(width=76,grams=1772,count=4){
 try{
  const load=capacityGraph(width,grams,count).load(itemId('test','cabinet'))
  if(!load||!('row' in load))throw Error('missing cabinet load')
  return {ok:true,load:load.row}
 }catch(error){
  return {ok:false,reason:String(error)}
 }
}

export function register(service:Furniture,a:ReturnType<typeof readAsset>,r:Unit){
 const tray=r.form==='tray',inside=tray?[75,45,240]:[49,110,53]
 const stores=Array.from({length:4},(_,i)=>{
  const id='cell-'+i
  return {id,anchor:id,types:tray?[utensils[i]]:['jar'],closure:'open',lock:null,point:id,inside,opening:inside,
   volume:inside.reduce((x,y)=>x*y),grams:tray?650:100,count:tray?6:1,rotations:[0]}
 })
 const result=service.define(a,{version:1,variant:r.key,revision:1,family:r.form,kind:'functional',mount:'free',
  supports:['shelf'],bearings:['support'],installation:[],size:r.size,hands:2,dryGrams:r.mass,cents:r.cents,valuationRevision:1,
  roles:[{id:'pantry',grams:r.mass,component:'frame',profile:tray?['wood','steel','plastic'][r.variant]:'wood',breakable:true,removable:true,children:[]}],
  points:stores.map(({id})=>({id,part:'pantry',socket:id,verb:'use',handler:'pantry',profiles:['adult'],
   entry:['stance'],exit:['stance'],body:'stance',required:['pantry'],spaces:[id],store:id,
   targets:{hand:id,stance:'stance',facing:'facing'}})),stores,
  grips:[{id:'pair',operators:[['grip-left','grip-right']]}],slots:[],levels:[a.sockets,a.sockets,a.sockets]})
 if(!result.ok)throw Error(JSON.stringify(result.errors))
 const origin:Pose={center:[0,0,0],rotation:[0,0,0,1]}
 const check=service.fit(result.definition,origin,{instance:r.key,support:{id:'shelf',pose:origin,ancestors:[],gap:v=>v[1]},
  obstacles:[],required:stores.map(s=>s.id),connected:true,route:()=>true})
 if(!check.ok||!service.catalogue({family:r.form}).some(v=>v.key===result.definition.key))throw Error(JSON.stringify(check))
 return check
}

// Evaluate the withdrawal in drawer coordinates. A visible stem alone does
// not prove the utensil can clear the lip or its neighbours.
export function exposed(pieces:readonly {id:string,key:string,x:number,y:number}[],travel:number,
 confirmed:boolean,blocked:(x:number,y:number,z:number,width:number,depth:number)=>boolean){
 if(!confirmed||travel!==300)return []
 return pieces.filter(p=>{
  const r=unit(p.key),[w,h,d]=r.size
  if(pieces.some(other=>other.x===p.x&&other.y>p.y))return false
  const z=travel-153.5
  if(z-d/2<5||w+8>75||p.y+h>50)return false
  return !blocked(p.x,p.y+h,z,w+8,d+8)
 }).map(p=>p.id).sort()
}
