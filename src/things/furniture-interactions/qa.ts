import {appliance} from './appliances.ts'
import {initial,stations,grip,point as patch,televisions,type Station,type Kind} from './fronts.ts'
import {stance} from './operate.ts'
import {barrier} from './reach.ts'
import {type View} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {Mesh,Matrix4,Vector3} from 'three'
import {Life} from '../../life.ts'
import {Walker} from '../../physics.ts'
import {chases} from '../../camera.ts'
import type {Person} from '../../people.ts'
import type {Context} from '../feature-modules/index.ts'
import type {setup} from './thing.ts'
import type {ActionPoint} from '../../actions.ts'
import {install} from './kit.ts'
import {reserve} from './support.ts'

export function fixture(ctx:Context,w:ReturnType<typeof setup>){
  const {player:p,physics,city,rooms,controls,scene,camera,avatar}=ctx
  const cam=chases.get(camera)!,life=city.life
  const trace:unknown[]=[]
  let baseTime=0,now=0,kit:Awaited<ReturnType<typeof install>>|undefined,point:ActionPoint|undefined
  let undo=()=>{},remove=()=>{},release=()=>{},resident=false
  let visitor:Person|undefined
  let npc:Person|undefined,owner:ReturnType<typeof w.actor>|undefined
  const other=new Walker(),routine=new Life()
  const off=w.subscribe(e=>{if(!trace.length)baseTime=e.time-now;trace.push({...e,time:Math.round(e.time-baseTime)})})
  const events=w.work.subscribe(e=>{if(!trace.length)baseTime=e.time-now;trace.push({...e,time:Math.round(e.time-baseTime)})})
  let unit:Awaited<ReturnType<typeof appliance>>|undefined,station:Station|undefined,n=0
  let operator:ReturnType<typeof w.work.actor>|undefined
  const work=()=>resident?operator!:w.work.player
  const current=()=>resident?other:p
  const action=()=>resident?owner!:w.player
  function reset(){
    w.work.player.cancel();operator?.cancel()
    if(visitor)visitor.group.visible=false
    if(station)w.work.queue.leave(station,'visitor')
    if(station){
      const held=w.work.stock.held(resident?'resident':'player')
      if(held)w.work.stock.change(resident?'resident':'player',station,'place',held.id)
    }
    if(station){
      station.state=initial();station.channel?.(0);station.paint?.(station.state,0);barrier(station)
      station.stop=undefined
    }
    work().dropVisual()
    unit?.dispose();unit=undefined;station=undefined
    w.player.cancel();owner?.cancel();life.reset();routine.reset()
    controls.clear()
    const pending=controls.activity?.read().action
    if(pending)controls.activity?.cancel(pending.token,'fixture-reset')
    controls.reconcile?.()
    if(npc)npc.group.visible=false
    avatar.group.visible=true;resident=false
    release();remove();undo();kit?.dispose()
    release=remove=undo=()=>{}
    kit=undefined;point=undefined;trace.length=now=0
  }
  async function stage(kind:'chair'|'sofa'|'bed'|Exclude<Kind,'cooler'>|'upper',empty=false){
    const r=rooms.active!
    if(kind==='sink'){
      station=stations.get(r)!.find(s=>s.kind==='sink'&&s.dishes)!
      station.state=initial();station.paint?.(station.state,0)
      return
    }
    if(kind==='upper'){
      station=stations.get(r)!.filter(s=>s.kind==='cupboard'&&s.height>1.6).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]
      cam.place(station.a,.18)
      return
    }
    const q=kind==='chair'?life.offer(p,cam,rooms,physics.streetActivity!,ctx.people)?.point:
      r.activity.points.at(p.x,p.z)?.find(t=>t.repeat&&Math.hypot(t.x-p.x,t.z-p.z)<2.357)
    if(!q)throw Error('No host target')
    if(kind==='chair'){point=q;return}
    if(kind==='tv'){
      station=televisions.get(q)!
      station.state=initial();station.channel?.(0);cam.place(station.a,.57)
      return
    }
    const a=p.heading,dx=kind==='bed'?0:.48
    cam.place(a,.53)
    if(kind==='sofa'||kind==='bed'){
      kit=await install(w,scene,r,kind,p.x-.71*Math.sin(a)-dx*Math.cos(a),p.z-.71*Math.cos(a)+dx*Math.sin(a),a,ctx.signal)
      point=kit.parts[0]
    }else{
      const d=kind==='shower'?.45:kind==='toilet'?.76:kind==='switch'?.46:kind==='stove'?.347:kind==='drawer'?.63:.61
      const u=kind==='shower'||kind==='toilet'||kind==='switch'||kind==='stove'?0:kind==='drawer'?.12:.305
      unit=await appliance(r,kind,p.x-d*Math.sin(a)-u*Math.cos(a),p.z-d*Math.cos(a)+u*Math.sin(a),a,ctx.signal,ctx.get('night-light-rendering'))
      station=unit.s;station.key+='/fixture/'+ ++n
      if(kind==='toilet')station.state.soiled=true
      if(!empty&&kind!=='switch'&&kind!=='toilet'&&kind!=='shower')w.work.stock.stock(station)
      station.paint?.(station.state,0,w.work.stock.food(station)?.def.kind)
    }
    // Work on a disposable copy of the room batch. West TV uses one
    // interaction 414 mm in front of the wall set, shelf and receiver.
    const radius=q.radius,original=r.body!
    const mesh=r.group.children.find(m=>m instanceof Mesh&&m.geometry===original) as Mesh
    const copy=original.clone(),idx=copy.index!,positions=copy.getAttribute('position')
    const local=new Vector3(),c=Math.cos(a),s=Math.sin(a)
    mesh.updateWorldMatrix(true,false)
    const inBay=(x:number,z:number)=>Math.abs((x-q.x)*c-(z-q.z)*s)<1.05&&Math.abs((x-q.x)*s+(z-q.z)*c+.414)<.18
    const mask=new Set<number>()
    for(let i=0;i<positions.count;i++){
      local.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld)
      if(local.y>r.y+.62&&local.y<r.y+2.35&&inBay(local.x,local.z))mask.add(i)
    }
    for(let i=0;i<idx.count;i+=3){
      const first=idx.getX(i)
      if(mask.has(first)&&mask.has(idx.getX(i+1))&&mask.has(idx.getX(i+2))){
        idx.setX(i+1,first);idx.setX(i+2,first)
      }
    }
    mesh.geometry=copy
    const restore:(()=>void)[]=[]
    for(const list of r.barriers.grid.cells.values())for(let i=list.length-1;i>=0;i--){
      const b=list[i]
      if(b.partition?.d===.15&&inBay(...b.a)&&inBay(...b.b)){
        list.splice(i,1);restore.unshift(()=>{list.splice(i,0,b)})
      }
    }
    q.radius=-1
    undo=()=>{q.radius=radius;mesh.geometry=original;copy.dispose();for(const fn of restore)fn()}
  }
  function actor(){
    resident=true
    npc??=ctx.people.createBody(ctx.people.models[0],0).identify('furniture-fixture','furniture-court')
    scene.add(npc.group);npc.group.visible=true;avatar.group.visible=false
    other.teleport(p.x,p.y,p.z,p.heading)
    operator=w.work.actor('resident',other,routine,npc)
    owner=w.actor('resident',other,routine,npc,cam)
    p.teleport(p.x-3,p.y,p.z,p.heading)
  }
  function obstacle(where:string){
    remove()
    if(station){station.stop=where==='open'?undefined:station.state.fraction;return}
    if(where==='open')return
    const q=point!,a=q.seat!,dx=.5*Math.cos(a),dz=-.5*Math.sin(a)
    const x=where==='return'?q.x+.932*Math.sin(a):q.x+.466*Math.sin(a)
    const z=where==='return'?q.z+.932*Math.cos(a):q.z+.466*Math.cos(a)
    const bounds=(where==='pane'?physics.sight:where==='slab'?physics.headers:
      where==='door'?physics.closure:physics.walls)??physics.walls
    const slab=where==='slab'
    const b=bounds.line([x-dx,z-dz],[x+dx,z+dz],slab?.12:.005,
      q.y+(slab?1.12:0),q.y+(slab?1.24:2))
    remove=()=>{for(const list of bounds.grid.cells.values()){
      const i=list.indexOf(b)
      if(i>=0)list.splice(i,1)
    }}
  }
  function fault(kind:string){
    if(station){station.state.revision++;return}
    if(kind==='busy'){
      const b=w.binding(w.places.get(point!)!)
      const t=reserve(w.api,b.id,'lie','resident','neighbour-'+performance.now(),{profile:'adult',minute:720,clear:true,level:true,reach:true,stance:true})
      if(!t)throw Error('Neighbour failed')
      release=()=>w.api.release(t,'done')
    }else{
      const t=action().read()!
      w.invalid.add(t.operation)
      kit?.dispose()
    }
  }
  function aim(){
    if(station){
      const q=station.point??grip(station)
      const v=new Vector3(q.x,q.y+(station.point?.repeat?.922:0),q.z).project(camera)
      return [v.x,v.y]
    }
    const q=point!,v=new Vector3(q.x,q.y+.616,q.z).project(camera)
    return [v.x,v.y]
  }
  function advanceTo(ms:number){
    while(now<ms){
      const dt=Math.min(ms-now,10)/1000
      now+=dt*1000
      const input=controls.tick(dt,cam)
      w.tick(dt)
      if(!work().step(dt,input)&&!action().step(dt,input))current().elapsed+=dt
      controls.reconcile?.()
    }
  }
  function record(contents=false){
    if(resident){
      npc!.pose(other,()=>other.y,true,routine.seat?'seated':'walk')
      avatar.group.visible=false
      cam.tick(0,other,physics,true,!!routine.seat)
    }else{
      cam.tick(0,p,physics,true,!!life.seat)
      life.pose(p,avatar,physics,cam)
    }
    action().draw();work().draw()
    if(station?.point)rooms.active!.activity.tick(.05,current())
    camera.updateMatrixWorld()
    if(station&&!resident&&!work().busy()){
      const q=contents?patch(station,0,1.15,-.035):station.point??grip(station)
      const pos=new Vector3(q.x,q.y+(station.point?.repeat?.922:0),q.z)
      const d=Math.hypot(q.x-p.x,q.z-p.z)
      let best=Infinity,yaw=d>.05?Math.atan2(p.x-q.x,p.z-q.z):cam.yaw,pitch=station.height>1.6?cam.pitch:.49
      for(const step of [.48,.24,.08,.025,.008]){
        const a=yaw,b=pitch
        for(const i of [-1,0,1])for(const j of [-1,0,1]){
          cam.place(a+i*step,b+j*step);cam.tick(0,p,physics,true,false);camera.updateMatrixWorld()
          const v=pos.clone().project(camera),score=Math.hypot(v.x*1.777,v.y)
          if(score<best){best=score;yaw=cam.yaw;pitch=cam.pitch}
        }
      }
      cam.place(yaw,pitch);cam.tick(0,p,physics,true,false);camera.updateMatrixWorld()
    }
    const refresh=controls.arbitration?.present
    refresh?.(cam.yaw,true)
  }
  function snapshot(){
    const {x,y,z,grounded}=current()
    const food=station&&w.work.stock.food(station)
    return {now,dirt:w.work.dirt(resident?'resident':'player'),lit:unit?.lit,accessible:station?.state.fraction===1&&station.state.closing,
      steam:unit?.g.getObjectByName('Steam0')?.visible,state:station&&{...station.state},stance:station&&stance(station),control:station&&grip(station),
      food:food?.def.kind,id:food?.id,held:w.work.stock.held(resident?'resident':'player')?.id,
      bowl:unit?.bowl.position.y,busy:!!work().busy(),x,y,z,grounded,trace:[...trace],quilt:kit?.quilt&&kit.quilt.position.y+.282*kit.quilt.scale.y,seat:!!(resident?routine:life).seat,
      target:action().read()?.target,primary:w.arbitration.current().primary?.label,winner:w.arbitration.current().interact?.label,activity:controls.activity?.read().action}
  }
  // Install a neighbouring empty range without resetting the actor or
  // inventory. The same covered bowl must physically leave the first unit.
  async function nextRange(){
    const shelf=unit!
    const q=patch(shelf.s,.72,0,0)
    unit=await w.work.install(rooms.active!,'stove',q.x,q.z,shelf.s.a)
    station=unit.s
    const previous=undo
    undo=()=>{shelf.dispose();previous()}
  }
  let showKit=(visible:boolean)=>{}
  async function stress(){
    const r=rooms.active!,a=p.heading
    const kinds=['bed','sofa','sink','shower','toilet','fridge','cupboard','drawer','switch','stove','sink','toilet','drawer','fridge','switch'] as const
    const before=new Set([...r.group.children,...scene.children])
    const remove=await w.furnish(r,kinds.map((kind,i)=>({kind,x:p.x+(i%5-2)*2.4,z:p.z-2-2*Math.floor(i/5),yaw:a})))
    const meshes:Mesh[]=[]
    for(const m of [...r.group.children,...scene.children])if(!before.has(m))m.traverse(o=>{
      if(o instanceof Mesh){o.frustumCulled=false;meshes.push(o)}
    })
    const triangles=meshes.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)
    const count=meshes.reduce((n,m)=>n+(m.geometry.groups.length||1),0)
    const previous=undo
    showKit=visible=>{for(const mesh of meshes)mesh.visible=visible}
    undo=()=>{remove();previous();showKit=()=>{}}
    return {count,triangles,stations:kinds.length+1}
  }
  function dispose(){reset();off();events();npc?.group.removeFromParent();npc?.releaseRig();visitor?.group.removeFromParent();visitor?.releaseRig()}
  return {dirty:()=>w.work.dirty(resident?'resident':'player',15),
    wait:(active:boolean)=>{
      const s=station!
      if(!active){
        if(visitor)visitor.group.visible=false
        return w.work.queue.leave(s,'visitor')
      }
      visitor??=ctx.people.createBody(ctx.people.models[1],1).identify('furniture-fixture','waiting')
      scene.add(visitor.group);visitor.group.visible=true
      visitor.pose({x:-378.707092,y:s.y,z:82.444245,heading:Math.atan2(-378.707092-s.x,82.444245-s.z),
        phase:0,moving:0,running:0,elapsed:0,grounded:true,land:0,vy:0},()=>s.y,true,'walk')
      return w.work.queue.enter(s,{actor:'visitor',time:now,valid:()=>rooms.active===s.room&&!physics.blocked(-378.707092,s.y+.11,82.444245),
        grant:()=>trace.push({event:'grant',time:now})})
    },
    breakDrain:()=>{station!.state.drain=false;station!.state.revision++},
    returnState:()=>structuredClone(w.work.save()),
    reset,actor,stage,stress,showKit:(visible:boolean)=>showKit(visible),nextRange,aim,obstacle,fault,advanceTo,snapshot,record,dispose,supply:(value:boolean)=>w.work.supply(station!,value),
    request:()=>station?work().begin(station,['sink','shower','toilet'].includes(station.kind)?'use':station.kind==='tv'||station.kind==='stove'||station.kind==='switch'?'toggle':station.state.closing?'close':'open'):routine.seat?owner!.stand():owner!.begin(point!),
    measure:()=>{
      const state=controls.activity?.read(),canvas=document.getElementById('scene')!
      const view:View={feet:p,lens:camera.position,ray:camera.getWorldDirection(new Vector3()),
        yaw:cam.yaw,fov:camera.fov,width:canvas.clientWidth,height:canvas.clientHeight,
        matrix:new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements,
        actor:'player',item:state?.hands?.id??'fists',revision:state?.revision??0,time:now,serial:0,
        device:'keyboard',clear:(a,b,end)=>clear(physics,a,b,end)}
      // Measure the local providers. Occlusion and ranking are part of
      // the resolver and checked at each actual input in the replay.
      const local=w.work.query(view)
      const legacy=life.offer(p,cam,rooms,physics.streetActivity!,ctx.people)
      const selected=w.arbitration.current().interact
      if(selected?.key.startsWith('furniture-interactions/')){
        const key=decodeURIComponent(selected.key.split('/')[1])
        return local.find(o=>o.id===key&&o.verb===selected.verb)?.label
      }
      return legacy?.label??local[0]?.label
    }}
}
