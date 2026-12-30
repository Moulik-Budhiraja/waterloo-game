import assert from 'node:assert/strict'

export async function extra({page,save,near,down,up}){
  // The owner's fall fixture intentionally exercises standalone Walker.
  // Also inject the stale value directly on the solved controller path.
  for(const bound of [false,true])for(const age of [1.6,-1]){
    const initial=await page.evaluate(async({age,bound})=>{
      const {p,bodyLab:l}=walk
      if(bound){
        const [x,y,z]=await walk.controllerTest.reset('F')
        p.teleport(x,y+4,z,0)
        p.grounded=false;p.lastGround=age
      }else{
        await l.reset('F',138);l.traceSteps(true,false)
        p.lastGround=age;l.falls.drop(4)
      }
      l.advance(.6,120)
      return {vy:p.vy,ground:p.lastGround}
    },{age,bound})
    await down('Space')
    const next=await page.evaluate(()=>{
      walk.bodyLab.advance(1/120,120)
      const next=walk.p.vy
      walk.bodyLab.advance(2/120,120)
      return next
    })
    await up('Space')
    const result=await page.evaluate(()=>{
      const l=walk.bodyLab
      while(!l.service.falls.player&&l.tick<100)l.advance(1/120,120)
      return {tick:l.tick,down:!!l.service.falls.player}
    })
    if(bound)await page.evaluate(()=>walk.controllerTest.clear())
    save((bound?'boundDrop':'drop')+age,{initial,next,result})
    near(initial.vy,-9.48);near(next,-9.61166667);assert.equal(result.tick,85);assert(result.down)
  }

  await page.evaluate(async()=>{
    const l=walk.bodyLab
    await l.reset('F',138);l.traceSteps(true,false);l.falls.stand()
    if(!l.falls.hit(240))throw Error('Takeover refused')
    l.advance(.25)
    if(!l.service.falls.player)throw Error('No physical control')
  })
  await down('Space');await up('Space')
  const returned=await page.evaluate(()=>{
    const l=walk.bodyLab
    while(l.service.falls.player&&l.tick<540)l.advance(1/120,120)
    const events=l.trace().events.filter(e=>['down','brace','lift','recovered'].includes(e.kind))
    return events.map(e=>[e.kind,e.time])
  })
  save('recovery',returned)
  assert.deepEqual(returned.map(x=>x[0]),['down','brace','lift','recovered'])
  near(returned[2][1]-returned[1][1],.4,1/120)
  near(returned[3][1]-returned[2][1],.55,1/120)
  // Record the physics owner's existing stair fit separately from the
  // level walking checks. A plant flag alone does not certify the socket.
  for(const up of [false,true]){
    const result=await page.evaluate(async up=>{
      const l=walk.bodyLab
      const origin=await l.reset('F',138)
      l.traceSteps(true,false)
      for(const [id,x,y] of [['low',-1.52,.35],['high',1.48,.49]]){
        const body=l.place({id,mode:'static',position:[x,y,-3],
          parts:[{id,shape:{kind:'box',half:[1.5,.05,2.5]}}]})
        if(!body.ok)throw Error(body.reason)
      }
      l.falls.settle(up)
      while(l.tick<300&&!l.trace().events.some(e=>e.kind==='lift'))l.advance(1/120,120)
      const plants=l.falls.pose()?.plants.map(({name,point:[x,y,z]})=>{
        const hit=l.service.ray([x,y+.2,z],[x,y-.3,z],{owner:'lab'})[0]
        return {name,point:[x-origin[0],y-origin[1],z-origin[2]],
          part:hit?.part,gap:hit?y-hit.point[1]:null}
      })
      return {time:l.time,plants,fit:plants?.length===4&&plants.every(p=>p.gap!==null&&Math.abs(p.gap)<=.005)}
    },up)
    save(up?'stairUp':'stairDown',result)
  }
  await page.evaluate(()=>walk.bodyLab.clear())

  // Ordinary free roam (no lab, no isolation), changing only the stem.
  for(const jump of [false,true])for(const stem of [false,true]){
    await page.evaluate(async stem=>{
      const {p,phys}=walk
      if(!await walk.go(588.2,172.3,0,.18))throw Error('Field unavailable')
      await __take.drain()
      window.previousFurniture=phys.furniture
      if(stem){
        phys.furniture=new phys.furniture.constructor()
        phys.furniture.circle(p.x,p.z-1,.01,p.y,2,false).slender=true
      }
    },stem)
    try{
      await down('w','Shift')
      const forward=await page.evaluate(()=>{
        const z=walk.p.z,t=walk.phys.bodies.tick
        for(let i=0;i<30;i++)walk.update(1/60)
        return {distance:z-walk.p.z,speed:walk.p.speed,vz:walk.p.vz,steps:walk.phys.bodies.tick-t}
      })
      if(jump){
        await down('Space')
        const sample=await page.evaluate(()=>{
          const {p}=walk,z=p.z
          walk.update(1/120)
          const launch=p.vy
          for(let i=1;i<6;i++)walk.update(1/120)
          return {launch,vy:p.vy,range:z-p.z}
        })
        await up('Space')
        const flight=await page.evaluate(()=>{
          const {p}=walk,z=p.z
          let air=0,maxInward=0,rise=0
          const y=p.y
          for(let i=0;i<57;i++){
            walk.update(1/60)
            air+=+!p.grounded
            maxInward=Math.max(maxInward,-p.vz)
            rise=Math.max(rise,p.y-y)
          }
          return {air,maxInward,rise,range:z-p.z,grounded:p.grounded}
        })
        save(stem?'blockedJump':'freeJump',{forward,sample,flight})
        near(sample.launch,5.55-15.8/120);near(sample.vy,4.76)
        assert(flight.air>0&&flight.grounded&&flight.rise>.6)
        if(stem){
          near(sample.range,0);near(flight.range,0);near(flight.maxInward,0)
        }else near(sample.range+flight.range,5.8)
      }
      await up('w','Shift');await down('s')
      const reverse=await page.evaluate(()=>{
        const z=walk.p.z
        walk.update(1/120)
        const first=walk.p.z-z
        for(let i=1;i<60;i++)walk.update(1/120)
        return {first,distance:walk.p.z-z}
      })
      await up('s')
      const name=stem?'liveStem':'liveClear'
      save(name+(jump?'AfterJump':''),{forward,reverse})
      assert.equal(forward.steps,60)
      near(forward.distance,stem?.7:2.03)
      if(stem){near(forward.vz,0);assert(reverse.first>0);near(reverse.distance,.6755)}
    }finally{await page.evaluate(()=>{
      walk.phys.furniture=window.previousFurniture
      delete window.previousFurniture
      walk.controls.clear()
    })}
  }
}
