import type {Furniture,Placement,Providers,Extension} from '../furniture-asset-contract/index.ts'
import {readAsset} from '../asset-pipeline/index.ts'
import type {Kind} from './index.ts'

export function defineCase(furniture:Furniture,kind:Kind,raw:unknown){
 const asset=readAsset(raw),board=!['dice','deck'].includes(kind)
 const data:Extension={
  version:1,variant:'plain',revision:1,family:asset.model,kind:'functional',mount:'free',
  supports:['table','shelf','floor'],bearings:['base'],installation:[],hands:board?2:1,
  size:board?[280,55,280]:kind==='deck'?[68,22,93]:[40,24,24],
  dryGrams:board?420:kind==='deck'?10:8,cents:board?3000:kind==='deck'?800:300,valuationRevision:1,
  roles:asset.parts.map(p=>({id:p.id,component:p.id,grams:Math.round(p.mass*1000),profile:board?'wood':'plastic',
   breakable:true,removable:p.id==='lid',children:[]})),
  points:[{id:'play',part:'tray',socket:'hand',verb:'use',handler:'tabletop',profiles:['adult'],
   entry:['exit'],exit:['exit'],body:'body',required:['tray'],spaces:['play'],targets:{hand:'hand',stance:'stance',facing:'facing'}}],
  stores:[],slots:[],grips:board?[{id:'both',operators:[['left','right']]}]:
   ['left','right'].map(id=>({id,operators:[[id]]})),levels:[asset.sockets,asset.sockets,asset.sockets]
 }
 const result=furniture.define(asset,data)
 if(!result.ok)throw Error(JSON.stringify(result.errors))
 return result.definition
}

export async function bindCase(furniture:Furniture,kind:Kind,placement:Placement,providers:Providers,signal:AbortSignal){
 const model=kind==='deck'||kind==='dice'?kind:'board'
 const response=await fetch('/assets/things/tabletop-and-bar-games-equipment/'+model+'-case/manifest.json',{signal})
 if(!response.ok)throw Error('Missing case '+model)
 const definition=defineCase(furniture,kind,await response.json())
 signal.throwIfAborted()
 return furniture.bind(definition,placement,providers)
}

export function defineBar(furniture:Furniture,raw:unknown){
 const asset=readAsset(raw),kind=asset.model,lane=kind==='shuffleboard',wall=kind==='bristle'
 const part=lane?'maple':'face'
 const data:Extension={
  version:1,variant:'plain',revision:1,family:kind,kind:'functional',mount:'fixed',
  supports:[wall?'wall':'floor'],bearings:['bearing'],installation:lane?['clear','other']:['clear'],hands:1,
  size:lane?[3800,840,700]:wall?[450,725,193]:[600,2100,500],
  dryGrams:lane?150000:wall?5000:68000,cents:lane?220000:wall?8000:180000,valuationRevision:1,
  roles:asset.parts.map(p=>({id:p.id,component:p.id,grams:Math.round(p.mass*1000),
   profile:p.id==='wires'?'steel':p.id==='cabinet'?'plastic':'wood',breakable:true,removable:false,children:[]})),
  points:[{id:'play',part,socket:'hand',verb:'use',handler:'tabletop',profiles:['adult'],
   entry:['exit'],exit:['exit'],body:'clear',required:[part],spaces:['play'],targets:{hand:'hand',stance:'stance',facing:'facing'}}],
  stores:[],slots:[],grips:[],levels:[asset.sockets,asset.sockets,asset.sockets]
 }
 const result=furniture.define(asset,data)
 if(!result.ok)throw Error(JSON.stringify(result.errors))
 return result.definition
}
