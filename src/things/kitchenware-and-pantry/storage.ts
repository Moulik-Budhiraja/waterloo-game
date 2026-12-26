import {createInventory,itemId} from '../inventory-and-ownership/index.ts'
import type {Furniture,Pose} from '../furniture-asset-contract/index.ts'
import type {readAsset} from '../asset-pipeline/index.ts'
import {unit,utensils,type Unit} from './index.ts'

export function capacity(width=76,grams=1772,count=4){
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
  const load=graph.load(cabinet)
  if(!load||!('row' in load))throw Error('missing cabinet load')
  return {ok:true,load:load.row}
 }catch(error){
  if(['cabinet','0','1','2','3'].some(k=>graph.get(itemId('test',k))))throw Error('partial batch')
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
