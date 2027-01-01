import {plazaShortcut} from './plaza-shortcut.mjs'
import {frozenSteps} from './frozen-steps.mjs'
import {startup} from './startup.mjs'
import {aim,pullFrontDoor,use} from './aim.mjs'
import {approachBag,contact,finishCombination,pursue} from './contact.mjs'
import {extension,samples} from '../src/things/melee-punching/timing.ts'
import {check,leafView,seats,solidView,sweep} from './leaf-view.mjs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {forecast} from './conditions.mjs'
import {chromium} from 'playwright-core'

const capture=process.env.PROOF
if(capture)mkdirSync(capture,{recursive:true})
const screens=async(p,name)=>{
  if(capture)await p.screenshot({path:resolve(capture,name+'.png')})
}
const failed=[]
const testLive=process.env.VERIFY_URL
let browser,server
async function setup(){
  server=spawn(process.execPath,['tools/server.mjs'],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']
  })
  const [buf]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Could not start the test server')})])
  return buf.toString().match(/http:.+\//)[0]+'?qa'
}
// Check the linked terrain variants even on GPUs that allow more than the
// WebGL 2 minimum. Shader declarations alone include unused material maps.
async function checkTerrainSamplers(page,mobile=false){
  const variants=await page.evaluate(mobile=>{
    const {renderer,lens,sun}=walk,gl=renderer.getContext()
    // Check the default view before opening the settings or changing the camera.
    const ratio=Math.min(Math.sqrt((mobile?1400000:3350000)/(innerWidth*innerHeight)),
      devicePixelRatio,mobile?1.6:1.5)
    if(gl.drawingBufferWidth!==Math.floor(innerWidth*ratio)||gl.drawingBufferHeight!==Math.floor(innerHeight*ratio))
      throw Error('Unexpected default drawing resolution '+gl.drawingBufferWidth+'x'+gl.drawingBufferHeight)
    if(lens.screen.samples!==Math.min(mobile?2:4,renderer.capabilities.maxSamples))
      throw Error('Unexpected scene multisampling')
    const {left,right}=sun.shadow.camera
    if(Math.abs((right-left)/sun.shadow.mapSize.x-(mobile?56/1536:84/3072))>1e-10)
      throw Error('Unexpected walking shadow resolution')
    const types=new Set([gl.SAMPLER_2D,gl.SAMPLER_3D,gl.SAMPLER_CUBE,gl.SAMPLER_2D_ARRAY,
      gl.SAMPLER_2D_SHADOW,gl.SAMPLER_CUBE_SHADOW,gl.SAMPLER_2D_ARRAY_SHADOW,
      gl.INT_SAMPLER_2D,gl.INT_SAMPLER_3D,gl.INT_SAMPLER_CUBE,gl.INT_SAMPLER_2D_ARRAY,
      gl.UNSIGNED_INT_SAMPLER_2D,gl.UNSIGNED_INT_SAMPLER_3D,gl.UNSIGNED_INT_SAMPLER_CUBE,gl.UNSIGNED_INT_SAMPLER_2D_ARRAY])
    const variants=[]
    for(const {program} of renderer.info.programs){
      // A failed variant has no queryable uniforms, even if its siblings linked.
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))
        throw Error('Shader failed to link at Arts Quad: '+gl.getProgramInfoLog(program))
      if(!gl.getUniformLocation(program,'maskTex'))continue
      const maps=[],n=gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS)
      for(let i=0;i<n;i++){
        const {type,name,size}=gl.getActiveUniform(program,i)
        if(types.has(type))maps.push(...Array(size).fill(name))
      }
      variants.push(maps)
    }
    return variants
  },mobile)
  assert.ok(variants.length,'No linked terrain shader at Arts Quad')
  for(const maps of variants)assert.ok(maps.length<=16,'Terrain exceeds 16 texture units: '+maps.join(', '))
}
function instrument(page){
  page.on('pageerror',err=>failed.push(String(err)))
  page.on('response',r=>{if(r.status()>=400)failed.push(r.status()+' '+r.url())})
  page.on('console',msg=>{
    if(['error','warning'].includes(msg.type())&&!msg.text().includes('ReadPixels'))failed.push(msg.text())
  })
}
async function open(url,width,height,mobile=false,sky){
  const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1})
  p.setDefaultTimeout(15000)
  instrument(p)
  // A sky chosen before loading starts on bare ground, not under past snow.
  if(sky)await p.addInitScript(sky=>{localStorage['waterloo.atmosphere.v1']=JSON.stringify({sky})},sky)
  const trace=startup(p)
  try{
    await trace.install()
    await p.goto(url,{timeout:45000})
    trace.mark('Navigation complete')
    await p.waitForSelector('body.ready',{timeout:45000})
    trace.mark('body.ready')
    await p.waitForFunction(()=>getComputedStyle(document.querySelector('#loading')).opacity==='0')
    assert.equal(await p.evaluate(()=>!!window.walk),!testLive)
    assert.equal(await p.locator('h1').textContent(),'Arts Quad')
    assert.equal(await p.locator('nav button').count(),10)
    return p
  }catch(error){
    console.error(width+'x'+height,trace.report())
    throw error
  }finally{trace.stop()}
}
async function advance(p,n){
  return p.evaluate(frozenSteps,{ticks:n})
}
// Walk a level aisle from rest. Sample the turn, W movement and braking
// in the same room so a snap across a partition cannot pass as a route.
async function walkAisle(page,goal){
  const leg=await page.evaluateHandle(([x,z])=>{
    const {p,rooms,chase}=walk,room=rooms.active
    const advance=n=>{
      for(let i=0;i<n;i++){
        const {x,y,z}=p
        walk.update(1/60)
        if(rooms.active!==room||!p.grounded||Math.hypot(p.x-x,p.y-y,p.z-z)>.025)
          throw Error('Discontinuous indoor walk on floor '+room.level)
      }
      return Math.hypot(p.x-x,p.z-z)
    }
    const yaw=Math.atan2(p.x-x,p.z-z)
    chase.rotate((chase.yaw-yaw)/.004,(.35-chase.pitch)/.0036)
    return advance
  },goal)
  try{
    const gap=await leg.evaluate(advance=>advance(8))
    // All legs are long enough to accelerate for .30 s and brake for .20 s.
    assert.ok(gap>.35&&gap<3,'Unexpected aisle length '+gap)
    await page.keyboard.down('w')
    try{await leg.evaluate((advance,n)=>advance(n),Math.round(gap*60/1.4+3))}
    finally{await page.keyboard.up('w')}
    const miss=await leg.evaluate(advance=>advance(18))
    assert.ok(miss<.025,'Missed aisle target by '+miss+' metres')
  }finally{await leg.dispose()}
}
async function approachLift(page){
  const route=await page.evaluate(()=>{
    const {p,rooms}=walk,r=rooms.active
    const [x,z]=r.toRoom([p.x,p.z])
    // Dana Porter lets riders off in the centre aisle or at the doors.
    // Walk straight out of the centre aisle before turning along the bank.
    // Cutting the corner on the upper floors runs into the shelving.
    const bank=r.level===1?1.617:1.435
    return {ref:r.l.b.ref,arrival:Math.hypot(Math.min(Math.abs(x+4.601),Math.abs(x+3.011)),z-.654),
      aisle:x> -4?r.world(-4.601,.654):null,turn:r.world(-4.601,bank+.547),
      stand:r.world(-5.078,bank+.547),plate:r.world(-5.475,bank+.357)}
  })
  assert.equal(route.ref,'LIB')
  assert.ok(route.arrival<.025,'Unexpected elevator arrival '+route.arrival)
  if(route.aisle)await walkAisle(page,route.aisle)
  await walkAisle(page,route.turn)
  await walkAisle(page,route.stand)
  await page.evaluate(()=>{
    const {chase,rooms}=walk
    chase.rotate((chase.yaw-rooms.active.lift.angle)/.004,0)
    for(let i=0;i<8;i++)walk.update(1/60)
    walk.render()
    document.exitPointerLock()
  })
  await page.waitForFunction(()=>!document.pointerLockElement)
  const button=await page.evaluate(()=>{
    const {rooms,controls}=walk,o=controls.arbitration.service.current().interact
    if(o?.point)return {key:o.key,x:o.point.x,z:o.point.z,height:o.point.y-rooms.active.y}
  })
  assert.match(button?.key??'',/^lift\//,'No reachable lift button')
  assert.ok(Math.hypot(button.x-route.plate[0],button.z-route.plate[1])<.001)
  assert.ok([1.089,1.186].some(y=>Math.abs(button.height-y)<.001))
  assert.ok(!await page.evaluate(()=>walk.info().blocked))
}
async function approachCounter(p,type){
  // Start in the public queue, then walk up to the ordering surface.
  const stand=await p.evaluate(async type=>{
    const w=walk,bowl=type==='bowl'
    const l=w.plan.layouts.find(l=>bowl?l.b.id===39606053:l.b.ref==='HLTH')
    if(w.rooms.active?.l!==l)await w.go(...l.origin,l.yaw,.13)
    const target=w.rooms.load(l,1)
    const [x,z]=bowl?[10.763,7.456]:[26.109,45.04]
    await w.go(...target.world(x,z+.56),target.yaw,.36)
    const room=w.rooms.active
    await room.ready
    if(room.l!==l||room.level!==1)throw Error('Wrong food counter')
    return room.world(x,z)
  },type)
  await walkAisle(p,stand)
  await p.evaluate(()=>{walk.render();document.exitPointerLock()})
  await p.waitForFunction(()=>!document.pointerLockElement)
  assert.ok(!await p.evaluate(()=>walk.info().blocked))
}
// Talking advances the resident log. Presenting a packed order also
// records a hold, and cancelling a gift returns it to the same slot.
// No other inventory, relationship, job or payment change is allowed.
function pendingOrder(actual,before,gift,retried=false){
  const expected=structuredClone(before),{food,receipts}=expected.property
  expected.residentSerial+=retried?(gift?3:2):1
  const stow=receipts.at(-1).changes[0]
  assert.equal(stow.kind,'stow')
  assert.equal(stow.id,food)
  const hold={kind:'hold',id:food}
  const records=gift?[hold,stow]:[hold]
  if(gift&&retried)records.push(hold)
  for(const change of records){
    const last=receipts.at(-1),minute=actual.property.receipts[receipts.length]?.minute
    assert.ok(Number.isSafeInteger(minute)&&minute>=last.minute)
    const revisions=Object.fromEntries(Object.entries(last.expected).map(([key,value])=>[key,value+1]))
    receipts.push({...last,serial:last.serial+1,minute,expected:revisions,changes:[change]})
  }
  assert.deepEqual(actual,expected)
}
async function lunchMemory(p,type,gift=false){
  const choose=text=>p.getByRole('button',{name:text,exact:true}).click()
  const panel=()=>p.locator('#phonePanel').innerText()
  const data=()=>p.evaluate(()=>walk.city.state.data)
  const meet=async()=>{
    await p.evaluate(()=>{walk.freeze();return walk.go(246.28,-244.24,-1.15,.19)})
    await advance(p,5)
  }
  const id=await p.evaluate(()=>walk.city.stops[1].id)
  const ask=async()=>{
    // A pedestrian can cross between us while Morgan finishes eating.
    for(let attempt=0;attempt<8;attempt++){
      if(await aim(p,id+'/talk')){
        await p.keyboard.press('e')
        assert.match(await panel(),/^MORGAN H\./i)
        await choose('What are you up to?')
        return
      }
      await advance(p,30)
    }
    assert.fail('Could not reach Morgan')
  }
  await meet()
  await ask()
  assert.match(await panel(),/skipped lunch/)
  await choose('I could pick something up')
  await choose('Maybe another time')
  assert.equal((await data()).work,undefined)
  const label=type==='bowl'?'rice bowl':'coffee'
  const deliver=async()=>{
    await use(p,id+'/talk')
    await choose(gift?'Offer '+label:'Deliver order')
  }
  if(!gift){
    await ask()
    await choose('I could pick something up')
    await choose('I’ll bring it back here and trade numbers')
    assert.equal((await data()).work.fee,8)
    await deliver()
    assert.match(await panel(),/untouched order/)
    await choose('Leave')
  }
  const job=(await data()).work
  await approachCounter(p,type)
  await use(p,type+'/serve')
  await advance(p,55)
  const cost=type==='bowl'?12:3
  assert.equal((await data()).item?.type,type)
  await meet()
  await p.evaluate(()=>walk.chase.zoom(-700))
  await advance(p,36)
  const before=await data()
  await deliver()
  await advance(p,65)
  await choose('Leave')
  await advance(p,60)
  pendingOrder(await data(),before,gift)
  if(gift){
    await ask()
    assert.match(await panel(),/skipped lunch/)
    await choose('See you around')
  }
  if(gift){
    await use(p,id+'/talk')
    const button=await p.getByRole('button',{name:'Offer '+label,exact:true}).elementHandle()
    await button.click()
    await advance(p,40)
    // A queued second click on the detached offer must not restart the reach.
    await button.evaluate(b=>b.click())
    await advance(p,48)
  }else{
    await deliver()
    await advance(p,88)
  }
  const hand=await p.evaluate(()=>walk.life.hands.held.uuid)
  let contact=false
  for(let frame=89;frame<=98;frame++){
    await advance(p,1)
    const [d,held,received]=await p.evaluate(id=>[walk.city.state.data,walk.life.hands.held?.uuid,
      walk.city.meals.get(id)?.hands.held?.uuid],id)
    if(d.item){
      assert.equal(contact,false)
      pendingOrder(d,before,gift,true)
      assert.equal(held,hand)
      assert.equal(received,undefined)
    }else{
      contact=true
      assert.equal(held,undefined)
      assert.equal(received,hand)
      assert.equal(d.cash,gift?45-cost:53)
      assert.equal(d.jobs,gift?0:1)
      assert.equal(d.people[id].trust,1)
      assert.equal(d.people[id].lunchReceived,type)
    }
  }
  assert.ok(contact)
  await screens(p,type+(gift?'-gift':'-received'))
  for(const phase of ['now','finished','reload']){
    if(phase==='finished'){
      for(let i=0;i<10&&await p.evaluate(id=>walk.city.meals.has(id),id);i++)await advance(p,240)
      assert.equal(await p.evaluate(id=>walk.city.meals.has(id),id),false)
    }
    if(phase==='reload'){
      await p.reload()
      await p.waitForSelector('body.ready',{timeout:45000})
      await meet()
    }
    if(phase==='finished')await p.evaluate(()=>walk.go(246.57,-244.37,-1.15,.19))
    await ask()
    await advance(p,12)
    await screens(p,type+(gift?'-gift-':'-')+phase)
    assert.match(await panel(),new RegExp('Thanks for bringing the '+label),phase+' '+await panel())
    assert.doesNotMatch(await panel(),/skipped lunch|pick something up|bring it back/)
    const d=await data()
    assert.equal(d.work,undefined)
    assert.equal(d.item,undefined)
    assert.equal(d.jobs,gift?0:1)
    assert.equal(d.cash,gift?45-cost:53)
    assert.deepEqual(d.history,[gift?'Shared food with Morgan H.':'Paid by Morgan H.  +$'+(cost+8),...before.history])
    await choose('See you around')
  }
  await p.keyboard.press('p')
  await choose('Find work')
  await choose('Food delivery')
  assert.notEqual((await data()).work.customer.id,id)
  console.log(type+(gift?' shared':' reimbursed')+' once, remembered through reload')
}

async function cityLife(p){
  const choose=text=>p.locator('#phonePanel button').filter({hasText:text}).first().click()
  const start=await p.evaluate(async()=>{
    const w=walk
    w.freeze()
    await w.go(57.8,58.1,1.438)
    return w.city.state.data.cash
  })
  const [sender,receiver]=await p.evaluate(()=>walk.city.stops.slice(0,2).map(s=>s.id+'/talk'))
  await p.keyboard.press('p')
  await choose('Find work')
  await choose('Food delivery')
  await choose('Track job')
  await approachCounter(p,'coffee')
  await use(p,'coffee/serve')
  await advance(p,53)
  assert.equal(await p.evaluate(()=>walk.city.state.data.cash),start-3)
  await screens(p,'purchase')
  await p.evaluate(async()=>{
    const w=walk,q=w.city.state.data.work.customer
    await w.go(q.x+.9,q.z+1.2,.6435,.19)
  })
  await use(p,sender)
  await screens(p,'delivery')
  await choose('Deliver order')
  await advance(p,115)
  assert.match(await p.locator('#routeHint').textContent(),/closer/)
  await p.keyboard.down('w')
  await advance(p,26)
  await p.keyboard.up('w')
  await advance(p,26)
  await p.evaluate(()=>walk.chase.zoom(-800))
  await advance(p,38)
  await use(p,sender)
  await choose('Deliver order')
  await advance(p,65)
  await screens(p,'offer')
  await choose('Leave')
  await advance(p,60)
  assert.deepEqual(await p.evaluate(()=>[walk.city.state.data.cash,walk.city.state.data.item?.type,walk.city.meals.size]),[start-3,'coffee',0])
  await use(p,sender)
  await choose('Deliver order')
  // Check every tick across receipt, including the exact first paid frame.
  let paid=false
  for(let frame=1;frame<=145;frame++){
    const result=await p.evaluate(()=>{
      const w=walk,c=w.city,id=c.stops[0].id,r=w.crowd.selected.find(n=>n.id===id).actor.person
      const before=w.life.hands.held||c.meals.get(id)?.hands.held
      const pos=object=>object.getWorldPosition(r.group.position.clone())
      const last=pos(before)
      w.update(1/60)
      const received=c.meals.get(id)?.hands.held,held=w.life.hands.held
      const cup=received||held
      return {cash:c.state.data.cash,received:!!received,continuous:cup===before&&cup.visible&&
        !!held!==!!received&&pos(cup).distanceTo(last)<.055&&cup.parent===(received?r:w.avatar).group,
        distances:[w.avatar,r].map(a=>pos(a.bones.HandR).distanceTo(pos(cup)))}
    })
    assert.ok(result.continuous,'Cup lost on frame '+frame)
    assert.equal(result.cash,result.received?start+8:start-3)
    if(frame===90)assert.ok(!result.received&&result.distances.every(d=>d<.145))
    if(result.received&&!paid){
      assert.ok(frame>90&&result.distances.every(d=>d<.145))
      paid=true
      await p.evaluate(()=>walk.render())
      await screens(p,'receipt')
    }
    if(frame===86||frame===118){
      await p.evaluate(()=>walk.render())
      await screens(p,'transfer'+frame)
    }
  }
  assert.ok(paid)
  await advance(p,30)
  assert.deepEqual(await p.evaluate(()=>[walk.city.state.data.cash,walk.city.state.data.item,walk.city.meals.size]),[start+8,undefined,1])
  await screens(p,'customer')
  await p.evaluate(()=>walk.chase.zoom(540))
  await advance(p,1500)
  assert.equal(await p.evaluate(()=>walk.city.meals.size),0)
  // Approach the same SUV on the driver's side. Steering input before
  // the door shuts interrupts the entry animation.
  await p.evaluate(()=>walk.go(256.082644,-245.459845,-1.08042,.3))
  await use(p,'/enter')
  await choose('Get keys')
  assert.ok(await p.evaluate(()=>walk.city.passage.active))
  for(let i=0;i<18&&await p.evaluate(()=>walk.city.passage.active);i++)await advance(p,10)
  assert.ok(await p.evaluate(()=>!walk.city.passage.active&&!!walk.city.drive.car))
  await p.keyboard.down('s')
  await advance(p,84)
  await p.keyboard.up('s')
  assert.ok(await p.evaluate(()=>walk.city.drive.distance>1&&walk.city.drive.speed<-.55))
  await screens(p,'reverse')
  await use(p,'/brake')
  await advance(p,48)
  for(let i=0;i<12&&await p.evaluate(()=>walk.city.drive.brakeBeforeExit);i++)await advance(p,4)
  await use(p,'/exit')
  await advance(p,35)
  assert.ok(await p.evaluate(()=>{
    const {passage,drive}=walk.city
    return passage.active&&passage.door?.fraction>0&&passage.door.car===drive.car
  }))
  await screens(p,'leaving-car')
  await advance(p,49)
  assert.deepEqual(await p.evaluate(()=>[!!walk.city.drive.car,walk.info().blocked,walk.city.state.data.cash]),[false,false,start-4])
  console.log('Courier job, receipt, handoff, car access, reverse, brake and park passed')
  await p.evaluate(()=>walk.go(46.24,44.16,.644,.19))
  await use(p,sender)
  // The HUD retains its last primary label while dialogue makes it inert.
  assert.equal(await p.locator('#phonePanel').getByText('Punch',{exact:true}).count(),0)
  assert.equal(await p.getByRole('button',{name:/\bPunch\b/}).count(),0)
  assert.equal(await p.locator('#hud[inert]').count(),1)
  await choose('What are you up to?')
  await screens(p,'conversation')
  await choose('I’m heading that way')
  await choose('I can’t promise that')
  assert.equal(await p.evaluate(()=>walk.city.state.data.work),undefined)
  await use(p,sender)
  await choose('What are you up to?')
  await choose('I’m heading that way')
  await choose('I’ll pass it on')
  const data=()=>p.evaluate(()=>walk.city.state.data)
  const job=(await data()).work
  assert.equal(job.collected,false)
  await p.keyboard.press('p')
  await choose('Current job')
  assert.ok(!(await p.locator('#phonePanel').innerText()).includes('H..'))
  await choose('Track job')
  await use(p,sender)
  await choose('Collect message')
  assert.equal((await data()).work.collected,true)
  const balance=(await data()).cash
  await p.evaluate(()=>walk.go(245.85,-244.05,-1.15,.16))
  await advance(p,4)
  await screens(p,'approach')
  await use(p,receiver)
  await p.evaluate(()=>walk.p.heading+=Math.PI)
  await choose('Pass on message')
  await advance(p,120)
  assert.equal((await data()).cash,balance)
  await p.evaluate(()=>{walk.chase.zoom(-550);return walk.go(245.85,-244.05,-.51,.24)})
  await use(p,receiver)
  await choose('Pass on message')
  await advance(p,38)
  assert.equal((await data()).cash,balance)
  await screens(p,'ack')
  await choose('Leave')
  await advance(p,120)
  assert.equal((await data()).cash,balance)
  await use(p,receiver)
  await choose('Pass on message')
  await advance(p,44)
  assert.match(await p.locator('#phonePanel').innerText(),/Arts Quad/)
  await advance(p,70)
  assert.equal((await data()).cash,balance+8)
  assert.equal((await data()).work,undefined)
  await screens(p,'paid')
  await use(p,receiver)
  assert.equal(await p.getByText('Pass on message',{exact:true}).count(),0)
  await choose('Leave')
  await p.evaluate(()=>{walk.chase.zoom(1000);return walk.go(248.78,-245.02,1.92,.44)})
  await advance(p,4)
  await screens(p,'plaza-reverse')
  await p.reload()
  await p.waitForSelector('body.ready',{timeout:45000})
  await p.evaluate(()=>{walk.freeze();return walk.go(46.24,44.16,.644,.19)})
  await use(p,sender)
  await choose('What are you up to?')
  assert.match(await p.locator('#phonePanel').innerText(),/Thanks for passing/)
  assert.equal((await data()).cash,balance+8)
  await choose('See you around')
  console.log('Message declined, accepted, collected, interrupted, acknowledged and paid once')
  await p.evaluate(()=>walk.go(46.57-Math.sin(2.2)*.83,42.16-Math.cos(2.2)*.83,2.2+Math.PI,.22))
  await p.waitForFunction(()=>walk.city.satchels.model!==undefined)
  const click=()=>p.mouse.click(600,360)
  // A straight punch can first connect 50 ms into the swing. Sample
  // each frame until the hit and require the reaction on that frame.
  const first=samples(0,extension[0],extension[0])[0]
  assert.equal(first,50)
  const strikes=await p.evaluateHandle(()=>{
    const events=[]
    const stop=walk.city.melee.subscribe(e=>events.push(e))
    return {events,stop}
  })
  await click()
  const result=await strikes.evaluate(({events,stop})=>{
    const active=walk.crowd.encounters.active
    const before=[active.size]
    try{
      for(let i=1;i<=9;i++){
        walk.update(1/60)
        const hit=events.find(e=>e.event==='contact')
        if(hit)return {before,frame:i,target:hit.target,mode:active.get(hit.target)?.mode,
          delay:hit.time-events.find(e=>e.event==='swing').time}
        before.push(active.size)
      }
    }finally{stop()}
  })
  await strikes.dispose()
  assert.ok(result&&result.delay>=first&&result.frame>=3)
  assert.equal(result.target,100064)
  assert.ok(result.before.every(n=>n===0))
  assert.equal(result.mode,'fight')
  await advance(p,30-result.frame)
  assert.equal(await p.evaluate(()=>walk.crowd.encounters.active.get(100064)?.mode),'fight')
  await screens(p,'reaction')
  await finishCombination(p,click,n=>advance(p,n))
  assert.equal(await p.evaluate(()=>walk.crowd.encounters.active.get(100064)?.mode),'run')
  assert.ok(await p.evaluate(()=>walk.city.impact?walk.crowd.encounters.bags.has(100064):!walk.city.bag()))
  await pursue(p,await p.evaluate(()=>!!walk.city.impact),n=>advance(p,n))
  await click()
  await advance(p,30)
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  await advance(p,25)
  await approachBag(p,n=>advance(p,n))
  assert.ok(await p.evaluate(()=>walk.crowd.encounters.carrying===undefined&&walk.city.bag()?.id===100064))
  await screens(p,'loose-bag')
  await p.keyboard.press('e')
  await advance(p,12)
  assert.equal(await p.evaluate(()=>walk.crowd.encounters.carrying),undefined)
  await advance(p,60)
  assert.equal(await p.evaluate(()=>walk.crowd.encounters.carrying),100064)
  await p.keyboard.press('t')
  assert.equal(await p.evaluate(()=>walk.crowd.encounters.carrying),undefined)
  console.log('Conversation, refusal, acceptance, contact, pursuit and separate pickup passed')
}
async function desktop(p){
  await p.evaluate(()=>walk.freeze())
  const init=await advance(p,1)
  assert.ok(!init.blocked&&!init.wet&&init.triangles>40000)
  await screens(p,'start')
  await p.click('#audio')
  await p.evaluate(()=>walk.sound.engine.ready)
  const ctx=await p.evaluate(()=>{
    const e=walk.sound.engine
    const analyser=e.ctx.createAnalyser()
    analyser.fftSize=4096
    e.output.connect(analyser)
    walk.analyser=analyser
    return [e.ctx.state,e.steps.duration,e.layers.size,[...e.layers.values()].every(l=>l.started)]
  })
  assert.equal(ctx[0],'running');assert.ok(ctx[1]>5.94&&ctx[2]===4&&ctx[3])
  await p.keyboard.down('w')
  // The walk accelerates to 1.4 m/s over .30 s. Check the second footfall
  // on time, then the full 1.47 m travelled in 1.20 s, including acceleration.
  await advance(p,62)
  assert.ok(await p.evaluate(()=>walk.sound.engine.footsteps>=2))
  const forward=await advance(p,10)
  assert.ok(Math.abs(Math.hypot(forward.x-init.x,forward.z-init.z)-1.47)<.01)
  await p.waitForFunction(()=>{
    const data=new Float32Array(4096);walk.analyser.getFloatTimeDomainData(data)
    return data.some(q=>Math.abs(q)>.00056)
  })
  await p.keyboard.down('Shift')
  await advance(p,21)
  assert.ok(await p.evaluate(()=>walk.p.running>.6))
  await p.keyboard.up('w');await p.keyboard.up('Shift')
  await p.keyboard.press('Space')
  await advance(p,20)
  assert.ok(await p.evaluate(()=>!walk.p.grounded&&walk.p.vy>-.24))
  await advance(p,56)
  assert.ok(await p.evaluate(()=>walk.p.grounded))
  const a=await p.evaluate(()=>walk.chase.distance)
  await p.waitForFunction(()=>document.pointerLockElement===document.querySelector('#scene'))
  assert.ok(await p.locator('#crosshair').isVisible())
  await p.mouse.move(560,341)
  const startLook=await p.evaluate(()=>walk.chase.yaw)
  await p.mouse.move(765,302,{steps:6})
  const camera=await advance(p,12)
  assert.ok(Math.abs(camera.yaw-startLook)>.55)
  await p.mouse.wheel(0,-90)
  await p.waitForFunction(a=>walk.chase.distance<a,a)
  await p.keyboard.press('m')
  await p.waitForSelector('body.paused')
  await p.waitForFunction(()=>!document.pointerLockElement)
  assert.ok(!await p.locator('#crosshair').isVisible())
  await p.waitForFunction(()=>walk.sound.engine.ctx.state==='suspended')
  await screens(p,'chart')
  await p.keyboard.press('Escape')
  await p.waitForFunction(()=>walk.sound.engine.ctx.state==='running')
  await p.click('#audio')
  await p.waitForFunction(()=>walk.sound.engine.ctx.state==='suspended')
  assert.equal(await p.locator('#audio').getAttribute('aria-pressed'),'false')
  assert.ok(await p.evaluate(()=>document.activeElement.id==='scene'))
  console.log('Keyboard movement, sprint, jump, orbit, zoom and audio passed')
  await p.click('#map')
  const map=await p.locator('#full').boundingBox()
  await p.mouse.click(map.x+5,map.y+5)
  await marked(p,false)
  await p.click('#clearPin')
  assert.ok(await p.isVisible('#conditions'))
  await p.mouse.click(map.x+map.width*.73,map.y+map.height*.63)
  await marked(p)
  assert.ok(await p.isVisible('#pin'))
  await screens(p,'travel-pin')
  // Hold a remote tile past the normal top pause. No descent or opaque
  // cover is allowed until the destination is ready.
  await p.evaluate(()=>{
    const terrain=walk.terrain,load=terrain.loadStart
    terrain.loadStart=async function(...args){
      terrain.loadStart=load
      await new Promise(resolve=>window.releaseTile=resolve)
      return load.apply(this,args)
    }
  })
  await p.click('#depart')
  await p.waitForSelector('body.flying')
  await p.waitForFunction(()=>window.releaseTile&&walk.chase.camera.position.y>350&&Math.abs(walk.chase.camera.position.x-774)<20)
  await p.waitForTimeout(1150)
  assert.ok(await p.evaluate(()=>document.body.classList.contains('flying')&&
    walk.chase.camera.position.y>350&&+document.body.style.getPropertyValue('--mist')<=.5))
  await screens(p,'travel-flight')
  await p.evaluate(()=>releaseTile())
  await p.waitForSelector('#overlay',{state:'hidden',timeout:45000})
  const landed=await advance(p,3)
  assert.ok(!landed.wet&&!landed.blocked&&Math.hypot(landed.x-774,landed.z-414)<20)
  await p.emulateMedia({reducedMotion:'reduce'})
  const original=p.viewportSize()
  await p.setViewportSize({width:1376,height:872})
  await p.click('#map')
  // Six wet samples across Silver Lake should read as water even where
  // the park lawn polygon also covers the shoreline.
  assert.ok(await p.evaluate(()=>{
    const c=document.querySelector('#full'),g=c.getContext('2d')
    const row=g.getImageData(0,Math.round((.5+(456-30.51)/2949)*c.height),c.width,1).data
    return [975,1000,1025,1050,1075,1100].every(x=>{
      const u=.5+(x-95.76)/2949
      const [r,green,b]=row.subarray(Math.round(u*c.width)*4)
      return walk.phys.wet(x,456)&&b>green&&green>r
    })
  }),'Silver Lake hidden under park lawn')
  await p.mouse.click(1054,533)
  await marked(p)
  assert.match(await p.textContent('#pinMeta'),/10 m from pin/)
  const pin=await p.locator('#pin').boundingBox(),seven=await p.locator('#chart [data-place="6"]').boundingBox()
  assert.ok(pin.y>seven.y+seven.height)
  // A new obstruction after marking must leave the player at the origin.
  await p.evaluate(()=>{
    const {phys}=walk
    phys.blocked=function(x,y,z,...args){
      return Math.hypot(x-892.832,z-404.891)<.5||Object.getPrototypeOf(this).blocked.call(this,x,y,z,...args)
    }
  })
  await p.click('#depart')
  await p.waitForSelector('#depart',{state:'hidden'})
  assert.equal(await p.textContent('#pinName'),'Landing no longer clear')
  await checkTravelLayout(p)
  assert.ok(!await p.isVisible('#conditions'))
  assert.equal(await p.evaluate(()=>walk.p.x),landed.x)
  await p.evaluate(()=>{delete walk.phys.blocked})
  await p.mouse.click(1054,533)
  await p.click('#depart')
  await p.waitForSelector('#overlay',{state:'hidden'})
  const trail=await advance(p,3)
  assert.ok(!trail.wet&&!trail.blocked&&Math.hypot(trail.x-892.832,trail.z-404.891)<.1)
  await p.setViewportSize(original)
  const destinations=await p.locator('nav button').count()
  for(let i=0;i<destinations;i++){
    await p.click(i%2?'#pause':'#map')
    if(i%3===0)await p.keyboard.press('Digit'+((i+1)%10))
    else await p.locator((i%3===1?'nav':'#chart')+' [data-place="'+i+'"]').click()
    await p.waitForSelector('#overlay',{state:'hidden'})
    const info=await advance(p,3)
    assert.ok(!info.wet&&!info.blocked,'Invalid spawn '+i)
    assert.ok(info.triangles>20000)
    if(capture){
      await p.waitForTimeout(230);await advance(p,9)
      await screens(p,'place-'+(i+1))
    }
  }
  console.log('All map destinations passed')
  for(let key of ['Lazeez Shawarma','Phở Anh Vũ','Williams Fresh Cafe','Waterloo Walk-in Clinic','D Spot Dessert Cafe','SLC','PAC','DC','PSE','LIB']){
    const shop=await pullFrontDoor(p,key)
    await p.keyboard.down('w')
    // Cross the threshold, then step back out before the closer shuts.
    const enter=await advance(p,shop?94:key==='LIB'?74:82)
    await p.keyboard.up('w')
    const active=await p.evaluate(()=>walk.rooms.active?.l.b)
    assert.ok(active&&(active.ref===key||active.shop===key),'Cannot enter '+key)
    assert.ok(!enter.blocked&&enter.arm>.2,'Blocked inside '+key)
    await p.evaluate(()=>walk.rooms.active.ready)
    await advance(p,15)
    if(key==='Lazeez Shawarma')await screens(p,'lazeez')
    await p.keyboard.down('s');const exit=await advance(p,95);await p.keyboard.up('s')
    const outside=await advance(p,15)
    assert.ok(!exit.inside&&!exit.blocked&&!outside.inside&&!outside.blocked,'Cannot exit '+key)
  }
  console.log('Entrances and exits passed')
  await p.evaluate(async()=>{
    const r=walk.rooms.load(walk.plan.engineering,1)
    const [x,z]=r.world(-17.796,31.154)
    await walk.go(x,z,r.yaw-Math.PI/2,.072)
    await walk.rooms.active.ready
  })
  await p.keyboard.down('w')
  await p.keyboard.down('Shift')
  await advance(p,70)
  await screens(p,'red-stairs')
  await advance(p,79)
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  await advance(p,18)
  assert.deepEqual(await p.evaluate(()=>[walk.rooms.active.level,walk.rooms.active.l.b.ref]),[2,'PSE'])
  await p.evaluate(async()=>{
    const track=walk.plan.paths.find(t=>t.line.name==='E6 Bridge')
    const [b,a]=track.ends
    const yaw=Math.atan2(a.x-b.x,a.z-b.z)
    await walk.go(a.x+Math.sin(yaw)*1.741,a.z+Math.cos(yaw)*1.741,yaw,.13)
    const room=walk.rooms.load(a.owner,a.level)
    walk.rooms.enter(room);walk.update(0,true)
    await room.ready
  })
  await p.keyboard.down('w')
  await p.keyboard.down('Shift')
  await advance(p,179)
  await p.evaluate(async()=>{await Promise.all(Array.from(walk.rooms.live.values(),r=>r.ready));walk.render()})
  assert.equal(await p.evaluate(()=>walk.phys.passage?.line.name),'E6 Bridge')
  await screens(p,'skyway')
  // Follow the passage until the player has crossed into E6.
  for(let n=0;n<50&&await p.evaluate(()=>!!walk.phys.passage);n++)await advance(p,10)
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  await advance(p,20)
  assert.deepEqual(await p.evaluate(()=>[walk.rooms.active.level,walk.rooms.active.l.b.ref]),[3,'E6'])
  console.log('Stair and bridge crossings passed')
  await p.evaluate(async()=>{
    const l=walk.plan.layouts.find(l=>l.b.ref==='LIB')
    const {x,z,angle}=walk.rooms.load(l).lift
    await walk.go(x,z,angle,.35)
    await walk.rooms.active.ready
  })
  await p.keyboard.press('BracketLeft')
  await approachLift(p)
  const callLift=async keyboard=>{
    if(keyboard)await p.keyboard.press('e')
    else await p.click('#act')
    await p.evaluate(()=>{
      for(let i=0;i<66&&!walk.lift.visible;i++)walk.update(1/60)
      walk.render()
    })
    await p.waitForSelector('#lift')
  }
  await callLift(true)
  await screens(p,'elevator')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#lift',{state:'hidden'})
  // The replay owns the clock. Let the next frame offer the call button
  // again after the floor picker releases keyboard focus.
  await advance(p,1)
  for(const stop of [1,2,3,6,7,8,9,10,2]){
    await callLift(false)
    if(stop===10)await p.keyboard.press('0')
    else await p.locator('[data-stop="'+stop+'"]').click()
    await p.waitForSelector('#lift',{state:'hidden'})
    const level=await p.evaluate(async()=>{await walk.rooms.active.ready;return walk.rooms.active?.level})
    assert.equal(level,stop)
    const q=await advance(p,6)
    assert.ok(!q.blocked&&q.inside,'Bad elevator stop '+stop)
    if(stop===10)await screens(p,'stacks')
    await approachLift(p)
  }
  await callLift(false)
  await p.keyboard.press('Escape')
  await p.waitForSelector('#lift',{state:'hidden'})
  console.log('All Dana Porter elevator stops passed')
  await p.evaluate(async()=>{
    const t=walk.transit.trains[0]
    // Reach the platform during the first southbound call in the
    // live timetable. The game clock advances normally for the ride.
    const clock=walk.clockQA.live(),now=clock.now()
    const untilMs=clock.nextOccurrence(now.date,8*60,now.instant+11000)-11000
    const result=clock.skip({owner:'gameplay',id:'ride',untilMs,reason:'wait'})
    if(result.status!=='complete'||!t.run.active||t.state.at!==0||t.state.open!==1)
      throw Error('Morning ION unavailable at University of Waterloo')
    walk.update(0,true)
    const q=t.poses[3]
    await walk.go(q.x-2.039*Math.sin(q.a),q.z-2.039*Math.cos(q.a),q.a-Math.PI,.113)
  })
  await screens(p,'boarding')
  await p.keyboard.down('w')
  await advance(p,64)
  await p.keyboard.up('w')
  await advance(p,27)
  assert.ok(await p.evaluate(()=>walk.phys.riding))
  const ride=ticks=>p.evaluate(frozenSteps,{ticks,ride:true})
  await p.evaluate(()=>walk.chase.place(walk.transit.trains[0].poses[3].a+Math.PI/2,.047))
  await ride(300)
  await screens(p,'carriage')
  let arrived=false
  for(let run=0;run<12&&(run<6||!arrived);run++)arrived=await ride(271)
  assert(arrived,'The ION never opened its doors at Laurier')
  await p.evaluate(async()=>{
    const t=walk.transit.trains[0]
    await walk.terrain.loadStart(walk.p.x,walk.p.z)
    walk.chase.place(t.poses[3].a,.093)
    walk.update(0,true);walk.render()
  })
  assert.equal(await p.evaluate(()=>walk.transit.trains[0].state.open),1)
  assert.equal(await p.evaluate(()=>walk.transit.trains[0].state.at),1)
  assert.match(await p.locator('h1').textContent(),/Laurier/i)
  await screens(p,'arrival')
  await p.keyboard.down('w')
  await advance(p,68)
  await p.keyboard.up('w')
  await advance(p,24)
  assert.equal(await p.evaluate(()=>walk.phys.riding),false)
  assert.match(await p.locator('h1').textContent(),/Conestoga.*6119/i)
  assert.ok(!(await p.evaluate(()=>walk.info())).blocked)
  console.log('Boarding, travel on the ION and exit at Laurier passed')
  await p.evaluate(()=>document.exitPointerLock())
  await p.waitForFunction(()=>!document.pointerLockElement)
  await p.click('#audio')
  await p.evaluate(async()=>{
    const w=walk,l=w.plan.layouts.find(l=>l.b.ref==='HLTH')
    // The train leaves this floor plan outside the resident neighbourhood.
    await w.go(...l.origin,l.yaw,.13)
    const room=w.rooms.load(l,1)
    const [x,z]=room.world(30.4,51.7)
    await w.go(x,z,room.yaw+3.67,.4)
    await w.rooms.active.ready
    w.chase.distance=3.33
    w.update(0,true);w.render()
  })
  assert.match(await p.locator('#act').textContent(),/piano/i)
  await p.keyboard.press('e')
  await p.evaluate(()=>walk.chase.yaw=walk.p.heading-.527)
  await advance(p,38)
  assert.equal(await p.evaluate(()=>walk.life.motion),'piano')
  await screens(p,'piano')
  await advance(p,150)
  assert.match(await p.locator('#act').textContent(),/stand up/i)
  await p.click('#act')
  assert.equal((await advance(p,22)).blocked,false)
  await approachCounter(p,'coffee')
  assert.match(await p.locator('#act').textContent(),/coffee/i)
  await p.keyboard.press('e')
  await advance(p,53)
  await p.evaluate(()=>{walk.chase.yaw=walk.p.heading+1.54;walk.chase.distance=2.7})
  assert.equal(await p.evaluate(()=>walk.life.product),'coffee')
  await p.click('#act')
  await advance(p,45)
  assert.equal(await p.evaluate(()=>walk.life.motion),'eat')
  await screens(p,'coffee')
  await p.evaluate(async()=>{
    walk.chase.distance=4.85
    await walk.go(720.748,448.691,2.097,.12)
    await walk.streaming.drain()
  })
  await advance(p,3)
  assert.match(await p.locator('#act').textContent(),/free throw/i)
  assert.ok(!await p.evaluate(()=>walk.life.product||walk.life.seat))
  await p.keyboard.press('e')
  await advance(p,15)
  assert.equal(await p.evaluate(()=>walk.life.motion),'throw')
  await screens(p,'park-shot')
  console.log('Sitting, piano, café service, carry animation, travel cleanup and basketball passed')
}
async function tableTennis(p,touch=false,room=false){
  const press=()=>touch?p.tap('#act'):p.keyboard.press('e')
  if(touch)await p.setViewportSize({width:390,height:844})
  await p.evaluate(async({room,touch})=>{
    const w=walk
    w.freeze()
    let a=w.site,r
    if(room){
      const l=w.plan.layouts.find(l=>l.b.ref==='MKV')
      await w.go(...l.origin,l.yaw,.21)
      r=w.rooms.load(l)
      w.rooms.enter(r);await r.ready;a=r.activity
    }
    const games=[...new Set([...a.points.cells.values()].flat())].filter(q=>q.volley)
    const q=touch?games.at(-1):games[0]
    const yaw=q.yaw+Math.PI
    // Look down at the serve from the close zoom used in the lecture hall.
    if(!room)await w.go(q.x,q.z,yaw,.9)
    else{
      w.p.teleport(q.x,q.y,q.z,yaw);w.chase.place(yaw,.24);w.update(0,true);w.render()
    }
  },{touch,room})
  await advance(p,5)
  assert.match(await p.locator('#act').textContent(),/Serve/i)
  await press();await advance(p,15)
  const impact=await p.evaluate(()=>{
    const w=walk,held=w.life.hands.held
    const ball=(w.rooms.active?.group??w.site.group).children.find(q=>q.name==='Table tennis ball'&&q.visible)
    const pos=ball.getWorldPosition(ball.position.clone())
    const centre=held.localToWorld(pos.clone().set(-.17,0,0))
    return centre.distanceTo(pos)
  })
  assert.ok(impact<.092,'Missed paddle by '+impact)
  await advance(p,64)
  assert.match(await p.locator('#act').textContent(),/Return ball/i)
  await screens(p,touch?'phone-rally':room?'indoor-rally':'rally')
  await press();await advance(p,89)
  assert.match(await p.locator('#act').textContent(),/Return.*1/i)
  await press();await advance(p,91)
  assert.match(await p.locator('#act').textContent(),/Return.*2/i)
  await advance(p,80)
  assert.match(await p.locator('#act').textContent(),/Serve.*2/i)
  assert.ok(!await p.evaluate(()=>walk.life.motion))
  console.log((touch?'Touch':room?'Indoor':'Outdoor')+' table tennis rally, contact and reset passed')
}
async function library(p,touch=false){
  await p.evaluate(async()=>{
    const w=walk,l=w.plan.layouts.find(l=>l.b.ref==='LIB')
    w.freeze()
    await w.go(...l.origin,l.yaw,.13)
    const r=w.rooms.load(l,7)
    w.rooms.enter(r);await r.ready
    const [x,z]=r.world(9.236,-12.083)
    w.p.teleport(x,r.y,z,r.yaw-2.309)
    w.chase.place(r.yaw-2.309,.136)
    w.update(0,true);w.render()
  })
  const press=()=>touch?p.tap('#act'):p.keyboard.press('e')
  assert.match(await p.locator('#act').textContent(),/take a book/i)
  await press();await advance(p,52)
  for(let i=0;i<3;i++){
    const [spread,centred,distance]=await p.evaluate(()=>{
      const {group}=walk.life.volume,{camera}=walk.chase
      const v=group.getWorldPosition(group.position.clone())
      const distance=v.distanceTo(camera.position)
      v.project(camera)
      return [walk.life.reading.spread,group.visible&&Math.hypot(v.x,v.y)<.012&&Math.abs(v.z)<1,distance]
    })
    assert.equal(spread,i)
    assert.ok(centred,'Bound pages in view')
    assert.ok(Math.abs(distance-.425)<.005,'Pages stay at reading distance')
    assert.match(await p.locator('#act').textContent(),i===2?/close book/i:/turn page/i)
    if(i===0)await screens(p,touch?'phone-book':'book')
    await press();await advance(p,54)
  }
  assert.match(await p.locator('#act').textContent(),/return book/i)
  await press();await advance(p,4)
  assert.ok(await p.evaluate(()=>!walk.life.reading&&!walk.life.volume.group.visible))
  console.log('Interactive library and reading passed')
}
async function lectureHall(p,touch=false){
  await p.evaluate(async()=>{
    const w=walk,l=w.plan.layouts.find(l=>l.b.ref==='AL')
    w.freeze()
    await w.go(...l.origin,l.yaw,.13)
    const r=w.rooms.load(l,0)
    w.rooms.enter(r)
    await r.ready
    const [x,z]=r.world(-9.355,-18.49)
    w.p.teleport(x,r.y,z,r.yaw+.491)
    w.chase.place(r.yaw+.491,-.116)
    w.update(0,true)
    const control=r.activity.points.at(x,z).find(q=>q.label==='Start presentation')
    w.chase.camera.lookAt(control.x,control.y+.922,control.z)
    w.controls.arbitration.present(w.chase.yaw,true);w.render()
  })
  assert.match(await p.locator('#act').textContent(),/start presentation/i)
  if(touch)await p.tap('#act')
  else await p.keyboard.press('e')
  await advance(p,32)
  if(!touch)await screens(p,'presenting')
  const spot=await p.evaluate(()=>{
    const w=walk,r=w.rooms.active
    const {bottom:a,top:b,rise}=r.stairs.find(q=>q.lower===0&&r.toRoom(q.bottom)[0]< -10&&r.toRoom(q.bottom)[1]< -10)
    const t=.35,yaw=Math.atan2(b[0]-a[0],b[1]-a[1])
    w.p.teleport(a[0]+t*(b[0]-a[0]),r.y+t*rise,a[1]+t*(b[1]-a[1]),yaw)
    w.chase.distance=2.7;w.chase.place(yaw,.156)
    w.update(0,true);w.render()
    const q=r.activity.points.at(w.p.x,w.p.z).find(q=>{
      const [x,z]=r.toRoom([q.x,q.z])
      return q.seat!==undefined&&Math.hypot(x+12.82,z+11.85)<.063
    })
    const cam=w.chase.camera
    const u=cam.position.clone().set(q.x,q.y+.616,q.z)
    if(matchMedia('(pointer:fine)').matches){cam.lookAt(u);cam.updateMatrixWorld()}
    u.project(cam)
    return {x:(u.x+1)*innerWidth/2,y:(1-u.y)*innerHeight/2,X:q.x,Y:q.y,Z:q.z,inside:w.rooms.active.level}
  })
  assert.equal(spot.inside,0)
  if(touch)await p.touchscreen.tap(spot.x,spot.y)
  else {
    const publish=()=>p.evaluate(()=>walk.controls.arbitration.present(walk.chase.yaw,true))
    await publish()
    // The first click after unlocking only recaptures the pointer.
    if(await p.evaluate(()=>walk.controls.pointerState()==='free')){
      await p.mouse.click(spot.x,spot.y)
      await p.waitForFunction(()=>walk.controls.pointerState()==='locked')
      assert.ok(await p.evaluate(()=>!walk.life.seat&&!walk.crowd.encounters.swing))
    }
    await p.mouse.click(spot.x,spot.y)
    // Melee timestamps are quantized to nanoseconds at the input edge.
    assert(await p.evaluate(()=>!walk.life.seat&&
      Math.round(walk.crowd.encounters.swing?.start*1e9)===Math.round(walk.p.elapsed*1e9)))
    await advance(p,64)
    await p.evaluate(({X,Y,Z})=>{
      const c=walk.chase.camera
      c.lookAt(X,Y+.616,Z);c.updateMatrixWorld()
    },spot)
    await publish()
    await p.keyboard.press('e')
  }
  await advance(p,64)
  assert.ok(await p.evaluate(({X,Z})=>walk.life.seat&&Math.hypot(walk.p.x-X,walk.p.z-Z)<.02,spot),'Select the tapped aisle seat')
  await screens(p,touch?'phone-view':'lecture')
  if(touch)await p.tap('#act')
  else await p.keyboard.press('e')
  assert.equal((await advance(p,23)).blocked,false)
  assert.ok(await p.evaluate(()=>!walk.life.seat))
  console.log((touch?'Touch':'Mouse')+' seating, projector and standing clearance passed')
}
// The map loads the marked part of the city before it places the pin or refuses.
async function marked(p,found=true){
  await p.waitForFunction(found=>{
    const shown=id=>!document.querySelector(id).hidden
    return shown('#pinTravel')&&shown('#pin')===found&&shown('#depart')===found
  },found)
  assert.equal(await p.isVisible('#depart'),found)
}

async function checkTravelLayout(p){
  const errors=await p.evaluate(()=>{
    const box=s=>document.querySelector(s).getBoundingClientRect()
    const errors=[]
    const button=box('#depart')
    if(button.height){
      // Include the bottom-left area that the attribution used to intercept.
      for(let y=button.top+2;y<button.bottom-1;y+=3)for(let x=button.left+2;x<button.right-1;x+=3){
        if(Math.hypot(Math.max(0,button.left+8-x,x-button.right+8),Math.max(0,button.top+8-y,y-button.bottom+8))>7)continue
        if(!document.elementFromPoint(x,y)?.closest('#depart'))return ['Travel covered at '+x+','+y]
      }
    }
    if(box('h1').bottom>box('#travel h2').top)errors.push('Title overlaps Fast travel')
    const credit=box('#credit')
    if(credit.bottom>innerHeight||!credit.height)errors.push('Missing map credit')
    for(const s of ['#pinTravel','#pinMeta','#pinName','#clearPin','#depart','#conditions']){
      const r=box(s)
      if(r.height&&(r.bottom>credit.top||r.left<0||r.right>innerWidth))errors.push(s+' outside map controls')
    }
    return errors
  })
  assert.deepEqual(errors,[],JSON.stringify(p.viewportSize())+' '+errors.join(', '))
}

async function mobile(p){
  async function checkMap(){
    const errors=await p.evaluate(()=>{
      const problems=[]
      const pins=Array.from(document.querySelectorAll('#chart button')).map(b=>b.getBoundingClientRect())
      for(const a of pins)for(const b of pins)if(a!==b&&Math.hypot(a.x-b.x,a.y-b.y)<a.width)problems.push('Overlapping destination pins')
      if(document.querySelector('#scale').offsetHeight>32)problems.push('Wrapped scale')
      if(document.querySelector('#resume kbd').offsetHeight>0)problems.push('Keyboard hint on phone')
      return problems
    })
    assert.deepEqual(errors,[])
  }
  assert.equal(await p.isVisible('#jump'),true)
  const initial=p.viewportSize()
  for(const height of [480,568]){
    await p.setViewportSize({width:320,height})
    assert.ok(await p.evaluate(()=>{
      const range=document.createRange()
      range.selectNodeContents(document.querySelector('.brand'))
      return range.getBoundingClientRect().right+4<=document.querySelector('#phone').getBoundingClientRect().left
    }),'Phone overlaps university name')
  }
  await p.setViewportSize(initial)
  // A resize moves the stick and releases its current pointer. Wait for
  // the restored control to be stable and able to receive the touch.
  await p.locator('#stick').tap({trial:true})
  const position=await p.locator('#stick').boundingBox()
  const x=position.x+position.width*.5,y=position.y+position.height*.5
  const c=await p.context().newCDPSession(p)
  const send=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
  const live=!!testLive
  const before=live?null:await p.evaluate(()=>walk.info())
  await send('touchStart',[{x,y,id:0}])
  await send('touchMove',[{x,y:y-47,id:0}])
  if(!live)await p.waitForFunction(()=>walk.p.speed>2)
  await send('touchStart',[{x,y:y-47,id:0},{x:265,y:388,id:1}])
  await send('touchMove',[{x,y:y-47,id:0},{x:337,y:432,id:1}])
  if(!live)await p.waitForFunction(q=>Math.abs(walk.chase.yaw-q.yaw)>.183,before)
  await send('touchEnd',[])
  if(!live)await p.waitForFunction(()=>walk.controls.stickX===0&&walk.controls.stickY===0)
  await p.tap('#jump')
  if(!live)await p.waitForFunction(()=>!walk.p.grounded)
  await p.tap('#map')
  await p.waitForSelector('body.paused')
  await checkMap()
  await screens(p,'phone-map')
  const r=await p.locator('#full').boundingBox()
  await p.touchscreen.tap(r.x+r.width*.31,r.y+r.height*.38)
  await marked(p)
  await screens(p,'phone-pin')
  await p.tap('#clearPin')
  assert.ok(!await p.isVisible('#pin'))
  const original=p.viewportSize()
  for(const [width,height] of [[879,800],[880,800],[881,800],[659,600],[660,600],[661,600],[320,480],[360,500],[384,512],[320,568],[380,630],[381,630],[375,667],[568,320],[667,375],[390,844],[844,390]]){
    await p.setViewportSize({width,height})
    await checkTravelLayout(p)
    const map=await p.locator('#full').boundingBox()
    // A small chart puts the SLC shortcut over the usual campus test point.
    if(map.width<230)await p.touchscreen.tap(map.x+map.width*.24,map.y+map.height*.56)
    else await p.touchscreen.tap(map.x+map.width*.31,map.y+map.height*.38)
    await marked(p)
    await checkTravelLayout(p)
    await p.touchscreen.tap(map.x+5,map.y+5)
    await marked(p,false)
    assert.ok(await p.isVisible('#clearPin'))
    await checkTravelLayout(p)
    await p.tap('#clearPin')
  }
  await plazaShortcut(p,original)
  await screens(p,'phone-walk')
  await p.setViewportSize({width:844,height:390})
  await p.tap('#pause')
  await p.waitForSelector('body.paused')
  await checkMap()
  await screens(p,'phone-wide-map')
  await p.tap('#resume')
  await p.waitForSelector('#overlay',{state:'hidden'})
  await screens(p,'phone-wide-walk')
  if(!live){await lectureHall(p,true);await library(p,true);await tableTennis(p,true)}
  console.log('Touch controls and map passed')
}
try{
  const url=testLive||await setup()
  browser=await chromium.launch({headless:true,channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
  const p=await open(url,1440,900)
  if(!testLive)await checkTerrainSamplers(p)
  await forecast(p,false,screens,!!testLive)
  if(!testLive){await desktop(p);await lectureHall(p);await library(p);await tableTennis(p);await tableTennis(p,false,true)}
  else{
    await p.click('#map')
    await p.click('nav [data-place="1"]')
    await p.waitForSelector('#overlay',{state:'hidden'})
    await p.waitForFunction(()=>document.querySelector('h1').textContent==='University Shops Plaza')
    await p.keyboard.down('w')
    await p.waitForTimeout(380)
    await p.keyboard.up('w')
    await screens(p,'tailnet-plaza')
    await p.keyboard.press('m')
    await p.keyboard.press('1')
    await p.waitForSelector('#overlay',{state:'hidden'})
    await p.waitForFunction(()=>document.querySelector('h1').textContent==='Arts Quad')
    await screens(p,'tailnet-quad')
    console.log('Tailnet loader, movement and travel passed')
  }
  // The remaining visits each start in a fresh browser context. Release
  // the desktop world and its GPU resources before opening the next one.
  await p.close()
  if(!testLive){
    for(const gift of [true,false])for(const type of ['bowl','coffee']){
      const customer=await open(url,1200,750)
      try{await lunchMemory(customer,type,gift)}finally{await customer.close()}
    }
    for(const [w,h,phone] of [[1120,700,false],[390,844,true]]){
      const side=await open(url,w,h,phone,'Clear')
      try{
        check(await leafView(side,{list:seats.slice(0,6),turn:{...sweep,step:.1}}))
        check(await leafView(side,{list:seats.filter(s=>s.name==='silver north')}))
        await solidView(side)
      }finally{await side.close()}
    }
    const fresh=await open(url,1200,750)
    try{await cityLife(fresh)}finally{await fresh.close()}
    if(process.env.DRIVER_MOTION==='1'){
      const {interruptions}=await import('./driver-interrupt-play.mjs')
      const {replay}=await import('./driver-return-play.mjs')
      for(const test of [interruptions,replay]){
        const side=await open(url,1200,760)
        try{await test(side,(name,data)=>{
          if(capture)writeFileSync(resolve(capture,name+'.jpg'),data)
        })}finally{await side.close()}
      }
    }
    if(process.env.SATCHEL_VIEW==='1'){
      const {returnView}=await import('./return-view.mjs')
      for(const [mode,w,h] of [['standard',1200,750],['large',1440,900],['portrait',390,844],
        ['angle',1200,750],['wall',1200,750],['cancel',1200,750],
        ['right30',1200,750],['right31',1200,750],['right32',1200,750],['left20',1200,750],['left32',1200,750],['closer',1280,720]]){
        const view=await open(url,w,h)
        try{await returnView(view,advance,screens,mode)}finally{await view.close()}
      }
    }
    const cases=[false,true]
    // Optional long replay, each transfer starts from a fresh free-roam world.
    if(process.env.SATCHEL_MOTION==='1'){
      for(const phase of ['pickup','return'])for(const key of ['s','Space','p','icon','t']){
        for(const frame of [33,34,36])cases.push({phase,key,frame})
      }
    }
    for(const interrupt of cases){
      const side=await open(url,1200,750)
      try{await contact(side,advance,screens,interrupt)}finally{await side.close()}
    }
  }
  const phone=await open(url,390,844,true)
  if(!testLive)await checkTerrainSamplers(phone,true)
  await forecast(phone,true,screens,!!testLive)
  await phone.tap('#phone')
  await phone.getByRole('button',{name:'Find work'}).tap()
  await phone.getByRole('button',{name:'Carry a message'}).tap()
  await screens(phone,'phone-job')
  await phone.getByRole('button',{name:'Track job'}).tap()
  await phone.tap('#phone')
  await phone.getByRole('button',{name:'Current job'}).tap()
  await phone.getByRole('button',{name:'Cancel job'}).tap()
  await phone.tap('#phonePanel>button')
  await mobile(phone)
  assert.deepEqual(failed,[])
}finally{
  try{await browser?.close()}finally{server?.kill()}
}
