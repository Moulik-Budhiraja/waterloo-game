import assert from 'node:assert/strict'

export async function exits({page,shot,advance,tap,reset,mode,settle}){
  const walls=(sides=[])=>page.evaluate(sides=>{
    const b=walk.phys.outdoor
    for(const cell of b.grid.cells.values())for(let i=cell.length-1;i>=0;i--)if(window.barriers?.includes(cell[i]))cell.splice(i,1)
    if(!sides.length){window.barriers=[];return}
    const {x,y,z,a}=walk.city.drive.car
    window.barriers=sides.map(s=>b.circle(x+s*1.64*Math.cos(a)-.48*Math.sin(a),z-s*1.64*Math.sin(a)-.48*Math.cos(a),.25,y,1.8))
  },sides)
  const isolate=async(right=false)=>page.evaluate(right=>{
    const {fleet,crowd,motors,city,p,chase}=walk,c=city.drive.nearby(p)
    fleet.draw=fleet.collide=()=>{}
    const i=motors.group.children.indexOf(fleet.seller.group)
    for(const obj of motors.group.children.slice(i-2,i+1))obj.visible=false
    walk.update(0,true)
    if(right){
      const l=city.drive.landing(1,c)
      p.teleport(l.x,l.y,l.z,c.a+Math.PI/2)
      chase.place(p.heading,.18)
      walk.update(0,true)
    }
  },right)
  const seated=async(name,side)=>{
    await reset()
    await page.evaluate(()=>{
      const {crowd,city,p}=walk,c=city.drive.nearby(p)
      for(const f of crowd.selected)if(Math.hypot(f.x-c.x,f.z-c.z)<6)f.actor.person.group.visible=false
      crowd.selected=crowd.selected.filter(f=>Math.hypot(f.x-c.x,f.z-c.z)>=6)
      crowd.tick=()=>{}
      walk.update(0,true)
    })
    if(side)await isolate(side==='right')
    await advance(.1);await tap('e')
    if(await page.evaluate(()=>walk.city.open)){await advance(.1);await tap('1')}
    await advance(2.1)
    const s=await shot(name+'Seat')
    assert(s.seats.length===1&&!s.held.length&&!s.activity.action&&s.grants===1)
    assert.equal(s.driving,side!=='right')
  }
  const done=s=>assert(!s.driving&&!s.seats.length&&!s.held.length&&s.bodies===1&&!s.activity.action)
  if(mode==='4'||mode==='all'){
    await seated('blocked');await walls([-1,1]);await tap('e');await advance(1.3)
    const b=await shot('blocked')
    assert(b.driving&&!b.held.length)
    await advance(.1);await walls();await advance(.1)
    await tap('e');await advance(.24);assert(Math.abs((await shot('open')).angle+1.14)<1e-6)
    await advance(.33);await shot('rise')
    await advance(.25);await shot('plant')
    await advance(.19);await shot('closing')
    await advance(.19);done(await shot('release'))
    await advance(.1);assert(Math.abs((await shot('blend')).distance-6)<1e-5)
    await advance(.1);assert(Math.abs((await shot('walk')).distance-4.85)<1e-5)
    await seated('locked')
    await page.evaluate(()=>walk.passageLab.force('lock'))
    await tap('e');await advance(.44)
    const denied=await shot('locked')
    assert(denied.driving&&!denied.held.length&&denied.trace.filter(e=>e.event==='rattle').length===2)
    await page.evaluate(()=>walk.passageLab.force('lock',false))
    await tap('e');await advance(1.2);done(await shot('unlocked'))
    await seated('late');await tap('e');await advance(.4);await shot('lateBefore')
    await walls([-1]);await advance(.05)
    const interrupted=await shot('lateCancel')
    assert(interrupted.driving&&interrupted.track.returning&&!interrupted.held.length)
    await advance(.5);await walls();await advance(.1);await tap('e');await advance(1.2);done(await shot('retry'))
  }
  if(mode==='5'||mode==='all'||mode==='touch'){
    const touch=mode==='touch',cdp=touch&&await page.context().newCDPSession(page)
    const press=async()=>{
      if(!touch)return tap('e')
      const box=await page.locator('#act').boundingBox()
      assert(box)
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]})
      await advance(.05);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await advance(.05)
    }
    for(const gap of touch?[.2]:[.2,.30,.301,'repeat']){
      const name=mode+gap
      await seated(name)
      if(gap==='repeat'){
        await page.keyboard.down('e');await advance(.2);await page.keyboard.down('e');await advance(.3);await page.keyboard.up('e')
        assert(!(await shot('held')).track.fast);await advance(.8)
      }else{
        await press();await advance(gap-.1);await press()
        const mid=await shot(name+'Double')
        assert.equal(mid.track.fast,gap<=.3)
        const end=gap<=.3?gap+(1.3-gap)/1.6:1.3
        await advance(end-gap-.101);assert((await shot(name+'Last')).driving);await advance(.001)
      }
      done(await shot(name+'End'))
    }
    if(touch)return
    for(const v of [.551,-.551,.55,-.55]){
      await seated('speed'+v)
      await page.evaluate(v=>{walk.city.drive.speed=v;walk.update(0,true)},v)
      await page.keyboard.down('e')
      const speed=await page.evaluate(()=>[walk.city.drive.braking,walk.city.passage.active])
      await advance(.05);await page.keyboard.up('e');await advance(1.35)
      const s=await shot('speed'+v+'End')
      if(Math.abs(v)>.55)assert(speed[0]&&!speed[1]&&s.driving)
      else done(s)
    }
    await seated('cross','left');await walls([-1])
    await tap('e');await advance(.1);await shot('traverse')
    await advance(.54);assert(Math.abs((await shot('rightOpen')).angle-1.14)<1e-6)
    await advance(.96);done(await shot('rightPark'));await walls()
    await advance(.2);assert((await shot('rightWalk')).arm>1)
    await seated('occupied','left');await walls([-1])
    await page.evaluate(()=>{
      const api=walk.city.passage.service,id=api.occupant('player').id
      const hold=api.reserve({actor:'R',place:'passenger',passage:'front-right',id,exit:false},()=>true)
      if(!hold||!api.commit(hold,()=>true))throw Error('Passenger setup')
    })
    await tap('e');await advance(1.7)
    const full=await shot('occupied')
    assert(full.driving&&full.seats.length===2&&!full.held.length)
    await walls()
    await page.evaluate(()=>{const api=walk.city.passage.service;api.eject(api.occupant('R'),[0,0,0],()=>{})})
  }
  if(['all','5','passenger'].includes(mode)){
    if(mode==='passenger'){
      await seated('key')
      await tap('e');await advance(1.2);done(await shot('parked'))
    }
    await seated('passenger','right');await tap('e');await advance(.24)
    const opened=await shot('passengerOpen')
    assert(Math.abs(opened.angle-1.14)<1e-6&&opened.arm>1&&!opened.activity.status.down)
    await advance(.96);done(await shot('passengerEnd'))
  }

  if(mode==='travel'){
    await seated('paid')
    await advance(.1)
    assert.equal(await page.evaluate(()=>walk.go(NaN,-816.684,-1.100796327)),false)
    const original=await shot('invalid')
    assert(original.driving&&original.grants===1&&original.cash===33)
    await advance(.2)
    assert(await page.evaluate(()=>walk.go(194.612,-816.684,-1.100796327)))
    await page.evaluate(()=>window.__take.drain())
    await advance(.1)
    const away=await shot('away')
    assert(!away.driving&&!away.wallRefs&&!away.playerSound&&!away.proxies&&!away.seats.length)
    await page.evaluate(()=>walk.vehicleLab.reset('A','Clear',true))
    const back=await shot('returned')
    assert(back.cash===33&&back.grants===1&&back.bodies===1&&back.unit.id===original.unit.id)
    await advance(.1);await tap('e');await advance(2.1)
    assert((await shot('beforeFailure')).driving)
    await advance(.1)
    assert.equal(await page.evaluate(async()=>{
      // Reset the pre-dispatch longitudinal reading to the stationary
      // fixture value. Suspension settling can otherwise veto map travel.
      walk.city.drive.speed=0
      walk.controls.reconcile()
      const a=walk.city.activity,token=a.begin('travel',{owner:'map',target:'B'})
      if(!token)throw Error(JSON.stringify([a.read(),a.can('travel',{owner:'map',target:'B'})]))
      walk.passageLab.force('arrival')
      try{return await walk.go(194.612,-816.684,-1.100796327,.18,false,token)}
      finally{a.finish(token);walk.update(0,true)}
    }),false)
    await advance(.1)
    const restored=await shot('restored')
    assert(restored.driving&&restored.seats.length===1&&restored.cash===33&&restored.grants===1)
    await tap('e');await advance(1.2);done(await shot('afterFailure'))
  }
  if(mode==='recovery'){
    const {checks}=await import('../vehicle-framework/recovery.mjs')
    await checks(page,shot,async key=>{
      await tap(key)
      if(await page.evaluate(()=>walk.city.passage.attempt!==undefined))await advance(2.1)
    },advance,'travel',settle)
  }
}
