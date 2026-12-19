import {Matrix4,Vector3} from 'three'
import type {Thing,Context} from '../feature-modules/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {createResolver,type View,type Slot} from './index.ts'
import {clear,type Point} from './geometry.ts'
import {adapter} from './live.ts'
import {fixture} from './qa.ts'

export function bind(ctx:Context){
  const {controls,camera,player,physics,signal}=ctx
  const activity=ctx.get<PlayerActivity>('player-activity-state')
  const item=():string=>qa?.isolated?qa.item:activity.read().hands?.id??'fists'
  const service:ReturnType<typeof createResolver>=createResolver(activity,v=>Object.freeze({...v,
    feet:point(player),item:item(),time:qa?.enabled?qa.time:elapsed,revision:activity.read().revision}))
  let serial=0,elapsed=0,suspended=false,focused=true
  const point=({x,y,z}:Point)=>Object.freeze({x,y,z})
  function read(yaw:number):View{
    camera.updateMatrixWorld()
    const matrix=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const canvas=document.getElementById('scene')!
    return Object.freeze({serial:++serial,time:qa?.enabled?qa.time:elapsed,actor:'player',item:item(),layer:ctx.rooms.active?.l.b.name??'exterior',
      local:Object.freeze({minute:ctx.clock.current().minute,sky:ctx.clock.current().sky}),
      feet:point(player),lens:point(camera.position),ray:point(camera.getWorldDirection(new Vector3())),
      revision:activity.read().revision,matrix:Object.freeze(matrix.toArray()),yaw,fov:camera.fov,
      width:canvas.clientWidth,height:canvas.clientHeight,device:'keyboard',
      clear:(a:Point,b:Point,end?:Parameters<typeof clear>[3])=>clear(physics,a,b,end)&&!qa?.blocked(a,b)})
  }
  const qa:ReturnType<typeof fixture>|undefined=controls.capture?fixture(ctx,service,read):undefined
  const primary=document.getElementById('primary')!
  let readyNow=false
  for(const [id,query] of Object.entries(controls.sources)){
    const provider=adapter(id,v=>qa?.isolated?[]:query(v).filter(o=>!qa?.reject(o)),()=>controls.afterAction?.())
    ctx.onCleanup(service.register(provider))
  }
  const cancel=(reason:string)=>{service.cancel(reason);qa?.hide();controls.display?.();primary.hidden=true}
  const blur=()=>{focused=false;cancel('blur')}
  const focus=()=>{focused=true;controls.reconcile?.()}
  window.addEventListener('blur',blur,{signal})
  window.addEventListener('focus',focus,{signal})
  window.addEventListener('pagehide',()=>{suspended=true;cancel('hide')},{signal})
  window.addEventListener('pageshow',()=>{focus();suspended=false},{signal})
  document.addEventListener('visibilitychange',()=>document.hidden?blur():focus(),{signal})
  function edge(slot:Slot,down:boolean,control:string,device='keyboard'){
    if(!readyNow||suspended||!focused||document.hidden)return
    if(down)controls.reconcile?.()
    service.input({slot,down,device,control})
  }
  const binding={service,qa,edge,cancel,get enabled(){return true},
    present(yaw:number,ready:boolean){
      readyNow=ready
      if(!ready||suspended||!focused||document.hidden||!qa?.enabled&&!service.registered)return
      const w=service.present(read(yaw)).interact
      if(qa?.isolated)qa.show(w)
      else controls.display?.(w)
      const label=service.current().primary?.label
      const state=activity.read()
      const recovering=state.action?.kind==='fighting'||state.action?.subtype==='eat'
      primary.hidden=!label&&(!recovering||!!state.focus||!!state.status.down)
      primary.setAttribute('aria-disabled',String(!label))
      if(label&&primary.textContent!==label){primary.textContent=label;primary.setAttribute('aria-label','Primary '+label)}
    },
    teardown(){
      if(controls.arbitration!==binding)return
      cancel("unload")
      controls.arbitration=undefined
      qa?.dispose()
      service.dispose()
    }}
  controls.arbitration=binding
  ctx.onCleanup(binding.teardown)
  if(qa&&'__take' in window)ctx.onCleanup(registerCapture('interaction-arbitration',{
    prepare:params=>qa.reset(params as Parameters<typeof qa.reset>[0]),
    async ready(){signal.throwIfAborted();if(!qa.enabled)throw Error('Missing fixture')},
    target:qa.target,observe:qa.snapshot,dispose:qa.dispose
  }))
  return {service,teardown:binding.teardown,update(frame){
    elapsed=frame.elapsed
    if(!qa?.enabled)service.advance(elapsed)
  }} satisfies import('../feature-modules/index.ts').Instance
}
export default {id:'interaction-arbitration',requires:['player-activity-state'],setup:bind} satisfies Thing
export type Binding={service:ReturnType<typeof createResolver>,qa?:ReturnType<typeof fixture>,enabled:boolean,
  edge:(slot:Slot,down:boolean,control:string,device?:string)=>void,cancel:(reason:string)=>void,present:(yaw:number,ready:boolean)=>void}
