import {Matrix4,Vector3,type SkinnedMesh} from 'three'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {Walker} from '../../physics.ts'
import {jumpTests} from '../jump-and-landing/thing.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import type {PlayerController} from '../player-controller/controller.ts'
import {select} from './select.ts'
import {TraversalService} from '../traversal-markup/service.ts'
import {extract,slab,type Profile,type Point} from '../traversal-markup/index.ts'
import {readers} from '../environment-state/thing.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'
import type {Stroke} from './stroke.ts'

function fixture(ctx:Context,j:NonNullable<ReturnType<typeof jumpTests.get>>){
  const {player:p,avatar,physics,sound}=ctx,c=ctx.get<PlayerController>('player-controller')!
  const lab=labs.get(physics)!
  let off:(()=>void)|undefined,marks:TraversalService|undefined,unhook:(()=>void)|undefined
  let probe=''
  let start=-1,stroke:Stroke|undefined
  const events:{kind:string,step:number,time:number,gain?:number,fraction:number}[]=[]
  const vertices:[SkinnedMesh,number,number][]=[]
  function clear(){
    off?.();unhook?.();marks?.stop()
    if(marks){
      if(p.mantle?.stroke){p.mantle=undefined;p.lastGround=p.lastJump=p.catchUntil=-1}
      j.clear()
    }
    off=unhook=marks=stroke=undefined
    events.length=0;start=-1;probe=''
  }
  function signal({yaw=0,departure=0,vy=0}={}){
    p.heading=yaw;p.launchY=p.y+departure;p.vy=vy;p.lastGround=-1
    j.pose(true)
  }
  async function reset({H=1.6,g=.4,panel=false,lintel=false,yaw=0,ordinary=false}={}){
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
      const profile:Profile={version:1,owner:'lab',model:'box',variant:'plain',part:'lip',surface:'front',
        material:'concrete',date:'2026-12-25',reason:'field gauge',source:'test',floor:-H/2,triangles:slab(-1.5,1.5,1,2,H/2)}
      await s.loads.read(0,'lip',ctx.signal,async()=>({body,instance:'lip',owner:'lab',variant:'plain',revision:'test',level:0,pose:new Matrix4(),
        parts:['lip'],patches:[{profile,marks:extract(profile,'test')}]}),value=>s.bind(value).release)
      await s.ready(0)
      if(!ordinary){j.release(.5);signal({yaw})}
      unhook=j.flight.registerGrip(q=>{
        probe='permission/'+ctx.controls.activity?.read().body
        if(!ctx.controls.activity?.can('grab',{owner:'walker',hands:2}).allowed||physics.riding)return
        return select(s,q,reason=>{probe=reason})
      },true)
      off=c.onMotion(({kind,after})=>{
        if(kind!=='motion')return
        const step=after.step
        function emit(kind:string,time:number,gain?:number){
          events.push({kind,step,time,gain,fraction:Math.max(0,Math.min(1,time*120-(step-start)))})
          if(gain===undefined)return
          const [x,y,z]=stroke!.face.point
          if(kind==='supported'){sound.grounded=true;sound.lastStep=Math.floor(p.phase/Math.PI)}
          sound.strike(p,gain,false,ctx.ground,ctx.rooms.active,readers.get(ctx.city),
            kind==='planted'?{right:0,x,y,z}:undefined)
        }
        if(p.mantle?.stroke&&!stroke){
          stroke=p.mantle.stroke;start=step;emit('reserved',0)
        }
        if(!stroke)return
        const tick=step-start+1
        if(tick===12)emit('planted',.1,.35)
        if(tick===32)emit('handsFree',.26)
        if(tick===63&&p.grounded){emit('supported',.52,1);emit('finished',.52)}
      })
      return lab.origin
    }catch(error){clear();throw error}
  }
  function palms(){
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
      if(v.z<=stroke.face.point[2])penetration=Math.max(penetration,y-v.y)
    }
    return {hands,gaps,penetration}
  }
  return {reset,signal,clear,record:j.record,trace:()=>freeze({...j.trace(),probe,events:events.slice(),palms:palms()})}
}
export const mantleTests=new WeakMap<Walker,ReturnType<typeof fixture>>()
export default {
  id:'ledge-grab-and-mantle',scope:'world',requires:['player-controller','jump-and-landing','traversal-markup'],
  setup(ctx){
    const j=jumpTests.get(ctx.player)
    if(!j)return {}
    const test=fixture(ctx,j)
    mantleTests.set(ctx.player,test)
    ctx.onCleanup(()=>{test.clear();mantleTests.delete(ctx.player)})
    return {service:test}
  }
} satisfies Thing
