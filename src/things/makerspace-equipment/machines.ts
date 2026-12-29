import {exportsByKind} from './exports.ts'
import {bin} from '../inventory-and-ownership/graph.ts'
import {products,materials,fits} from '../crafting-system/catalogue.ts'
import type {Vec} from '../furniture-asset-contract/index.ts'
import type {Instrument} from '../audio-system/index.ts'

export type Variant=keyof typeof exportsByKind
export type Machine=keyof typeof types
export type Manual='solder'|'sewing'|'wall'
export const manual=(kind:Machine):kind is Manual=>kind==='solder'||kind==='sewing'||kind==='wall'
const types={
  solder:{family:'electronics-bench',capability:'soldering',size:[1200,1350,750],mass:48000,cents:65000,input:[500,450,140],gain:.11,product:'bike-tail-light'},
  sewing:{family:'sewing-table',capability:'sewing',size:[1100,1350,700],mass:52000,cents:80000,input:[500,450,140],gain:.18,product:'napkin-ring'},
  wall:{family:'metal-bench',capability:'assembly',size:[1400,2000,700],mass:75000,cents:120000,input:[600,450,140],gain:.17,product:'gear-reducer'},
  printer:{family:'3d-printer',capability:'printing',size:[700,1650,750],mass:45000,cents:110000,input:[500,450,140],gain:.16,product:'cable-clip'},
  laser:{family:'laser-cutter',capability:'laser-cutting',size:[1600,1350,1100],mass:180000,cents:1800000,input:[950,650,140],gain:.22,product:'dough-scraper'},
  router:{family:'cnc-router',capability:'cnc',size:[2100,1750,1750],mass:420000,cents:3000000,input:[1050,650,140],gain:.34,product:'drill-template'}
}
export function machine(kind:Machine,variant:Variant=kind){
  const spec=variant==='long'?{...types.laser,input:[1100,750,140]}:types[kind],files=exportsByKind[variant],outputs=Object.keys(files)
  const [w,h,d]=spec.size.map(mm=>mm/1000),front=d/2,rotation=[0,0,0,1]
  const sockets:{id:string,part:string,center:Vec,size:Vec,rotation:number[]}[]=[]
  function socket(id:string,center:Vec,size:Vec=[.01,.01,.01]){
    sockets.push({id,center,size,rotation,part:'frame'})
    return id
  }
  const bearings=[-1,1].flatMap((x,i)=>[-1,1].map((z,j)=>socket('foot-'+i+'-'+j,[x*(w/2-.05),0,z*(front-.05)])))
  socket('approach',[0,1.05,front+.8],[.9,2.1,1.1])
  socket('control',[0,1.05,front])
  socket('input',[0,.625,front-.02])
  socket('output',[0,.385,front-.02])
  socket('stance',[0,0,front+.8])
  socket('left',[-.11,0,front+.8])
  socket('right',[.11,0,front+.8])
  socket('tip',[0,1.05,front])
  socket('support',[-.13,1.05,front])
  socket('installation',[0,h/2,0],[w,h,d])
  const boxes:Record<string,[Vec,Vec]>={
    frame:[[0,.45,0],[w,.9,d]],control:[[0,.974,front-.045],[.29,.148,.09]],
    shelves:[[0,.5,front-.18],[.44,.26,.32]],
    head:kind==='printer'?[[0,1.48,0],[.067,.102,.091]]:kind==='laser'?[[0,1.06,0],[.055,.15,.06]]:[[0,1.37,.16],[.17,.76,.17]],
    guard:kind==='printer'?[[0,1.397,.191],[.327,.38,.005]]:kind==='laser'?[[0,1.262,0],[1.03,.009,.81]]:[[0,1.08,.57],[1.55,.12,.015]],
    bed:kind==='printer'?[[0,1.419,0],[.256,.02,.256]]:kind==='laser'?[[0,1.119,-.035],[.98,.033,.03]]:[[0,1.306,.105],[.185,.224,.05]]
  }
  if(manual(kind)){
    boxes.head=[[0,1.05,0],[.04,.17,.04]]
    boxes.guard=[[-.24,.829,front-.01],[.104,.034,.016]]
    boxes.bed=kind==='wall'?[[0,.875,.075],[1.27,.05,.55]]:kind==='solder'?[[0,.914,.155],[.19,.004,.098]]:[[-.18,.972,0],[.03,.002,.037]]
    if(kind==='wall')socket('hinge',[0,.875,-.2])
  }
  const parts=Object.keys(Object.values(files)[0].parts).sort().map(id=>{
    const box=boxes[id]
    return {id,parent:id==='frame'?null:'frame',slots:['workshop'],pivot:box?.[0]??[0,0,0],mass:0,anchor:'bolted',
      status:box?'solid':'decorative',reason:box?undefined:'Inventory display',intact:id,replacement:null,
      shapes:box?[{type:'box',id:id+'-body',center:box[0],size:box[1],rotation}]:[]}
  })
  const asset={version:1,item:'makerspace-equipment',model:variant,reference:'bench',origin:'floor',budget:'prop',seed:37,
    sources:[{date:'2026-12-26',url:manual(kind)?'https://www.kwartzlab.ca/areas':'https://uwaterloo.ca/rapid-prototyping-centre',dimensions:[w,h,d]}],inputs:[],
    variants:[{id:variant,outputs,tint:{}}],levels:outputs.map((_,i)=>({bounds:[w,h,d],eligible:i===0,maxInstances:1})),
    parts,slots:[{id:'workshop'}],sockets,joints:[],clips:[],files}
  const routes=products.filter(p=>p.routes.some(r=>r.families.includes(spec.family)))
  const slots=routes.flatMap(p=>p.routes.filter(r=>r.families.includes(spec.family)).flatMap(r=>r.slots))
  const inputs=materials.filter(m=>slots.some(slot=>fits(slot,m,m.def))).map(m=>m.id)
  const ids=['control','input','output']
  const data={version:1,variant,revision:1,family:kind==='printer'?'filament-printer':spec.family,kind:'functional',mount:'fixed',supports:['floor'],bearings,
    installation:['installation'],size:spec.size,hands:2,dryGrams:spec.mass,cents:spec.cents,valuationRevision:1,
    roles:parts.map(({id},i)=>{
      const group=parts.filter(p=>['frame','shelves'].includes(p.id)===['frame','shelves'].includes(id))
      const mass=kind==='printer'?(group.length===2?32050:12950):spec.mass
      const n=kind==='printer'?group.length:parts.length,index=kind==='printer'?group.findIndex(p=>p.id===id):i
      return {id,component:id,grams:Math.floor(mass/n)+Number(index<mass%n),profile:id==='frame'?'steel':id==='guard'?'glass':id==='control'?'plastic':'metal',
        children:[],breakable:true,removable:id!=='frame'}
    }),
    points:ids.map(id=>({id,verb:'use',part:'frame',socket:id,handler:'crafting',profiles:['adult'],entry:['approach'],exit:['approach'],
      body:'approach',required:id==='control'?Object.keys(boxes):['frame','shelves'],spaces:['work'],targets:{hand:id,stance:'stance',facing:'control'},
      ...(id==='control'?{}:{store:id})})),
    stores:ids.slice(1).map((id,i)=>({id,anchor:id,point:id,types:i?routes.map(p=>p.id):inputs,closure:'open',lock:null,
      rotations:[0,1,2,3,4,5],...i?{...bin([400,300,150],2000,1),separate:true}:bin(spec.input as [number,number,number],5000,4)})),
    grips:[],slots:[],levels:outputs.map(()=>sockets)}
  return {...spec,kind,w,h,d,asset,data}
}
export function motion(kind:Machine,elapsed:number,total:number){
  const run=total-.6,s=Math.max(0,Math.min(elapsed-.6,run)),p=run>0?s/run:0
  const segments=Math.floor(p*10+1e-8),layers=Math.floor(p*15+1e-8),holes=Math.floor(p*4+1e-8)
  let x=0,z=0,y=0
  if(kind==='printer')x=.08-.16*Math.abs(s%2-1)
  if(kind==='laser'){
    const distance=s%5*.104
    x=distance<.15?distance-.075:distance<.26?.075:distance<.41?.335-distance:-.075
    z=distance<.15?-.055:distance<.26?distance-.205:distance<.41?.055:.465-distance
  }
  if(kind==='router'){
    const quarter=Math.min(4,Math.max(1,Math.round(p*4))),near=Math.max(0,1-Math.abs(s-quarter*run/4)/.3)
    x=(.1-.2*Math.abs(s%3/1.5-1))*(1-near)+near*(quarter%2?.08:-.08)
    z=near*(quarter>2?.06:-.06)
    y=-.006*Math.max(0,2*near-1)
  }
  return {s,p,segments,layers,holes,x,y,z}
}
export function motor(kind:Machine):Instrument{
  return (ctx,input,at,offset)=>{
    const buffer=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate),a=buffer.getChannelData(0)
    let peak=0
    for(let i=0;i<a.length;i++){
      const t=i/buffer.sampleRate,w=2*Math.PI*t,u=t%1
      a[i]=kind==='printer'?.35*Math.sin(180*w)+.65*Math.sin(2*Math.PI*(340*u+120*u*u)):
        kind==='laser'?.4*Math.sin(240*w)+.6*Math.sin(720*w+4*Math.sin(19*w)+2*Math.sin(37*w)):
        .68*Math.sin(1200*w)+.32*Math.sin(90*w)
      peak=Math.max(peak,Math.abs(a[i]))
    }
    for(let i=0;i<a.length;i++)a[i]/=peak
    const source=ctx.createBufferSource()
    source.buffer=buffer;source.loop=true;source.connect(input)
    const ended=new Promise<void>(resolve=>source.onended=()=>{source.disconnect();resolve()})
    source.start(at,offset%2)
    return {ended,stop:()=>source.stop()}
  }
}
