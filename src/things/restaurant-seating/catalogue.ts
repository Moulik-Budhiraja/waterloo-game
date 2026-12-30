import {bucket,hash} from '../material-library/catalog.ts'
import {recipe,exportsByModel} from './generated.ts'
import type {Furniture,Vec,Definition} from '../furniture-asset-contract/index.ts'

export type Model=keyof typeof recipe.models
export type Finish=keyof typeof recipe.finishes
export type Piece=Model|keyof typeof recipe.settings
export const models=Object.keys(recipe.models) as Model[]
export const finishes=Object.keys(recipe.finishes) as Finish[]
export const stock=Object.keys(recipe.settings) as (keyof typeof recipe.settings)[]
const rotation=[0,0,0,1]
const dimensions={...recipe.models,...recipe.settings}
export function wear(key:string){
  return bucket(hash(key)%100)
}
export function layout(model:Model){
  const [w,,, , ,height]=dimensions[model]
  if(height)return []
  const round=model==='round',access=model==='accessible',ledge=model==='extension'
  const xs=w===800?[0]:w===2800?[-1050,-350,350,1050]:[-350,350]
  const rows=round?Array.from({length:10},(_,i)=>({a:i*Math.PI/5,x:0,roll:false})):
    (ledge?[1]:[-1,1]).flatMap(side=>(access&&side===1?[0]:xs).map(x=>({a:side===1?0:Math.PI,x,roll:access&&side===1})))
  return rows.map(({a,x,roll},i)=>{
    const at=(r:number)=>[(x+r*Math.sin(a))/1000,r*Math.cos(a)/1000] as const
    return {id:'place-'+i,at:at(round?1264.4:ledge?610:750),surface:at(round?734.4:ledge?60:200),
      yaw:a+Math.PI,roll,chair:(round?'stacker':ledge?'counter':model==='high'?'tall':model.startsWith('patio')?'patio-chair':'chair') as Model}
  })
}
export function describe(api:Furniture,model:Piece,finish:Finish|'stock'){
  const small=model in recipe.settings
  if(small!==(finish==='stock'))throw Error('Unknown finish')
  const [width,height,depth,dryGrams,cents,seat=0]=dimensions[model]
  const size=[width,height,depth].map(Math.ceil),bounds=[width,height,depth].map(n=>n/1000)
  const [w,h,d]=bounds,y=(seat||height)/1000
  const fixed=model==='extension'||model==='bench',team=dryGrams>20000||Math.max(...size)>1200
  const {boxes,files}=exportsByModel[model],keys=Object.keys(boxes).sort()
  const roles=keys.map((id,i)=>({id,component:id,grams:Math.floor(dryGrams/keys.length)+Number(i<dryGrams%keys.length),
    profile:small?(['plate','saucer','tumbler'].includes(model)?'glass':id==='trim'?'metal':'upholstery'):
      id==='pad'?(finish==='quick'?'plastic':'upholstery'):id==='wood'?'wood':'metal',breakable:true,removable:id!=='frame',children:[]}))
  const parts=roles.map(({id,grams})=>({id,parent:null,slots:[id],pivot:[0,0,0],mass:fixed?0:grams/1000,
    anchor:fixed?'bolted':'free',status:'solid',intact:id,replacement:null,
    shapes:(boxes as Record<string,number[][]>)[id].map((v,i)=>({id:'box-'+i,type:'box',center:v.slice(0,3),size:v.slice(3),rotation}))}))
  const root=keys.includes('frame')?'frame':keys[0]
  const sockets:{id:string,center:Vec,size:Vec,part:string,rotation:number[]}[]=[]
  function socket(id:string,center:Vec,size:Vec=[.01,.01,.01],part=root,a=0){
    sockets.push({id,center,size,part,rotation:[0,Math.sin(a/2),0,Math.cos(a/2)]})
    return id
  }
  const bearings=model==='extension'?[-.5,.5].map((x,i)=>socket('mount-'+i,[x,h-.2,-d/2])):
    [socket('base',[0,0,0])]
  const groups=small||seat?[]:layout(model as Model)
  const installation:string[]=[]
  if(groups.length){
    const [bw,bd]=model==='round'?[5,5]:model==='extension'?[3.2,1.4]:[w===.8?2.4:w===2.8?4.6:3.2,2.4]
    installation.push(socket('bay',[0,1.025,model==='extension'?.44:0],[bw,2.05,bd]))
    if(model==='accessible')installation.push(socket('roll',[0,1.025,1.1],[.9,2.05,1.4]))
    for(const sign of [-1,1])socket(sign<0?'service-left':'service-right',[sign*(w/2+.45),1.025,0],[.9,2.05,.9])
  }
  const slots=groups.map(({id,surface:[x,z],yaw})=>({id,grams:5000,
    plane:socket(id+'-plane',[x,h,z],[.01,.001,.01],'wood',yaw),
    bounds:socket(id+'-bounds',[x,h,z],model==='round'?[.36,.001,.28]:[.5,.001,.32],'wood',yaw)}))
  const points=(seat?model==='bench'?[-.35,.35]:[0]:[]).map((x,i)=>{
    const id='sit-'+i,rail=seat>500,sole=rail?y-.44:0
    const patch=(k:string,u:number,v:number,z:number,s?:Vec)=>socket(id+'-'+k,[x+u,v,z],s,'pad')
    const pelvis=patch('pelvis',0,y,0,[.22,.005,.16])
    const entry=(model==='bench'?[Math.sign(x)]:[1,-1]).map((sign,j)=>socket(id+'-entry-'+j,[x+sign*.65,1.025,0],[.6,2.05,.6]))
    return {id,verb:'sit',handler:'sit',part:'pad',socket:pelvis,entry,exit:entry,required:keys.filter(k=>k!=='wood'&&(rail||k!=='trim')),
      profiles:['adult'],spaces:[id],body:patch('body',0,1.025,0,[.6,2.05,.6]),
      targets:{pelvis,facing:pelvis,left:patch('left',-.1,sole,rail?.19:.3),right:patch('right',.1,sole,rail?.19:.3),
        thighL:patch('thigh-l',-.09,y,.08,[.14,.005,.22]),thighR:patch('thigh-r',.09,y,.08,[.14,.005,.22]),
        back:patch('back',0,y+.22,-.2)}}
  })
  if(model==='stacker')socket('nest',[0,.085,.072])
  const ends=[-1,1].map((s,i)=>({x:s*(w/2-.03),id:'hand-'+i}))
  const grips=fixed?[]:small?[{id:'rim',operators:[[socket('pickup',[0,h/2,root==='trim'?-.05:d/2])]]}]:
    team?[{id:'team',rating:{grams:dryGrams,size},operators:ends.map(({id,x})=>[-1,1].map((s,j)=>socket(id+'-'+j,[x,y-.03,s*.15])))}]:
    [{id:'lift',operators:[ends.map(({id,x})=>socket(id,[x,y-.03,0]))]}]
  const outputs=files.map((_,i)=>finish+'-l'+i+'.glb')
  const tint=finish==='stock'?{[root]:root==='trim'?'#B4B5B7':model==='coaster'?'#936745':'#EEE8DC'}:
    Object.fromEntries(keys.map(k=>[k,recipe.finishes[finish][k as keyof typeof recipe.finishes.cafe]]))
  const asset={version:1,item:'restaurant-seating',model,reference:'bench',origin:'floor',budget:small?'small':'prop',seed:12345,
    sources:[{date:'2026-12-19',url:'https://uwaterloo.ca/engineering-event-spaces',dimensions:bounds}],inputs:[],
    variants:[{id:finish,outputs,tint}],levels:files.map((_,i)=>({
      // The bracket occupies only the top 360 mm of its wall envelope.
      bounds:model==='extension'?[w,.36,d]:small&&i&&['plate','saucer','tumbler','coaster'].includes(model)?
        [w,h,d*Math.cos(Math.PI/(i===1?10:6))]:bounds,eligible:i===0,maxInstances:[32,144,272][i]})),
    slots:keys.map(id=>({id})),sockets,joints:[],clips:[],parts,files:Object.fromEntries(outputs.map((n,i)=>[n,files[i]]))}
  const result=api.define(asset,{version:1,variant:finish,revision:1,family:asset.item,kind:seat?'chair':'functional',mount:fixed?'fixed':'free',
    supports:[small?'surface':model==='extension'?'wall':'floor'],bearings,installation,size,hands:small?1:2,dryGrams,cents,valuationRevision:1,
    roles,points,stores:[],grips,slots,levels:files.map(()=>structuredClone(sockets))})
  if(!result.ok)throw Error(model+JSON.stringify(result.errors))
  return result.definition
}
export function register(api:Furniture){
  const map=new Map<string,Definition>()
  for(const m of models)for(const f of finishes)map.set(m+'/'+f,describe(api,m,f))
  for(const m of stock)map.set(m+'/stock',describe(api,m,'stock'))
  return map
}
