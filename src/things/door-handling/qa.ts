import {BoxGeometry,Mesh,MeshStandardMaterial,Quaternion,Vector3 as V,type WebGLRenderer} from 'three'
import {presentations} from '../night-light-rendering/live.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {readSocket} from '../character-animation/rig.ts'
import {frame} from './hand.ts'
import {owner,type Volume} from './hinge.ts'
import type {DoorWorld} from './world.ts'

type Vector=[number,number,number]
type Options={leaf?:'left'|'right'|'both',locked?:boolean,eye?:Vector,look?:Vector}
type View={update:(seconds:number)=>void,render:()=>void,renderer:WebGLRenderer}
export function fixture(w:DoorWorld){
  const {ctx,solver,resolver}=w,{player:p,camera,avatar}=ctx
  const log:unknown[]=[]
  let start=0,serial=0,options:Options={},remove:(()=>void)|undefined,disposed=false
  let wide=camera.clone()
  const events=w.subscribe('',e=>{if(w.isolated)log.push(e)})
  const edges=resolver.subscribe(e=>{
    if(w.isolated&&e.key.startsWith(owner+'/')&&e.event!=='progress'&&e.event!=='selection')
      log.push({...e,time:p.elapsed-start,channel:'resolver'})
  })
  const clock=()=>p.elapsed-start
  function obstruction(kind:'glass'|'wall'|'slab'|'crate'|'none',position?:Vector){
    remove?.();remove=undefined
    if(kind==='none')return
    const crate=kind==='crate',a=w.attempt
    let orientation=new Quaternion()
    if(!crate){
      if(!a)throw Error('Missing approach')
      const x=a.layer.body.bones['Arm'+a.choice.arm].getWorldPosition(new V())
      const y=new V().setFromMatrixPosition(frame(a.leaf,a.choice))
      orientation=new Quaternion().setFromUnitVectors(new V(0,0,1),y.clone().sub(x).normalize())
      position=x.lerp(y,.5).toArray()
    }
    if(!position)throw Error('Missing obstacle position')
    const half:Vector=crate?[.2,.2,.2]:[.05,.05,.0025]
    const result=solver.registerBody({owner:'door-fixture',id:kind,mode:'static',position,orientation:orientation.toArray(),
      accepts:['solid'],level:1,parts:[{id:kind,shape:{kind:'box',half}}]})
    if(!result.ok)throw Error(result.reason)
    // Show exactly the fixture's collision box in both diagnostic views.
    const mesh=new Mesh(new BoxGeometry(half[0]*2,half[1]*2,half[2]*2),new MeshStandardMaterial({
      color:{crate:0xad723c,glass:0x7bc6de,slab:0x827a71,wall:0xbeb29e}[kind],
      transparent:kind==='glass',opacity:kind==='glass'?.55:1,roughness:kind==='glass'?.12:.8}))
    mesh.position.fromArray(position);mesh.quaternion.copy(orientation)
    ctx.scene.add(mesh)
    remove=()=>{
      result.remove();mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose()
    }
    return result.handle
  }
  function policy(locked:boolean,leaf=options.leaf??'left'){
    for(const l of w.leaves){l.enabled=leaf==='both'||leaf===(l.sign===1?'left':'right');l.locked=locked}
  }
  function reset(params:Options={}){
    if(disposed)throw Error('Disposed fixture')
    obstruction('none')
    ctx.controls.clear()
    w.reset()
    start=p.elapsed;log.length=0;options=params
    policy(!!params.locked)
    wide=camera.clone()
    if(params.eye&&params.look){wide.position.set(...params.eye);wide.lookAt(...params.look);wide.updateMatrixWorld(true)}
    resolver.advance(p.elapsed)
    return {generation:w.generation,leaves:w.leaves.length}
  }
  function counters(){
    return {leaves:w.leaves.length,bodies:solver.states().filter(s=>s.owner===owner).length,
      providers:resolver.registered,grants:0,saves:log.filter(e=>(e as {event:string}).event==='saved').length}
  }
  function pose(){
    const a=w.attempt,fit=a?.layer.results[0],offer=resolver.current().interact
    const hand=a&&readSocket(a.layer.body,(a.choice.pull?'grip':'palm')+a.choice.arm)
    const tip=a&&readSocket(a.layer.body,'fingertip'+a.choice.arm).position
    const tipClearance=a&&tip&&tip.clone().sub(a.leaf.grip(a.choice.side))
      .dot(a.leaf.normal())*a.choice.side+.077-.0225
    return JSON.parse(JSON.stringify({tipClearance,time:clock(),feet:[p.x,p.y,p.z],heading:p.heading,grounded:p.grounded,
      offer:offer?.key,offered:offer?.label,action:w.activity.read().action,serial:a?.handle.serial,
      choice:a?.choice,weight:a?.layer.weight,fit:fit?.status,position:fit?.position,angle:fit?.angle,
      socket:hand?.position?.toArray(),target:fit?.target.toArray(),leaves:w.audit('Waterloo'),owners:counters(),
      bodies:solver.states().filter(s=>s.owner===owner||s.owner==='door-fixture').map(s=>[s.id,s.position,s.orientation]),
      occupants:w.occupants,tick:solver.tick}))
  }
  function dispose(){
    if(disposed)return
    disposed=true;obstruction('none');events();edges();w.cancel('fixture disposed')
    w.detach();w.isolated=false
  }
  const api={reset,policy,clock,pose,counters,obstruction,dispose,trace:()=>structuredClone(log),
    actors:(actors:Volume[])=>{w.occupants=structuredClone(actors)},
    fault:(mode:'unload'|'restore'|'cancel'='cancel')=>{
      if(!w.isolated)throw Error('Reset before fault injection')
      if(mode==='unload')w.detach()
      else if(mode==='restore'){w.prepare(0,w.yaw);policy(!!options.locked)}
      else w.cancel('owner lost')
      return counters()
    },
    drive:(intent:'open'|'close'|'motor'='open',index=0)=>{
      const l=w.leaves[index]
      return w.request(l.key,l.revision,'opposite',++serial,intent)
    },
    impulse:(n:number)=>{
      solver.bindRig(avatar)
      w.react(w.leaves[0],++serial,[0,0,n])
      return !!solver.falls?.player
    },
    attach({update,render,renderer}:View){
      return {...api,advanceTo(end:number){
        if(!Number.isFinite(end)||end<clock()-1e-8||end-clock()>60)throw Error('Invalid time')
        const deadline=performance.now()+90000
        while(end-clock()>1e-9){
          const previous=clock()
          update(Math.min(1/120,end-previous))
          if(clock()<=previous||performance.now()>deadline)throw Error('Door simulation did not advance')
        }
        return pose()
      },capturePair(detail=false){
        // Isolated simulation skips the ordinary city presentation pass.
        // Update the student's light blocker once for the whole camera pair.
        presentations.get(ctx.city)?.()
        const copy=camera.clone()
        const capture=()=>{
          render()
          if(renderer.getContext().isContextLost())throw Error('Lost WebGL context')
          return {eye:camera.position.toArray(),matrix:camera.matrixWorld.toArray(),
            projection:camera.projectionMatrix.toArray(),image:renderer.domElement.toDataURL('image/jpeg',.93)}
        }
        const chase=capture()
        try{
          camera.copy(wide);camera.updateMatrixWorld(true)
          const overview=capture(),a=w.attempt
          if(!detail||!a)return {chase,wide:overview}
          const hand=new V().setFromMatrixPosition(frame(a.leaf,a.choice))
          const normal=a.leaf.normal().multiplyScalar(a.choice.side)
          const lateral=new V(Math.cos(a.leaf.yaw()),0,-Math.sin(a.leaf.yaw()))
          camera.position.copy(hand).addScaledVector(lateral,.73).addScaledVector(normal,.53)
          camera.position.y+=.24
          camera.lookAt(hand.addScaledVector(normal,.12))
          camera.updateMatrixWorld(true)
          return {chase,wide:overview,detail:capture()}
        }
        finally{camera.copy(copy);camera.updateMatrixWorld(true)}
      }}
    }}
  ctx.onCleanup(dispose)
  ctx.onCleanup(registerCapture(owner,{prepare:params=>reset(params as Options),
    async ready(){if(!avatar.body||!w.leaves.length||!ctx.rooms.active?.group.getObjectByName('ControlFace'))throw Error('Door not ready')},
    target:()=>w.leaves[0].grip(1).toArray(),observe:pose,dispose}))
  return api
}
