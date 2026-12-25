import {finish} from './finish.ts'
import {readAsset,loadLevel,costFor,partsFor,shapesFor,socketsFor} from '../asset-pipeline/index.ts'
import type {Furniture,Vec,Extension,Room} from '../furniture-asset-contract/index.ts'
import {Group,Mesh,type Scene} from 'three'
import {stationBatch} from '../furniture-interactions/batch.ts'
import {family,keys,type Key,type Graph} from './index.ts'
const rotation:[number,number,number,number]=[0,0,0,1]
export const controls=keys.map((id,i)=>({id,x:i?(i%2?-.095:.095):0,y:i?.56-.044*Math.floor((i-1)/2):.64}))
export function stock(api:Furniture,files:unknown){
  const outputs=[0,1,2].map(i=>'clean-l'+i+'.glb')
  function socket(id:string,center:Vec,size:Vec=[.01,.01,.01],part='mount'){return {id,center,rotation,size,part}}
  const sockets=[socket('bearing',[0,.37,0]),socket('clearance',[0,.05,.615],[.9,2,1])]
  const points:Extension['points']=controls.map(({id,x,y})=>{
    const hand=id+'-hand',stance=id+'-stance',body=id+'-body',sweep=id+'-sweep'
    sockets.push(socket(hand,[x,y,.112],[.028,.024,.002],id),socket(stance,[x,-.95,.572]),
      socket(body,[x,-.025,.572],[.65,1.85,.65]),socket(sweep,[x,y,.101],[.032,.04,.04]))
    return {id,part:id,socket:hand,verb:'use',handler:'breaker',profiles:['adult'],entry:[body],exit:[body],
      required:['mount',id],body,spaces:['panel','standing'],targets:{hand,stance,facing:hand},
      motion:{part:id,kind:'hinge',axis:[1,0,0],travel:.7,sweep}}
  })
  function piece(id:string,slot:string,center:Vec,size:Vec){
    return {id,parent:id==='mount'?null:'mount',slots:[slot],pivot:center,mass:0,anchor:'bolted',status:'solid',intact:id,replacement:null,
      shapes:[{id,type:'box',center,size,rotation}]}
  }
  const bounds=[.38,.74,.1115]
  const asset=readAsset({version:1,item:family,model:'panel',reference:'campus-bench',origin:'wall',budget:'prop',seed:12345,
    sources:[{date:'2026-12-25',url:'https://world.moulik.dev/',dimensions:bounds}],inputs:[],variants:[{id:'clean',outputs,tint:{}}],
    levels:outputs.map((_,i)=>({bounds,eligible:i===0,maxInstances:512})),slots:['coat','dark','key'].map(id=>({id})),
    sockets,joints:[],clips:[],files,parts:[piece('mount','coat',[0,.37,.04],[.38,.74,.08]),piece('casing','dark',[0,.37,.084],[.313,.675,.008]),
      ...controls.map(({id,x,y})=>piece(id,'key',[x,y,.101],[.028,.024,.021]))]})
  const state={instance:'panel'}
  const pieces=[...partsFor(asset,state)].sort((a,b)=>a.id.localeCompare(b.id))
  const weights=pieces.map(p=>p.id==='mount'?380*740*80:p.id==='casing'?313*675*2+20*52*41*7:28*24*21)
  const total=weights.reduce((a,b)=>a+b,0),grams=weights.map(v=>Math.floor(16000*v/total))
  const spare=16000-grams.reduce((a,b)=>a+b,0)
  const data:Extension={version:1,variant:'clean',revision:1,family,kind:'functional',mount:'fixed',supports:['wall'],
    bearings:['bearing'],installation:['clearance'],size:[380,740,115],hands:2,dryGrams:16000,cents:78000,valuationRevision:1,
    roles:pieces.map(({id},i)=>({id,component:id,grams:grams[i]+Number(i<spare),profile:id==='mount'||id==='casing'?'steel':'plastic',
      children:[],breakable:true,removable:false})),points,grips:[{id:'service',operators:[['bearing']]}],stores:[],slots:[],levels:outputs.map(()=>structuredClone(sockets))}
  const result=api.define(asset,data)
  if(!result.ok)throw Error(JSON.stringify(result.errors))
  return {definition:result.definition,shapes:shapesFor(asset,state),sockets:socketsFor(asset,state),cost:costFor(asset,'clean',0,state,1),
    load:(signal:AbortSignal,level=0)=>loadLevel(asset,'clean',level,signal)}
}
export type Ticket={terminal?:import('../../physics.ts').Barrier,id:string,city:string,level:number,owner:string,permitted:string[],xyz:Vec,scene:Scene,room:()=>Room,
  route:(actor:string,key:Key)=>boolean,issue?:number}
export async function mount(api:Furniture,t:Ticket,g:Graph,signal:AbortSignal){
  const res=await fetch('/assets/things/'+family+'/panel/files.json',{signal})
  const files=await res.json()
  signal.throwIfAborted()
  const model=stock(api,files),pose={center:t.xyz,rotation}
  if(!api.fit(model.definition,pose,t.room()).ok)throw Error('Unsupported panel')
  const loaded=await model.load(signal)
  const cleanup=[loaded.release]
  function release(){while(cleanup.length)cleanup.pop()!()}
  try{
    signal.throwIfAborted()
    const h=api.bind(model.definition,{provider:family+'/'+t.id,key:t.id,issue:t.issue,revision:1,owner:t.owner,permitted:t.permitted,
      place:{city:t.city,room:t.room().instance,level:t.level,anchor:'wall',support:'wall',xyz:t.xyz,q:rotation}},
      {room:t.room,clear:()=>api.fit(model.definition,pose,t.room()).ok,dismount:()=>{},perform:()=>true})
    cleanup.push(h.release)
    const frame=loaded.parts.get('mount')!
    if(frame instanceof Mesh){
      const paint=frame.geometry.getAttribute('color_1')
      if(paint)frame.geometry.setAttribute('color',paint)
    }
    finish(loaded.scene,t.id)
    const moving=new Group()
    for(const k of keys)moving.add(loaded.parts.get(k)!)
    moving.position.fromArray(t.xyz)
    const batch=stationBatch(moving)
    cleanup.push(()=>{batch.dispose();loaded.scene.add(...moving.children.slice())})
    function paint(){
      const {switches}=g.read()
      for(const k of keys)loaded.parts.get(k)!.rotation.x={closed:-.35,open:.35,tripped:0}[switches[k].position]
      batch.update()
    }
    function sync(){
      const row=api.read(h.id,t.owner)
      if(!('condition' in row))return
      for(const p of row.condition){
        const id=p.id as Key|'mount',s=g.read()
        if((id==='mount'?s.mainFailed:s.switches[id]?.broken)===(p.cp===0))continue
        if(id==='mount'||keys.includes(id))g.damage(id,'broken',p.cp===0)
      }
      paint()
    }
    cleanup.push(api.subscribe({id:h.id},sync),g.observe(paint))
    sync()
    loaded.scene.position.fromArray(t.xyz)
    t.scene.add(loaded.scene,batch.mesh)
    // Keep the full mesh whenever a requested tier lacks certified visual parity.
    const select=(wanted:number)=>model.definition.asset.levels[wanted]?.eligible?wanted:0
    return {h,release,paint,select,controls:controls.map(({id,x,y})=>({key:id,control:h.id,t,g,feet:t.xyz[1]-.95,width:.028,height:.024,
      revision:()=>g.stats().revision,verb:()=>g.verb(id),apply:(r:number)=>g.operate(id,r),allowed:(actor:string)=>t.route(actor,id),
      aim:{x:t.xyz[0]+x,y:t.xyz[1]+y,z:t.xyz[2]+.112},paint}))}
  }catch(e){release();throw e}
}
export type Panel=Awaited<ReturnType<typeof mount>>
