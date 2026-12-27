// Runs only in the loopback capture harness. Default trials use fresh storage.
export async function reset({player,yaw,loaded,production,kind,repeat}){
  if(!['localhost','127.0.0.1'].includes(location.hostname))throw Error('Local fixtures only')
  const {freeze,controls,waterloo,rooms,plan,p,chase,update,renderer}=walk
  freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
  if(repeat)await cutQA.clearTrial()
  await walk.materialQA.settled()
  if(production){
    await walk.materialQA.mode({legacy:false});renderer.shadowMap.enabled=true
  }else if(!repeat){
    await walk.materialQA.mode({legacy:true})
    renderer.shadowMap.enabled=false
  }
  const room=repeat?rooms.active:rooms.load(plan.layouts.find(l=>l.b.ref==='E5'),1)
  if(!repeat)rooms.enter(room)
  await room.ready
  await document.fonts.ready
  p.teleport(player[0],room.y,player[1],yaw)
  chase.distance=2.7;chase.place(yaw,.27);update(0,true);update(0,true)
  const s=window.sedraQA,q=window.cutQA
  if(!s||!q)throw Error('Missing specialist')
  q.reset()
  const id=await s.mount(true,'laser')
  if(!id)throw Error('Missing laser')
  const {bench,qa,c,service,inv,damage,audio}=s,events=[],cues=[],effects=[],ready=[]
  const route=JSON.stringify(['dough-scraper','laser'])
  service.access(true)
  c.select('player',id,route)
  if(!loaded)qa.test.seed('player','digital',0)
  qa.test.force(99)
  const off=[c.subscribe({station:id},e=>events.push(e)),q.service.subscribe(e=>ready.push(e)),
    audio.observe(e=>{if(e.owner==='makerspace-equipment')cues.push(e)})]
  const supply=name=>c.supply('player',kind+'-'+name,'acrylic-sheet','player',{parent:bench.unit,slot:'input'},'fixture')
  if(!loaded&&supply('trial').status!=='committed')throw Error('No acrylic')
  const current=()=>inv.contents(bench.unit).find(v=>v.def.kind==='acrylic-sheet')
  const stock=current().id
  function remove(item=stock){
    const producer='laser-test',request={producer,serial:inv.serial(producer),minute:720,actor:'player',expected:{},
      changes:[{id:item,kind:'move',place:{anchor:'away',offsite:true}}]}
    if(inv.commit({...request,expected:inv.preview(request).expected}).status!=='committed')throw Error('Stock move failed')
  }
  function head(broken){
    const target=bench.keys.head,producer='furniture-asset-contract',actor='player'
    const args=()=>({target,producer,actor,serial:damage.next(producer),revision:damage.readPart(target).revision})
    if(broken){
      const hit=damage.applyBatch([{...args(),event:'strike',incident:'impact',point:[bench.point.x,bench.point.y,bench.point.z],
        normal:[1,0,0],zone:'torso',time:0,cause:'explicit',dose:200}])
      if(hit.status!=='accepted'||damage.readPart(target).cp!==0)throw Error('Head still intact')
    }else{
      for(const [method,extra] of [['beginRepair',{}],['advanceRepair',{phase:'working'}],['finishRepair',{amount:100,replacement:true,clear:true}]]){
        const result=damage[method]({...args(),job:'replace',authorizedBy:bench.unit,incident:'fix',receipt:'repair'+damage.next(producer),...extra})
        if(result.status!=='accepted')throw Error(JSON.stringify(result))
      }
      if(damage.readPart(target).cp!==100)throw Error('Repair')
    }
  }
  let walls=[],ticks=loaded?560:0
  // The optional series mode reuses the room when a host caps process
  // duration. Refit the machine with empty bins and fresh stock for each run.
  q.clearTrial=async()=>{
    for(const release of off)release?.()
    q.target?.();delete q.target
    const job=c.machines(id)[0]??qa.running('player')
    if(job)c.cancel(typeof job==='string'?job:job.id)
    for(const cell of s.ctx.physics.walls.grid.cells.values())for(const w of walls){
      const i=cell.indexOf(w);if(i>=0)cell.splice(i,1)
    }
    s.gap=0;bench.setPower(true)
    if(damage.readPart(bench.keys.head).cp===0)head(false)
    for(const item of [...inv.contents(bench.unit),...inv.held('player')]){
      if(['acrylic-sheet','dough-scraper'].includes(item.def.kind))remove(item.id)
    }
    if(inv.contents(bench.unit).length)throw Error('Nonempty fixture')
    s.reset()
  }
  const present=()=>{
    const frame=bench.draw()
    controls.arbitration.present(yaw,true)
    q.refresh()
    return frame
  }
  Object.assign(s,{id,room,events,cues,present})
  q.at=(time,o={})=>{
    const end=Math.round(time*100)
    if(end<ticks)throw Error('Time reversed')
    while(ticks<end){
      // Exercise the input, walker and activity bridge even when a frozen
      // streaming session has no exterior physics surrounding this room.
      if(o.walk){
        const input=controls.tick(.01,chase)
        walk.life.step(.01,p,input,chase,walk.phys)
        controls.binding.sample()
      }
      qa.advance(.01)
      ticks++
    }
    if('access' in o)service.access(o.access)
    if('gap' in o)s.gap=o.gap
    if('power' in o)bench.setPower(o.power)
    if('extraction' in o)q.interlock(o.extraction?undefined:'extraction')
    if('broken' in o)head(o.broken)
    if('roll' in o)qa.test.force(o.roll)
    if(o.swap||o.remove)remove()
    if(o.swap&&supply('other').status!=='committed')throw Error('Sheet replacement')
    if(o.away)p.x+=4
    if(o.return)p.teleport(player[0],room.y,player[1],yaw)
    if(o.obstacle){
      const {point}=bench,grid=s.ctx.physics.walls
      for(const cell of grid.grid.cells.values())for(const w of walls){const i=cell.indexOf(w);if(i>=0)cell.splice(i,1)}
      const slab=o.obstacle==='slab'
      walls=o.obstacle==='open'?[]:grid.box((p.x+point.x)/2,(p.z+point.z)/2,.2,.01,yaw,p.y+(slab?1.207:0),slab?.01:2)
    }
    const held=inv.held('player').find(v=>v.def.kind==='dough-scraper')
    if(held&&!q.target){
      q.target=c.registerVessel({id:'counter',use:'scrape',on:'counter',read:()=>({open:true,point:bench.point}),mix:e=>effects.push(e.effect)})
    }
    const frame=present(),machine=c.machines(id)[0],item=events.find(e=>e.type==='result')?.result?.item
    return {time,events,ready,frame,machine,stock:current()?.id,worker:qa.running('player'),cue:cues.at(-1),effects,
      offer:controls.arbitration.service.current().interact?.key,held:held?.id,uses:held&&c.product(held.id)?.uses,
      product:item&&c.product(item),cut:item&&q.service.cutFor(item),practice:c.practice('player','digital').points}
  }
  const preview=q.service.previewCut('player',id)
  present()
  return {id,stock,ev:bench.evidence('player'),preview,zone:room.at(p.x,p.z),head:damage.readPart(bench.keys.head).cp}
}
