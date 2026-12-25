import {Matrix4,Vector3,type SkinnedMesh} from 'three'
import type {Context,Thing} from '../feature-modules/index.ts'
import {Grid} from '../../geo.ts'
import {Bounds,type Walker} from '../../physics.ts'
import {jumpTests} from '../jump-and-landing/thing.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import type {AirMove} from '../player-controller/step.ts'
import type {PlayerController} from '../player-controller/controller.ts'
import {clearance} from './clearance.ts'
import {journal} from './events.ts'
import {select} from './select.ts'
import {TraversalService} from '../traversal-markup/service.ts'
import {extract,slab,type Profile,type Point} from '../traversal-markup/index.ts'
import {readers} from '../environment-state/thing.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'
import type {Stroke} from './stroke.ts'
import {live} from './live.ts'
import {classes,cap} from './caps.ts'

function fixture(city:ReturnType<typeof live>,ctx:Context,log:ReturnType<typeof journal>,j:NonNullable<ReturnType<typeof jumpTests.get>>){
  const {player:p,avatar,physics,sound}=ctx
  const lab=labs.get(physics)!
  const controller=ctx.get<PlayerController>('player-controller')!
  let detach:(()=>void)|undefined
  let off:(()=>void)|undefined,marks:TraversalService|undefined,unhook:(()=>void)|undefined
  let retire:(()=>void)|undefined,changed:(()=>void)|undefined
  let rebind:(()=>void)|undefined
  let probe=''
  let stroke:Stroke|undefined
  const events:{kind:string,step:number,time:number,gain?:number,fraction:number}[]=[]
  const vertices:[SkinnedMesh,number,number][]=[]
  let restoreGrid:(()=>void)|undefined
  function inferredRim(enabled:boolean){
    restoreGrid?.()
    if(!enabled)return
    const b=new Bounds(),original=physics.outdoor.grid
    const grid:typeof original=new Grid(original.size)
    for(const [key,cell] of original.cells)grid.cells.set(key,cell.slice())
    b.grid=grid
    const walls=b.box(-303.5,-199.6,2,1.2,0,3.07,1.18)
    cap(walls,walls[0].ledge!,'planter')
    physics.outdoor.grid=grid
    restoreGrid=()=>{
      if(physics.outdoor.grid===grid)physics.outdoor.grid=original
      restoreGrid=undefined
    }
  }
  function clear(){
    restoreGrid?.()
    log.reset();detach?.();detach=undefined;off?.();unhook?.();changed?.();marks?.stop()
    changed=retire=rebind=undefined
    if(marks){
      avatar.body?.history.splice(0)
      if(!ctx.signal.aborted)j.clear()
    }
    off=unhook=marks=stroke=undefined
    events.length=0;probe=''
  }
  function signal({yaw=0,departure=0,vy=0,lintel=false,remove=false,age=-1,stick=0,generation=0}={}){
    if(lintel)return j.place([{id:'lintel',position:[0,3.3,-1],half:[1.5,.05,.35]}])
    if(remove)return retire?.()
    if(age>=0){
      lab.traceSteps(true)
      lab.command(lab.time,{kind:'remove',id:'panel'})
      p.catchUntil=-1
      if(generation&&generation!==controller.generation)return
      p.y=lab.origin[1]+.9;p.z=lab.origin[2];p.grounded=false
      p.vx=p.vz=0;p.lastJump=-1;p.catchUntil=p.elapsed+.29-age/120
      j.signal({stick})
    }
    p.heading=yaw;p.launchY=p.y+departure;p.vy=vy;p.lastGround=-1
    j.pose(true)
  }
  async function reset({H=1.6,g=.4,panel=false,lintel=false,yaw=0,ordinary=false,source='wall',references=['generated']}={}){
    clear()
    const boxes:{id:string,position:Point,half:Point}[]=[{id:'lip',position:[0,.4+H/2,-g-1],half:[1.5,H/2,1]}]
    if(panel)boxes.push({id:'panel',position:[0,1.85,-.35],half:[1.5,1.45,.01]})
    if(lintel)boxes.push({id:'lintel',position:[0,3.3,-1],half:[1.5,.05,.35]})
    const [x,y,z]=await j.reset('P',boxes,undefined,ordinary)
    try{
      // bodyLab replaces the world's physics service. Bind the same
      // traversal extractor against this service's actual static body.
      const s=marks=new TraversalService(lab.service)
      const body=lab.service.ray([x,y+.5+H,z-g-1],[x,y+.3+H,z-g-1],{owner:'lab'}).find(h=>h.body.id==='lip')?.body
      if(!body)throw Error('No backing for lip')
      const profile:Profile={version:1,owner:'lab',model:source,variant:'plain',part:'lip',surface:'front',
        material:'concrete',date:'2026-12-25',reason:'field gauge',source:'test',floor:-H/2,triangles:slab(-1.5,1.5,1,2,H/2)}
      if(!classes.some(c=>c===source))throw Error('Unknown fixture')
      const candidates=new Map<string,Profile>()
      for(const ref of references)if(ref==='authored'||!candidates.has(profile.part))candidates.set(profile.part,{...profile,reason:ref})
      await s.loads.read(0,'lip',ctx.signal,async()=>({body,instance:'lip',owner:'lab',variant:'plain',revision:'test',level:0,pose:new Matrix4(),
        parts:['lip'],patches:[...candidates.values()].map(profile=>({profile,marks:extract(profile,'test')}))}),value=>retire=s.bind(value).release)
      await s.ready(0)
      if(!ordinary){j.release(.5);signal({yaw})}
      log.bind(s)
      let valid=true
      const service=lab.service
      const fit=clearance(avatar,service)
      changed=s.changed(e=>{if(e.instance==='lip')valid=false})
      function allowed(){
        const a=ctx.controls.activity?.read()
        return valid&&physics.bodies===service&&!physics.riding&&!p.swimming&&!!a&&
          !a.hands?.hands&&!a.status.sliding&&!a.status.down&&!a.action&&a.restraint==='free'
      }
      const test=(q:AirMove)=>{
        probe='permission/'+ctx.controls.activity?.read().body
        if(!allowed()||!ctx.controls.activity?.can('grab',{owner:'walker',hands:2}).allowed||physics.riding)return
        return select(s,q,reason=>{probe=reason},allowed,fit)
      }
      rebind=()=>{valid=true;unhook=j.flight.registerGrip(test,true)}
      rebind()
      detach=controller.onRetire(()=>{
        valid=false
        unhook?.()
      })
      off=log.api.onMantle(({kind,step,time,gain,fraction})=>{
        events.push({kind,step,time,gain,fraction})
        if(kind==='reserved')stroke=p.mantle?.stroke
        if(kind==='aborted'){stroke=undefined;avatar.body?.history.splice(0)}
        if(gain===undefined)return
        const [x,y,z]=stroke!.face.point
        if(kind==='supported'){sound.grounded=true;sound.lastStep=Math.floor(p.phase/Math.PI)}
        sound.strike(p,gain,false,ctx.ground,ctx.rooms.active,readers.get(ctx.city),
          kind==='planted'?{right:0,x,y,z}:undefined)
      })
      return lab.origin
    }catch(error){clear();throw error}
  }
  function toggle(bound:boolean){
    unhook?.();unhook=undefined
    if(bound)rebind?.()
  }
  async function cost(lip:boolean,now:()=>number){
    clear()
    try{
      if(lip)await reset()
      else await j.reset('F')
      const solve=j.timingSolve(),[x,y,z]=lab.origin
      off?.();off=undefined
      const empty=new TraversalService(lab.service)
      function batch(bound:boolean){
        toggle(false)
        p.teleport(x,y+(lip?.9:0),z,0)
        physics.walkY=p.y;p.elapsed=p.phase=0
        avatar.body?.history.splice(0)
        if(lip){p.grounded=false;p.launchY=p.y;p.lastGround=-1}
        controller.frame()
        if(bound){
          if(lip)toggle(true)
          else unhook=j.flight.registerGrip(q=>select(empty,q),true)
        }
        const input={forward:0,right:0,jump:true,run:false}
        const start=now()
        for(let i=1;i<=120;i++){controller.collect(1/120,input,0);solve(i)}
        const duration=now()-start
        if(controller.readMotion().step!==120||!p.grounded||Math.abs(p.y-y-(lip?bound?2:.4:0))>.002)
          throw Error('Unfinished batch '+[lip,bound,p.y-y,probe])
        return duration
      }
      try{
        batch(false);batch(true)
        const pairs=Array.from({length:21},()=>[batch(false),batch(true)])
        const delta=pairs.map(([a,b])=>b-a).sort((a,b)=>a-b)
        return {pairs,paired:delta[19]/120,median:delta[10]/120}
      }finally{empty.stop()}
    }finally{clear();j.clear()}
  }
  function palms(stroke=p.mantle?.stroke){
    if(!stroke)return
    if(!vertices.length)avatar.model.traverse(obj=>{
      const mesh=obj as SkinnedMesh
      if(!mesh.isSkinnedMesh)return
      const index=mesh.geometry.attributes.skinIndex
      for(let i=0;i<index.count;i++){
        const name=mesh.skeleton.bones[index.getX(i)].name
        if(/^Hand[LR]$/.test(name))vertices.push([mesh,i,Number(name==='HandR')])
      }
    })
    avatar.group.updateMatrixWorld(true)
    const v=new Vector3(),hands=stroke.face.hands!,gaps=[Infinity,Infinity]
    let penetration=0
    for(const [mesh,i,k] of vertices){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld)
      const [x,y,z]=hands[k]
      gaps[k]=Math.min(gaps[k],Math.hypot(v.x-x,v.y-y,v.z-z))
      if((v.z-z)*stroke.face.outward[2]+(v.x-x)*stroke.face.outward[0]<=.02)penetration=Math.max(penetration,y-v.y)
    }
    return {hands,gaps,penetration}
  }
  return {...log.api,inferredRim,probeGrip:city.probeGrip,city,palms,cost,toggle,reset,signal,clear,record:j.record,trace:()=>freeze({...j.trace(),probe,events:events.slice(),palms:palms()})}
}
export const mantleTests=new WeakMap<Walker,ReturnType<typeof fixture>>()
export default {
  id:'ledge-grab-and-mantle',scope:'world',requires:['player-controller','jump-and-landing','traversal-markup'],
  setup(ctx){
    const j=jumpTests.get(ctx.player)
    const controller=ctx.get<PlayerController>('player-controller')
    const world=ctx.get<TraversalService>('traversal-markup')
    if(!controller||!world)return {}
    const log=journal(ctx.player,controller,world)
    ctx.onCleanup(log.stop)
    const city=live(ctx,controller,world,log)
    const service={...log.api,probeGrip:city.probeGrip}
    if(!j)return {service}
    const test=fixture(city,ctx,log,j)
    mantleTests.set(ctx.player,test)
    ctx.onCleanup(()=>{test.clear();mantleTests.delete(ctx.player)})
    return {service}
  }
} satisfies Thing
