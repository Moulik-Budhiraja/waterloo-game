// Installed by the loopback driver only. All presses go through Controls.
export async function install({player,yaw,loaded,draw,gap,power,reset:reuse,mode}){
  if(!['127.0.0.1','localhost'].includes(location.hostname))throw Error('Loopback only')
  const {freeze,controls,waterloo,rooms,plan,p,chase,update,renderer}=walk
  freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
  await walk.materialQA.settled()
  await walk.materialQA.mode({legacy:true})
  renderer.shadowMap.enabled=false
  // Optional constrained-host pass. Drop only the previous trial's stock
  // and grip via the owner. The default is a new browser context per branch.
  if(reuse){
    const prior=window.printCase,{c,qa,inv,bench}=sedraQA
    rooms.active.level=1
    prior.open?.()
    prior.dispose()
    qa.interrupt('player','reset')
    for(const job of c.machines(bench.id))c.cancel(job.id)
    for(const item of [...inv.contents(bench.unit),...inv.held('player')]){
      if(['cable-clip','print-filament','hardwood-blank'].includes(item.def.kind)&&prior.remove(item.id)!=='committed')throw Error('Reset '+item.id)
    }
  }else rooms.reset()
  const room=reuse?rooms.active:rooms.load(plan.layouts.find(l=>l.b.ref==='E5'),1)
  if(!reuse)rooms.enter(room)
  await room.ready
  await document.fonts.ready
  await walk.streaming.drain()
  const home=()=>{
    p.teleport(player[0],room.y,player[1],yaw)
    chase.distance=2.7;chase.place(yaw,.27)
  }
  home();update(0,true);update(0,true)
  const s=sedraQA,{qa,c,service,inv}=s
  let time=0,id,bench,events=[],cues=[],stop=()=>{},loose=1
  const route=JSON.stringify(['cable-clip','print'])
  // Reconstruct the demonstration cable from the same transaction that wore
  // the held clip. Do not save a parallel copy of the inventory or the job.
  if(loaded)for(const item of inv.held('player')){
    if(item.def.kind!=='cable-clip')continue
    for(const e of inv.history(item.id))for(const change of e.terms.changes){
      if(change.id!==item.id||change.kind!=='update')continue
      const cause=JSON.parse(change.cause)
      if(cause.phase==='use'&&cause.target==='printer-cable')loose=0
    }
  }
  const target=c.registerVessel({id:'printer-cable',use:'fasten',on:'cable',
    read:()=>({point:bench.point,open:loose===1&&rooms.active===room&&bench.evidence('player').clear}),
    mix:work=>{loose-=work.effect.by}})
  const audio=s.audio.observe(e=>{if(e.owner==='makerspace-equipment'&&e.phase!=='update')cues.push(e.phase)})
  async function reset(){
    stop()
    id=await s.mount(true,'printer')
    bench=s.bench
    service.access(true)
    s.gap=gap
    bench.setPower(power)
    await bench.voice?.ready
    events=[];time=0
    stop=c.subscribe({station:id},e=>events.push(e))
    c.select('player',id,route)
    qa.test.force(draw)
    if(!loaded){
      qa.test.seed('player','printing',0)
      const r=c.supply('player','clip-lot-'+mode,'print-filament','player',{parent:bench.unit,slot:'input'},'fixture')
      if(r.status!=='committed')throw Error(JSON.stringify(r))
    }
    return at(0)
  }
  function at(seconds,change){
    if(seconds<time-1e-9)throw Error('Clock reversal')
    while(time<seconds-1e-10){
      const dt=Math.min(.01,seconds-time)
      qa.advance(dt);time+=dt
    }
    time=seconds
    change?.()
    const frame=bench.draw()
    controls.arbitration.present(yaw,true)
    const offers=controls.arbitration.service.current()
    return {time,id,events,cues,loose,frame,job:c.machines(id)[0],worker:qa.running('player'),
      offer:offers.interact?.key.split('/')[1],primary:offers.primary?.key,selected:inv.selection('player'),
      practice:c.practice('player','printing').points,stock:inv.contents(bench.unit).map(v=>[v.id,v.def.kind,v.place.slot]),
      held:inv.held('player').map(v=>c.product(v.id)).filter(Boolean)}
  }
  function remove(id){
    const q={producer:'printer-test',serial:inv.serial('printer-test'),minute:720,actor:'player',expected:{},changes:[{id,kind:'move',place:{anchor:'away',offsite:true}}]}
    return inv.commit({...q,expected:inv.preview(q).expected}).status
  }
  window.printCase={reset,at,home,room,remove,get time(){return time},dispose(){stop();target();audio()}}
  return reset()
}

export function capture(view){
  const {chase,render,renderer,info,rooms}=walk
  const c=chase.camera,normal=c.clone(),room=rooms.active
  try{
    if(view==='W'){
      c.position.set(147.248451,10.045,-327.347583)
      c.lookAt(154.140987,7.045,-325.120244);c.fov=74
    }else if(view==='detail'){
      const from=room.world(-20.30,52.12),target=room.world(-20.68,51.325)
      c.position.set(from[0],room.y+1.65,from[1]);c.lookAt(target[0],room.y+1.34,target[1]);c.fov=35
    }
    c.updateProjectionMatrix();c.updateMatrixWorld(true);render()
    const {calls,triangles,wet,blocked,x,y,z}=info()
    return {image:renderer.domElement.toDataURL('image/jpeg',.97),eye:c.position.toArray(),fov:c.fov,calls,triangles,wet,blocked,x,y,z}
  }finally{c.copy(normal);c.updateMatrixWorld(true)}
}
