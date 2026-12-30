import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {inventory} from './skins.mjs'

export async function live(page,out,records,qa,view,selected){
  const key=k=>page.keyboard.press(k)
  const step=n=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60)},n)
  const home=()=>page.evaluate(async()=>{
    walk.pickupQA.reset()
    await walk.arbitrationQA.reset({live:true,aim:'a'});walk.arbitrationQA.dispose();walk.update(0,true)
  })
  const sample=async label=>{
    const row=await page.evaluate(()=>{
      const w=walk,e=w.crowd.encounters,s=w.inventoryQA.service,b=w.city.satchels,d=w.city.state.data
      const u=s.byProvider('satchels').find(v=>v.holder==='player'||v.place.anchor===JSON.stringify(['satchel',100064]))
      return {id:u?.id,revision:u?.revision,owner:u?.owner,grip:u?.grip,place:u?.place,theft:u?.thefts,
        reports:d.reports,owed:d.owed,incidents:d.incidents?.length??0,bag:e.bags.get(100064),seat:!!w.life.seat,
        strike:w.city.strike,time:w.p.elapsed,move:b.move?.id,air:b.air.has(100064),winner:w.arbitrationQA.snapshot().selected.interact?.key}
    })
    console.log(label,JSON.stringify(row));records.push({label,...row})
    await view(label)
    return row
  }
  const tap=async()=>{await page.keyboard.down('e');await step(3);await page.keyboard.up('e')}
  if(selected.includes('8')){
    await page.evaluate(()=>walk.arbitrationQA.reset({live:true,aim:'a'}))
    let base
    for(const n of [-1,0,1000]){
      await qa('cost',n)
      const data=await page.evaluate(()=>{
        const w=walk,c=w.chase.camera,old=c.clone(),stats=[]
        try{
          for(const wide of [false,true]){
            if(wide){c.position.set(39,11,46);c.lookAt(36.57,6,40.78);c.updateMatrixWorld()}
            for(let i=0;i<4;i++)w.render()
            const {calls,triangles,textures}=w.info()
            stats.push([calls,triangles,textures])
          }
        }finally{c.copy(old);c.updateMatrixWorld()}
        return {...w.arbitrationQA.measure(true),stats}
      })
      console.log('cost',n,data.p95,data.visits,data.stats)
      records.push({n,...data})
      if(!base)base=data
      assert.equal(data.visits,0);assert.ok(data.p95<=100&&data.p95<=base.p95+20)
      assert.deepEqual(data.stats,base.stats)
      await view('cost-'+n)
    }
    await qa('reset');await page.evaluate(()=>{walk.arbitrationQA.dispose();walk.update(0,true)})
    // Recount the durable registry for both municipalities, including
    // issuers outside the streaming boundary. Never warp beyond that boundary.
    const census=await qa('coverage')
    assert.equal(census.cities.reduce((n,c)=>n+c.groups.reduce((m,g)=>m+g.ids.length,0),0),census.registered)
    records.push(census)
    console.log('census',census.registered,census.dormant)
  }
  if(selected.includes('5')){
    await home();await qa('witness','clear');await qa('bag',true)
    const initial=await sample('resident-initial')
    await tap();await step(3)
    await page.mouse.click(480,270)
    await page.evaluate(()=>walk.update(.01))
    await page.mouse.click(480,270)
    await step(7)
    const swung=await sample('resident-buffer')
    assert.equal(swung.revision,initial.revision);assert.equal(swung.incidents,0)
    assert.ok(swung.strike>initial.time+.2-1e-9)
    await step(48)
    assert.equal((await sample('resident-recovered')).strike,swung.strike)
    await qa('bag',false)
    records.push(await qa('coverage'))
    const before=await sample('resident-start')
    assert.match(before.winner??'',/satchel/)
    await tap();await step(9);await page.keyboard.down('s');await step(1);await page.keyboard.up('s');await step(35)
    const reversed=await sample('resident-reversed')
    assert.equal(reversed.revision,before.revision);assert.equal(reversed.incidents,0)
    await qa('bag',false);await tap();await step(30)
    assert.equal((await sample('resident-33')).revision,before.revision)
    await step(1)
    const held=await sample('resident-contact')
    await qa('capture','close');await page.screenshot({path:resolve(out,'close.jpg')})
    assert.equal(held.place.slot,'left');assert.equal(held.owner,before.owner);assert.equal(held.theft.length,1)
    assert.equal(held.owed,18);assert.equal(held.reports,1)
    await step(38);await home()
    await tap();await step(42)
    assert.ok((await sample('resident-seat')).seat)
    await step(3);await tap();await step(12)
    if(await page.evaluate(()=>!!walk.life.seat)){await tap();await step(30)}else await step(33)
    assert.ok(!(await sample('resident-stand')).seat)
    await key('t');await step(24)
    if(await page.evaluate(()=>walk.crowd.encounters.carrying!==undefined)){
      await sample('resident-recovering')
      await step(36);await key('t');await step(24)
    }
    const drop=await sample('resident-drop')
    assert.ok(drop.bag&&!drop.air)
    await page.evaluate(()=>walk.things.flush())
    await page.reload();await page.waitForFunction(()=>window.walk?.things.ready&&walk.pickupQA&&walk.avatar.body&&walk.city.satchels.model&&document.body.classList.contains('ready'))
    await home()
    const restored=await sample('resident-reload')
    for(const k of ['id','revision','owner','theft','place','incidents'])assert.deepEqual(restored[k],drop[k])
    await page.addInitScript(()=>{
      localStorage.clear()
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
    })
    await page.reload();await page.waitForFunction(()=>window.walk?.things.ready&&walk.pickupQA&&walk.avatar.body&&walk.city.satchels.model&&document.body.classList.contains('ready'))
    await home();await qa('witness','none');await qa('bag',true)
    const clean=await sample('resident-no-witness-start')
    await tap();await step(31)
    const unseen=await sample('resident-unseen')
    assert.equal(unseen.grip,1);assert.equal(unseen.owed-clean.owed,0);assert.equal(unseen.reports-clean.reports,0);assert.equal(unseen.incidents-clean.incidents,1)
    await step(38);await key('t');await step(24)
  }
  if(selected.includes('p')){
    await home()
    // Exercise the normal touch ray at the legacy phone pose, without
    // calibrating the camera or asking the resolver for assistance.
    const placed=await page.evaluate(()=>{
      const {inventoryQA:{service,command},p,phys,chase}=walk
      const {id}=service.byProvider('city-property').find(u=>u.def.kind==='phone')
      p.heading=-Math.PI/2
      chase.distance=2.7;chase.place(0,1.12);walk.update(0,true)
      const x=p.x+.226186377,z=p.z-.423575885
      const v=chase.camera.position.clone().set(x,phys.height(x,z)+.00625,z)
      const place={anchor:JSON.stringify(['loose',id]),city:'Waterloo',room:'exterior',level:0,
        xyz:v.toArray(),q:[-Math.SQRT1_2,0,0,Math.SQRT1_2]}
      const result=command({changes:[{id,kind:'drop',place}]})
      if(result.status!=='committed')throw Error(result.reason)
      walk.update(1/60);walk.update(1/60)
      v.project(chase.camera)
      return {id,place,x:480*(1+v.x),y:270*(1-v.y)}
    })
    console.log('phone',placed);records.push(placed)
    await view('phone-start')
    await page.touchscreen.tap(placed.x,placed.y);await step(34)
    const read=()=>page.evaluate(id=>walk.inventoryQA.service.get(id).grip,placed.id)
    assert.equal(await read(),0)
    await page.evaluate(()=>walk.update(.58-34/60))
    await view('phone-contact')
    assert.equal(await read(),1)
    await step(34);await view('phone-carried');assert.equal(await read(),1)
  }
  if(selected.includes('o')){
    await page.addInitScript(()=>localStorage.clear())
    await page.reload()
    await page.waitForFunction(()=>window.walk?.things.ready&&walk.pickupQA&&walk.avatar.body&&walk.city.satchels.model&&document.body.classList.contains('ready'))
    await page.evaluate(()=>{walk.freeze();walk.waterloo.set({sky:'Clear',minute:720})})
    await home();await qa('witness','live');await qa('bag',true,false)
    const setup=await page.evaluate(()=>{
      const {chase,crowd}=walk,b=crowd.encounters.bags.get(100064)
      chase.distance=2.7;chase.place(0,1.11);walk.update(0,true)
      const v=chase.camera.position.clone().set(b.x,b.y+.30,b.z).project(chase.camera)
      return {x:480*(1+v.x),y:270*(1-v.y)}
    })
    console.log('ordinary',setup)
    await sample('ordinary-start')
    await page.touchscreen.tap(setup.x,setup.y);await step(34)
    const contact=await sample('ordinary-contact')
    await step(38);assert.equal((await sample('ordinary-end')).grip,1)
    assert.equal(contact.grip,1)
    await key('t');await step(30)
  }
  if(selected.includes('6')){
    await home()
    for(const mode of ['clear','glass','wall','masked','away','down','permitted','lost']){
      await qa('witness',mode)
      await qa('stage',['permitted','lost'].includes(mode)?mode:'taking')
      await view(mode+'-start')
      await tap()
      const row=await qa('advanceTo',.58)
      records.push({mode,...row});console.log(mode,row.sight,row.thefts,row.grip,row.events.map(e=>e.reason))
      assert.equal(row.grip,1);assert.ok(row.owner&&row.owner!=='player')
      assert.equal(row.thefts?.length??0,+!['permitted','lost'].includes(mode))
      if(row.thefts)assert.deepEqual(row.sight,{ok:true,duplicate:false,transfer:['clear','glass','masked'].includes(mode),face:['clear','glass'].includes(mode)})
      await view(mode+'-contact')
      await qa('advanceTo',1.12);await view(mode+'-final')
      if(mode==='lost'){
        await page.mouse.click(480,270)
        const after=await qa('advanceTo',1.3)
        assert.ok(after.loss);assert.equal(after.uses,0)
      }
    }
    await qa('reset');await qa('witness','live')
  }
  if(selected.includes('7')){
    await home();await qa('stage','coffee');await tap();await step(9)
    await view('stop')
    const counts=await page.evaluate(async()=>{
      const w=walk,old=w.pickupQA,n=w.controls.activity.subscriptions()
      w.things.stop();w.things.stop();await w.things.restart()
      w.update(0,true)
      return [n,w.controls.activity.subscriptions(),old.trace().grip,old===w.pickupQA]
    })
    console.log('restart',counts);assert.deepEqual(counts,[counts[0],counts[0],0,false])
    await home();await qa('stage','coffee');await tap()
    assert.equal((await qa('advanceTo',1.12)).grip,1)
    await view('restarted');await qa('reset')
  }
  if(selected.includes('s')){
    for(const skin of inventory()){
      await home();await qa('skin',skin.path)
      await qa('stage','box');await tap()
      for(const t of [.58,1.12]){
        const v=await qa('advanceTo',t)
        console.log(skin.name,t,v.grip)
        assert.equal(v.grip,2)
        for(const f of v.fits)assert.ok(f.position<=.005&&f.angle<=.05236&&f.gap>=-.002)
        const delta=await page.evaluate(()=>{
          const gl=walk.renderer.getContext(),a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4),b=a.slice()
          for(const buf of [a,b]){
            walk.render();gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,buf)
          }
          let max=0
          for(let i=0;i<a.length;i++)max=Math.max(max,Math.abs(a[i]-b[i]))
          return max
        })
        records.push({skin:skin.name,t,delta,fits:v.fits})
        assert.ok(delta<=1)
        await view(skin.name+'-'+t)
      }
      await page.keyboard.down('s');await step(12);await page.keyboard.down('Shift');await step(15)
      await page.keyboard.up('Shift');await page.keyboard.up('s');await step(20)
      assert.equal((await qa('trace')).grip,2)
      await page.evaluate(async()=>{await walk.arbitrationQA.reset({live:true,aim:'a'});walk.arbitrationQA.dispose();walk.update(0,true)})
      await tap();await step(42);assert.ok((await qa('trace')).seat)
      await view(skin.name+'-seat');await step(18);await tap();await step(84)
    }
  }
}
