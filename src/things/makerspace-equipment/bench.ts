import {files} from './files.ts'
import {bin} from '../inventory-and-ownership/graph.ts'
import {products,materials,fits} from '../crafting-system/catalogue.ts'
import type {Vec} from '../furniture-asset-contract/index.ts'

const rotation=[0,0,0,1]
const sockets:{id:string,part:string,center:Vec,size:Vec,rotation:number[]}[]=[]
function socket(id:string,center:Vec,size:Vec=[.01,.01,.01],part='frame'){
  sockets.push({id,center,size,rotation,part})
  return id
}
const bearings=[-.85,.85].flatMap((x,i)=>[-.35,.35].map((z,j)=>socket('foot-'+i+'-'+j,[x,0,z])))
socket('approach',[0,1.05,1.2],[.9,2.1,1.1])
socket('control',[0,1.05,.4])
socket('input',[-.47,.525,.35])
socket('output',[.47,.525,.35])
socket('stance',[0,0,1.2])
socket('left',[-.11,0,1.2])
socket('right',[.11,0,1.2])
socket('tip',[.06,1.085,.314])
socket('support',[-.13,1.085,.314])
socket('installation',[0,.6,0],[1.8,1.2,.8])
const boxes:Record<string,[Vec,Vec]>={
  frame:[[0,.425,0],[1.78,.85,.78]],deck:[[0,.875,-.041],[1.8,.05,.718]],
  control:[[0,.97,.25],[.31,.13,.05]],jaw:[[0,.974,.377],[.32,.118,.046]],
  shelves:[[0,.615,.13],[1.48,.24,.47]],head:[[.06,1.102,.314],[.013,.034,.029]]
}
const parts=Object.keys(files['sedra-l0.glb'].parts).map(id=>{
  const box=boxes[id]
  return {id,parent:id==='frame'?null:'frame',slots:['workshop'],pivot:box?.[0]??[0,0,0],mass:0,anchor:'bolted',
    status:box?'solid':'decorative',reason:box?undefined:'Inventory display',intact:id,replacement:null,
    shapes:box?[{type:'box',id:id+'-body',center:box[0],size:box[1],rotation}]:[]}
})
const outputs=Object.keys(files)
export const asset={version:1,item:'makerspace-equipment',model:'bench',reference:'bench',origin:'floor',budget:'prop',seed:37,
  sources:[{date:'2026-12-26',url:'https://uwaterloo.ca/sedra-student-design-centre',dimensions:[1.8,1.2,.8]}],inputs:[],
  variants:[{id:'sedra',outputs,tint:{}}],levels:outputs.map((_,i)=>({bounds:[1.8,1.2,.8],eligible:i===0,maxInstances:1})),
  parts,slots:[{id:'workshop'}],sockets,joints:[],clips:[],files}
const ids=['control','input','output']
const routes=products.filter(p=>p.routes.some(r=>r.families.includes('wood-bench')))
const slots=routes.flatMap(p=>p.routes.filter(r=>r.families.includes('wood-bench')).flatMap(r=>r.slots))
const inputs=materials.filter(m=>slots.some(slot=>fits(slot,m,m.def))).map(m=>m.id)
export const data={version:1,variant:'sedra',revision:1,family:'wood-bench',kind:'functional',mount:'fixed',supports:['floor'],bearings,
  installation:['installation'],size:[1800,1200,800],hands:2,dryGrams:95000,cents:90000,valuationRevision:1,
  roles:parts.map(({id})=>({id,component:id,grams:11875,profile:id==='frame'?'steel':id==='deck'||!boxes[id]?'wood':id==='control'?'plastic':'metal',
    children:[],breakable:true,removable:id!=='frame'})),
  points:ids.map(id=>({id,verb:'use',part:'frame',socket:id,handler:'crafting',profiles:['adult'],entry:['approach'],exit:['approach'],
    body:'approach',required:id==='control'?Object.keys(boxes):['frame','shelves'],spaces:['work'],targets:{hand:id,stance:'stance',facing:'control'},
    ...(id==='control'?{}:{store:id})})),
  stores:ids.slice(1).map((id,i)=>({id,anchor:id,point:id,types:i?routes.map(p=>p.id):inputs,closure:'open',lock:null,
    rotations:[0,1,2,3,4,5],...i?{...bin([400,300,150],2000,1),separate:true}:bin([500,450,140],5000,4)})),
  grips:[],slots:[],levels:outputs.map(()=>sockets)}
