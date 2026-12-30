import {selectMotion} from './rhythm.ts'
import {batch} from './batch.ts'
import {saveMotion,restoreMotion} from './session.ts'
import {dispose} from './index.ts'
import {actions} from './actions.ts'
import {Box3,Matrix4,SkinnedMesh,Vector3 as V} from 'three'
import {registerCapture} from '../capture-harness/thing.ts'
import type {Context} from '../feature-modules/index.ts'
import {courts} from '../character-animation/thing.ts'
import {readSocket,sampleBody,sides} from '../character-animation/rig.ts'
import {previewPose,resetLayers,returnWeight} from '../character-animation/layers.ts'
import {station} from './fixture.ts'
import {prepareMotion,registerFamily,resources,listMotions,type Family} from './index.ts'
import {startMotion,stopMotion,updateMotion,observeMotion,type Session} from './session.ts'
import {corrupt,delayed,lengths} from './probes.ts'

export function court(ctx:Context){
  const actor=ctx.avatar,extra=actions(ctx)
  const group=batch(()=>actor.body!,ctx.signal)
  let session:Session|undefined,time=0,asset:Family,fixture:ReturnType<typeof station>
  let forced={ready:true,eligible:true,blocked:false,revision:1}
  let restore=()=>{}
  const events:unknown[]=[]
  const character=()=>courts.get(actor)!
  function clear(){
    if(session)stopMotion(session,session.owner.allocation?'stream':'release')
    session=undefined;restore();restore=()=>{}
    if(actor.body)resetLayers(actor.body)
    events.length=0;time=0
  }
  function snapshot(){
    const body=actor.body!,pose=sampleBody(body,time)
    const wrist=(s:string)=>new V().setFromMatrixPosition(pose['Hand'+s]).sub(fixture.origin).applyQuaternion(fixture.yaw.clone().invert()).multiply(new V(1,1,-1)).toArray()
    return {time,key:session?.lease.row.key,events:[...events],resources:resources(),fade:returnWeight(body),root:actor.group.position.toArray(),
      wrists:sides.map(wrist),sockets:sides.map(s=>readSocket(body,'fingertip'+s)),matrices:Object.values(pose).map(m=>m.toArray()),
      cursor:session?.layer.cursor,results:session?.layer.results,closed:session?.closed,poles:session?.layer.targets?.map(t=>t.pole?.toArray()),
      angles:[actor.bones.Chest.rotation.x,actor.bones.Head.rotation.y]}
  }
  function pose(elapsed:number){
    character().send({elapsed,moving:0,running:0,phase:0,grounded:true},character().probe(elapsed))
  }
  async function reset(variant='adult-regular-a',infer=false,index?:number,record?:ReturnType<typeof saveMotion>){
    const allocation=index===undefined?undefined:group.at(index)
    if(allocation)variant=allocation.key.split('/')[2]
    clear()
    if(!listMotions().length){
      asset=await (await fetch('/assets/things/everyday-motion-library/typing/manifest.json')).json()
      registerFamily(asset)
    }
    character().resetCourt(1,'speed')
    const body=actor.body!
    if(index!==undefined)body.sequence=0
    if(infer){
      // Move the two shoulder pivots and their descendant inverse binds
      // together for this isolated exposure, then restore the shared skin.
      const ratio=({narrow:.19,regular:.22,broad:.25} as Record<string,number>)[variant.split('-')[1]]
      const width=ratio*new Box3().setFromObject(actor.model,true).getSize(new V()).y
      const changes:(()=>void)[]=[]
      for(const s of sides){
        const bone=body.bones['Arm'+s],old=bone.position.x
        bone.position.x=(s==='L'?-1:1)*width/2
        const delta=new Matrix4().makeTranslation(old-bone.position.x,0,0)
        changes.push(()=>{bone.position.x=old})
        const seen=new Set<Matrix4>()
        actor.model.traverse(o=>{
          if(o instanceof SkinnedMesh)o.skeleton.bones.forEach((b,i)=>{
            const m=o.skeleton.boneInverses[i]
            if(!['Arm','Fore','Hand'].some(n=>b.name===n+s)||seen.has(m))return
            seen.add(m)
            const copy=m.clone()
            changes.push(()=>m.copy(copy));m.multiply(delta)
          })
        })
      }
      restore=()=>changes.forEach(fn=>fn())
    }
    const lease=await prepareMotion('everyday-motion-library/typing/'+variant+'/solo',1,ctx.signal)
    fixture=station(body,asset.motion.recipe,lease.variant.pole)
    const owner={body,rebind:!!record,allocation,token:allocation?.id??'court',start:0,signal:ctx.signal,pose,
      get ready(){return forced.ready},get eligible(){return forced.eligible},revision:1,
      targets:(t:number)=>fixture.targets(t).map(a=>({...a,revision:forced.revision,sweep:()=>forced.blocked?.5:undefined}))}
    const result=record?restoreMotion(record,lease,owner):startMotion(lease,owner)
    if(!result.session){lease.release();return {refusal:result.refusal}}
    session=result.session
    observeMotion(session,e=>events.push(e))
    time=record?.elapsed??0
    updateMotion(session,time)
    return snapshot()
  }
  function advanceTo(t:number,jump=false){
    if(t<time)throw Error('reset before rewind')
    function step(next:number){
      time=next
      if(!session||session.closed)pose(time)
      else updateMotion(session,time)
    }
    if(!jump)for(let i=Math.floor(time*60)+1;i/60<t-1e-9;i++)step(i/60)
    step(t)
    return snapshot()
  }
  let detached:{id:string,generation:number,seed:number}|undefined
  const adapter={extra,group,
    detach(){
      clear()
      const {id,generation,seed}=actor.body!
      detached={id,generation,seed}
      actor.releaseRig()
    },
    async bind(){
      const {id,generation,seed}=detached!
      actor.body=await actor.bindings.bindBody(id,generation+1,actor.model,seed,ctx.signal)
      actor.body.root=actor.group
      detached=undefined
      character().resetCourt(1,'speed')
    },
    bin:(months:number,width:number)=>{
      const a=selectMotion({id:'age',months,width,height:1.5,slot:0})
      if('refusal' in a)throw Error(a.refusal)
      a.release()
      return a.key.split('/')[2]
    },
    save:()=>saveMotion(session!),resources,
    unload:()=>{clear();group.close();dispose()},
    cycles:async()=>{for(let i=0;i<100;i++)(await prepareMotion(asset.motion.index[0].key,1,ctx.signal)).release()},
    reset,advanceTo,snapshot,force:(patch:Partial<typeof forced>)=>Object.assign(forced,patch),
    list:()=>listMotions().map(row=>row.variant),lengths,corrupt:()=>corrupt(asset),
    race:(both:boolean)=>delayed(asset,both),
    send(command:string){
      if(command==='stop')stopMotion(session!,'stop',time)
      if(command==='seek')previewPose(actor.body!,{...session!.layer,targets:fixture.targets(.2)},.2,37)
      return snapshot()
    },dispose:clear}
  const host=window as Window & {motionCourt?:typeof adapter}
  host.motionCourt=adapter
  const unregister=registerCapture('everyday-motion-library',{observe:()=>session?snapshot():null})
  return ()=>{extra.clear();clear();group.close();unregister();delete host.motionCourt}
}
