import {BoxGeometry,Mesh,MeshStandardMaterial,Quaternion,Vector3 as V,type WebGLRenderer} from 'three'
import {presentations} from '../night-light-rendering/live.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {readSocket} from '../character-animation/rig.ts'
import {Visitors} from './visitors-qa.ts'
import {cardFit} from './card.ts'
import type {Credential} from './lane.ts'
import {frame,platePoint} from './hand.ts'
import {Bounds} from '../../physics.ts'
import {local} from '../../geo.ts'
import {owner,type Volume} from './hinge.ts'
import type {DoorWorld} from './world.ts'

type Vector=[number,number,number]
type Options={open?:boolean,access?:Credential,leaf?:'left'|'right'|'both',locked?:boolean,power?:boolean,eye?:Vector,look?:Vector}
type View={update:(seconds:number)=>void,render:()=>void,renderer:WebGLRenderer}
export function fixture(w:DoorWorld){
  const {ctx,solver,resolver}=w,{player:p,camera,avatar}=ctx
  const log:unknown[]=[]
  const visitors=new Visitors(w)
  w.poseVisitors=dt=>visitors.pose(dt)
  w.clearVisitors=()=>visitors.clear()
  let start=0,serial=0,options:Options={},remove:(()=>void)|undefined,disposed=false
  let wide=camera.clone()
  const credentials=new Map<string,Credential>()
  let releaseAccess:(()=>void)|undefined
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
    const bank=w.slide
    if(kind==='slab'&&bank){
      const {x,z,y,yaw}=bank.at,[u,v]=local(x,z,yaw,0,.76)
      position=[u,y+1,v]
      orientation.setFromAxisAngle(new V(0,1,0),yaw)
    }else if(!crate){
      if(!a)throw Error('Missing approach')
      const x=a.layer.body.bones['Arm'+a.choice.arm].getWorldPosition(new V())
      const y=new V().setFromMatrixPosition(frame(a.leaf,a.choice))
      orientation=new Quaternion().setFromUnitVectors(new V(0,0,1),y.clone().sub(x).normalize())
      position=x.lerp(y,.5).toArray()
    }
    if(!position)throw Error('Missing obstacle position')
    const half:Vector=bank&&kind==='slab'?[2.1,1,.025]:crate?[.2,.2,.2]:[.05,.05,.0025]
    const result=solver.registerBody({owner:'door-fixture',id:kind,mode:'static',position,orientation:orientation.toArray(),
      accepts:['solid'],level:1,parts:[{id:kind,shape:{kind:'box',half}}]})
    if(!result.ok)throw Error(result.reason)
    // Show exactly the fixture's collision box in both diagnostic views.
    const mesh=new Mesh(new BoxGeometry(half[0]*2,half[1]*2,half[2]*2),new MeshStandardMaterial({
      color:{crate:0xad723c,glass:0x7bc6de,slab:0x827a71,wall:0xbeb29e}[kind],
      transparent:kind==='glass',opacity:kind==='glass'?.55:1,roughness:kind==='glass'?.12:.8}))
    mesh.position.fromArray(position);mesh.quaternion.copy(orientation)
    ctx.scene.add(mesh)
    const previous=ctx.physics.closure
    let closure:Bounds|undefined
    if(bank&&kind==='slab'){
      closure=ctx.physics.closure=new Bounds()
      closure.box(position[0],position[2],4.2,.05,bank.at.yaw,position[1]-1,2)
    }
    remove=()=>{
      if(closure&&ctx.physics.closure===closure)ctx.physics.closure=previous
      result.remove();mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose()
    }
    return result.handle
  }
  function policy(locked:boolean,leaf=options.leaf??'left'){
    if(w.slide)w.slide.locked=locked
    for(const l of w.leaves){l.enabled=leaf==='both'||leaf===(l.sign===1?'left':'right');l.locked=locked}
  }
  function reset(params:Options={}){
    if(disposed)throw Error('Disposed fixture')
    obstruction('none')
    ctx.controls.clear()
    visitors.clear();w.initialOpen=!!params.open
    w.reset()
    start=p.elapsed;log.length=0;options=params
    credentials.clear();credentials.set('player',params.access??'valid')
    releaseAccess?.()
    releaseAccess=w.admission.authorize(id=>credentials.get(id)??'missing')
    policy(!!params.locked)
    ;(w.linkage??w.slide)?.supply(params.power??true)
    wide=camera.clone()
    if(params.eye&&params.look){wide.position.set(...params.eye);wide.lookAt(...params.look);wide.updateMatrixWorld(true)}
    resolver.advance(p.elapsed)
    return {generation:w.generation,leaves:w.leaves.length}
  }
  function counters(){
    return {leaves:w.slide?4:w.leaves.length,bodies:solver.states().filter(s=>s.owner===owner).length,
      providers:resolver.registered,grants:w.desk?.pads.reduce((n,p)=>n+p.grants.size,0)??0,saves:log.filter(e=>(e as {event:string}).event==='saved').length}
  }
  function pose(){
    const a=w.attempt,fit=a?.layer.results[0],offer=resolver.current().interact
    const hand=a&&readSocket(a.layer.body,(a.choice.pull?'grip':'palm')+a.choice.arm)
    const tip=a&&readSocket(a.layer.body,'fingertip'+a.choice.arm).position
    const tap=w.admission.active.get('player'),plate=w.plate
    const station=plate?.face.parent?.getObjectByName('Station')
    const tipClearance=a&&tip&&(a.choice.part==='plate'
      ?tip.clone().sub(platePoint(a.leaf,plate?.depth)).dot(a.leaf.normal(0))
      :tip.clone().sub(a.leaf.grip(a.choice.side)).dot(a.leaf.normal())*a.choice.side+.077-.0225)
    return JSON.parse(JSON.stringify({visitors:visitors.snapshot(),facts:[...w.residents.history.facts.values()],cards:[...w.admission.active.values()].filter(a=>a.card?.visible).length,
      fare:ctx.city.life.validatedAt??null,reader:tap&&{...cardFit(tap),arm:tap.arm,result:tap.result,status:tap.layer.results[0]?.status,
        residual:tap.layer.results[0]?.position,weight:tap.layer.weight,aim:tap.pad.aim.toArray()},inside:ctx.rooms.active?.l.b.ref,level:ctx.rooms.active?.level,depth:plate?.depth,station:station?.getWorldPosition(new V()).toArray(),
      operator:w.linkage?.motion,arms:w.room?.group.children.filter(x=>x.name.startsWith('Operator arm')).map(x=>{
        x.updateWorldMatrix(true,false);return x.matrixWorld.toArray()
      }),tipClearance,time:clock(),feet:[p.x,p.y,p.z],heading:p.heading,grounded:p.grounded,
      offer:offer?.key,offered:offer?.label,action:w.activity.read().action,serial:a?.handle.serial,
      choice:a?.choice,weight:a?.layer.weight,fit:fit?.status,position:fit?.position,angle:fit?.angle,
      socket:hand?.position?.toArray(),target:fit?.target.toArray(),leaves:w.audit('Waterloo'),owners:counters(),
      bodies:solver.states().filter(s=>s.owner===owner||s.owner==='door-fixture').map(s=>[s.id,s.position,s.orientation]),
      occupants:w.occupants,tick:solver.tick}))
  }
  function dispose(){
    if(disposed)return
    disposed=true;visitors.clear();w.poseVisitors=w.clearVisitors=undefined;releaseAccess?.();obstruction('none');events();edges();w.cancel('fixture disposed')
    w.detach();w.isolated=false
  }
  const api={reset,policy,
    visitors:(mode:Parameters<Visitors['setup']>[0])=>{visitors.setup(mode);return pose()},
    close:(fast:boolean)=>{
      w.residents.release()
      const leaf=w.leaves[0]
      return w.request(leaf.key,leaf.revision,'H',++serial,fast?'fast-close':'close')
    },
    checkpoint:()=>{ctx.checkpoint();return w.save()},
    visible:(on:boolean)=>{
      if(!w.isolated||!w.desk)throw Error('Expected frozen PAC')
      for(const p of w.desk.pads)p.mesh.visible=on&&p.span>0
      for(const a of w.admission.active.values())if(a.card)a.card.visible=on
    },
    access:(state:Credential,id='player')=>credentials.set(id,state)&&true,
    power:(on:boolean)=>{(w.linkage??w.slide)?.supply(on);w.desk?.pads.forEach(p=>p.supply(on))},clock,pose,counters,obstruction,dispose,trace:()=>structuredClone(log),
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
      return {...api,untilSensor(){
        const deadline=performance.now()+90000
        for(let i=0;i<360&&performance.now()<deadline;i++){
          update(1/120)
          if(log.some(e=>(e as {event:string}).event==='sensor'))return clock()
        }
        throw Error('No qualifying approach')
      },advanceTo(end:number){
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
          const pad=w.admission.active.get('player')?.pad
          if(detail&&pad){
            const {x,y,z}=pad.aim
            const [u,v]=local(x,z,pad.at.yaw,.40,.22)
            camera.position.set(u,y+.36,v);camera.lookAt(x,y+.04,z);camera.updateMatrixWorld(true)
            return {chase,wide:overview,detail:capture()}
          }
          if(!detail||!a)return {chase,wide:overview}
          const hand=new V().setFromMatrixPosition(frame(a.leaf,a.choice,w.plate?.depth))
          const normal=a.leaf.normal(a.choice.part==='plate'?0:a.leaf.q).multiplyScalar(a.choice.side)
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
    async ready(){if(!avatar.body||!w.desk&&!w.slide&&(!w.leaves.length||!ctx.rooms.active?.group.getObjectByName('ControlFace')))throw Error('Door not ready')},
    target:()=>w.desk?w.desk.pads[0].aim.toArray():w.slide?new V().copy(w.slide.at).toArray():w.leaves[0].grip(1).toArray(),observe:pose,dispose}))
  return api
}
