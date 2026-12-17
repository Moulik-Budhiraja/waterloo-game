import assert from 'node:assert/strict'

// Free-roam replay. Only the inspection camera is moved outside gameplay.
export async function contact(p,advance,screens,interrupt=false){
  await p.evaluate(()=>walk.freeze())
  const go=(x,z,yaw)=>p.evaluate(a=>walk.go(...a,.22),[x,z,yaw])
  const click=()=>p.mouse.click(600,360)
  const step=n=>advance(p,n)
  const key=k=>p.keyboard.press(k)
  const state=()=>p.evaluate(()=>{
    const {city,crowd,p,avatar}=walk,e=crowd.encounters,r=crowd.selected.find(r=>r.id===100064)
    const bag=city.satchels.pool.find(b=>b.visible&&Math.hypot(b.position.x-p.x,b.position.z-p.z)<3)
    const v=avatar.group.position.clone()
    const wrist=a=>a.bones.HandL.getWorldPosition(v).toArray()
    return {owed:city.state.data.owed,mode:e.active.get(100064)?.mode,carry:e.carrying,loose:e.bags.has(100064),
      xyz:bag?.position.toArray(),hand:wrist(avatar),owner:r&&wrist(r.actor.person),pos:[p.x,p.z],heading:p.heading}
  })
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
  await go(47.81,42.16,Math.PI/2)
  await p.waitForFunction(()=>!!walk.city.satchels.model)
  await click();await step(13);await shot('edge')
  await step(17)
  assert.equal((await state()).owed,0)
  assert.equal((await state()).mode,undefined)
  await go(46.57-Math.sin(2.2)*.83,42.16-Math.cos(2.2)*.83,2.2+Math.PI)
  await click()
  let i=0
  while(i++<25&&!(await state()).mode)await step(1)
  assert.equal((await state()).mode,'fight')
  await shot('contact')
  await step(31-i)
  for(let i=0;i<3;i++){await click();await step(30)}
  assert.equal((await state()).mode,'run')
  await p.keyboard.down('Shift');await p.keyboard.down('w');await click()
  const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
  const trace=async(n,label)=>{
    const previous=await state()
    const data=await p.evaluate(n=>{
      const {city,p,crowd,avatar}=walk,e=crowd.encounters,out=[]
      for(let i=0;i<n;i++){
        walk.update(1/60)
        const bag=city.satchels.pool.find(b=>b.visible&&Math.hypot(b.position.x-p.x,b.position.z-p.z)<3)
        const v=avatar.group.position.clone()
        const wrist=a=>a.bones.HandL.getWorldPosition(v).toArray()
        const owner=crowd.selected.find(r=>r.id===100064).actor.person
        out.push({owed:city.state.data.owed,grounded:p.grounded,pos:[p.x,p.z],xyz:bag?.position.toArray(),carry:e.carrying,hand:wrist(avatar),owner:wrist(owner)})
      }
      walk.render()
      return out
    },n)
    data.unshift(previous)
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
  async function motion(phase){
    const {key,frame}=interrupt
    const label=phase+'-'+key+'-'+frame
    const first=await trace(frame,label)
    const before=first.at(-1)
    const pickup=phase==='pickup'
    const committed=before.carry!==first[0].carry
    assert.equal(first.findIndex(q=>q.carry!==first[0].carry),frame>=34?34:-1,label)
    await p.keyboard.down(key)
    const during=await trace(5,label+' interrupt')
    await shot(label,!pickup)
    const after=await trace(43,label+' recovery')
    await p.keyboard.up(key)
    const samples=[...first,...during,...after]
    const changes=field=>samples.filter((q,i)=>i&&q[field]!==samples[i-1][field]).length
    assert.equal(changes('carry'),Number(committed))
    assert.equal(changes('owed'),Number(pickup&&committed))
    const end=await state()
    assert.equal(end.owed,first[0].owed+(pickup&&committed?18:0))
    const playerHolds=pickup?committed:!committed
    assert.equal(end.carry,playerHolds?100064:undefined)
    assert.equal(end.loose,pickup&&!committed)
    if(key==='Space')assert.ok(samples.some(q=>q.grounded===false))
    else assert.ok(dist(before.pos,end.pos)>.15)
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
    await trace(frames-1,label)
    assert.ok(await p.evaluate(prior=>walk.city.strike>prior,prior))
  }
  await trace(30,'release')
  await p.keyboard.up('w');await p.keyboard.up('Shift')
  await step(25)
  assert.equal((await state()).mode,'down')
  await shot('ground',true)
  const bottom=await p.evaluate(()=>{
    const a=walk.crowd.selected.find(r=>r.id===100064).actor.person,v=a.group.position.clone()
    let min=Infinity
    a.model.traverseVisible(m=>{
      if(m.isMesh)for(let i=0;i<m.geometry.attributes.position.count;i++){
        m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld)
        min=Math.min(min,v.y-a.group.position.y)
      }
    })
    return min
  })
  assert.ok(Math.abs(bottom)<.025)
  await key('e');await step(14);await click();await step(32)
  assert.equal((await state()).carry,undefined)
  assert.equal((await state()).owed,125)
  await key('e')
  if(interrupt?.phase==='pickup')return motion('pickup')
  await trace(32,'reach');await shot('reach')
  if(interrupt===true){await trace(4,'grasp');await lateClick('pickup',38)}
  else await trace(42,'lift')
  assert.equal((await state()).carry,100064)
  assert.equal((await state()).owed,143)
  await key('t');await trace(24,'drop')
  assert.equal((await state()).loose,true)
  await key('e');await trace(72,'retake')
  assert.equal((await state()).carry,100064)
  await step(1300);await p.keyboard.down('ArrowLeft');await step(87);await p.keyboard.up('ArrowLeft')
  await key('e')
  const give=()=>p.getByText('Return satchel',{exact:true}).click()
  await give();await step(70)
  assert.equal((await state()).carry,100064)
  await p.keyboard.down('w');await step(30);await p.keyboard.up('w');await step(20)
  await key('e');await give()
  if(interrupt?.phase==='return')return motion('return')
  await trace(36,'return');await shot('return',true)
  if(interrupt)await lateClick('handoff',35)
  else await trace(35,'accept')
  assert.equal((await state()).carry,undefined)
  assert.equal((await state()).loose,false)
  if(interrupt)return
  await go(46.57-Math.sin(2.2)*.83,42.16-Math.cos(2.2)*.83,2.2+Math.PI)
  await click();await step(120)
  assert.equal((await state()).mode,'fight')
  assert.ok(await p.evaluate(()=>walk.crowd.encounters.health<5))
}
