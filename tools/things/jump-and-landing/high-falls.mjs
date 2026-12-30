import assert from 'node:assert/strict'
import {porterPoint,porterYaw} from '../../../src/porter-plan.ts'
import {vaultHeight} from '../../../src/davis-plan.ts'

const [x,z]=porterPoint(0,27.5),library=[x,z,porterYaw-Math.PI,.18]
const field=[588.2,172.3,0,.18]
const run=['w','Shift']

// Use real model operations between trials. No replacement body or saved
// cursor. Health must reach the requested value before we start the clock.
function fresh(hp){
  const model=walk.city.damage
  if(model.held||model.incapacitated)throw Error('Previous owner still active')
  if(model.readBody().grace>model.now)model.advance(1)
  if(model.needsCare){
    const serial=model.next('legacy'),id='jump-test/'+serial
    model.recover({producer:'legacy',target:'player',actor:'player',cause:'rest',minutes:20160,
      serial,incident:id,receipt:id,revision:model.readBody().revision})
  }
  if(hp<100)model.contact('player','environment','impact',{zone:'systemic',
    impact:{mass:3840,speed:(100-hp)/8,down:false}})
  if(model.hp!==hp||model.readBody().wounds.length)throw Error('Unclean trial')
}
function watch(refuse){
  const {jumpTest:j,city,phys,sound}=walk,model=city.damage,falls=phys.bodies.falls
  const events=[],cues=[],markers=[],requests=[]
  const shoe=sound.landing,enter=falls.playerDown
  sound.landing=function(p,w,...args){cues.push(w);return shoe.call(this,p,w,...args)}
  falls.playerDown=function(landing){
    requests.push({landing,vy:walk.p.vy})
    return refuse?false:enter.call(this,landing)
  }
  const health=model.subscribe(batch=>{
    for(const e of batch)if(e.target==='player')events.push([e.kind,model.now,e.after?.hp??e.after])
  })
  const motion=j.flight.onFlight(e=>markers.push(e))
  window.trial={requests,markers,events,cues,serial:model.next('jump-and-landing'),
    stop(){health();motion();sound.landing=shoe;falls.playerDown=enter;delete window.trial}}
}
function observe({steps=0,until,replay=false,live=false}={}){
  const {p,phys,bodyLab:l,controls,city,jumpTest:j}=walk,s=phys.bodies,model=city.damage
  const {markers,requests,cues,events,serial}=trial
  if(live)for(let i=0;i<steps;i++)walk.update(1/120)
  else if(until){
    const max=s.tick+600
    while(s.falls.player&&s.tick<max&&s.falls.player.phase!==until)l.advance(1/120,120)
    if(s.tick===max)throw Error('No recovery')
  }else l.advance(steps/120,120)
  const contacts=markers.filter(e=>e.kind==='landingResolved')
  const a=contacts[0],hit=a?.receipt?.results[0]
  if(replay){
    const count=events.length
    const result=model.applyBatch([hit.contact])
    if(result.id!==a.receipt.id||count!==events.length)throw Error('Receipt not idempotent')
  }
  const h=model.readBody()
  return {step:s.tick,hp:h.hp,now:model.now,state:h.state,due:h.due,wounds:h.wounds,grace:h.grace,
    x:p.x,y:p.y,z:p.z,vy:p.vy,vz:p.vz,phase:s.falls.player?.phase,supported:s.falls.player?.supported,
    grounded:p.grounded,ready:controls.permits('jump'),swing:!!walk.crowd.encounters.swing,
    contacts:contacts.length,serials:model.next('jump-and-landing')-serial,requests,cues,events,
    markers:markers.map(e=>e.kind),notice:city.message,pose:j.trace().pose,
    hit:a&&{outcome:a.outcome,t:(a.step-1+a.fraction)/120,owner:a.owner,refused:a.refused,
      speed:a.closing,drop:a.drop,loss:hit?.loss,dose:hit?.dose,leg:a.leg,point:a.feet},
    physical:live?[]:l.trace().events.filter(e=>['down','brace','lift','low','recovered','fault'].includes(e.kind))
      .map(e=>[e.kind,e.step,e.time])}
}

export async function highFalls({page,save,near,reset,down,up,snap,signal,detail,settle,config}){
  const read=(steps=0,options={})=>page.evaluate(observe,{steps,...options})
  const stop=()=>page.evaluate(()=>{window.trial?.stop();walk.controls.clear()})
  async function test(height,{hp=100,tap=false,refuse=false,drive=false}={}){
    const label='fall-'+height+(hp<100?'-low':tap?'-tap':refuse?'-refuse':'')
    await reset('F')
    await page.evaluate(fresh,hp)
    await page.evaluate(h=>walk.jumpTest.release(h),height)
    await page.evaluate(watch,refuse)
    try{
      const ticks=Math.ceil(120*Math.sqrt(height/7.9))
      if(height!==10)await snap(label+'-start')
      if(tap){
        await read(156);await down('Space');await read(3);await up('Space')
      }
      const contact=await read(ticks-(tap?159:0))
      save(label+'-hit',contact)
      const loss=Math.min(hp,height>=18?100:height>=12?60:30)
      const physical=height>=12||loss===hp
      assert.equal(contact.contacts,1);assert.equal(contact.serials,1)
      const {hit}=contact
      near(hit.drop,height);near(hit.speed,Math.sqrt(31.6*height))
      near(hit.t,Math.sqrt(height/7.9),1/120)
      assert.equal(hit.loss,loss);assert.equal(contact.hp,hp-loss)
      assert.equal(hit.outcome,physical?'down':'injury')
      assert.equal(hit.owner,physical&&!refuse?'physics':'walker')
      assert.equal(hit.refused,refuse)
      assert.equal(contact.state,loss===hp?'unconscious':physical?'down':'standing')
      assert.equal(contact.wounds.length,1)
      const [w]=contact.wounds
      assert.deepEqual([w.kind,w.zone,w.grade],['fracture','leftLeg','severe'])
      assert.equal(contact.requests.length,+physical)
      if(physical)near(contact.requests[0].vy,-hit.speed)
      assert.deepEqual(contact.cues,physical&&!refuse?[]:[1])
      assert.equal(contact.events.filter(([kind])=>kind==='resolved').length,1)
      if(!refuse)await read(0,{replay:true})
      if(height!==10)await snap(label+'-contact')
      let back
      if(refuse){
        const deadline=contact.due
        // The lab advances damage at the end of the contact step.
        // Bracket the model's integer-ms deadline, including that step.
        const before=await read(286)
        assert(before.now<deadline);assert.equal(before.state,'down');assert.equal(before.due,deadline)
        const after=await read(2)
        assert(after.now>=deadline&&after.now-deadline<=9);assert.equal(after.state,'standing')
        back=await read(12,{replay:true})
        save('11-fallback',{before:before.now,deadline,after:after.now,replay:back.now})
        near((deadline-contact.events[0][1])/1000,2.4,.001)
      }else if(!physical){
        await down(...run)
        const key=await read(24)
        save(label+'-key',key)
        if(height===9){
          await snap(label+'-key');await snap(label+'-key-close');await detail('injury')
        }
        near(key.pose.lean,32,3);near(key.z,contact.z)
        const last=Math.ceil((hit.t+.43)*120)-ticks
        const before=await read(last-25)
        assert(!before.ready)
        back=await read(1)
        near(back.z,contact.z)
      }else{
        if(drive){
          await down('Space');await read(1);await up('Space')
          await down(...run)
        }
        const brace=await read(0,{until:'brace'})
        save(label+'-brace',brace)
        if(height===12){await snap(label+'-brace');await snap(label+'-brace-close');await detail('brace')}
        assert.equal(brace.phase,'brace')
        const lift=await read(48)
        if(height===12)await snap(label+'-lift')
        back=await read(0,{until:'returned'})
        save(label+'-timing',{lift:lift.physical,back:back.physical})
        assert.deepEqual(back.physical.map(e=>e[0]),['down','brace','lift','recovered'])
        const [,b,l,r]=back.physical
        assert.equal(l[1]-b[1],48);assert.equal(r[1]-l[1],66)
        assert(brace.supported+.95<=3+1e-9)
      }
      save(label+'-return',back)
      assert.equal(back.state,'standing');assert.equal(back.hp,hp-loss||25)
      assert.equal(back.markers.filter(m=>m==='ready').length,1)
      assert.equal(back.markers.filter(m=>m==='pain').length,1)
      assert.equal(back.contacts,1);assert.equal(back.serials,1)
      assert(!back.swing&&!back.markers.includes('launch'))
      if(hp===loss)assert(back.grace>back.now)
      if(height!==10)await snap(label+'-return')
      if(drive||!physical){
        const first=await read(1),sprint=await read(59)
        save(label+'-drive',{start:back.z,first:first.z,sprint:sprint.z,vy:sprint.vy,markers:sprint.markers})
        await up(...run)
        assert(first.z<back.z&&sprint.grounded&&!sprint.markers.includes('launch'))
        near(back.z-sprint.z,2.03)
      }
    }finally{await stop()}
  }
  async function arrive(pose){
    const at=await page.evaluate(async pose=>{
      const {jumpTest:j,activityTest:a,p,controls}=walk
      j.clear();a.isolate(false);controls.clear()
      __take.seed=138
      if(!await walk.go(...pose))throw Error('Travel refused')
      await __take.drain()
      p.phase=0
      controls.binding.sample()
      return [p.x,p.y,p.z]
    },pose)
    near(at[0],pose[0]);near(at[2],pose[1])
    return at
  }
  async function porter(n){
    const label='9-porter-'+n
    const start=await arrive(library)
    near(start[1],6.763)
    await page.evaluate(watch,false)
    try{
      await page.evaluate(()=>{
        const c=walk.controllerTest.controller
        trial.blocks=[]
        trial.off=c.onMotion(e=>{
          if(e.kind==='contact'||e.kind==='repair')trial.blocks.push(e.contact?.part??'repair')
        })
      })
      await snap(label+'-start')
      await down(...run)
      const before=await read(n,{live:true})
      await down('Space')
      await read(1,{live:true});await snap(label+'-launch')
      await read(5,{live:true});await up('Space')
      const peak=n===24?42:48
      await read(peak-6,{live:true});await snap(label+'-apex')
      const tick=await page.evaluate(()=>{
        let i=0
        while(!trial.markers.some(e=>e.kind==='landingResolved')&&i<108){walk.update(1/120);i++}
        return i
      })
      await snap(label+'-contact')
      const key=await read(24,{live:true})
      await snap(label+'-key');await snap(label+'-key-close')
      const end=await read(192-n-peak-tick-24,{live:true})
      await up(...run);await snap(label+'-return')
      const trace=await page.evaluate(()=>({blocks:trial.blocks,lift:trial.markers.find(e=>e.kind==='launch')?.lift}))
      save(label,{start,before,trace,key,end})
      near(Math.hypot(before.x-start[0],before.z-start[2]),5.8*(n/120)**2/.6)
      near(trace.lift,n===24?5.55:6.32)
      assert.deepEqual(trace.blocks,[])
      assert.equal(end.contacts,1);assert.equal(end.hit.outcome,'crouch')
      assert.equal(end.hp,100);assert(end.grounded&&end.ready)
      assert(end.hit.drop>=.75&&end.hit.drop<3)
    }finally{
      await page.evaluate(()=>trial.off?.())
      await stop()
    }
  }
  const gates=[]
  for(const [drop,speed,outcome,loss] of [[0,20,'soft',0],[8.999,20,'roll',0],[9,20,'injury',30],
    [11.999,20,'injury',30],[12,20,'down',60],[17.999,20,'down',60],[18,20,'down',100],[100,20,'down',100],
    [12,6.999,'crouch',0],[12,7,'down',60]]){
    const answer=await signal({landing:{drop,speed}})
    assert.deepEqual(answer,{outcome,loss})
    gates.push({drop,speed,...answer})
  }
  save('10-11-gates',gates)
  async function liveDrop(height){
    await arrive(field)
    await page.evaluate(fresh,100)
    await page.evaluate(h=>{
      const {p,phys,chase,controls}=walk
      p.teleport(p.x,p.y+h,p.z,0)
      p.grounded=false;phys.walkY=p.y;controls.binding.sample();chase.tick(0,p,phys,true)
    },height)
    await page.evaluate(watch,false)
    try{
      const first=await read(Math.ceil(Math.sqrt(height/7.9)*120),{live:true})
      save('live-'+height+'-hit',first)
      assert.equal(first.contacts,1)
      assert.equal(first.hp,height<12?70:40)
      assert(first.notice.includes('Left leg')&&first.notice.includes(String(first.hp))&&
        first.notice.includes(String(100-first.hp)))
      if(height===10)await snap('live-injury')
      assert.equal(first.requests.length,+(height>=12))
      const back=await page.evaluate(()=>{
        const {p,phys,city,controls}=walk
        let steps=0
        while((phys.bodies.falls.player||!controls.permits('jump'))&&steps<600){
          walk.update(1/120);steps++
        }
        return {hp:city.damage.hp,steps,ready:controls.permits('jump'),z:p.z,
          cues:trial.cues,events:trial.events,markers:trial.markers.map(e=>e.kind)}
      })
      save('live-'+height+'-return',back)
      assert(back.ready&&back.steps<600)
      assert.equal(back.hp,first.hp);assert.equal(back.events.filter(e=>e[0]==='resolved').length,1)
      assert.deepEqual(back.cues,height<12?[1]:[])
      assert.deepEqual(back.markers,['landingResolved','pain','ready'])
      await down(...run)
      const end=await read(60,{live:true,replay:true})
      await up(...run)
      near(back.z-end.z,2.03)
      assert.equal(end.hp,first.hp)
    }finally{await stop()}
  }
  async function interrupt(){
    await reset('F')
    await page.evaluate(fresh,20)
    await page.evaluate(()=>walk.jumpTest.release(9))
    await page.evaluate(watch,false)
    try{
      await read(129)
      const brace=await read(0,{until:'brace'})
      assert.equal(brace.phase,'brace')
      const accepted=await page.evaluate(()=>walk.phys.bodies.knockDown(walk.avatar.body,[240,0,0]))
      assert(accepted)
      const recovered=await read(0,{until:'returned',replay:true})
      save('11-interrupted',recovered)
      assert.equal(recovered.hp,25)
      assert.equal(recovered.contacts,1)
      assert.deepEqual(recovered.markers,['landingResolved','pain','interrupted','ready'])
      assert.equal(recovered.events.filter(e=>e[0]==='resolved').length,1)
    }finally{await stop()}
  }
  async function deck(){
    await reset('F',[{id:'deck',driven:true,position:[0,.35,-4],half:[8,.05,12]}],[0,.4,0])
    await page.evaluate(fresh,100)
    await page.evaluate(()=>{
      const {bodyLab:l,jumpTest:j}=walk,s=l.service,h=l.handle('deck'),start=s.read(h)
      const [x,y,z]=start.position
      if(!s.drive(h,start,{position:[x+1,y,z]},5).ok)throw Error('No deck motion')
      j.release(12)
    })
    await page.evaluate(watch,false)
    await page.evaluate(()=>{
      const {bodyLab:l}=walk,deck=l.handle('deck')
      trial.deck=[]
      trial.off=l.service.on('impact',e=>{
        if((e.a===deck||e.b===deck)&&e.closing>=.75)
          trial.deck.push([e.step,e.a.owner,e.b.owner,e.parts,e.normal,e.closing])
      })
    })
    try{
      const hit=await read(148)
      const back=await read(0,{until:'returned',replay:true})
      const impacts=await page.evaluate(()=>trial.deck)
      save('11-deck',{hit,back,impacts})
      assert(impacts.some(([,a,b])=>[a,b].some(name=>name.startsWith('rig/Foot'))))
      assert.equal(hit.hp,40);assert.equal(back.hp,40)
      assert.equal(back.contacts,1);assert.equal(back.events.filter(e=>e[0]==='resolved').length,1)
      assert.equal(back.state,'standing')
    }finally{
      await page.evaluate(()=>trial.off())
      await stop()
    }
  }
  if(process.argv.includes('--extra')){await interrupt();await deck();return}
  await test(9)
  await test(10)
  await test(12,{drive:true})
  await test(vaultHeight)
  await test(vaultHeight,{tap:true})
  await test(18)
  await test(9,{hp:20})
  await test(12,{refuse:true})
  await interrupt()
  await deck()
  await page.evaluate(fresh,100)
  await porter(24);await porter(30)
  await liveDrop(10);await liveDrop(12)
  await page.evaluate(fresh,100)
  await rates({page,save,reset,near,down,up})
  const legacy=await page.evaluate(async()=>{
    const {jumpTest:j,bodyLab:l,activityTest:a}=walk
    j.clear();a.isolate(false)
    const down=[]
    j.legacy()
    try{
      for(const ride of [false,true]){
        await l.reset('F',138)
        l.traceSteps(true,false)
        l.falls.drop(1.5,true,ride);l.advance(1/120,120)
        down.push(!!l.service.falls.player)
        while(l.service.falls.player&&l.tick<540)l.advance(1/120,120)
        l.clear()
      }
      return down
    }finally{l.clear();j.flight.bind()}
  })
  save('11-unbound',legacy)
  assert.deepEqual(legacy,[true,false])
  await continuity({arrive,page,save,near,reset,read,down,up,settle,config})
}

async function continuity({arrive,page,save,near,reset,read,down,up,settle,config}){
  await reset('F')
  await page.evaluate(fresh,100)
  await page.evaluate(()=>walk.jumpTest.release(9))
  await page.evaluate(watch,false)
  const before=await read(189)
  assert.equal(before.hp,70);assert(before.ready)
  await page.evaluate(()=>trial.stop())
  await arrive(library)
  const saved=await page.evaluate(()=>{
    walk.things.flush()
    return {body:walk.city.damage.readBody(),next:walk.city.damage.next('jump-and-landing')}
  })
  assert.deepEqual(saved.body.wounds,before.wounds)
  await page.reload()
  await page.waitForFunction(()=>window.walk?.things.ready&&walk.avatar.body&&document.body.classList.contains('ready')&&
    getComputedStyle(document.querySelector('#loading')).opacity==='0')
  await page.evaluate(settle,{...config,pose:library,fixtures:{'player-activity-state':{isolate:false}}})
  const start=await arrive(library)
  await page.evaluate(watch,false)
  try{
    await down('w')
    const after=await read(60,{live:true})
    await up('w')
    const next=await page.evaluate(()=>walk.city.damage.next('jump-and-landing'))
    const distance=Math.hypot(after.x-start[0],after.z-start[2])
    save('12-travel',{start,distance,after,saved,next})
    near(distance,.6755);assert.equal(next,saved.next)
    assert.equal(after.hp,70);assert.deepEqual(after.wounds,before.wounds)
    assert.deepEqual(after.cues,[]);assert.deepEqual(after.markers,[])
  }finally{await page.evaluate(()=>{trial.stop();walk.controls.clear()})}

  await reset('F')
  await page.evaluate(()=>{
    const j=walk.jumpTest
    j.release(4)
    const pending=window.pending={calls:0,old:j.flight}
    j.flight.onFlight(()=>pending.calls++)
    j.flight.registerGrip(q=>{
      if(!pending.reply)pending.reply=()=>({...q,token:'late',tx:q.feet[0],ty:q.feet[1]+.4,tz:q.feet[2]-.5})
    })
  })
  const advance=n=>page.evaluate(n=>walk.bodyLab.advance(n/120,120),n)
  await advance(72);await down('Space');await advance(3);await up('Space');await advance(3)
  const restart=await page.evaluate(async()=>{
    const {things,p}=walk,{old,calls,reply}=pending
    if(!reply)throw Error('No pending grip')
    const hp=walk.city.damage.hp
    things.stop();things.stop()
    if(walk.jumpTest||old.readFlight())throw Error('Retained flight')
    await things.restart()
    const j=walk.jumpTest
    if(!j||j.flight===old)throw Error('No fresh binding')
    let rejected=false
    try{old.registerGrip(reply)}catch{rejected=true}
    const off=j.flight.registerGrip(reply)
    let duplicate=false
    try{j.flight.registerGrip(reply)}catch{duplicate=true}
    const edge=walk.controllerTest.read().edge
    const result={hp,after:walk.city.damage.hp,edge,rejected,duplicate,stale:reply().session!==walk.controllerTest.read().session,
      callbacks:pending.calls-calls,climb:!!p.mantle,bound:!!walk.phys.bodies.movement}
    off();off();delete window.pending
    return result
  })
  save('12-restart',restart)
  assert(restart.stale&&restart.rejected&&restart.bound&&restart.duplicate&&!restart.edge&&!restart.climb)
  assert.equal(restart.hp,restart.after);assert.equal(restart.callbacks,0)
}

async function rates({page,save,reset,near,down,up}){
  for(const hz of [30,60,120,144]){
    const cases={}
    const advance=n=>page.evaluate(([n,hz])=>walk.bodyLab.advance(n/120,hz),[n,hz])
    for(const mode of ['walk','sprint','hard','roll']){
      const jump=mode==='walk'||mode==='sprint'
      await reset(jump?'P':'F')
      if(jump){
        await down(...(mode==='walk'?['w']:run));await advance(60)
        await down('Space');await advance(120)
        await up('Space',...run)
      }else{
        await page.evaluate(()=>walk.jumpTest.release(4))
        await advance(72)
        if(mode==='roll')await down('Space')
        await advance(3)
        if(mode==='roll')await up('Space')
        await advance(141)
      }
      const result=cases[mode]=await page.evaluate(()=>{
        const {jumpTest:j,bodyLab:l}=walk,{markers}=j.trace()
        const launch=markers.filter(e=>e.kind==='launch'),hits=markers.filter(e=>e.kind==='landingResolved')
        const [hit]=hits
        return {ticks:l.tick,launch:launch.length,lift:launch[0]?.lift,land:hits.length,outcome:hit?.outcome,
          at:hit&&(hit.step-1+hit.fraction)/120,travel:hit&&launch[0]?launch[0].feet[2]-hit.feet[2]:undefined}
      })
      assert.equal(result.ticks,jump?180:216);assert.equal(result.launch,+jump)
      assert.equal(result.land,1);assert.equal(result.outcome,jump?'soft':mode)
      if(jump){
        near(result.lift,mode==='walk'?5.55:6.32)
        near(result.travel,mode==='walk'?1.93*11.1/15.8:4.64)
      }
    }
    save('13-'+hz,cases)
  }
}
