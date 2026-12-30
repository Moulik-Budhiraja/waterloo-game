import assert from 'node:assert/strict'

const block={id:'block',position:[0,1.40,-1.20],half:[1,1,.05]}
const keys=['w','Shift']
export async function landings({page,save,near,reset,advance,down,up,snap,signal,detail,blur}){
  async function drop(h,start='F',boxes=[],stale=-1){
    await reset(start,boxes)
    await page.evaluate(([h,stale])=>{
      walk.p.lastGround=stale
      walk.jumpTest.release(h)
      walk.p.lastGround=stale
    },[h,stale])
  }
  const count=(sample,kind)=>sample.markers.filter(k=>k===kind).length
  function check(sample,outcome){
    assert.equal(sample.outcome,outcome)
    assert.equal(sample.launches,0);assert.equal(sample.landings,1)
    assert.equal(sample.down,false);assert.equal(sample.hp,100);assert.equal(sample.amount,0)
    assert(sample.receipt);near(sample.roll,0)
    assert.equal(sample.edge,0)
    near(sample.weight,{soft:.25,crouch:.5,hard:.85,roll:.5}[outcome])
  }
  async function tap(){
    await advance(72);await down('Space')
    const first=await advance(1)
    near(first.vy,-9.61166667)
    await advance(2);await up('Space')
    return first
  }
  // Read the rendered skin, including the backpack, separately from the
  // production fit. Keep this out of the paired movement timing.
  const bounds=()=>page.evaluate(()=>{
    const {avatar,p,controllerTest}=walk,v=avatar.group.position.clone()
    avatar.group.updateWorldMatrix(true,true)
    avatar.group.updateMatrixWorld(true)
    let low=Infinity,top=-Infinity,head=Infinity,width=0,reach=0,part=''
    const {normal,sole}=controllerTest.read()
    const y=sole??p.y
    avatar.model.traverse(o=>{
      if(!o.isSkinnedMesh)return
      o.skeleton.update()
      const {position,skinIndex}=o.geometry.attributes
      for(let i=0;i<position.count;i++){
        o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld)
        const joint=o.skeleton.bones[skinIndex.getX(i)].name
        const gap=(v.x-p.x)*normal[0]+(v.y-y)*normal[1]+(v.z-p.z)*normal[2]
        if(joint==='Head')head=Math.min(head,gap)
        if(gap<low){low=gap;part=joint}
        top=Math.max(top,v.y-y);width=Math.max(width,Math.abs(v.x-p.x));reach=Math.max(reach,Math.abs(v.z-p.z))
      }
    })
    return {low,top,head,width,reach,part}
  })
  for(const [h,kind] of [[.749,'soft'],[.75,'crouch'],[1.291,'crouch'],[2,'crouch'],[2.999,'crouch'],[3,'hard'],[8.999,'hard']]){
    const label='5-'+kind+'-'+h,peak=kind==='soft'?12:24,end=kind==='hard'?96:peak*2
    await drop(h)
    await snap(label+'-start')
    const hit=await advance(Math.ceil(120*Math.sqrt(h/7.9)))
    save(label+'-hit',hit)
    check(hit,kind);near(hit.touch.t,Math.sqrt(h/7.9),1/120)
    near(hit.drop,h);near(hit.touch.speed,Math.sqrt(31.6*h))
    await snap(label+'-contact')
    const drive=h===3
    if(drive){await advance(4);await down(...keys)}
    const pose=await advance(peak-(drive?4:0))
    save(label+'-key',{...pose,bounds:await bounds()})
    await snap(label+'-compression');await snap(label+'-close')
    const [knee,trunk]={soft:[35,8],crouch:[80,22],hard:[100,32]}[kind]
    for(const angle of pose.knees)near(angle,knee,3)
    near(pose.lean,trunk,3)
    if(kind==='hard'){assert(!pose.ready&&!pose.attack);assert.equal(count(pose,'exhale'),1)}
    else assert(pose.ready)
    const before=await advance(end-peak-1)
    const back=await advance(1)
    await snap(label+'-return')
    assert.equal(back.landings,1)
    if(drive){
      near(before.z,0);near(back.z,0)
      assert(!before.ready&&back.ready&&back.attack)
      const run=await advance(70)
      await up(...keys)
      near(run.z,5.8*(70/120-.15))
      save('5-drive',{before,back,run})
    }
    if(kind==='hard')assert.equal(count(back,'breath'),1)
  }
  for(const [name,start,boxes,stale] of [['6-hard','F'],['6-roll','F'],['6-plate','P'],['7-blocked','P',[block]],
    ['7-interrupt','P'],['8-stale','F',[],1.6],['8-clean','F',[],-1]]){
    const rolling=!['6-hard','7-blocked'].includes(name)
    await drop(4,start,boxes,stale)
    await snap(name+'-start')
    if(name.startsWith('8-'))await signal({grip:'stale'})
    const first=name!=='6-hard'?await tap():null
    const hit=await advance(first?11:86)
    save(name+'-hit',{first,hit})
    check(hit,rolling?'roll':'hard')
    near(hit.touch.t,Math.sqrt(4/7.9),1/120);near(hit.touch.speed,Math.sqrt(126.4))
    await snap(name+'-contact')
    let last=0
    const times=name==='7-interrupt'?[24,48,72]:rolling?[24,60,96,120]:[24,96]
    for(const tick of times){
      const pose=await advance(tick-last)
      last=tick
      await snap(name+'-'+tick)
      if(name==='6-plate'||name==='6-roll'||name==='7-interrupt')await snap(name+'-'+tick+'-close')
      const skin=await bounds()
      save(name+'-'+tick,{...pose,bounds:skin})
      if(rolling&&tick!==times.at(-1)&&name!=='7-interrupt'){
        assert(skin.head>.015&&skin.low>=-.002&&skin.low<=.005)
        assert(skin.reach<.70&&skin.width<.58)
      }
      check(pose,rolling?'roll':'hard')
      if(tick===24&&rolling){
        near(pose.chin,20,3);near(pose.elbow,90,3)
        for(const angle of pose.knees)near(angle,120,3)
      }
      if(start==='P')near(pose.z,!rolling?0:name==='7-interrupt'?.36:tick*.015)
      if(name==='7-interrupt'&&tick===24)await page.evaluate(b=>walk.jumpTest.place([b]),block)
      if(name==='6-plate'&&tick===60)await detail('shoulder')
      if(tick===times.at(-1)){
        assert(pose.ready&&pose.attack)
        assert.equal(count(pose,'shoulder'),+(rolling&&name!=='7-interrupt'))
        assert.equal(count(pose,'interrupted'),+(name==='7-interrupt'))
        assert.equal(count(pose,'exhale'),+!rolling)
      }else assert(!pose.ready&&!pose.attack)
    }
  }
  const gates=[]
  for(const [age,vy,speed,expected] of [[0,-1,7,'roll'],[.149999,-1,7,'roll'],[.15,-1,7,'hard'],
    [.111,-1,3.999,'crouch'],[.111,-1,4,'roll'],[.111,.1,7,'hard'],[.111,0,7,'hard'],
    [.16,-1,6.999,'crouch'],[.16,-1,7,'hard']]){
    const result=await signal({contact:{age,vy,support:speed-Math.sqrt(126.4)}})
    gates.push({age,vy,speed,result})
    assert.equal(result,expected)
  }
  for(const q of [{grade:10},{grade:10.001},{rise:.02},{rise:.021}]){
    const result=await signal(q)
    gates.push({...q,result})
    assert.equal(result,q.grade===10||q.rise===.02)
  }
  save('6-7-gates',gates)
  for(const transfer of ['refuse','ledge','ride','swim','blur']){
    await drop(4,'P')
    await tap();await advance(3)
    if(transfer==='blur')await blur()
    else{
      const success=await signal({transfer})
      if(transfer!=='ledge')assert.equal(success,transfer!=='refuse')
    }
    const result=await advance(8)
    save('7-'+transfer,result)
    assert.equal(result.launches,0)
    if(transfer==='refuse'||transfer==='blur')check(result,transfer==='refuse'?'roll':'hard')
    else{
      assert.equal(result.landings,0)
      if(transfer==='ledge')assert.equal(result.grip,1)
      if(transfer==='swim')assert.equal(result.owner,'swim')
    }
  }
  // Repeat without the lab adapter. Only the starting drop is arranged.
  // Drive the live game through ordinary keyboard and activity routing.
  for(const pressed of [false,true]){
    await page.evaluate(async()=>{
      const {jumpTest:j,p,phys,chase,controls,sound}=walk
      j.clear();walk.activityTest.isolate(false)
      if(!await walk.go(588.2,172.3,0,.18))throw Error('Pitch unavailable')
      await __take.drain()
      p.teleport(p.x,p.y+4,p.z,0);p.grounded=false
      phys.walkY=p.y
      controls.binding.sample();chase.tick(0,p,phys,true)
      const shoe=sound.landing
      window.replay={shoe,cues:[],launches:0,hits:0}
      sound.landing=function(player,weight,...args){
        replay.cues.push(weight)
        return shoe.call(this,player,weight,...args)
      }
      replay.off=walk.controllerTest.controller.onMotion(e=>{
        if(e.kind==='launch')replay.launches++
        if(e.kind==='landing')replay.hits++
      })
    })
    try{
      const play=n=>page.evaluate(n=>{
        const {p,controls,city,phys}=walk
        const first=phys.bodies.tick
        for(let i=0;i<n;i++)walk.update(1/120)
        if(phys.bodies.tick-first!==n)throw Error('Live frame missed a step')
        return {distance:172.3-p.z,ready:controls.permits('jump'),hp:city.damage.hp,vy:p.vy,
          launches:replay.launches,hits:replay.hits,cues:replay.cues,grounded:p.grounded,owned:!!phys.bodies.falls.player}
      },n)
      const falling=await play(72)
      if(pressed)await down('Space')
      await play(3)
      if(pressed)await up('Space')
      const hit=await play(11)
      await down('Space');await play(1);await up('Space')
      const back=await play(pressed?119:95)
      save('live-'+(pressed?'roll':'hard'),{falling,hit,back})
      near(falling.vy,-9.48);near(back.distance,pressed?1.8:0)
      assert(hit.grounded&&!hit.ready&&!hit.owned&&back.ready)
      assert.equal(back.hits,1);assert.equal(back.launches,0)
      assert.equal(back.hp,100);assert.deepEqual(back.cues,[pressed?.5:.85])
    }finally{
      await page.evaluate(()=>{walk.sound.landing=replay.shoe;replay.off();delete window.replay;walk.controls.clear()})
    }
  }
}
