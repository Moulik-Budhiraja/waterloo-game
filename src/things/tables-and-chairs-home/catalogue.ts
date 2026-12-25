import models from './models.json' with {type:'json'}
import {freeze} from '../inventory-and-ownership/graph.ts'
import type {Furniture,Vec,Definition} from '../furniture-asset-contract/index.ts'
import type {Asset} from '../furniture-asset-contract/geometry.ts'
export type Design=typeof models[number]
export const family='tables-and-chairs-home'
export const catalogue=freeze(models)
export const backs=['ladder','spindle','padded','shell']
export const design=(name:string,era='recent')=>{
 const row=catalogue.find(m=>m.name===name&&m.era===era)
 if(!row)throw Error('Unknown construction '+name+'/'+era)
 return row
}
export function define(api:Furniture,m:Design,raw:Pick<Asset,'files'|'parts'>){
 const stool=m.name==='stool',seat=!m.load,[w,h,d]=m.size
 const sockets:Asset['sockets']=[]
 function socket(id:string,x:number,y:number,z:number,size:Vec=[10,10,10],part='top'){
  sockets.push({id,part,center:[x/1000,y/1000,z/1000],rotation:[0,0,0,1],size:size.map(n=>n/1000) as Vec})
  return id
 }
 const bearings=raw.parts.filter(p=>/^(leg|foot)-/.test(p.id)).map(p=>socket('base-'+p.id,p.pivot[0]*1000,0,p.pivot[2]*1000,[10,1,10],p.id))
 const sy=stool?630:461,a=stool?90:100,y=stool?190:0,z=stool?195:480
 const entry=seat?[-1,1].map(k=>socket(k<0?'west':'east',k*(w/2+350),1000,d/2-350,[700,2000,700])):[]
 const points=seat?[{id:'sit',part:'top',socket:socket('pan',0,sy,0),verb:'sit',handler:'sit',profiles:['adult'],entry,exit:entry,
  required:raw.parts.filter(p=>/^(leg-|rail$|top$)/.test(p.id)).map(p=>p.id),spaces:['seat'],
  body:socket('body',0,800,0,[490,1600,400]),targets:{pelvis:'pan',facing:'pan',left:socket('left',-a,y,z),right:socket('right',a,y,z),
  back:socket('back',0,stool?810:680,stool?-180:-210),leftThigh:socket('left-thigh',-a,sy,stool?90:110),rightThigh:socket('right-thigh',a,sy,stool?90:110)}}]:[]
 const slots=seat?[]:[{id:'surface',plane:socket('plane',0,h,0),bounds:socket('field',0,h,0,[w-40,1,d-40]),grams:m.load}]
 const grips:Definition['data']['grips']=[{id:'pair',operators:[[-1,1].map(k=>socket(k<0?'grip-l':'grip-r',k*(seat?stool?190:220:200),seat?sy-25:h-30,seat?0:m.name.endsWith('round')?Math.sqrt((d/2)**2-40000):d/2))]}]
 if(m.name==='laminate-end')grips.push({id:'single',operators:[[socket('handle',0,h-30,d/2)]]})
 if(m.grams>20000||Math.max(...m.size)>1200)grips.push({id:'team',rating:{grams:m.grams,size:m.size.map(Math.ceil) as Vec},
  operators:[-1,1].map(i=>[-1,1].map(k=>socket('end'+(i+1)+(k+1),i*w/2,h-30,k*120)))})
 const outputs=Object.keys(raw.files).sort(),size=m.size.map(Math.ceil)
 const asset={...raw,item:family,model:m.model,version:1,reference:'campus-bench',seed:421,origin:'floor',budget:'prop',
  sources:[{date:'2026-12-25',url:'https://uwaterloo.ca/campus-housing/suite-style/columbia-lake-village-south',dimensions:m.size.map(n=>n/1000)}],
  inputs:[],variants:[{id:'home',tint:{},outputs}],levels:outputs.map((_,i)=>({bounds:m.size.map(n=>n/1000),maxInstances:1,eligible:i===0})),
  slots:[...new Set(raw.parts.flatMap(p=>p.slots))].map(id=>({id})),sockets,joints:[],clips:[]}
 const roles=raw.parts.map(p=>({id:p.id,component:p.id,grams:Math.round(p.mass*1000),breakable:true,removable:true,children:[],
  profile:({glass:'tempered',metals:'steel',plastics:p.id==='top'&&m.name.startsWith('laminate')?'wood':'plastic',fabric:'upholstery'} as Record<string,string>)[p.slots[0]]??'wood'}))
 const result=api.define(asset,{version:1,variant:'home',revision:1,family,kind:seat?'chair':'functional',mount:'free',supports:['floor'],
  bearings,installation:[],size,hands:m.grams<=5000&&Math.max(...size)<=600?1:2,dryGrams:m.grams,cents:m.cents,valuationRevision:1,
  roles,points,stores:[],grips,slots,levels:outputs.map(()=>structuredClone(sockets))})
 if(!result.ok)throw Error(JSON.stringify(result.errors))
 return result.definition
}
