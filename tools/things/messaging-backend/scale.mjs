export function population(mode,walk){
  const A='player',U=Date.parse('2026-09-17T21:03:00Z'),q=walk.messagingQA,api=walk.phoneQA
  const sources=[{city:'Waterloo',count:121436},{city:'Kitchener',count:256885},{city:'term',count:62179}]
  const check=(b,label)=>{if(!b)throw Error('Messaging scale: '+label)}
  const first=sources.map(({city})=>JSON.stringify([city,0]))
  const [B,C,D]=first
  const town=walk.homes.town,keys=town.people.map(p=>p.id)
  const shared=town.households.filter(h=>h.type==='nonFamilyShared')
  check(new Set(keys).size===2493&&town.households.length===1000&&shared.length===93&&
    shared.filter(h=>h.members.length>=3).length===41&&shared.filter(h=>h.members.length===2).length===52,'households')
  check(town.edges.filter(e=>e[1]==='friend').length===2&&town.edges.filter(e=>e[1]==='housemates').length===172,'ties')
  check(keys.length*(keys.length+1)/2===3108771&&!q.service.groups(A).length,'town pairs and grants')
  function measure(read,ids){
    const times=[]
    for(let b=0;b<6;b++){
      let matches=0
      const start=performance.now()
      for(let i=0;i<1000000;i++)if(read(ids[i%ids.length])===0)matches++
      const elapsed=performance.now()-start
      check(matches===1000000,'unread')
      if(b)times.push(elapsed)
    }
    const median=[...times].sort((a,b)=>a-b)[2]
    check(median<=100,'million reads: '+times)
    return {times,median}
  }
  const reverse=mode==='reverse',r=walk.residents.isolated(U/60000),ids=[]
  if(reverse)sources.reverse()
  for(const {city,count} of sources){
    r.range(city,count)
    for(let i=0;i<count;i++){
      const id=r.resolve(city,i)
      check(id===JSON.stringify([city,i]),'registration')
      ids.push(id)
    }
  }
  check(ids.length===440500&&ids.length*(ids.length+1)/2===97020345250,'possible pairs')
  const f=api.fixture(U),lines=api.isolated(r,undefined,[],()=>{},false,sources)
  const route=api.provider(f.phone,lines,()=>'outside')
  const phone={...f.phone,...lines,...route}
  let registry=r,social=walk.relationshipProbe.reset(r),s,audit,offline,visits=0
  function install(saved){
    s=q.reset(f.clock,registry,social,phone,{audit:fn=>{audit=fn},online:a=>{visits++;return a!==offline},busy:a=>mode!=='identities'||a!==B},saved)
  }
  install()
  check(!audit().rows&&!audit().direct&&!audit().unread,'initial allocation')
  function enrol(people,revision=1,kind='team'){
    const batch={kind,owner:'fixture',key:'2026/section',label:'Practice',revision,
      members:people.map(id=>({id,read:true,post:true,enrolled:true}))}
    check(s.roster({batch,producer:'fixture',event:'team'+revision,serial:s.serial('fixture')+1,expected:s.revision(),instant:f.clock.now().instant}).status==='committed','enrolment')
    return JSON.stringify([kind,batch.owner,batch.key])
  }
  function post(group){
    check(s.send({producer:'coach',serial:1,expected:s.revision(),event:'practice',instant:U,
      to:group,actor:A,body:'Practice moved to the west court.'}).status==='committed','post')
  }
  try{
    if(mode==='reads'){
      q.renderPair(true)
      const townTimes=measure(q.service.unread,keys),scaleTimes=measure(s.unread,ids)
      check(!audit().rows&&!audit().unread&&!q.snapshot().lines.length,'row growth')
      return {townTimes,scaleTimes}
    }
    if(mode==='identities'){
      for(const variant of ['online','offline','death']){
        const time=f.clock.now().instant
        offline=variant==='online'?undefined:C
        const g=enrol([A,B,C],1,'class')
        check(s.publish({source:'fixture',speaker:B,audience:[A,C],kind:'room',detail:'Room 2',group:g,observed:time,until:U+3600000,
          revision:1,key:'room',evidence:'section'}).status==='committed','class')
        // Only this opener is on break. The audience stays on duty.
        check(s.save().turns.length===1,'speaker')
        f.advanceTo(time+2052)
        check(s.unread(A)===1&&s.unread(C)===Number(!offline)&&!s.unread(D),'initial delivery')
        f.advanceTo(time+2100);enrol([A,B,C,D],2,'class')
        const saved=s.save()
        const body={},off=r.bind(C,'crowd',body)
        check(r.forBody(body)===C,'bind');off()
        const release=r.bind(D,'crowd',body)
        check(!s.history(D,g).length,'rebound history');release()
        if(variant==='death'){
          const data=r.save()
          check(r.commit('life',1,{[C]:r.get(C).revision},[{kind:'death',id:C}]).status==='committed','death')
          offline=undefined;s.refresh()
          check(!s.unread(C),'dead delivery')
          s.stop();social.stop()
          registry=walk.residents.isolated(U/60000,undefined,data)
          social=walk.relationshipProbe.reset(registry)
          const restored=api.isolated(registry,lines.save(),[],()=>{})
          Object.assign(phone,{available:restored.available,self:restored.self,subscribe:restored.subscribe})
          install(saved)
          check(s.unread(C)===1&&!s.unread(D),'restore before death')
          s.stop();restored.stop();registry.stop()
          break
        }
        f.advanceTo(time+2200);offline=undefined;s.refresh()
        check(s.receipt(C,1).delivered===time+(variant==='online'?2052:2200)&&!s.unread(D),'restore')
        if(variant==='offline'){
          r.unit('Kitchener/new',-45,1,'Kitchener')
          check(r.commit('housing',1,{[C]:0},[{kind:'move',id:C,household:'Kitchener/new'}]).status==='committed','move')
          check(s.history(C,g).length===1&&!s.history(D,g).length,'moved')
        }
        s.stop()
        install()
      }
      return 'Town counts, two cities, term cohort, delivery, identity, relocation, death and pre-death restore passed'
    }
    const group=enrol([A,...ids])
    post(group)
    ids.sort()
    let i=0
    const counts=audit((actor,delivered,read)=>{
      check(ids[i++]===actor&&delivered===U&&read===undefined&&s.unread(actor)===1,'sorted projection '+i)
    })
    check(counts.rows===440500&&counts.unread===440500&&counts.bodies===1&&!counts.direct,'receipt counts')
    const before=visits
    s.update()
    check(before===visits,'idle visits')
    return {reverse,...counts,idleVisits:visits-before}
  }finally{s.stop();social.stop();route.stop();lines.stop();r.stop();f.phone.stop();f.clock.stop()}
}

export function pixels(){
  const w=walk,q=w.messagingQA,gl=w.renderer.getContext()
  function frame(wide){
    q.renderPair(wide)
    const {calls,triangles,textures}=w.info()
    const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data)
    if(!calls||!data.some(x=>x))throw Error('Empty view')
    return {stats:[calls,triangles,textures],data}
  }
  const results=[],normal=[frame(false),frame(true)]
  const original=[...w.terrain.tiles.values()].map(t=>[t.mesh,t.mesh.visible])
  function compare(a,b,same=true){
    let max=0
    for(let i=0;i<a.data.length;i++)if(i%4!==3)max=Math.max(max,Math.abs(a.data[i]-b.data[i]))
    if(max>1||same&&a.stats.join()!==b.stats.join())throw Error('Render mismatch '+max)
    results.push([a.stats,b.stats,max])
  }
  try{
    for(const wide of [false,true])compare(normal[+wide],q.withoutApp(()=>frame(wide)))
    w.streaming.fullDetail()
    for(const wide of [false,true]){
      const high=frame(wide)
      compare(high,q.withoutApp(()=>frame(wide)))
      compare(normal[+wide],high,false)
    }
  }finally{for(const [mesh,visible] of original)mesh.visible=visible;w.render()}
  return results
}
