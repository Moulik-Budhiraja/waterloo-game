// Case 8. Exact first-door placements, clock and view matrices from the
// food probe. Each trial has a fresh storage partition.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const B={name:'B',id:39606058,feet:[4.25,7.74,-1,.12],
  wide:[2.64,2.32,9.2,5.398,1.1,7.148,64],detail:[4.52,1.095,7.911,5.398,1.095,7.911,55],
  flight:[5.398,96,7.149,5.398,1.095,7.148,55]}
const D={name:'D',id:225058918,feet:[-18.388,-21.5415,0,.18],
  wide:[-14.94,3.43,-17.80,-18.388,1.1,-22.536,73]}
const C={name:'C',id:555850424,feet:[-2.876,13.83,1,.27],
  wide:[-4.1,2.83,19.7,-4.146,1.17,14.391,72]}

export async function counter(browser,url,out,rows,errors){
  for(const start of [B,B,C]){
    const refuse=start===B&&rows.length===1
      const market=start===C
      const utc=market?'2026-09-17T21:03:00Z':'2026-10-06T17:00:00Z'
      const minute=market?1023:780
      const viewport=market?{width:1060,height:648}:{width:960,height:540}
      const page=await browser.newPage({viewport,deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
      page.on('pageerror',e=>errors.push(e.message))
      await page.clock.setFixedTime(new Date(utc))
      await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
      await page.addInitScript(({minute,seed})=>{
        let s=seed
        Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute}))
        const watch=new MutationObserver(()=>{
          if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
        })
        watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
      },{minute,seed:market?12345:421})
      page.setDefaultTimeout(90000)
      const ready=()=>page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk&&walk.things.ready&&walk.avatar.body&&walk.gripQA&&walk.inventoryQA?.service&&walk.city.satchels.model&&document.body.classList.contains('ready')&&
          +getComputedStyle(document.querySelector('#loading')).opacity===0
      })
      await page.goto(url,{timeout:120000})
      await ready()
      const row={start,refuse,utc,views:[],actions:[]}
      rows.push(row)
      const place=async pose=>{
        await page.evaluate(async({pose:{id,feet:[u,v,q,pitch]},minute})=>{
          const w=walk,l=w.plan.layouts.find(l=>l.b.id===id),door=l.doors[0]
          w.waterloo.set({minute,sky:'Clear'})
          if(!await w.go(door.x,door.z,door.yaw,.14))throw Error('travel')
          const r=w.rooms.load(l,1)
          await r.ready
          await document.fonts.ready
          const [x,z]=r.world(u,v),yaw=r.yaw+q*Math.PI/2
          w.rooms.enter(r)
          w.p.teleport(x,r.y,z,yaw)
          w.chase.distance=4.5
          w.chase.place(yaw,pitch)
          w.update(0,true)
        },{pose,minute})
      }
      async function views(pose){
        for(const view of ['chase','wide','detail','flight']){
          if(view!=='chase'&&!pose[view])continue
          const sample=await page.evaluate(frame=>{
            const w=walk,r=w.rooms.active,c=w.chase.camera,old=c.clone()
            const at=(u,y,v)=>{const [x,z]=r.world(u,v);return [x,r.y+y,z]}
            try{
              if(frame){
                c.position.set(...at(...frame))
                c.lookAt(...at(...frame.slice(3)))
                c.fov=frame[6];c.updateProjectionMatrix();c.updateMatrixWorld(true)
              }
              const samples=[]
              while(samples.length<8){
                w.render()
                const {calls,triangles}=w.info(),last=samples.at(-1)
                samples.push([calls,triangles])
                if(last?.[0]===calls&&last[1]===triangles)break
              }
              const {x,y,z,yaw,pitch,blocked,wet}=w.info(),{minute,sky,year,month,day}=w.waterloo.value
              return {x,y,z,yaw,pitch,blocked,wet,samples,minute,sky,date:[year,month,day],eye:c.position.toArray(),
                fov:c.fov,room:r.l.b.id,level:r.level}
            }finally{c.copy(old);c.updateMatrixWorld(true)}
          },pose[view])
          row.views.push({name:pose.name,view,...sample})
          await page.screenshot({path:resolve(out,pose.name+'-'+view+'.png')})
          assert.equal(sample.room,pose.id);assert.equal(sample.level,1)
          assert.equal(sample.minute,minute);assert.equal(sample.sky,'Clear')
          assert.deepEqual(sample.date,market?[2026,9,17]:[2026,10,6])
          assert.deepEqual(sample.samples.at(-2),sample.samples.at(-1))
          assert(!sample.blocked&&!sample.wet)
        }
      }
      async function read(stage){
        const value=await page.evaluate(()=>{
          const w=walk,{cash,item,history,property}=w.city.state.data
          const id=property?.food,unit=id&&w.inventoryQA?.service.get(id)
          return {cash,coverage:w.gripQA.coverage(),grip:unit?.grip,slot:unit?.place.slot,selection:w.inventoryQA.service.selection('player'),
            fitted:id&&w.gripQA.live(id),receipts:property?.receipts.length,item:item?.type,left:item?.left,id,inventory:unit?.def.portions,place:unit?.place,
            hand:w.life.product,motion:w.life.motion,visible:w.life.hands.held?.visible,history:history[0],
            room:w.rooms.active?.l.b.id,position:[w.p.x,w.p.y,w.p.z],notice:w.city.message,
            prompt:document.querySelector('#act').innerText}
        })
        row.actions.push({stage,...value})
        console.log(start.name,stage,JSON.stringify({...value,coverage:undefined}))
      }
      const tick=n=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60);walk.render()},n)
      await place(start)
      if(!refuse)await views(start)
      if(refuse)await page.evaluate(()=>{walk.city.state.property.handling.fit=()=>false})
      await tick(1)
      await read('before')
      if(!market)for(const [i,x] of [266.887924,7.755,-260.069490].entries())assert(Math.abs(row.actions[0].position[i]-x)<.001)
      await page.keyboard.down('e');await tick(1);await read('contact')
      await page.keyboard.down('e');await tick(29);await page.keyboard.up('e');await tick(30)
      if(refuse){
        await read('refused')
        for(const a of row.actions){
          assert.equal(a.cash,45);assert.equal(a.id,undefined);assert.equal(a.hand,undefined)
          assert.equal(a.receipts,row.actions[0].receipts)
        }
        await page.close()
        continue
      }
      await read('collected')
      if(!market){
        for(const view of ['close','context','counter']){
          const image=await page.evaluate(view=>{
            const {chase:{camera:c},life,avatar,renderer}=walk,old=c.clone(),obj=life.hands.held
            const at=obj.getWorldPosition(obj.position.clone())
            try{
              const positions={close:[.68,1.36,-.405],context:[1.53,1.58,.39],counter:[.69,1.47,.22]}
              const pos=avatar.group.localToWorld(at.clone().set(...positions[view]))
              c.position.copy(pos);if(view!=='close'){at.y+=.06;at.x-=.15};c.lookAt(at);c.fov=view==='close'?38:view==='context'?64:94
              c.updateProjectionMatrix();c.updateMatrixWorld(true);walk.render()
              return renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]
            }finally{c.copy(old);c.updateMatrixWorld(true);walk.render()}
          },view)
          writeFileSync(resolve(out,view+'.jpg'),Buffer.from(image,'base64'))
        }
      }
      await page.screenshot({path:resolve(out,start.name+'-held.png')})
      if(market){
        await page.keyboard.press('e');await tick(60);await read('early')
        await page.evaluate(async()=>{
          if(!await walk.go(345.5755,-250.51835,.462,-.08))throw Error('outside')
          walk.update(0,true);walk.render()
        })
      }else{
        await page.mouse.click(viewport.width/2,viewport.height/2)
        await tick(60);await read('early')
        await page.mouse.click(viewport.width/2,viewport.height/2)
        await tick(60);await read('finished')
        await place(D);await views(D)
      }
      await read('away')
      await page.evaluate(()=>walk.things.flush())
      await page.reload();await ready();await read('reload')
      if(market){
        await place(C);await tick(1);await read('back')
        await page.keyboard.press('e');await tick(1);await read('full')
      }
      if(!market&&process.argv.includes('--recovery'))await recover(page,row,tick)
      await page.close()
      const [before,contact,collected,early]=row.actions
      assert.equal(before.cash,45)
      assert.equal(before.item,undefined)
      assert.match(before.prompt,market?/canned tea/:/cold drink/)
      assert.ok(contact.id)
      assert.equal(collected.hand,'drink')
      assert.equal(early.motion,'eat')
      for(const a of row.actions.slice(1)){
        assert.equal(a.id,contact.id)
        assert.equal(a.cash,43)
        assert.equal(a.item,'drink')
        assert.equal(a.history,contact.history)
        assert.equal(a.left,!market&&['finished','away','reload'].includes(a.stage)?2:3)
        assert.equal(a.inventory,a.left)
      }
      for(const a of row.actions.slice(1)){
        const packed=['away','reload','back','full'].includes(a.stage)
        assert.equal(a.grip,packed?0:1,a.stage)
        assert.equal(a.slot,packed?'main':'right')
        assert.equal(a.selection,packed?'fists':contact.id)
        if(!packed)assert(a.fitted?.available,'missing fit '+a.stage)
      }
      const away=row.actions.find(a=>a.stage==='away')
      assert.equal(away.room,market?undefined:D.id)
      assert.equal(away.hand,undefined)
      if(!market)for(const [i,x] of [285.383091,-.613,814.278959].entries())assert(Math.abs(away.position[i]-x)<.001)
    }
}

// Extra variation. Forced impact and inspection positions are QA inputs.
// Drop, settlement, arbitration, E, grip and receipts use the live owners.
async function recover(page,row,tick){
  const id=row.actions.at(-1).id,pack=JSON.stringify(['city-property','pack',0])
  const snapshot=async stage=>{
    const result=await page.evaluate(([id,pack])=>{
      const {city,inventoryQA:{service:s},life}=walk,d=city.state.data
      const read=id=>{
        const {owner,holder,place,grip,revision,def}=s.get(id)
        return {owner,holder,place,grip,revision,left:def.portions}
      }
      return {order:read(id),pack:read(pack),hand:life.product,active:d.property.food,cash:d.cash,
        loose:d.property.looseFood?.[id]?.left,prompt:document.querySelector('#act').innerText}
    },[id,pack])
    ;(row.recovery??=[]).push({stage,...result})
    console.log('recovery',stage,JSON.stringify(result))
    assert.equal(result.cash,43)
    assert.equal(result.order.owner,'player')
    assert.equal(result.pack.owner,'player')
    assert.equal(result.order.left,2)
    return result
  }
  await page.evaluate(async()=>{
    if(!await walk.go(48.11321,41.034906,0,.22))throw Error('recovery travel')
    walk.update(0,true)
    walk.city.equip()
  })
  await tick(5)
  assert.equal((await snapshot('unpacked')).order.grip,1)
  await page.evaluate(()=>{walk.city.impact(undefined,'court/forced')})
  await tick(28)
  const ground=await snapshot('ground')
  assert.equal(ground.loose,2)
  assert(!ground.hand&&!ground.active)
  for(const [key,label] of [['pack','backpack'],['order','order']]){
    const {place}=ground[key]
    assert.equal(place.anchor,JSON.stringify(['loose',key==='pack'?pack:id]))
    await page.evaluate(([[x,,z],key])=>{
      const {p,chase,phys}=walk
      const footX=x-.24,footZ=z+(key==='pack'?.77:.46)
      p.teleport(footX,phys.height(footX,footZ),footZ,0)
      chase.place(0,key==='pack'?1.22:1.12)
      walk.update(0,true)
    },[place.xyz,key])
    await tick(8)
    assert.match((await snapshot('aim '+key)).prompt,new RegExp('Pick up '+label))
    await page.keyboard.press('e')
    await tick(72)
    const result=await snapshot('recover '+key)
    assert.equal(result[key].place.slot,key==='pack'?'back':'right')
    if(key==='order'){
      assert.equal(result.active,id)
      assert.equal(result.hand,'drink')
      assert.equal(result.loose,undefined)
      assert.equal(result.order.grip,1)
    }
  }
}
