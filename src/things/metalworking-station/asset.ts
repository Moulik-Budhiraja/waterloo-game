import {files} from './files.ts'
import {bin} from '../inventory-and-ownership/graph.ts'
import {kind} from './press.ts'
import type {Vec} from '../furniture-asset-contract/index.ts'

const rotation=[0,0,0,1]
const sockets:{id:string,part:string,center:Vec,size:Vec,rotation:number[]}[]=[]
function socket(id:string,center:Vec,size:Vec=[.01,.01,.01],part='frame'){
  sockets.push({id,center,size,rotation,part})
  return id
}
const bearings=[-.49,.49].map((x,i)=>socket('foot-'+i,[x,0,.3]))
socket('approach',[0,1.05,1.5175],[.9,2.1,1.1])
socket('control',[0,1.05,.7275])
socket('input',[0,.55,.48])
socket('output',[.55,.78,.52])
socket('stance',[0,0,1.5175])
socket('left',[-.11,0,1.5175])
socket('right',[.11,0,1.5175])
socket('tip',[0,1.019,.25])
socket('installation',[0,1.08,.054],[1.721,2.16,1.327])
const boxes:Record<string,[Vec,Vec]>={
  frame:[[0,.52,.31],[1.09,.022,.35]],shelves:[[.55,.768,.52],[.56,.024,.36]],
  control:[[0,1.012,.542],[.44,.04,.32]],guard:[[0,1.201,.343],[.36,.012,.012]],
  head:[[0,1.245,.25],[.088,.21,.088]]
}
const parts=Object.keys(files['pse-l0.glb'].parts).map(id=>{
  const box=boxes[id]
  return {id,parent:id==='frame'?null:'frame',slots:['workshop'],pivot:box?.[0]??[0,0,0],mass:0,anchor:'bolted',
    status:box?'solid':'decorative',reason:box?undefined:'Inventory display',intact:id,replacement:null,
    shapes:box?[{type:'box',id:id+'-body',center:box[0],size:box[1],rotation}]:[]}
})
const outputs=Object.keys(files)
export const asset={version:1,item:'metalworking-station',model:'press',reference:'bench',origin:'floor',budget:'section',seed:37,
  sources:[{date:'2026-12-26',url:'https://uwaterloo.ca/engineering-student-shops/equipment',dimensions:[1.375,1.359,.7631]}],inputs:[],
  variants:[{id:'pse',outputs,tint:{}}],levels:outputs.map((_,i)=>({bounds:[1.375,1.359,.7631],eligible:i===0,maxInstances:1})),
  parts,slots:[{id:'workshop'}],sockets,joints:[],clips:[],files}
const ids=['control','input','output']
export const data={version:1,variant:'pse',revision:1,family:'steel-press',kind:'functional',mount:'fixed',supports:['floor'],bearings,
  installation:['installation'],size:[1721,2160,1327],hands:2,dryGrams:160000,cents:90000,valuationRevision:1,
  roles:parts.map(({id})=>({id,component:id,grams:id==='frame'?110000:5000,profile:id==='frame'?'steel':id==='control'?'plastic':'metal',
    children:[],breakable:true,removable:id!=='frame'})),
  points:ids.map(id=>({id,verb:'use',part:'frame',socket:id,handler:'crafting',profiles:['adult'],entry:['approach'],exit:['approach'],
    body:'approach',required:id==='control'?Object.keys(boxes):['frame','shelves'],spaces:['work'],targets:{hand:id,stance:'stance',facing:'control'},
    ...(id==='control'?{}:{store:id})})),
  stores:ids.slice(1).map((id,i)=>({id,anchor:id,point:id,types:i?[kind]:['flat-bar','spring-steel'],closure:'open',lock:null,
    rotations:[0,1,2,3,4,5],...i?{...bin([560,360,250],3000,1),separate:true}:bin([1050,350,150],6000,5)})),
  grips:[],slots:[],levels:outputs.map(()=>sockets)}
