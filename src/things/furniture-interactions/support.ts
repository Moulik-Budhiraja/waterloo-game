import type {Furniture,Vec,Evidence} from '../furniture-asset-contract/index.ts'
import type {ActionPoint} from '../../actions.ts'
import {cost} from './cost.ts'

export type Kind='chair'|'bed'|'sofa'
const rotation=[0,0,0,1]
const origin={center:[0,0,0] as Vec,rotation:[0,0,0,1] as [number,number,number,number]}
// Logical adapter only. The room owns the original mesh and its detail levels.
export function describe(api:Furniture,kind:Kind,control=false){
  const width=kind==='chair'?.54:kind==='bed'?2.08:2.17,depth=kind==='bed'?1:kind==='chair'?.56:.82
  const sockets:{id:string,center:Vec,size:Vec,part:string,rotation:number[]}[]=[]
  function socket(id:string,center:Vec,size:Vec=[.01,.01,.01]){
    sockets.push({id,center,size,part:'frame',rotation})
    return id
  }
  const bearings=[socket('base',[0,0,0])]
  const points=(kind==='sofa'?[-.48,.48]:[0]).map((x,i)=>{
    const id=i?'right':'left',entry=[socket(id+'-in',[x,.9,depth/2+.33],[.48,1.8,.53])]
    const pelvis=socket(id,[x,.461,0])
    return {id,verb:'sit',handler:'sit',part:'frame',socket:pelvis,entry,exit:entry,required:['frame'],profiles:['adult'],
      body:socket(id+'-body',[x,.76,.12],[.49,1.52,.74]),spaces:[id],
      targets:{pelvis,facing:pelvis,left:socket(id+'-l',[x-.1,0,.48]),right:socket(id+'-r',[x+.1,0,.48])} as Record<string,string>}
  })
  if(kind!=='chair'){
    const p=points[0],pelvis=socket('centre',[0,.461,0])
    points.push({...p,id:'lie',verb:'lie',handler:'lie',socket:pelvis,spaces:points.map(p=>p.id),
      body:socket('span',[0,.74,0],[2,.56,.55]),
      targets:{pelvis,facing:pelvis,head:socket('head',[-.79,kind==='bed'?.573:.461,0]),foot:socket('foot',[.89,.461,0])}})
    if(kind==='bed')points.shift()
  }
  if(control){
    const hand=socket('handle',[0,1.19,.23]),stance=socket('stance',[0,0,.75])
    points[0]={...points[0],id:'operate',verb:'use',handler:'operate',socket:hand,
      targets:{hand,stance,facing:hand},spaces:['operate']}
  }
  const outputs=[0,1,2].map(i=>'room-l'+i+'.glb'),bounds=[width,.9,depth]
  const {triangles,...file}=cost[kind]
  const asset={version:1,item:'furniture-interactions',model:kind,reference:'room',origin:'floor',budget:'prop',seed:0,
    sources:[{date:'2026-12-19',url:'https://world.moulik.dev/',dimensions:bounds}],inputs:[],
    variants:[{id:'room',outputs,tint:{}}],levels:outputs.map(()=>({bounds,eligible:true,maxInstances:1})),
    slots:[{id:'cloth'}],sockets,joints:[],clips:[],
    parts:[{id:'frame',parent:null,slots:['cloth'],pivot:[0,0,0],mass:20,anchor:'free',status:'solid',intact:'frame',
      replacement:null,shapes:[{id:'pad',type:'box',center:[0,.23,0],rotation,size:[width,.46,depth]}]}],
    files:Object.fromEntries(outputs.map(name=>[name,{...file,textureBytes:0,parts:{frame:{triangles,colourDraws:2,shadowDraws:2}}}]))}
  const result=api.define(asset,{version:1,variant:'room',revision:1,family:asset.item,kind:'functional',mount:'fixed',
    supports:['floor'],bearings,installation:[],size:bounds.map(n=>Math.round(n*1000)),hands:2,dryGrams:20000,cents:0,valuationRevision:1,
    roles:[{id:'frame',component:'frame',grams:20000,profile:'upholstery',children:[],breakable:true,removable:false}],
    points,stores:[],grips:[],slots:[],levels:outputs.map(()=>structuredClone(sockets))})
  if(!result.ok)throw Error(JSON.stringify(result.errors))
  return result.definition
}
export function bindSupport(api:Furniture,kind:Kind,key:string,q:ActionPoint,room:string,level:number,lost:()=>void,control=false){
  const angle=q.seat!,def=describe(api,kind,control)
  const handle=api.bind(def,{provider:'furniture-interactions/'+key,key,revision:1,owner:'venue',permitted:['player','resident'],
    place:{city:'Waterloo',level,room,anchor:'floor',support:'floor',xyz:[q.x,q.y,q.z],q:[0,Math.sin(angle/2),0,Math.cos(angle/2)]}},
    {room:()=>({instance:key,support:{id:'floor',pose:origin,ancestors:[],gap:p=>p[1]-q.y},
      connected:true,required:[],obstacles:[],route:()=>true}),dismount:lost,perform:()=>control})
  return handle
}
export function reserve(api:Furniture,id:string,target:string,actor:string,operation:string,e:Evidence){
  const p=api.points(id,actor,target==='operate'?'use':target==='lie'?'lie':'sit',e).find(p=>p.id===target)
  if(p?.reason!=='ready')return
  return api.reserve({id,actor,operation,producer:'furniture-interactions',expected:p.expected,target},e).token
}
