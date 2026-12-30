// Installed by the loopback driver only. All presses go through Controls.
export async function install({player,yaw,loaded,draw,gap,power,reset:reuse,mode,bill}){
  if(!['127.0.0.1','localhost'].includes(location.hostname))throw Error('Loopback only')
  const {freeze,controls,waterloo,rooms,plan,p,chase,update,renderer}=walk
  freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
  await walk.materialQA.settled()
  await walk.materialQA.mode({legacy:true})
  renderer.shadowMap.enabled=false
  // Optional constrained-host pass. Drop only the previous trial's stock
  // and grip via the owner. The default is a new browser context per branch.
  if(reuse){
    const prior=window.printCase,{c,qa,inv}=sedraQA,bench=prior.bench
    rooms.active.level=1
    prior.open?.()
    qa.interrupt('player','reset')
    for(const job of c.machines(bench.id))c.cancel(job.id)
    for(const item of [...inv.contents(bench.unit),...inv.held('player').filter(item=>item.grip)]){
      if((c.product(item.id)||c.material(item.def.kind)||item.def.kind==='test-earbud')&&prior.remove(item.id,item.owner)!=='committed')throw Error('Reset '+item.id)
    }
    prior.dispose()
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
  let release=()=>{},unbind=()=>{},time=0,id,bench,events=[],cues=[],stop=()=>{},loose=1
  const route=JSON.stringify([bill.product,bill.method])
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
    if(mode==='queue'||mode==='paid'){
      await s.mount(false)
      id='waterloo/rpc/2/2002/printer-1'
      const socket={kind:'printer',id,variant:'printer',x:-20.759,z:51.325,yaw:0,owner:'rpc',access:()=>true,
        operators:['A','B'],actor:()=>({x:p.x,y:p.y,z:p.z,room})}
      release=await service.mountMachine(room,socket)
      bench=s.mounted.get(id).station
      printCase.balance=209
      unbind=printingQA.service.bindVenue('rpc',{read:()=>({open:true,revision:1,operatorStock:mode==='paid'}),
        settle:(key,actor,amount,transfer)=>{
          if(printCase.balance<amount||!transfer())return false
          printCase.balance-=amount
          return true
        }})
      if(mode==='queue'&&!loaded){
        const filler=c.supply('player','occupied','hardwood-blank','player',{parent:bench.unit,slot:'output',position:'c1'},'fixture')
        if(filler.status!=='committed')throw Error('Tray')
        printCase.filler=filler.id
        for(const actor of ['A','B']){
          c.registerActor(actor,{read:()=>({feet:p,city:c.station(id).place.city,room:room.l.b.ref,level:room.level,ready:true})})
          const lot=c.supply(actor,'spool-'+actor,'print-filament',actor,{parent:bench.unit,slot:'input'},'fixture')
          if(lot.status!=='committed')throw Error('Spool')
        }
      }
    }else{
      id=await s.mount(true,'printer',mode.startsWith('audit-')?mode.split('-')[1]:undefined)
      bench=s.bench
    }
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
      for(const [i,stock] of bill.stock.entries()){
        const r=c.supply('player','print-lot-'+mode+'-'+i,stock,'player',{parent:bench.unit,slot:'input'},'fixture')
        if(i===4&&r.reason==='capacity')break
        if(r.status!=='committed')throw Error(JSON.stringify(r))
      }
    }
    return at(0)
  }
  function at(seconds,change){
    if(seconds<time-1e-9)throw Error('Clock reversal')
    while(time<seconds-1e-10){
      const dt=Math.min(.01,seconds-time)
      qa.advance(dt);printingQA.advance(dt);time+=dt
    }
    time=seconds
    change?.()
    const frame=bench.draw()
    controls.arbitration.present(yaw,true)
    const offers=controls.arbitration.service.current()
    return {time,id,events,cues,loose,frame,print:printingQA.service.read(id,'player'),job:c.machines(id)[0],worker:qa.running('player'),
      line:printingQA.service.line('rpc','self','player'),offer:offers.interact&&decodeURIComponent(offers.interact.key.split('/')[1]),primary:offers.primary?.key,selected:inv.selection('player'),
      practice:c.practice('player','printing').points,stock:inv.contents(bench.unit).map(v=>[v.id,v.def.kind,v.place.slot]),
      held:inv.held('player').map(v=>c.product(v.id)).filter(Boolean)}
  }
  function remove(id,actor='player'){
    const q={producer:'printer-test',serial:inv.serial('printer-test'),minute:720,actor,expected:{},changes:[{id,kind:'move',place:{anchor:'away',offsite:true}}]}
    return inv.commit({...q,expected:inv.preview(q).expected}).status
  }
  window.printCase={reset,at,home,room,remove,get bench(){return bench},get time(){return time},dispose(){stop();target();audio();release();unbind()}}
  return reset()
}

export function capture(view){
  const {chase,render,renderer,info,rooms}=walk
  const c=chase.camera,normal=c.clone(),room=rooms.active
  try{
    if(view==='H'){
      c.position.set(154.140987,102.045,-324.120244);c.lookAt(154.140987,7.045,-325.120244);c.fov=55
    }else if(view==='W'){
      c.position.set(147.248451,10.045,-327.347583)
      c.lookAt(154.140987,7.045,-325.120244);c.fov=74
    }else if(view==='shelf'||view==='target'){
      const shelf=view==='shelf'
      const from=room.world(shelf?-20.62:-20.42,shelf?51.88:52.02)
      const target=room.world(shelf?-20.759:-20.57,shelf?51.64:51.68)
      c.position.set(from[0],room.y+(shelf?.51:1.08),from[1])
      c.lookAt(target[0],room.y+(shelf?.41:.94),target[1]);c.fov=shelf?22:23
    }else if(view==='detail'){
      const from=room.world(-20.30,52.12),target=room.world(-20.68,51.325)
      c.position.set(from[0],room.y+1.65,from[1]);c.lookAt(target[0],room.y+1.34,target[1]);c.fov=35
    }
    c.updateProjectionMatrix();c.updateMatrixWorld(true);render()
    const {calls,triangles,wet,blocked,x,y,z}=info()
    return {image:renderer.domElement.toDataURL('image/jpeg',.97),eye:c.position.toArray(),fov:c.fov,calls,triangles,wet,blocked,x,y,z}
  }finally{c.copy(normal);c.updateMatrixWorld(true)}
}
