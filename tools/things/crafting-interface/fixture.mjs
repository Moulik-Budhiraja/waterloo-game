// Isolate the E5 inputs. Crafting, Arbitration, Ui and the electronics rig remain live.
export async function install({player,yaw}){
  if(!['127.0.0.1','localhost'].includes(location.hostname))throw Error('Loopback only')
  const {freeze,controls,waterloo,rooms,plan,p,chase,update,render,renderer}=walk
  freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
  await walk.materialQA.settled();await walk.materialQA.mode({legacy:true})
  renderer.shadowMap.enabled=false
  rooms.reset()
  const room=rooms.load(plan.layouts.find(l=>l.b.ref==='E5'),1)
  rooms.enter(room);await room.ready;await document.fonts.ready;await walk.streaming.drain()
  const home=()=>{
    p.teleport(player[0],room.y,player[1],yaw)
    chase.distance=2.7;chase.place(yaw,.27);update(0,true);update(0,true);render()
  }
  home()
  const w=workbenchQA,s=sedraQA,e=electronicsQA,{c,inv,qa}=s,a=controls.arbitration,actor='player'
  const mount=()=>s.mount(true,'solder')
  const id=await mount(),bench=s.bench
  await e.loading
  const kit=e.stations.get(id)
  await Promise.all([kit.ready,bench.voice?.ready,s.ctx.sound.engine?.ready])
  const cam=chase.camera,normal=cam.clone(),route=JSON.stringify(['bike-tail-light','solder'])
  const trace=[],events=[],edges=[]
  let known='known',count=0,time=0
  window.discoveryQA?.detach() // This isolated fixture supplies its own knowledge reader.
  w.releaseKnowledge=c.registerKnowledge({read:(_,name)=>name==='bike-tail-light'?known:'hidden'})
  c.subscribe({station:id},v=>events.push(v))
  w.service.subscribe((type,state)=>trace.push({type,state,time}))
  a.service.subscribe(v=>{if(!['selection','reject'].includes(v.event))edges.push(v)})
  function remove(ids){
    if(!ids.length)return
    const producer='crafting-system',q={producer,actor,minute:720,serial:inv.serial(producer),expected:{},
      changes:ids.map(id=>({id,kind:'retire',cause:'qa-reset'}))}
    const plan=inv.preview(q)
    if(plan.status!=='valid'||inv.commit({...q,expected:plan.expected}).status!=='committed')throw Error('Reset '+plan.reason)
  }
  function stock(kind,place={parent:bench.unit,slot:'input'},owner=actor){
    const result=c.supply(actor,'wb-'+(++count),kind,owner,place,'fixture')
    if(result.status!=='committed')throw Error(result.reason)
    return result.id
  }
  function permission(allowed){s.service.access(allowed);w.update()}
  function fault(draw=10,gap=0,power=true){qa.test.force(draw);s.gap=gap;s.service.setPower(id,power);w.update()}
  function reset(mode='menu'){
    document.querySelector('.workbench>button')?.click()
    globalThis.gc?.()
    controls.clear();a.cancel('reset');qa.interrupt(actor,'reset')
    remove([...inv.contents(bench.unit),...inv.held(actor)].filter(v=>['bike-tail-light','battery-pack','led-strip'].includes(v.def.kind)).map(v=>v.id))
    known='known';permission(true);fault();qa.test.seed(actor,'electronics',0)
    c.select(actor,id,mode==='direct'?route:undefined)
    if(mode!=='empty'){
      if(mode!=='meter')stock('led-strip')
      stock('battery-pack')
    }
    time=trace.length=events.length=edges.length=0
    cam.copy(normal);cam.updateMatrixWorld(true)
  }
  function advance(ms){
    while(ms>1e-7){
      const dt=Math.min(10,ms)
      qa.advance(dt/1000);e.advance(dt/1000);ms-=dt;time+=dt
    }
    bench.draw();e.draw();w.update()
  }
  function offer(meter=false){
    advance(0)
    const v=meter==='selector'?kit.panel:meter?kit.aim:(w.support??bench).point
    cam.copy(normal);cam.lookAt(v.x,v.y,v.z);cam.updateMatrixWorld(true);a.present(yaw,true)
    const key=a.service.current().interact?.key
    cam.copy(normal);cam.updateMatrixWorld(true)
    return key
  }
  function edge(down,touch=false,repeat=false){
    const device=touch?'touch':'keyboard',control=touch?'touch':'KeyE'
    if(repeat)a.service.input({slot:'interact',device,control,down,repeat})
    else a.edge('interact',down,control,device)
  }
  function record(){
    const menu=document.querySelector('.workbench')
    return {time,trace,events,edges,view:w.service.read(),bill:menu?.innerText,focus:document.activeElement?.dataset.control,
      points:c.practice(actor,'electronics').points,serial:c.nextStart(actor),value:kit.value,
      stock:inv.contents(bench.unit).map(v=>v.def.kind),held:inv.held(actor).map(v=>v.def.kind),
      action:e.activity.read().action,worker:qa.running(actor),handGap:kit.fitError}
  }
  function camera(view){
    cam.copy(normal)
    if(view==='W'){
      cam.position.set(147.248451,10.045,-327.347583)
      cam.lookAt(154.140987,7.045,-325.120244);cam.fov=74
    }else if(view==='side'){
      const support=w.support??bench
      cam.position.copy(support.scene.localToWorld(support.scene.position.clone().set(.8,1.43,.44)))
      cam.lookAt(support.scene.localToWorld(support.scene.position.clone().set(-.07,1,.12)));cam.fov=36
    }
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true);render()
    const {calls,triangles,wet,blocked,x,y,z}=walk.info()
    return {eye:cam.position.toArray(),fov:cam.fov,calls,triangles,wet,blocked,x,y,z}
  }
  function door(){
    const wall=room.barriers.line(room.world(-21.3,52),room.world(-20.1,52),.005,room.y,room.y+2.1,true)
    w.openDoor=()=>{for(const cell of room.barriers.grid.cells.values()){const i=cell.indexOf(wall);if(i>=0)cell.splice(i,1)}}
  }
  // After W restore only the isolated walker and camera. A city snap would tick
  // unrelated streaming and hurt the reproducibility of the next input.
  function restore(){
    p.teleport(player[0],room.y,player[1],yaw)
    controls.binding.update()
    cam.copy(normal);cam.updateMatrixWorld(true)
  }
  Object.assign(w,{id,mount,reset,stock,permission,fault,advance,offer,edge,record,trace,camera,home:restore,remove,door,
    knowledge(state){known=state;w.update()}})
  return {id,point:bench.point,feet:[p.x,p.y,p.z],offer:offer(),eye:normal.position.toArray()}
}
