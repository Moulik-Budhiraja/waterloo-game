import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {createCrafting} from '../../../src/things/crafting-system/index.ts'

export async function specialist({page,mode,check,advance,record,press,made,capture,result,save}){
  const wire=['extension-cord','wire-2'],program=['line-following-robot','program']
  async function job(route,draw,variant=''){
    const preview=await page.evaluate(({route,draw,variant})=>{
      const {c,qa,inv}=sedraQA,{b,id}=trial
      trial.reset()
      const level=route[0]==='extension-cord'||route[0]==='bike-tail-light'?1:2
      if(!b.equip(level,variant==='no-test'?0:level))throw Error('Tool change refused')
      const key=JSON.stringify(route)
      c.select('player',id,key);qa.test.force(draw)
      const bill=c.result(route[0]).routes.find(r=>r.id===route[1])
      const offsets={'controller-board':-.22,'radio-module':-.09,'led-strip':.145}
      const units=[]
      for(const slot of bill.slots){
        const kind=slot.require.form
        if(variant==='short'&&units.length===2)break
        const x=route[0]==='range-beacon'?offsets[kind]:undefined
        const place=x===undefined?undefined:{...b.base.place,xyz:b.rig.root.localToWorld(
          b.aim.clone().set(x,.912,-.025)).toArray(),q:b.rig.root.getWorldQuaternion(b.rig.root.quaternion.clone()).toArray(),support:'mat'}
        units.push(trial.seed(kind,variant==='broken'&&kind==='controller-board'?'broken':undefined,place))
      }
      const p=c.preview('player',id,key)
      return {units,status:p.status,reason:p.reason,missing:p.missing,shortages:p.shortages,offer:trial.present().interact?.key,
        available:c.eligible('player',id)?.map(x=>x.unit.def.kind),blocked:walk.info().blocked}
    },{route,draw,variant})
    console.log('preview',route,variant,preview)
    result[route[1]+draw+variant]=preview;save()
    return preview
  }
  async function begin(name,route,draw,variant='',views=false){
    const p=await job(route,draw,variant)
    if(views)await capture(name+'-start',true)
    if(name==='geared'&&p.status==='ready'){
      const selection=await page.evaluate(route=>{
        const {c}=sedraQA
        c.select('player',trial.id)
        const wanted=JSON.stringify(route),choices=[]
        while(c.offer('player',trial.id)?.route!==wanted&&choices.length<20){
          const edge=trial.press('panel')
          if(!edge?.endsWith('/select'))break
          choices.push(c.offer('player',trial.id)?.route)
        }
        trial.restart()
        return {choices,selected:c.offer('player',trial.id)?.route}
      },route)
      result.selector=selection
      check(selection.selected===JSON.stringify(route)&&!!selection.choices.length,'bill selection')
    }
    const edge=await press()
    if(variant){
      const r=await record(name)
      check(p.status==='blocked'&&!r.events.some(e=>e.type==='started')&&!r.action,name+' denial')
      return p
    }
    check(edge?.startsWith('crafting-system/')&&p.status==='ready',name+' edge')
    if(views){await advance(500);await capture(name+'-contact',true)}
    return p
  }
  async function end(name,ms,quality,waste,views=false){
    await advance(ms)
    const r=await record(name+'-result'),v=made(r)
    check(v?.quality===quality&&v.waste===waste&&Math.abs(r.events.find(e=>e.type==='result').elapsed-ms/1000)<1e-6,name+' terminal')
    await advance(ms+100)
    const done=await record(name+'-finish')
    check(!done.action&&done.events.at(-1)?.type==='finish',name+' release')
    if(views)await capture(name+'-finish',true)
    return v
  }
  async function collect(finish){
    await advance(finish+500);await press()
    const held=await record('pickup'+finish)
    check(held.held?.id===held.selection&&!!held.held,'collection')
    await advance(finish+1000)
    return held.selection
  }
  if(mode===3){
    await begin('wire',wire,10,'',true)
    await end('wire',2300,45,20,true)
    await begin('two',wire,10,'short')
    await begin('untested',wire,10,'no-test')
    await begin('robot',program,30)
    await advance(8900);await capture('robot-clip',true)
    await end('robot',9500,35,60)
    await collect(9600)
    await page.evaluate(()=>{
      trial.effects=[]
      trial.release=sedraQA.c.registerVessel({id:'track',use:'follow',on:'track',
        read:()=>({open:true,point:sedraQA.bench.point}),mix:w=>trial.effects.push(w)})
    })
    await press(false,'primary');await advance(10900)
    const robot=await record('follow')
    const effects=await page.evaluate(()=>{trial.release();return trial.effects})
    check(effects.length===1&&effects[0].effect.by===1&&robot.held?.uses===34,'follow')
    const p=await begin('robot-loss',program,29)
    const lost=await end('robot-loss',9500,0,60)
    check(lost?.lost===p.units[0]&&result['robot-loss-finish'].stock.length===3,'only board lost')
    await begin('damaged',program,30,'broken')
  }
  if(mode===4||mode===6){
    if(mode===6){
      result.sites=await page.evaluate(()=>{
        const e=electronicsQA.service,cities=['Waterloo','Kitchener']
        trial.receipts=[]
        for(const name of ['crafted-toys','prototype-gadgets'])e.connect(name,p=>trial.receipts.push({name,...p}))
        return {initial:cities.flatMap(city=>e.audit(city)),all:cities.flatMap(city=>e.audit(city,true))}
      })
      check(result.sites.initial.length===9&&result.sites.all.length===26,'seat reconciliation')
    }
    const geared=['range-beacon','geared'],servo=['range-beacon','servo']
    for(const [name,bill,mm,pane,lateral,leave] of [
      ['geared',geared,500],['servo',servo,500],['green',geared,501],['limit',geared,2000],
      ['open',geared,2001],['pane',geared,500,300],['near',geared,500,0,8],['far',geared,500,0,8.001],
      ['departure',geared,500,0,1,true]
    ]){
      if(mode===6&&name!=='geared')break
      const views=name==='geared'
      const p=await begin(name,bill,40,'',views)
      if(p.status!=='ready')break
      if(views){
        await advance(18500);await capture(name+'-key',true)
      }
      const v=await end(name,19100,30,bill===servo?100:60,views)
      if(!v?.item)break
      const unit=await collect(19200)
      const mass=await page.evaluate(id=>sedraQA.inv.get(id)?.gross,unit)
      check(mass===850&&v.used.length===7&&p.units.every(id=>v.used.includes(id)),name+' accounting')
      await page.evaluate(()=>{
        trial.heading=walk.p.heading
        walk.p.heading=trial.room.yaw-Math.PI/2
        walk.avatar.group.rotation.y=walk.p.heading
        walk.avatar.group.updateMatrixWorld(true)
      })
      const winner=await press(false,'primary')
      const setup=await page.evaluate(({unit,mm,pane,lateral})=>{
        const {cam,b}=trial,{held}=electronicsQA
        // The independent test floor uses a second production collision space
        // so remote range limits are measurable without cutting holes in E5.
        const prior={...held.sensor}
        const physics=new electronicsQA.physics.constructor()
        const floor=physics.registerBody({owner:'bench-test',id:'floor',mode:'static',level:1,
          position:[walk.p.x,walk.p.y-.05,walk.p.z],parts:[{id:'floor',shape:{kind:'box',half:[10,.05,10]}}]})
        if(!floor.ok)throw Error(floor.reason)
        held.sensor.world={walls:new walk.phys.walls.constructor()}
        held.sensor.physics=physics
        const direction=b.aim.clone().set(1,0,0).applyQuaternion(b.rig.root.getWorldQuaternion(cam.quaternion.clone()))
        cam.lookAt(cam.position.clone().add(direction));cam.updateMatrixWorld(true)
        trial.advanceTo(20349)
        held.draw(unit,false,1,1)
        const aperture=held.aperture(),antenna=held.antenna(),side=direction.clone().set(-direction.z,0,direction.x)
        const original=b.receiver.point
        b.receiver.point=antenna.clone().addScaledVector(side,lateral??1)
        const bodies=[]
        function plate(id,d){
          const body=physics.registerBody({owner:'bench-test',id,mode:'static',level:1,
            position:aperture.clone().addScaledVector(direction,d/1000+.005).toArray(),
            orientation:held.group.quaternion.toArray(),parts:[{id,shape:{kind:'box',half:[.15,.15,.005]}}]})
          if(!body.ok)throw Error(id+' '+body.reason)
          bodies.push(body)
        }
        plate('target',mm)
        if(pane)plate('glass',pane)
        trial.remove=()=>{
          b.receiver.point=original
          for(const body of bodies)body.remove()
          floor.remove();physics.dispose()
          Object.assign(held.sensor,prior)
          walk.p.heading=trial.heading;walk.avatar.group.rotation.y=trial.heading
          walk.avatar.group.updateMatrixWorld(true)
        }
        return {aperture:aperture.toArray(),antenna:antenna.toArray(),direction:direction.toArray(),
          distance:antenna.distanceTo(b.receiver.point),early:electronicsQA.service.sample(unit),measurement:held.measure(unit)}
      },{unit,mm,pane,lateral})
      console.log(name,winner,setup)
      check(!setup.early&&winner?.startsWith('electronics-bench/'),name+' primary')
      await advance(20350)
      const r=await record(name+'-contact'),n=pane||mm,expected=n>2000?'OL':n
      const received=r.trace.filter(e=>e.type==='received')
      check(r.pulse?.value===expected&&r.pulse.lens===(n>2000?'dark':n<=500?'amber':'green'),name+' sensor')
      check(received.length===(lateral>8?0:1)&&(lateral>8||r.value===String(expected)),name+' remote')
      if(leave){
        await advance(20400)
        await page.evaluate(()=>{walk.rooms.active=Object.create(trial.room);electronicsQA.draw()})
        const away=await record('away')
        check(!away.pulse?.receiver&&away.pulse?.value===500&&away.value!=='500','disconnect')
      }
      await advance(20650)
      const peak=await record(name+'-peak')
      check(Math.abs(peak.pulse?.degrees-(n>2000?0:n*.045))<1e-6,name+' pointer')
      if(views||name==='servo'||name==='green'||name==='open')await capture('scan-'+name,true)
      await advance(20700)
      if(leave){
        await page.evaluate(()=>{walk.rooms.active=trial.room;electronicsQA.draw()})
        const back=await record('return')
        check(!back.pulse?.receiver&&back.trace.filter(e=>e.type==='received').length===1,'no replay')
      }
      await press(false,'primary')
      await advance(22350)
      const rest=await record(name+'-rest')
      check(!rest.pulse&&rest.held?.uses===29&&rest.trace.filter(e=>e.type==='activated').length===1,name+' wear')
      await page.evaluate(()=>trial.remove())
    }
    if(mode===6){
      const packets=result.packets=await page.evaluate(()=>trial.receipts)
      check(packets.length===2&&packets[0].serial===packets[1].serial&&packets.every(p=>p.quality===.3&&p.reading===500&&p.sources.length===7),'single publication')
      save();return
    }
    const p=await begin('strip-loss',geared,39)
    const lost=await end('strip-loss',19100,0,60)
    check(lost?.lost===p.units[5]&&result['strip-loss-finish'].stock.length===6,'only strip lost')
  }
  if(mode===5){
    const restore=async(label,id)=>{
      await page.waitForFunction(()=>trial.save()==='durable'&&sedraQA.store.snapshot('crafting-system').status==='durable',null,{timeout:5000})
      const [journal,saved]=await page.evaluate(()=>['inventory-and-ownership','crafting-system'].map(key=>sedraQA.store.snapshot(key).record.data))
      const inventory=createInventory(journal),runtime=createCrafting({inventory,saved,minute:()=>720,clear:()=>true})
      const unit=inventory.get(id),product=runtime.service.product(id)
      const history=(product?.history?.used??[id]).map(k=>inventory.history(k).flatMap(e=>e.terms.changes.filter(c=>c.id===k)
        .map(c=>({kind:c.kind,receipt:e.terms.receipt,serial:e.serial,cause:c.cause,sale:e.terms.sale}))))
      const sale=product?.thefts.length?runtime.service.delivery('player',id,'buyer',300,{actor:'buyer',slot:'right'}):undefined
      runtime.dispose()
      result[label]={unit,product,history,sale};save()
      return result[label]
    }
    const state=await page.evaluate(()=>{
      const {service:api,money}=electronicsQA,{inv,c,bench}=sedraQA
      trial.reset();trial.b.equip(1)
      const tray={parent:bench.unit,slot:'input'},producer='crafting-system',actor='player'
      const store={anchor:'released',offsite:true}
      let op=0,manifest,payments=0
      trial.removeSource=api.bindSource('recycler',()=>manifest)
      function commit(changes){
        const q={producer,actor,minute:720,serial:inv.serial(producer),expected:{},changes}
        const p=inv.preview(q)
        if(p.status!=='valid')throw Error('preview '+p.reason)
        q.expected=p.expected
        const r=inv.commit(q)
        if(r.status!=='committed')throw Error('commit '+r.reason)
      }
      function issue(model='monitor',owner=actor){
        const donor=JSON.stringify([producer,'release-'+ ++op,1])
        const monitor=model==='monitor',mass=monitor?3900:540,size=monitor?[550,420,210]:[360,24,130]
        commit([{id:donor,kind:'issue',def:{kind:model,mass,size,condition:monitor?'broken pane':'used'},owner,place:store,cause:'released'}])
        manifest={model,points:25,circuitGrams:Math.floor(mass*.4),working:monitor?'backlight':'switches',
          disconnected:true,confirmed:true,parts:[monitor?'led-strip':'switch-kit']}
        return {donor,actor,revision:inv.get(donor).revision,producer:'recycler',receipt:'batch-'+op,place:tray,location:'E5'}
      }
      const seller='electronics-shop',till=JSON.stringify([seller,'cash','till'])
      const opened=money.open({actor:'world',producer:'replay-till',serial:1,reason:'opening',place:'E5',instant:0,id:till,cents:0})
      if(opened.status!=='committed')throw Error('open '+opened.status)
      function buy(kind){
        const unit=trial.seed(kind,undefined,store,seller,'counter')
        const delivery=c.delivery(seller,unit,actor,300,tray)
        if(!delivery.changes)throw Error('delivery '+delivery.reason)
        const cash=money.wallet(actor).find(row=>JSON.parse(row.id)[1]==='cash'),before=cash.cents
        const r=money.transfer({producer:'test-sale',serial:++payments,actor,place:'E5',instant:delivery.minute*60000,
          reason:kind,delivery,legs:[{id:cash.id,cents:-300,revision:cash.revision},{id:till,cents:300,revision:money.wallet(seller)[0].revision}]})
        if(r.status!=='committed'||money.balance(cash.id)!==before-300||api.purchase(actor,unit,'economy')?.id!==unit)
          throw Error('sale '+JSON.stringify([r.status,delivery,money.balance(cash.id)]))
        return unit
      }
      const first=issue(),strip=api.recover(first)
      if(!strip)throw Error('initial teardown')
      trial.advanceTo(10)
      const replay=api.recover(first)
      trial.owner={buy,issue,commit,tray,first,setManifest:v=>manifest=v,patch:v=>Object.assign(manifest,v)}
      return {first,strip,replay,retired:inv.history(first.donor).filter(e=>e.terms.changes.some(c=>c.kind==='retire'&&c.id===first.donor)).length}
    })
    const recovered=await restore('recovered',state.strip.id)
    check(!state.replay&&state.retired===1&&recovered.unit.def.mass===60&&JSON.parse(recovered.history[0][0].cause).waste===3840,'monitor')
    const confirm=async name=>{
      if(name==='salvage')await capture(name+'-start',true)
      check((await press())?.startsWith('crafting-system/'),name+' start')
      await advance(500);if(name==='salvage')await capture(name+'-contact',true)
      return end(name,2300,45,160,name==='salvage')
    }
    await page.evaluate(()=>{trial.owner.buy('battery-pack');trial.restart()})
    const v=await confirm('salvage')
    const light=await restore('source-history',v.item)
    check(light.history.some(rows=>rows.some(r=>r.cause?.includes(state.first.donor.replaceAll('"','\\"'))))&&
      light.history.some(rows=>rows.some(r=>r.sale?.cents===300&&r.receipt==='economy')),'linked sources')
    await page.evaluate(()=>{
      trial.reset()
      trial.owner.buy('led-strip')
      trial.seed('battery-pack',undefined,undefined,'player','unused emergency kit')
    })
    const second=await confirm('retail')
    check(second.quality===v.quality&&(await restore('second',second.item)).unit.def.mass===80,'equivalent')
    const denials=await page.evaluate(()=>{
      trial.reset()
      const {inv}=sedraQA,{service:api}=electronicsQA,{issue,first,patch,setManifest}=trial.owner
      const denied=[]
      let d=issue();patch({points:24});denied.push(!api.recover(d))
      d=issue('monitor','rival');denied.push(!api.recover(d))
      d=issue();denied.push(!api.recover({...d,receipt:first.receipt}))
      d=issue();setManifest(undefined);denied.push(!api.recover(d))
      d=issue();inv.pause(true)
      try{denied.push(!api.recover(d))}finally{inv.pause(false)}
      const retry=api.recover(d)
      const keyboard=api.recover(issue('keyboard'))
      return {denied,retry,keyboard,residual:JSON.parse(inv.history(keyboard.id)[0].cause[0]).waste}
    })
    result.denials=denials;save()
    check(denials.denied.every(Boolean)&&denials.retry?.def.mass===60&&denials.residual===500&&denials.keyboard.def.mass===40,'donor gates')
    const refusal=await page.evaluate(()=>{
      trial.reset()
      trial.rival=trial.seed('led-strip',undefined,undefined,'rival')
      trial.seed('battery-pack')
      return sedraQA.c.preview('player',trial.id,JSON.stringify(['bike-tail-light','solder'])).reason
    })
    await press()
    check(refusal==='authority'&&!(await record('rival-denied')).action,'rival')
    await page.evaluate(()=>{
      const r=sedraQA.c.take('player',trial.rival,{case:'case-1',location:'E5'})
      if(r.status!=='committed')throw Error('taking '+r.reason)
      trial.restart()
    })
    const disputed=await confirm('disputed')
    await collect(2400)
    await page.evaluate(id=>trial.owner.commit([{id,kind:'move',place:trial.owner.tray,cause:'open store'}]),disputed.item)
    const after=await restore('disputed-reload',disputed.item)
    check(after.unit.owner==='rival'&&after.product.thefts[0]==='case-1'&&after.sale?.reason,'title')
    await page.evaluate(()=>trial.removeSource())
  }
}
