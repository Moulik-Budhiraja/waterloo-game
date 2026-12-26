import assert from 'node:assert/strict'

// On a bound route the first strike leaves the bag behind when the
// resident flees. Walk back to its measured landing and aim with the keys.
export async function approachBag(page,step){
  const read=()=>page.evaluate(()=>{
    const {city,crowd,chase,p}=walk,b=crowd.encounters.bags.get(100064)
    if(!city.impact)return null
    if(!b||city.satchels.falling(b.id))throw Error('No settled satchel')
    const dx=p.x-b.x,dz=p.z-b.z,delta=Math.atan2(dx,dz)-chase.yaw
    // Approach the near strap from its end so the left palm can fit
    // the grip while the body stays clear of the bag.
    const side=b.angle+1.06
    const u=dx-.73*Math.sin(side),v=dz-.73*Math.cos(side)
    const steer=Math.atan2(u,v)-chase.yaw
    return {gap:Math.hypot(u,v),steer:Math.atan2(Math.sin(steer),Math.cos(steer)),
      distance:Math.hypot(dx,dz),turn:Math.atan2(Math.sin(delta),Math.cos(delta)),
      pitch:chase.pitch,prompt:document.querySelector('#act').innerText}
  })
  async function hold(k,n){
    if(n<=0)return
    await page.keyboard.down(k)
    try{await step(n)}finally{await page.keyboard.up(k)}
  }
  if(!await read())return
  await page.evaluate(()=>walk.chase.zoom(-800))
  for(let n=0;n<8;n++){
    const here=await read()
    if(process.env.SATCHEL_TRACE)console.log('bag approach',here)
    if(here.gap<.035)break
    await hold(here.steer>0?'ArrowLeft':'ArrowRight',Math.round(Math.abs(here.steer)/.036))
    // At 1.4 m/s, accelerating for .3 s then braking for .2 s covers
    // .35 m. A shorter approach needs only part of that ramp.
    const ticks=here.gap<.35?18*Math.sqrt(here.gap/.35):here.gap*60/1.4+3
    await hold('w',Math.round(ticks))
    await step(18)
  }
  const aim=await read()
  const turn=aim.turn+Math.asin((await page.evaluate(()=>walk.chase.shoulder))/.86)
  await hold(turn>0?'ArrowLeft':'ArrowRight',Math.round(Math.abs(turn)/.036))
  await hold('ArrowUp',Math.ceil((1.22-aim.pitch)*60/1.36))
  await step(16)
  const end=await read()
  if(process.env.SATCHEL_TRACE)console.log('bag aim',end)
  assert(end.distance<=.94)
  assert.match(end.prompt,/Pick up satchel/)
}
// Perception may leave a strike unwitnessed. Require the full fine for
// each reported incident and zero for an unwitnessed incident.
export async function assaultFees(page){
  const result=await page.evaluate(()=>walk.city.impact?{
    hits:walk.crowd.encounters.active.get(100064)?.hits,
    rows:walk.city.state.data.incidents.filter(i=>i.description==='Assault'&&i.victim===100064)
  }:null)
  if(!result)return 125
  const {rows,hits}=result
  assert(hits===4||hits===5)
  assert.equal(rows.length,hits)
  for(const row of rows)assert.equal(row.fine,row.witnesses.length?25:0)
  return rows.reduce((total,row)=>total+row.fine,0)
}
async function pickupFee(page,taken){
  const rows=await page.evaluate(()=>walk.city.state.data.incidents.filter(i=>i.description==='Bag taken'))
  assert.equal(rows.length,Number(taken))
  if(!taken)return 0
  const expected=rows[0].witnesses.length?18:0
  assert.equal(rows[0].fine,expected)
  return expected
}
export async function returnStart(page){
  // Restore the recorded approach to the owner for the refusal and both
  // wrist checks. Inventory, debt, injuries and time all stay live.
  await page.evaluate(async()=>{
    if(walk.city.impact)await walk.go(48.113210,41.034906,5.342,.22)
  })
}

// The nearby pair are both in range. Use normal look controls to select
// the actual owner before pressing E, including on the closer approach.
export async function aimOwner(page){
  const aimed=()=>page.evaluate(()=>!walk.city.impact||
    walk.controls.arbitration.service.current().interact?.key==='life/100064/talk')
  if(await aimed())return
  for(const [key,n] of [['ArrowRight',12],['ArrowLeft',24],['ArrowRight',12],['ArrowUp',18],['ArrowDown',36]]){
    await page.keyboard.down(key)
    try{
      const found=await page.evaluate(n=>{
        for(let i=0;i<n;i++){
          walk.update(1/60)
          if(walk.controls.arbitration.service.current().interact?.key==='life/100064/talk')return true
        }
        return false
      },n)
      if(found)return
    }finally{await page.keyboard.up(key)}
  }
  assert(await aimed(),'Aim at the owner to return the satchel')
}

function ready(p){
  return p.evaluate(()=>{
    for(let n=0;walk.city.melee?.active&&n<45;n++)walk.update(1/60)
    if(walk.city.melee?.active)throw Error('No return to guard')
  })
}
export async function finishCombination(p,click,step){
  for(let i=0;i<3;i++){await ready(p);await click();await step(30)}
  await ready(p)
}
export async function pursue(p,bound,step){
  // It takes .30 s to reach full speed. Close the gap before the last swing.
  await p.keyboard.down('Shift');await p.keyboard.down('w')
  if(bound){
    // Follow the actual escape bearing after the stagger. The hook has a
    // longer recovery, so the runner is no longer at the old frame-30 mark.
    for(let frame=0;frame<150;frame++){
      const {gap,turn}=await p.evaluate(()=>{
        const {p,chase,crowd}=walk,f=crowd.encounters.active.get(100064)
        const a=Math.atan2(p.x-f.x,p.z-f.z)-chase.yaw
        return {gap:Math.hypot(f.x-p.x,f.z-p.z),turn:Math.atan2(Math.sin(a),Math.cos(a))}
      })
      if(gap<.92&&Math.abs(turn)<.12)break
      const key=turn>0?'ArrowLeft':'ArrowRight'
      if(Math.abs(turn)>.018)await p.keyboard.down(key)
      await p.evaluate(()=>walk.update(1/60))
      if(Math.abs(turn)>.018)await p.keyboard.up(key)
    }
  }else await step(30)
}

// Free-roam replay. Only the inspection camera is moved outside gameplay.
export async function contact(p,advance,screens,interrupt=false){
  await p.evaluate(()=>walk.freeze())
  const go=(x,z,yaw)=>p.evaluate(a=>walk.go(...a,.22),[x,z,yaw])
  const click=()=>p.mouse.click(600,360)
  const step=n=>advance(p,n)
  const key=k=>p.keyboard.press(k)
  const sample=await p.evaluateHandle(()=>()=>{
    const {city,crowd,p,avatar}=walk,e=crowd.encounters,r=crowd.selected.find(r=>r.id===100064)
    const bags=city.satchels.pool.filter(b=>b.visible&&Math.hypot(b.position.x-p.x,b.position.z-p.z)<3)
    const v=avatar.group.position.clone()
    const wrist=a=>a.bones.HandL.getWorldPosition(v).toArray()
    return {owed:city.state.data.owed,mode:e.active.get(100064)?.mode,carry:e.carrying,loose:e.bags.has(100064),
      count:bags.length,xyz:bags[0]?.position.toArray(),grounded:p.grounded,
      returns:city.state.data.history.filter(h=>h.startsWith('Returned satchel')).length,
      hand:wrist(avatar),owner:r&&wrist(r.actor.person),pos:[p.x,p.z],heading:p.heading}
  })
  const state=()=>sample.evaluate(read=>read())
  const shot=async(name,wide=false)=>{
    await p.evaluate(([wide,name])=>{
      const {chase:{camera},p,render}=walk
      const x=(p.x+46.57)/2,z=(p.z+42.16)/2
      camera.position.set(x+(wide?-3.4:1.35),p.y+(wide?2.68:1.07),z+(wide?-4.68:1.86))
      camera.lookAt(x,p.y+.85,z)
      if(name.startsWith('return-')){
        camera.position.set(x+2.55,p.y+1.86,z+3.52)
        camera.lookAt(x,p.y+.94,z)
      }
      if(name==='reach'||name.startsWith('pickup')){
        camera.position.set(p.x-1.85,p.y+1.16,p.z-1.24)
        camera.lookAt(p.x-.25,p.y+.65,p.z-.21)
      }
      render()
    },[wide,name])
    await screens(p,name)
  }
  const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
  const trace=async(n,label)=>{
    const data=await sample.evaluate((read,n)=>{
      const out=[read()]
      for(let i=0;i<n;i++){
        walk.update(1/60)
        out.push(read())
      }
      walk.render()
      return out
    },n)
    if(process.env.SATCHEL_TRACE)console.log(JSON.stringify({label,data}))
    for(const q of data)assert.equal(q.count,1,label)
    const peaks=[]
    for(const part of ['xyz','hand','owner']){
      const peak=Math.max(...data.slice(1).map((q,i)=>dist(q[part],data[i][part])))
      peaks.push(peak)
      assert.ok(peak<.16,label+' '+part+' '+peak)
    }
    console.log(label,'peak metres per frame (bag, player wrist, owner wrist)',...peaks)
    for(const [i,q] of data.entries())if(i&&q.carry!==data[i-1].carry){
      assert.ok(dist(q.hand,q.xyz)<.46)
      if(label.startsWith('return'))assert.ok(dist(q.owner,q.xyz)<.46)
    }
    return data
  }
  await go(47.81,42.16,Math.PI/2)
  await p.waitForFunction(()=>!!walk.city.satchels.model)
  await click();await step(13);await shot('edge')
  await step(17)
  assert.equal((await state()).owed,0)
  assert.equal((await state()).mode,undefined)
  await go(45.899,42.648,5.342)
  const bound=await p.evaluate(()=>!!walk.city.impact)
  await p.evaluate(()=>{
    window.stopContactLog?.()
    window.contactLog=[]
    window.stopContactLog=walk.city.melee?.subscribe(e=>contactLog.push(e))
  })
  await click()
  let i=0
  if(bound){
    const frames=await trace(9,'release')
    const first=await p.evaluate(()=>contactLog.find(e=>e.event==='contact'))
    assert.equal(first?.target,100064)
    const release=frames.findIndex(q=>q.loose)
    assert(release>0&&release<=9)
    i=9
  }else while(i<25&&!(await state()).mode){await step(1);i++}
  assert.equal((await state()).mode,'fight')
  await shot('contact')
  if(bound)await trace(30-i,'landing')
  else await step(30-i)
  await finishCombination(p,click,step)
  assert.equal((await state()).mode,'run')
  await pursue(p,bound,step)
  await click()
  async function motion(phase){
    const {key,frame}=interrupt
    const label=phase+'-'+key+'-'+frame
    const first=await trace(frame,label)
    const before=first.at(-1)
    const pickup=phase==='pickup'
    // T cannot drop anything during a transfer. The original reach continues.
    const committed=key==='t'||before.carry!==first[0].carry
    assert.equal(first.findIndex(q=>q.carry!==first[0].carry),frame>=34?34:-1,label)
    const panel=key==='p'||key==='icon'
    const toggle=()=>key==='icon'?p.click('#phone'):p.keyboard.press('p')
    if(key==='icon'){
      await p.evaluate(()=>document.exitPointerLock())
      await p.waitForFunction(()=>!document.pointerLockElement)
    }
    if(panel)await toggle()
    else await p.keyboard.down(key)
    const during=await trace(1,label+' interrupt')
    if(panel&&process.env.PROOF){
      await p.locator('#phonePanel').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)).then(()=>{}))
    }
    await shot(label,!pickup)
    const held=await trace(12,label+' hold')
    if(panel){
      assert.ok(await p.isVisible('#phonePanel'))
      await toggle()
      assert.ok(!await p.isVisible('#phonePanel'))
    }else if(key==='t')await p.keyboard.up(key)
    const after=await trace(35,label+' recovery')
    if(!panel&&key!=='t')await p.keyboard.up(key)
    const samples=[...first,...during,...held,...after]
    for(const part of ['xyz','hand','owner']){
      assert.ok(dist(before[part],during[1][part])<.16,label+' first frame '+part)
      assert.ok(dist(held.at(-1)[part],after[1][part])<.16,label+' dismissal '+part)
    }
    const changes=field=>samples.filter((q,i)=>i&&q[field]!==samples[i-1][field]).length
    assert.equal(samples.at(-1).returns,first[0].returns+Number(!pickup&&committed),label)
    assert.equal(changes('returns'),Number(!pickup&&committed),label)

    assert.equal(changes('carry'),Number(committed))
    const fee=pickup?await pickupFee(p,committed):0
    assert.equal(changes('owed'),Number(fee>0))
    const end=await state()
    assert.equal(end.owed,first[0].owed+fee)
    const playerHolds=pickup?committed:!committed
    assert.equal(end.carry,playerHolds?100064:undefined)
    assert.equal(end.loose,pickup&&!committed)
    if(key==='Space')assert.ok(samples.some(q=>q.grounded===false))
    else if(key==='s')assert.ok(dist(before.pos,end.pos)>.15)
    else{
      assert.ok(!await p.evaluate(()=>walk.city.satchels.move))
      if(playerHolds){
        await p.keyboard.press('t')
        await trace(24,'drop after '+label)
        assert.ok((await state()).loose)
      }else{
        await p.keyboard.down('s');await step(15);await p.keyboard.up('s')
        assert.ok(dist(before.pos,(await state()).pos)>.15)
      }
    }
  }
  async function lateClick(label,frames){
    const wide=label==='handoff'
    await shot(label+'-36',wide)
    const before=await state()
    assert.equal(before.carry,wide?undefined:100064)
    const prior=await p.evaluate(()=>walk.city.strike)
    await click()
    await step(1)
    const after=await state()
    await shot(label+'-37',wide)
    for(const part of ['xyz','hand','owner']){
      const jump=dist(before[part],after[part])
      console.log(label,part,'click frame (m)',jump)
      assert.ok(jump<.16,label+' '+part)
    }
    assert.equal(after.carry,before.carry)
    assert.equal(after.owed,before.owed)
    assert.equal(await p.evaluate(()=>walk.city.strike),prior)
    const recovery=await trace(frames-1,label)
    // The queued punch can turn at most 540 degrees/s, even when the
    // camera is still looking past the shoulder at the pickup point.
    for(let i=1;i<recovery.length;i++){
      const delta=recovery[i].heading-recovery[i-1].heading
      assert.ok(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<=Math.PI/20+1e-7)
    }
    assert.ok(await p.evaluate(prior=>walk.city.strike>prior,prior))
    await ready(p)
  }
  if(bound){
    // Release movement at impact instead of sprinting over the falling runner.
    // The running drive closes at 350 ms. Allow a frame for publication.
    const impact=await p.evaluate(()=>{
      for(let n=0;n<22&&walk.crowd.encounters.active.get(100064)?.mode!=='down';n++)walk.update(1/60)
      return contactLog.filter(e=>e.event==='contact'&&e.target===100064).at(-1)
    })
    assert.equal(impact?.kind,'run')
    assert.equal(impact?.hp,0)
  }else await trace(30,'release')
  await p.keyboard.up('w');await p.keyboard.up('Shift')
  await step(bound?45:25)
  assert.equal((await state()).mode,'down')
  const fees=await assaultFees(p)
  const clearance=()=>p.evaluate(()=>{
    const a=walk.crowd.selected.find(r=>r.id===100064).actor.person,v=a.group.position.clone()
    let min=Infinity
    a.model.traverseVisible(m=>{
      if(m.isMesh)for(let i=0;i<m.geometry.attributes.position.count;i++){
        m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld)
        // A ragdoll moves the bones away from the group, so use the ground.
        min=Math.min(min,v.y-walk.phys.height(v.x,v.z))
      }
    })
    return min
  })
  // A glancing blow can start a different fall. Wait for ground contact
  // under the physics owner instead of assuming one fixed fall duration.
  let bottom=await clearance()
  for(let n=0;bound&&Math.abs(bottom)>=.025&&n<20;n++){
    await step(6);bottom=await clearance()
  }
  console.log('ground clearance',bottom)
  assert.ok(Math.abs(bottom)<.025)
  await shot('ground',true)
  await approachBag(p,step)
  const lastStrike=await p.evaluate(()=>walk.city.strike)
  await key('e');await step(14);await click();await step(32)
  assert.equal((await state()).carry,undefined)
  if(bound){
    assert(await p.evaluate(t=>walk.city.strike>t,lastStrike))
    // The delayed punch owns the action until its own cooldown finishes.
    await step(15)
    await approachBag(p,step)
  }
  assert.equal((await state()).owed,fees)
  await pickupFee(p,false)
  await key('e')
  if(interrupt?.phase==='pickup')return motion('pickup')
  await trace(32,'reach');await shot('reach')
  if(interrupt===true){await trace(4,'grasp');await lateClick('pickup',38)}
  else await trace(42,'lift')
  assert.equal((await state()).carry,100064)
  assert.equal((await state()).owed,fees+await pickupFee(p,true))
  if(!interrupt?.phase){
    await key('t');await trace(24,'drop')
    assert.equal((await state()).loose,true)
    await approachBag(p,step)
    // Replay the same transfer with a resident facing the player, then
    // with a wall between them. Perception and the city ledger must agree.
    const clear=!interrupt
    const before=await p.evaluate(mode=>{
      const d=walk.city.state.data
      walk.pickupQA.witness(mode)
      return {owed:d.owed,reports:d.reports,count:d.incidents.length}
    },clear?'clear':'wall')
    try{
      await key('e')
      const frames=await trace(72,'retake'),fine=clear?18:0
      assert.equal(frames.findIndex(q=>q.carry===100064),34)
      assert.ok(Math.cos(frames[34].heading)>.5,'Player must face the observer')
      for(const [i,q] of frames.entries()){
        assert.equal(q.carry,i<34?undefined:100064)
        assert.equal(q.owed,before.owed+(i<34?0:fine))
      }
      const result=await p.evaluate(count=>{
        const d=walk.city.state.data
        return {sight:walk.pickupQA.trace().sight,reports:d.reports,
          rows:d.incidents.slice(count).map(({description,fine,witnesses})=>({description,fine,witnesses}))}
      },before.count)
      assert.deepEqual(result.sight,{ok:true,duplicate:false,transfer:clear,face:clear})
      assert.equal(result.reports,before.reports+Number(clear))
      assert.deepEqual(result.rows,[{description:'Bag taken',fine,witnesses:clear?[100065]:[]}])
    }finally{await p.evaluate(()=>walk.pickupQA.witness('live'))}
  }
  await returnStart(p)
  await step(1300);await p.keyboard.down('ArrowLeft');await step(87);await p.keyboard.up('ArrowLeft')
  await aimOwner(p)
  await key('e')
  async function give(){
    if(process.env.SATCHEL_TRACE)console.log('conversation',await p.evaluate(()=>{
      const {city,crowd,p,chase}=walk,r=crowd.selected.find(v=>v.id===100064)
      return {owner:r&&[r.x,r.z],player:[p.x,p.z,chase.yaw,chase.pitch],mode:crowd.encounters.active.get(100064)?.mode,
        carry:crowd.encounters.carrying,partner:crowd.hold,prompt:document.querySelector('#act').innerText,
        open:city.open,hands:city.activity.read().hands}
    }))
    await p.getByText('Return satchel',{exact:true}).click()
  }
  await give();await step(70)
  assert.equal((await state()).carry,100064)
  await p.keyboard.down('w')
  try{
    if(bound)await p.evaluate(()=>{
      for(let n=0;n<90;n++){
        const r=walk.crowd.selected.find(r=>r.id===100064)
        if(r&&Math.hypot(walk.p.x-r.x,walk.p.z-r.z)<=1.01)break
        walk.update(1/60)
      }
    })
    else await step(30)
  }finally{await p.keyboard.up('w')}
  await step(20)
  await aimOwner(p)
  await key('e');await give()
  if(interrupt?.phase==='return')return motion('return')
  await trace(36,'return');await shot('return',true)
  if(interrupt)await lateClick('handoff',35)
  else await trace(35,'accept')
  assert.equal((await state()).carry,undefined)
  assert.equal((await state()).loose,false)
  if(interrupt)return
  await go(45.899,42.648,5.342)
  await click()
  if(bound){
    // After staggering, the resident stops moving at 1.05 m. Close to
    // boxing range during the counter and allow both alternating hands.
    await step(24)
    for(let n=0;n<4;n++){
      const gap=await p.evaluate(()=>{
        const f=walk.crowd.encounters.active.get(100064)
        return f&&Math.hypot(f.x-walk.p.x,f.z-walk.p.z)
      })
      if(!gap||gap<=.88)break
      await p.keyboard.down('w')
      try{await step(3)}finally{await p.keyboard.up('w')}
    }
    await p.evaluate(()=>{
      const e=walk.crowd.encounters
      for(let n=0;n<210&&e.health===5;n++)walk.update(1/60)
      walk.render()
    })
  }else await step(120)
  assert.equal((await state()).mode,'fight')
  assert.ok(await p.evaluate(()=>walk.crowd.encounters.health<5))
}
