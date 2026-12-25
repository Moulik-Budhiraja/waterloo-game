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
    cost:costFor(asset,'clean',0,state,1),load:(signal:AbortSignal)=>loadLevel(asset,'clean',0,signal)}
}
export async function loadStock(api:Furniture,signal:AbortSignal){
  return Promise.all((['plate','dome'] as const).map(async model=>{
    const res=await fetch('/assets/things/'+family+'/'+model+'/files.json',{signal})
    if(!res.ok)throw Error(model+' manifest '+res.status)
    const files=await res.json()
    signal.throwIfAborted()
    return stock(api,model,files)
  }))
}
