import {readAsset,loadLevel,costFor,partsFor,shapesFor,socketsFor} from '../asset-pipeline/index.ts'
import type {Furniture,Vec,Extension} from '../furniture-asset-contract/index.ts'

export const family='home-lighting-fixtures'
const rotation:[number,number,number,number]=[0,0,0,1]
export function stock(api:Furniture,model:'dome'|'plate',files:unknown){
  const plate=model==='plate',part=plate?'rocker':'lens',support=plate?'wall':'ceiling'
  const bounds=plate?[.132,.210,.0465]:[.279,.121,.279]
  const outputs=[0,1,2].map(i=>'clean-l'+i+'.glb')
  function socket(id:string,center:Vec,size:Vec=[.01,.01,.01],owner='mount'){
    return {id,center,rotation,size,part:owner}
  }
  const sockets=[socket('bearing',[0,0,0]),...(plate?[
    socket('hand',[0,0,.036],[.074,.103,.002],part),socket('stance',[0,-1.27,.46]),
    socket('standing',[0,-.27,.46],[.6,2,.6]),socket('sweep',[0,0,.022],[.075,.112,.086])
  ]:[socket('pole',[0,-.121,0],[.01,.001,.01],part)])]
  function piece(id:string,center:Vec,size:Vec){
    return {id,parent:id==='mount'?null:'mount',slots:[id==='lens'?'opal':'ivory'],
      pivot:id==='rocker'?center:[0,0,0],mass:0,anchor:'bolted',status:'solid',intact:id,replacement:null,
      shapes:[{id,type:'box',center,size,rotation}]}
  }
  const asset=readAsset({version:1,item:family,model,reference:'campus-bench',origin:support,budget:'small',seed:12345,
    sources:[{date:'2026-12-25',url:plate?'https://world.moulik.dev/':'https://www.canarm.com/residential/twin-pack-flush-mounts-ifm21151t.html',dimensions:bounds}],
    inputs:[],variants:[{id:'clean',outputs,tint:{}}],levels:outputs.map((_,i)=>({bounds,eligible:i===0,maxInstances:448})),
    slots:[{id:'ivory'},{id:'opal'}],sockets,joints:[],clips:[],files,
    parts:plate?[piece('mount',[0,0,0],[.132,.210,.021]),piece(part,[0,0,.022],[.074,.103,.028])]:
      [piece('mount',[0,-.012,0],[.279,.024,.279]),piece(part,[0,-.072,0],[.24,.098,.24])]})
  const state={instance:model}
  const pieces=partsFor(asset,state)
  // Estimated material volumes from the cast frame and hollow opal shell.
  const weights=plate?[.132*.21*.021-.08*.112*.018,.074*.103*.028]:
    [10*Math.PI*(.1395**2-.122**2)*.020,3*2*Math.PI*.11**2*.003]
  const grams=plate?160:1200
  const first=1+Math.round((grams-2)*weights[0]/(weights[0]+weights[1]))
  const data:Extension={version:1,variant:'clean',revision:1,family,kind:'functional',mount:'fixed',supports:[support],
    bearings:['bearing'],installation:plate?['sweep']:[],size:plate?[132,210,62]:[279,121,279],hands:1,dryGrams:grams,
    cents:plate?1200:3500,valuationRevision:1,roles:pieces.map(({id},i)=>({id,component:id,grams:i?grams-first:first,
      profile:plate?'plastic':i?'glass':'steel',children:[],breakable:true,removable:false})),
    points:plate?[{id:'operate',part,socket:'hand',verb:'use',handler:'toggle',profiles:['adult'],entry:['standing'],exit:['standing'],
      required:['mount',part],body:'standing',spaces:['control','circuit','standing'],targets:{hand:'hand',stance:'stance',facing:'hand'},
      motion:{part,kind:'hinge',axis:[1,0,0],travel:.6,sweep:'sweep'}}]:[],
    grips:[{id:'service',operators:[['bearing']]}],stores:[],slots:[],levels:outputs.map(()=>structuredClone(sockets))}
  const result=api.define(asset,data)
  if(!result.ok)throw Error(JSON.stringify(result.errors))
  return {definition:result.definition,shapes:shapesFor(asset,state),sockets:socketsFor(asset,state),
    cost:costFor(asset,'clean',0,state,1),load:(signal:AbortSignal,level=0)=>loadLevel(asset,'clean',level,signal)}
}
const prices={chandelier:[5400,24000],pendant:[1600,8500],track:[2500,12000],pot:[260,2500],
  floor:[6200,7500],desk:[800,3200],clip:[480,2200],string:[580,2100]}
export type Style=keyof typeof prices|'dome'
export type Head={id:string,p:Vec,cd:number,range:number,axis?:Vec,cone?:[number,number]}
type Recipe={parts:Record<string,{slot:string,center:Vec,size:Vec,volume:number}>,heads:Head[],files:Record<string,{bounds:Vec}>}
function fixture(api:Furniture,model:keyof typeof prices,{parts,heads,files}:Recipe){
  const floor=model==='floor',desk=model==='desk',clip=model==='clip',string=model==='string'
  const support=floor?'floor':desk||clip?'desk':string?'wall':'ceiling'
  const outputs=[0,1,2].map(i=>'clean-l'+i+'.glb')
  const bounds=files[outputs[0]].bounds
  const socket=(id:string,center:Vec,part='mount',size:Vec=[.01,.01,.01])=>({id,center,part,size,rotation})
  const sockets=[socket('bearing',string?[-1,0,0]:[0,0,0]),...heads.map(h=>socket('pole-'+h.id,h.p,h.id))]
  if(string)sockets.push(socket('right',[1,0,0]))
  if(desk||clip)sockets.push(socket('handle',[0,clip?.12:.16,0],'body'))
  if(floor){
    sockets.push(socket('hand',[0,.9,.036],'rocker',[.032,.044,.002]),socket('stance',[0,0,.46]),
      socket('standing',[0,1,.46],'mount',[.6,2,.6]),socket('sweep',[0,.9,.028],'mount',[.034,.055,.052]))
    for(const x of [-1,1])for(const y of [550,750])sockets.push(socket((x<0?'left':'right')+y,[x*.01,y/1000,0],'body'))
  }
  const [dryGrams,cents]=prices[model]
  const metric=(v:Vec)=>v.map(n=>Math.round(n*1e6)/1e6) as Vec
  const pieces=Object.entries(parts).map(([id,{slot,center,size,volume}])=>{
    center=metric(center);size=metric(size)
    const profile=slot==='opal'?'glass':slot==='ivory'?'steel':'plastic'
    const weight=volume*(profile==='steel'?10:profile==='glass'?3:1)
    return {id,profile,weight,part:{id,slots:[slot],parent:id==='mount'?null:'mount',anchor:'bolted',mass:0,
      pivot:id==='rocker'?center:[0,0,0],status:'solid',intact:id,replacement:null,shapes:[{id,type:'box',center,size,rotation}]}}
  })
  const total=pieces.reduce((s,p)=>s+p.weight,0)
  const roles=pieces.map(({id,profile,weight})=>{
    const share=weight/total*(dryGrams-pieces.length)
    return {id,component:id,profile:profile as 'glass'|'steel'|'plastic',grams:1+Math.floor(share),fraction:share%1,
      children:[],breakable:true,removable:false}
  }).sort((a,b)=>b.fraction-a.fraction||a.id.localeCompare(b.id))
  const remainder=dryGrams-roles.reduce((s,p)=>s+p.grams,0)
  for(let i=0;i<remainder;i++)roles[i].grams++
  const asset=readAsset({version:1,item:family,model,reference:'campus-bench',origin:support,
    budget:Math.max(...bounds)>.5?'prop':'small',seed:12345,
    sources:[{date:'2026-12-25',url:model==='pot'?'https://www.liteline.com/supplyimages/WF10007/SLM4_specs.pdf':'https://world.moulik.dev/',dimensions:bounds}],
    inputs:[],variants:[{id:'clean',outputs,tint:{}}],levels:outputs.map((f,i)=>({bounds:files[f].bounds,eligible:i===0,maxInstances:448})),
    slots:['ivory','black','opal','linen'].map(id=>({id})),sockets,joints:[],clips:[],files,parts:pieces.map(p=>p.part)})
  const size=bounds.map((_,i)=>{
    const spans=pieces.map(p=>p.part.shapes[0])
    const extent=Math.max(...spans.map(s=>s.center[i]+s.size[i]/2))-Math.min(...spans.map(s=>s.center[i]-s.size[i]/2))
    return Math.ceil(1000*Math.max(metric(bounds)[i],extent)-1e-7)
  }) as Vec
  const data:Extension={version:1,variant:'clean',revision:1,family,kind:'functional',mount:floor||desk?'free':'fixed',
    supports:[support],bearings:string?['bearing','right']:['bearing'],installation:floor?['sweep']:[],size,hands:floor?2:1,
    dryGrams,cents,valuationRevision:1,roles,
    points:floor?[{id:'operate',part:'rocker',socket:'hand',verb:'use',handler:'toggle',profiles:['adult'],entry:['standing'],exit:['standing'],
      required:['mount','body','rocker'],body:'standing',spaces:['control','circuit','standing'],targets:{hand:'hand',stance:'stance',facing:'hand'},
      motion:{part:'rocker',kind:'hinge',axis:[1,0,0],travel:.6,sweep:'sweep'}}]:[],
    grips:floor?[{id:'team',operators:[['left550','left750'],['right550','right750']],rating:{grams:6200,size}}]:
      [{id:desk?'lift':'service',operators:[[desk||clip?'handle':'bearing']]}],stores:[],slots:[],levels:outputs.map(()=>structuredClone(sockets))}
  const result=api.define(asset,data)
  if(!result.ok)throw Error(JSON.stringify(result.errors))
  const state={instance:model}
  return {definition:result.definition,shapes:shapesFor(asset,state),sockets:socketsFor(asset,state),heads,
    cost:costFor(asset,'clean',0,state,1),load:(signal:AbortSignal,level=0)=>loadLevel(asset,'clean',level,signal)}
}
export async function loadStock(api:Furniture,signal:AbortSignal,style:Style='dome'){
  const list:(Style|'plate')[]=style==='floor'?[style]:['plate',style]
  return Promise.all(list.map(async model=>{
    const res=await fetch('/assets/things/'+family+'/'+model+'/files.json',{signal})
    if(!res.ok)throw Error(model+' manifest '+res.status)
    const files=await res.json()
    signal.throwIfAborted()
    if(model!=='plate'&&model!=='dome')return fixture(api,model,files)
    const heads:Head[]=model==='plate'?[]:[{id:'lens',p:[0,-.121,0],cd:105,range:5}]
    return {...stock(api,model,files),heads}
  }))
}
