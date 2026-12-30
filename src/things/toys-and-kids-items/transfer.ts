import type {Inventory,Request} from '../inventory-and-ownership/index.ts'
import {allowed} from '../inventory-and-ownership/rights.ts'
import type {Furniture,Evidence} from '../furniture-asset-contract/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {range} from '../pick-up-and-hold/geometry.ts'
import {provider} from './household.ts'

type Proof=Evidence&{distance:number,gap:number,dot:number,exposed:boolean,sweep:boolean,
 wrist:number,angle:number,penetration:number,bone:number}
const held=new WeakMap<Inventory,Set<string>>()
// Called by fitted pickup and storage owners. They drive contact, cancellation and recovery.
export function transfers(inv:Inventory,api:Furniture,activity:PlayerActivity,signal:AbortSignal){
 const locks=held.get(inv)??new Set<string>()
 held.set(inv,locks)
 const owner='pick-up-and-hold'
 let operation=0
 function begin(id:string,actor:string,proof:()=>Proof,bag?:string){
  const v=inv.get(id),destination=bag?inv.get(bag):undefined
  if(signal.aborted||!v||!inv.byProvider(provider).some(u=>u.id===id))return
  if(bag?(!destination||destination.holder||destination.def.kind!=='pack'||activity.read().hands?.id!==id):
    v.holder||!('xyz' in v.root)||!v.root.support||v.def.fixed||v.gross>20000)return
  const keys=[id,...v.path,...bag?[bag,...destination!.path]:[],'actor/'+actor]
  if(keys.some(k=>locks.has(k)))return
  const e=proof()
  function legal(p:Proof){
   if(![p.distance,p.gap,p.dot].every(Number.isFinite)||p.distance<0||!p.level||!p.stance||!p.clear||!p.reach||!p.sweep||!p.exposed||p.dot<0||p.minute!==e.minute)return false
   if(bag?p.distance>1.77||Math.abs(p.gap)>.79:range(p.gap,!v!.path.length,p.distance)!=='reach')return false
   return keys.slice(0,-1).every(k=>{
    const u=inv.get(k)
    return u&&!u.sealedBy&&!['sealed','locked'].includes(u.def.closure??'')&&
     allowed(u,actor,k===id?'hold':'storage',p.minute)
   })
  }
  if(!legal(e))return
  const q:Request={actor,producer:provider,minute:e.minute,serial:inv.serial(provider),expected:{},
   changes:[bag?{kind:'stow',id,place:{parent:bag,slot:'main',position:id}}:{kind:'hold',id,holder:null}]}
  const plan=bag?api.stow(bag,'main',q,e):inv.preview(q)
  if(!('status' in plan)||plan.status!=='valid')return
  q.expected=plan.expected
  keys.forEach(k=>locks.add(k))
  const unlock=()=>keys.forEach(k=>locks.delete(k))
  const hands=v.def.hands===2||Math.max(...v.def.size)>600||v.gross>5000?2:1
  const started=activity.begin(bag?'use':'pickup',{owner,target:bag??id,hands,movement:'cancel-on-move'})
  if(!started){unlock();return}
  const token=started
  function reserve(target:string){
   const r=api.read(target,actor,e.minute)
   if(!('revision' in r))return
   return api.reserve({id:target,actor,target:'mouth',producer:provider,operation:actor+'/'+token+'/'+ ++operation,expected:r.revision},e).token
  }
  const station=bag?reserve(bag):undefined
  if(bag&&!station){activity.cancel(token,'station');unlock();return}
  let closed=false,done=false,busy=false
  function end(cancel=false){
   if(closed||busy)return
   closed=true
   signal.removeEventListener('abort',stop)
   if(station&&!done)api.release(station,'cancel')
   if(cancel&&!done)activity.cancel(token,'cancel')
   else activity.finish(token)
   unlock()
  }
  function stop(){end(true)}
  signal.addEventListener('abort',stop,{once:true})
  function valid(){
   if(closed||busy||signal.aborted||activity.read().action?.token!==token||!legal(proof())){stop();return false}
   return true
  }
  function contact(){
   if(done||!valid()||activity.read().action?.phase!=='preparing')return 'cancel'
   const p=proof()
   if(!legal(p)){stop();return 'cancel'}
   if(!(p.wrist<=.005&&p.angle<=.05236&&p.penetration<=.002&&p.bone<=.001)){
    activity.recover(token);return 'miss'
   }
   busy=true
   try{
    done=!!activity.commit(token,{hands:bag?null:{owner,id,hands,kind:'prop'},effect:()=>{
     if(station&&!api.contact(station,{...p,actor,target:'mouth',confirmed:true}).ok)return false
     const r=bag?api.stow(bag,'main',q,p,true):inv.commit(q)
     return 'status' in r&&r.status==='committed'
    }})
   }finally{busy=false}
   if(!done)stop()
   return done?'commit':'cancel'
  }
  return {token,valid,contact,finish:()=>end(!done),cancel:stop,receipt:()=>done?q:undefined}
 }
 return {begin}
}
