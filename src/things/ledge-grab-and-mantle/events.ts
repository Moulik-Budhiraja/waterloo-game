import {Matrix4,Vector3} from 'three'
import type {Walker} from '../../physics.ts'
import type {PlayerController} from '../player-controller/controller.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'
import type {TraversalService} from '../traversal-markup/service.ts'
import {probe,type Query} from './select.ts'
import {releaseStroke,type Stroke} from './stroke.ts'

type Kind='reserved'|'planted'|'handsFree'|'supported'|'finished'|'aborted'
export function journal(p:Walker,c:PlayerController,world:TraversalService){
  let marks=world,active:Stroke|undefined,start=0,local:number[][]=[]
  type Record=ReturnType<typeof entry>
  type Listener=(event:Record)=>void
  let last:Record|undefined,group:Listener[]=[],safe=[p.x,p.y,p.z]
  const listeners=new Set<Listener>()
  function entry(kind:Kind,time:number,step:number,reason:string,gain?:number){
    const {request:q,face}=active!
    return freeze({actor:'player',session:q!.session,generation:q!.generation,flight:q!.flight,
      sequence:q!.edge,kind,time,step,reason,gain,part:face.part,instance:face.instance,key:face.key,
      revision:face.revision,contacts:face.hands,local,normal:face.outward,feet:kind==='aborted'?safe:kind==='reserved'?q!.feet:[p.x,p.y,p.z],
      fraction:Math.max(0,Math.min(1,time*120-(step-start))),
      lastKey:time>=.47?'cross':time>=.31?'crest':time>=.26?'handsFree':time>=.20?'pull':time>=.10?'planted':'reserved'})
  }
  function emit(e:Record){
    last=e
    for(const fn of group)try{fn(e)}catch(error){console.error('mantle listener',error)}
  }
  function abort(reason:string,step=c.readMotion().step+1){
    if(!active)return
    const t=(step-start)/120
    if(p.mantle?.stroke===active)releaseStroke(p,t)
    const e=entry('aborted',t,step,reason)
    active=undefined
    group=[...listeners];emit(e)
  }
  const retire=c.onRetire(()=>{abort('retired');last=undefined})
  const off=c.onMotion(({kind,after,abort:reason})=>{
    if(kind==='transfer'||kind==='repair'){abort(kind);return}
    if(kind!=='motion')return
    const step=after.step
    if(!active&&!p.mantle?.stroke)return
    group=[...listeners]
    if(p.mantle?.stroke?.request&&!active){
      active=p.mantle.stroke;start=step
      const f=active.face,transform=marks.surface(f.instance,f.part)?.[0]?.transform
      const inverse=transform&&new Matrix4().fromArray(transform).invert()
      local=inverse?f.hands!.map(v=>new Vector3(...v).applyMatrix4(inverse).toArray()):[]
      emit(entry('reserved',0,step,'accepted'))
    }
    if(!active)return
    const tick=step-start+1
    if(reason||(!p.mantle?.stroke&&!(tick===63&&p.grounded))){abort(reason??'ownership',step);return}
    safe=[p.x,p.y,p.z]
    if(tick===12)emit(entry('planted',.1,step,'contact',.35))
    if(tick===32)emit(entry('handsFree',.26,step,'released'))
    if(tick===63&&p.grounded){
      const end=entry('finished',.52,step,'complete')
      const support=entry('supported',.52,step,'support',1)
      active=undefined
      emit(support);emit(end)
    }
  })
  const api={
    readMantle:(actor='player')=>actor==='player'?last:undefined,
    onMantle(fn:Listener){listeners.add(fn);return ()=>{listeners.delete(fn)}},
    probeGrip:(q:Query={feet:[p.x,p.y,p.z],heading:p.heading,airOrigin:p.launchY,grounded:p.grounded})=>probe(marks,q),
    // No installed hang owner can attest a held pair yet.
    resumeFromGrip:(_token:unknown)=>false
  }
  return {api,bind(s:TraversalService){marks=s;last=undefined},
    reset(){abort('stop');marks=world;last=undefined},
    stop(){abort('stop');off();retire();listeners.clear();last=active=undefined}}
}
