import {compound} from '../physics-and-ragdoll/shapes.ts'
import {Matrix4,Quaternion,Vector3} from 'three'
import type {DamageModel} from '../damage-model/model.ts'
import {PhysicsService,type Part,type Vec} from '../physics-and-ragdoll/service.ts'
import {immutable,type Definition} from './models.ts'

type Fuel='petrol'|'Wh'
type Store={kind:Fuel,capacity:number,amount:number,isolated?:boolean}
type Motor='off'|'starting'|'running'|'disabled'|'stalled'
export function propulsion(initial:Store[],pedals=false,initialEngine:Motor='off'){
  const stores=structuredClone(initial)
  if(stores.some(s=>!Number.isSafeInteger(s.capacity)||s.capacity<=0||!Number.isSafeInteger(s.amount)||
    s.amount<0||s.amount>s.capacity))throw Error('Invalid store')
  let engine:Motor=initialEngine
  const source=()=>stores.findIndex(s=>!s.isolated&&s.amount>0)
  function meter(index:number,kind:Fuel,delta:number){
    const s=stores[index]
    if(!Number.isSafeInteger(index)||!s||s.kind!==kind||!Number.isSafeInteger(delta))return null
    const applied=Math.max(-s.amount,Math.min(delta,s.capacity-s.amount))
    s.amount+=applied
    if(engine==='running'&&source()<0)engine='stalled'
    return applied||0
  }
  function start(permission:boolean,ready:boolean){
    if(!permission||engine==='disabled'||source()<0)return false
    if(engine!=='running')engine=ready?'running':'starting'
    return true
  }
  return {meter,start,running:()=>engine==='running',stop(){if(engine!=='disabled')engine='off'},
    essential(ok:boolean){if(!ok)engine='disabled';else if(engine==='disabled')engine='off'},
    read:()=>({engine,stores:structuredClone(stores),source:source(),pedals,torque:engine==='running'?1:0})}
}

export type Request={producer:string,serial:number,revision:number,time:number}&(
  {op:'energy',index:number,kind:Fuel,delta:number}|{op:'start',permission:boolean,ready:boolean}|
  {op:'lock',rear:boolean}|{op:'stop'}|{op:'low',supply:boolean,requested:boolean}|
  {op:'release',key:'bumper-front',velocity:Vec,spin:Vec,impulse:Vec}|
  {op:'refit',key:'bumper-front',clear:boolean,destination:string,partRevision:number})
type Result={status:'accepted'|'unchanged'|'refused',revision:number,reason?:string,applied?:number}
const owner='vehicle-framework'
export const target=(id:string,key:string)=>JSON.stringify([owner,id,key])
export type ConditionSave={
  revision:number,breaks:number,requested:boolean,supply:boolean,rear:boolean,store:Store,engine:Motor,
  free:null|{position:Vec,orientation:[number,number,number,number],velocity:Vec,spin:Vec},
  receipts:[string,{serial:number,signature:string,result:Result}][]
}
export function condition(id:string,row:Definition,mass:number,electric:boolean,damage:DamageModel,refresh:()=>void,saved?:ConditionSave,checkpoint=()=>{}){
  const capacity=electric?60000:50000
  const power=propulsion([saved?.store??{kind:electric?'Wh':'petrol',capacity,amount:capacity}],false,
    saved?.engine==='running'||saved?.engine==='starting'?'off':saved?.engine)
  let rear=saved?.rear??false
  let revision=saved?.revision??0,supply=saved?.supply??false,requested=saved?.requested??false,breaks=saved?.breaks??0
  const keys=new Set(row.parts.map(p=>p.key))
  const part=(key:string)=>keys.has(key)?damage.readPart(target(id,key)):undefined
  const off=row.parts.map(({key})=>damage.registerPart({key:target(id,key),owner,kind:'vehicle',source:row.asset,
    profile:key==='windscreen'?'laminated':key.startsWith('glass-')?'tempered':key.startsWith('lamp-')?'glass':'metal',
    essential:key==='power',removable:key.startsWith('glass-')||key==='windscreen'}))
  power.essential(!!part('power')?.cp)
  const own=new Set([...keys].map(key=>target(id,key)))
  off.push(damage.subscribe(batch=>{
    const changes=batch.filter(e=>e.kind==='partChanged'&&own.has(e.target))
    if(!changes.length)return
    for(const e of changes)if(e.kind==='partChanged'&&e.broken)breaks++
    power.essential(!!part('power')?.cp)
    revision++;refresh();checkpoint()
  }))
  // Detailed, vehicle-local collision queries. The street solver retains its
  // original broad parking envelope. Dimensions follow tools/vehicles.py.
  const suv=row.bounds[1]>1.7,x=row.bounds[0]/2-(suv?.124:.15),y=suv?1.39:1.16
  const post=suv?.159:.246,length=row.bounds[2]/2
  const bumper:Part={id:'bumper-front',offset:[0,.31,-length],shape:{kind:'box',half:[.774,.14,.06]}}
  const kg=12 // inferred, already included in the handling mass
  const debris=new PhysicsService()
  let loose:ReturnType<typeof debris.registerBody>|undefined
  if(saved?.free){
    loose=debris.registerBody({id:target(id,bumper.id),owner,mass:kg,...saved.free,parts:[{id:bumper.id,shape:bumper.shape}]})
    if(!loose.ok)throw Error(loose.reason)
  }
  function shapes(){
    const parts:Part[]=loose?[]:[bumper]
    for(const side of [-1,1]){
      const end=side<0?'left':'right',key='glass-front-'+end
      parts.push({id:'upright-'+end,offset:[side*x,y,post],shape:{kind:'box',half:[.055,.21,.055]}})
      if(part(key)?.blocking)parts.push({id:key,offset:[side*x,y,(post-.65)/2],shape:{kind:'box',half:[.005,suv?.222:.14,(post+.65)/2]}})
    }
    return parts
  }
  function ray(from:Vec,to:Vec){
    const local=new PhysicsService()
    const parts=shapes(),position=compound(parts,'hard').center.toArray()
    const body=local.registerBody({owner,id,position,mode:'static',parts})
    if(!body.ok)throw Error(body.reason)
    try{return local.ray(from,to).map(h=>h.part)}finally{body.remove()}
  }
  function probe(){
    const across=(z:number)=>ray([-x-.1,y,z],[-x+.1,y,z])
    return {pane:across((post-.65)/2),frame:across(post),bumper:ray([0,.31,-length-.1],[0,.31,-length+.1])}
  }
  const lamps=()=>['left','right'].map(side=>supply&&requested&&!!part('lamp-low-'+side)?.cp)
  function read(){
    return immutable({revision,...power.read(),breaks,supply,requested,rear,lamps:lamps(),
      attachedMass:mass-(loose?kg:0),free:debris.states(),shapes:shapes().map(p=>p.id)})
  }
  const cursors=new Map(saved?.receipts)
  function save():ConditionSave{
    const {engine,stores}=power.read(),body=debris.states()[0]
    const free=body?{position:body.position,orientation:body.orientation!,velocity:body.velocity,spin:body.spin}:null
    return structuredClone({revision,breaks,requested,supply,rear,store:stores[0],engine,free,receipts:[...cursors]})
  }
  function apply(q:Request,root?:Matrix4):Result{
    const refuse=(reason:string):Result=>({status:'refused',reason,revision})
    if(!q||typeof q.producer!=='string'||!q.producer||!Number.isSafeInteger(q.serial)||q.serial<1||!Number.isFinite(q.time)||q.time<0||
      !Number.isSafeInteger(q.revision)||q.revision<0)return refuse('invalid')
    if(q.op==='lock'&&typeof q.rear!=='boolean'||q.op==='low'&&(typeof q.supply!=='boolean'||typeof q.requested!=='boolean')||
      q.op==='start'&&(typeof q.permission!=='boolean'||typeof q.ready!=='boolean')||
      q.op==='release'&&![q.spin,q.velocity,q.impulse].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))||
      q.op==='refit'&&(typeof q.destination!=='string'||typeof q.clear!=='boolean'))return refuse('invalid')
    const last=cursors.get(q.producer),signature=JSON.stringify(q,Object.keys(q).sort())
    if(last?.serial===q.serial)return last.signature===signature?last.result:refuse('conflict')
    if(q.serial!==(last?.serial??0)+1)return refuse('serial')
    function commit():Result{
      if(q.revision!==revision)return refuse('stale')
      const before=power.read().engine
      let changed=true,applied:number|undefined
      switch(q.op){
        case 'energy':{
          const n=power.meter(q.index,q.kind,q.delta)
          if(n===null)return refuse('store')
          applied=n;changed=n!==0;break
        }
        case 'start':
          if(!power.start(q.permission,q.ready))return refuse('interlock')
          changed=before!==power.read().engine;break
        case 'stop':power.stop();changed=before!==power.read().engine;break
        case 'lock':changed=rear!==q.rear;rear=q.rear;break
        case 'low':
          changed=supply!==q.supply||requested!==q.requested
          supply=q.supply;requested=q.requested;break
        case 'release':{
          if(loose||!root||q.key!==bumper.id)return refuse('unavailable')
          const offset=new Vector3(...bumper.offset!).applyMatrix4(root)
          const arm=offset.clone().sub(new Vector3().setFromMatrixPosition(root))
          const v=new Vector3(...q.spin).cross(arm).add(new Vector3(...q.velocity)).addScaledVector(new Vector3(...q.impulse),1/kg)
          const body=debris.registerBody({id:target(id,q.key),owner,mass:kg,position:offset.toArray(),
            orientation:new Quaternion().setFromRotationMatrix(root).toArray(),velocity:v.toArray(),spin:q.spin,
            parts:[{id:q.key,shape:bumper.shape}]})
          if(!body.ok)return refuse(body.reason)
          loose=body;break
        }
        case 'refit':
          if(!loose?.ok||!q.destination||!q.clear||q.key!==bumper.id||part(q.key)?.revision!==q.partRevision||!part(q.key)?.cp)return refuse('blocked')
          loose.remove();loose=undefined;break
        default:return refuse('invalid')
      }
      if(changed)revision++
      return {status:changed?'accepted':'unchanged',revision,...applied===undefined?{}:{applied}}
    }
    const result=immutable(commit())
    cursors.set(q.producer,{serial:q.serial,signature,result})
    if(result.status==='accepted'&&['low','release','refit'].includes(q.op))refresh()
    checkpoint()
    return result
  }
  return {save,next:(producer:string)=>(cursors.get(producer)?.serial??0)+1,read,part,apply,probe,ray,running:power.running,dispose(){if(loose?.ok)loose.remove();for(const stop of off.reverse())stop()}}
}

// Refine the existing legacy chassis hit using the same presentation datum
// as sockets. Do not apply a second damage formula or intercept other owners.
export function refineHits(model:DamageModel,lookup:(alias:string)=>{id:string,matrix:Matrix4,length:number,post:number,base:number,roof:number,bumper:boolean}|undefined){
  const previous=model.locate
  const locate:typeof model.locate=(handle,part,point)=>{
    const original=previous?.(handle,part,point)
    if(!original?.key.startsWith('cars:'))return original
    const split=original.key.lastIndexOf('/body/')
    const u=lookup(original.key.slice(5,split))
    if(!u)return original
    const inverse=u.matrix.clone().invert()
    const local=(p:Vec):Vec=>new Vector3(...p).applyMatrix4(inverse).toArray()
    const [x,y,z]=local(point),side=x<0?'left':'right'
    let key:string
    if(z<.22-u.length&&Math.abs(Math.abs(x)-.56)<.22&&Math.abs(y-(u.base-.25))<.13)key='lamp-low-'+side
    else if(y>u.base+.06&&y<u.roof-.10&&Math.abs(x)>.53&&z>-.65&&z<u.post-.055)key='glass-front-'+side
    else if(z<.09-u.length&&y<.45){
      if(!u.bumper)return
      key='bumper-front'
    }else return original
    const id=target(u.id,key)
    if(!model.readPart(id)?.blocking)return
    return {key:id,local}
  }
  model.locate=locate
  return ()=>{if(model.locate===locate)model.locate=previous}
}
