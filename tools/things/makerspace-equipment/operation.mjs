export async function operate({bill,index,mode}){
  const s=sedraQA,{c,qa,damage,inv,service,audio}=s
  const [kind,product,method,material,discipline,,extra]=bill
  const verify=(ok,msg)=>{if(!ok)throw Error(kind+' '+msg)}
  s.silent=mode==='silent'
  const id=await s.mount(true,kind==='bench'?undefined:kind)
  const {bench}=s,route=JSON.stringify([product,method])
  service.access(true)
  c.select('player',id,route);qa.test.seed('player',discipline,0);qa.test.force(99)
  const events=[]
  const stop=c.subscribe({station:id},e=>events.push(e))
  for(const input of [material,extra].filter(Boolean)){
    if(inv.contents(bench.unit).some(v=>v.def.kind===input))continue
    const r=c.supply('player',[mode,kind,input].join('-'),input,'player',{parent:bench.unit,slot:'input'},'fixture')
    verify(r.status==='committed',JSON.stringify(r))
  }
  const start=()=>{
    const p=c.preview('player',id,route)
    verify(p.plan,p.reason)
    const r=c.start(p.plan,c.nextStart('player'))
    verify(r.status==='started',JSON.stringify(r))
  }
  const step=n=>{for(let i=0;i<n;i++)qa.advance(.01);return bench.draw()}
  const chip=()=>{
    const target=bench.keys.head,producer='furniture-asset-contract',serial=damage.next(producer)
    const r=damage.applyBatch([{producer,actor:'player',target,serial,event:'strike'+serial,incident:'impact',revision:damage.readPart(target).revision,
      point:[bench.point.x,bench.point.y,bench.point.z],normal:[1,0,0],zone:'torso',time:0,cause:'explicit',dose:200}])
    verify(r.status==='accepted'&&damage.readPart(target).cp===0,JSON.stringify(r))
    return ()=>{
      for(const [method,other] of [['beginRepair',{}],['advanceRepair',{phase:'working'}],['finishRepair',{amount:100,replacement:true,clear:true}]]){
        const serial=damage.next(producer)
        const r=damage[method]({target,producer,serial,actor:'player',job:'replace'+kind,authorizedBy:bench.unit,incident:'fix',receipt:'repair'+serial,revision:damage.readPart(target).revision,...other})
        verify(r.status==='accepted',JSON.stringify(r))
      }
      verify(damage.readPart(target).cp===100,'repair')
    }
  }
  if(bench.voice)await bench.voice.ready
  if(mode==='detail'){
    Object.assign(s,{chip,step,start,events,stop,id})
    return
  }
  start()
  if(mode==='silent'){
    step(240)
    verify(!bench.voice&&events.filter(e=>e.result?.item&&e.type==='result').length===1,'silent')
    stop();s.silent=false;return true
  }
  if(mode==='destroy'){
    step(200)
    verify(c.machines(id).length===1,'missing machine')
    service.destroy(id)
    verify(!c.machines(id).length&&events.filter(e=>e.type==='cancel').length===1&&!events.some(e=>e.type==='result'),'destroy')
    stop();return true
  }
  step(40)
  const repair=chip()
  step(30)
  verify(!events.some(e=>e.type==='stroke')&&events.some(e=>e.type==='cancel'),'stroke after damage')
  repair()
  s.cues.length=0
  const samples=[],proto=AudioContext.prototype,original=proto.createBufferSource
  proto.createBufferSource=function(...args){
    const source=original.apply(this,args),play=source.start
    source.start=function(...args){
      if(this.buffer?.numberOfChannels===1){
        const signal=this.buffer.getChannelData(0)
        let peak=0,energy=0
        for(const value of signal){peak=Math.max(peak,Math.abs(value));energy+=value**2}
        samples.push({rate:this.buffer.sampleRate,length:signal.length,peak,energy,attack:Array.from(signal.slice(0,128))})
      }
      return play.apply(this,args)
    }
    return source
  }
  const old=audio.pose,world=audio.geometry.world
  audio.geometry.world=undefined
  audio.setBus('effects',1);audio.setMaster(1)
  const gain=()=>s.cues.at(-1)?.gain
  try{
    start()
    const frame=step(index<3?160:110)
    const cue=s.cues.at(-1),p=cue?.position
    verify(p&&cue.active,'missing cue '+JSON.stringify(cue))
    if(frame?.tip)verify(Math.hypot(frame.tip.x-p.x,frame.tip.y-p.y,frame.tip.z-p.z)<.001,'tip')
    const distance=d=>{audio.commit({...old,ear:{...p,x:p.x+d}});return gain()}
    const near=distance(.8),far=distance(4)
    const glass=audio.surface('makerspace-equipment','probe',{a:{...p,x:p.x+2,z:p.z-1},b:{...p,x:p.x+2,z:p.z+1},base:p.y-1,top:p.y+1,radius:.005},{kind:'glass'})
    const behind=gain()
    glass.remove()
    const outer=distance(32)
    audio.setMaster(0)
    step(index<3?60:10)
    const before=s.cues.filter(e=>e.phase==='start').length
    step(80);audio.setMaster(1)
    verify(s.cues.filter(e=>e.phase==='start').length===before,'replayed')
    const expected=[.16,.22,.34,.11,.18,.2,.17][index]
    const result={kind,samples,near,far,behind,outer,cues:s.cues.slice(),events}
    console.log('Audio',JSON.stringify([kind,near,far,behind,outer]))
    verify(Math.abs(near-expected)<1e-6&&Math.abs(far-expected/2)<1e-6&&Math.abs(behind-expected/4)<1e-6&&outer===0,JSON.stringify([near,far,behind,outer]))
    return result
  }finally{
    proto.createBufferSource=original
    audio.geometry.world=world;audio.setMaster(1);audio.commit(old)
    const job=c.machines(id)[0]??qa.running('player')
    if(job)c.cancel(typeof job==='string'?job:job.id)
    stop()
  }
}
