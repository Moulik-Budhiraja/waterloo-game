// Only injected by check.mjs into an isolated capture-harness document.
export function roomProbe(){
 if(location.hostname!=='127.0.0.1'||!new URLSearchParams(location.search).has('qa'))throw Error('Loopback QA required')
 const check=(v,msg)=>{if(!v)throw Error(msg)}
 const equal=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b),JSON.stringify({actual:a,expected:b}))
 const found=x=>{check(x.status==='found',JSON.stringify(x));return x.record}
 const rejects=(promise,reason)=>promise.then(()=>{throw Error('Expected '+reason)},e=>check(String(e).includes(reason),String(e)))
 window.roomProbe=({parent,run,register,loadFile,indexDetail,assignable})=>{
  check(run.service.status==='ready',run.service.reason)
  const {revision,manifest,buildings}=run.service.coverage()
  const holds=[],history=[]
  let isolated,selected=revision
  function hold(key){
   const start=Promise.withResolvers(),end=Promise.withResolvers(),done=Promise.withResolvers()
   const item={key,start,end,done}
   holds.push(item)
   return {ready:start.promise,complete(corrupt=false){end.resolve(corrupt);return done.promise}}
  }
  async function transport(key,signal){
   if(key==='release.json')return new TextEncoder().encode(JSON.stringify({revision:selected})).buffer
   const fixture=window.roomCases?.fixture
   if(fixture&&Object.hasOwn(fixture.pages,key))return new TextEncoder().encode(fixture.pages[key]).buffer
   const index=holds.findIndex(h=>h.key===key)
   if(index<0)return loadFile(key,signal)
   const [job]=holds.splice(index,1)
   try{
    const bytes=await loadFile(key,signal)
    job.start.resolve()
    // Simulate a transport which ignores the cancellation after receiving bytes.
    if(await job.end.promise)new Uint8Array(bytes)[0]^=1
    return bytes
   }finally{job.done.resolve()}
  }
  function invalidate(){
   if(!isolated)return
   isolated.stop()
   isolated.stop()
   history.push(isolated.inspect())
   isolated=undefined
  }
  function restart(which=revision,parentVersion=manifest.parent){
   invalidate()
   selected=which
   isolated=register(parent,parentVersion,transport,true)
   return isolated.started
  }
  async function id(code){return found(await parent.resolve(code,{kind:'building'})).id}
  const locate=async(...a)=>found(await run.service.locate(...a))
  const query=run.service
  function replay(actors){
   const {crowd,traffic}=walk
   function restore(rows,input,fields){
    equal(rows.map(r=>r.id),input.map(a=>a[0]))
    rows.forEach((r,i)=>{
     const col=input[i]
     fields.forEach((k,j)=>{if(col[j+1]!==undefined)r[k]=col[j+1]})
     if(r.route){
      equal(r.route.tag,col[6])
      r.route.phase=col[7]
      r.route.time=col[8]
     }
    })
   }
   restore(crowd.selected,actors.people,['x','y','z','a','action'])
   restore(traffic.visible,actors.traffic,['x','z','segment','s','velocity'])
   __take.seed=actors.seed
  }
  let dc,opened,reference,observed,old,newer,first,second,ctrl,late,bad,counts
  async function task(n,t){
   if(t===0)dc=await id('DC')
   if(n===4){
    if(t===0){
     const entries=query.coverage().buildings
     observed=entries.map(b=>[b.id,b.count,b.numbered])
     equal(observed.length,window.roomCases.audit.buildings)
     equal(entries.reduce((a,b)=>a+b.numbered,0),window.roomCases.audit.numbered)
    }
    if(t===60){
     const audit=await window.repeatCensus()
     equal(audit,window.roomCases.audit)
     equal(query.coverage().revision,audit.revision)
     equal(audit.missing.concat(audit.extra),[])
     equal(audit.primary+audit.unknown,audit.numbered)
    }
    if(t===120)return {entries:observed,audit:window.roomCases.audit}
   }
   if(n===5){
    if(t===0){
     const lib=await locate('LIB','323'),event=await locate('DC','1568')
     equal([lib.capacity.event,event.capacity.event],[35,45])
     equal([!!lib.booking.study,!!event.booking.study],[false,false])
     const seven=[]
     for(const label of ['F','3a','3b','3c','3d','3e','3f']){
      const study=await locate(label==='F'?'DC':'LIB',label)
      check(study.booking.study,label)
      seven.push(study.id)
     }
     equal(new Set(seven).size,7)
    }
    if(t===60){
     observed=await window.consumerQueries(query,window.roomCases.ids)
     const result=window.checkSquares(indexDetail,await locate('DC','1350'),manifest.day)
     equal(result,['square-1','square-2',['square-1'],'missing',0])
     equal(run.inspect().pages,0)
    }
    if(t===120)return observed
   }
   if(n===6||n===8){
    const f=window.roomCases.fixture
    const read=async(key,fn)=>{
     await restart(key)
     const h=await isolated.service.open(f.id)
     try{return fn(h)}finally{h.release()}
    }
    if(t===0){
     reference=await read(n===6?f.old:f.now,h=>found(h.find(n===6?'X01':'X02')))
    }
    if(t===60&&n===6){
     observed=await read(f.now,h=>{
      equal(h.find('X01').status,'missing')
      const current=found(h.find('X02'))
      equal(current.id,reference.id)
      equal(current.history.map(k=>k.label),['X01','X02'])
      return [reference.id,reference.label,current.label]
     })
    }
    if(t===60&&n===8){
     equal(reference.booking.study,'old-resource')
     observed=await read(f.split,h=>{
      const old=h.get(reference.id)
      equal(old.status,'retired')
      equal(h.find('X02').status,'missing')
      equal(old.record.successors,h.select().map(r=>r.id))
      equal(h.select({channel:new Set(['study'])}),[])
      return [old.record.id,old.record.successors]
     })
     await restart(f.split,'0'.repeat(64))
     equal(isolated.service.status,'unavailable')
     await rejects(isolated.service.open(f.id),'Incompatible parent')
     await read(f.split,h=>equal(h.get(reference.id).status,'retired'))
    }
    if(t===120){
     invalidate()
     equal((await locate('DC','1350')).capacity.normal,252)
     return observed
    }
   }
   if(n===1){
    if(t===0){
     opened=await query.open(dc)
     const [a,b,c]=['1350','1351','1350A'].map(k=>found(opened.find(k)))
     equal([a.type,b.type,c.type],['lecture hall','lecture hall','mechanical'])
     equal([a.capacity.normal,b.capacity.normal,a.doors.length,b.doors.length],[252,250,4,6])
     equal(new Set([a.id,b.id,c.id]).size,3)
     reference=a.id
     equal(found(opened.at(1,walk.p.x,walk.p.z)).id,a.id)
     observed=[a.id,b.id,c.id]
     opened.release()
    }
    if(t===60){
     const mc=await locate('MC','4020'),rch=await locate('RCH','101')
     const a=await locate('QNC','1501'),b=await locate('QNC','1502')
     equal([mc.floor,mc.capacity.normal,rch.levels,rch.capacity.normal],[4,126,[1,2],352])
     equal([a.floor,b.floor,a.physical.normal,a.capacity.normal,b.capacity.normal],[1,1,48,null,123])
     check(a.id!==b.id,'QNC duplicate')
     observed.push(mc.id,rch.id,a.id,b.id)
    }
    if(t===120){
     equal((await locate('DC','1350')).id,reference)
     return observed
    }
   }
   if(n===2){
    if(t===0){
     const stc=await locate('STC','0050'),dwe=await locate('DWE','3522A')
     equal([stc.floor,stc.capacity.normal,stc.physical.normal,assignable(stc)],[-1,155,152,152])
     equal([(await locate(' stc ',' 0050 ')).id,(await locate(' dwe ',' 3522a ')).id],[stc.id,dwe.id])
     equal([stc.label,dwe.label],['0050','3522A'])
     reference=dwe.id
     observed=[stc.id,dwe.id]
    }
    if(t===60){
     equal((await query.locate('STC','50')).status,'missing')
     check((await locate('DWE','3522')).id!==reference,'Lost suffix')
     await rejects(query.locate('1350'),'missing-parent')
     const a=await locate('DWE','3522A'),b=structuredClone(a)
     b.id='test-second'
     const build=()=>indexDetail({parent:a.parent,rows:[a,b]},a.parent,2,manifest.day)
     b.capacity.normal=-1
     await rejects(Promise.resolve().then(build),'Invalid room')
     b.capacity.normal=48
     await rejects(Promise.resolve().then(build),'Duplicate room label')
     b.floor=2;b.levels=[2];b.sheets=['2']
     const fixture=build()
     equal(fixture.find(a.label).candidates,[a.id,b.id])
     equal([3,2].map(level=>found(fixture.find(a.label,level)).id),[a.id,b.id])
    }
    if(t===120)return observed
   }
   if(n===3){
    if(t===0){
     reference=(await locate('DC','1350')).id
     equal(run.inspect().pages,0)
     await restart()
     old=isolated
     const path=revision+'/'+buildings.find(b=>b.id===dc).digest+'.json'
     late=hold(path);bad=hold(path)
     ctrl=new AbortController()
     first=rejects(old.service.open(dc,ctrl.signal),'AbortError')
     second=rejects(old.service.open(dc),'AbortError')
     await late.ready
     equal(old.inspect().reads,1)
    }
    if(t===30){ctrl.abort();await first;equal(old.inspect().reads,1)}
    if(t===60){
     await restart()
     await second
     equal(old.inspect().aborts,2)
     newer=isolated
     first=rejects(newer.service.open(dc),'Integrity failure')
     await bad.ready
    }
    if(t===90){
     await late.complete()
     await bad.complete(true)
     await first
     equal([old.inspect().publications,newer.inspect().publications,newer.inspect().failures],[0,0,1])
     opened=await newer.service.open(dc)
     equal(found(opened.find('1350')).id,reference)
     opened.release();opened.release()
     counts=newer.inspect()
     equal([counts.publications,counts.handles,counts.reads,counts.pages],[1,0,0,0])
    }
    if(t===120){
     const index=hold(revision+'/index.json')
     const prior=restart()
     await index.ready
     old=isolated
     await restart()
     await index.complete()
     await prior
     equal([old.inspect().ready,isolated.inspect().ready],[0,1])
     invalidate()
     return {retry:counts,stopped:history}
    }
   }
  }
  async function ownerSample(){
   const a=await id('DC'),b=await id('MC')
   const recorder=window.budgetMeter?.costs.recordCosts(()=>({}),window.realNow)
   const start=realNow(),h=await query.open(a),cold=realNow()-start
   const h2=await query.open(b)
   const costs=recorder?.closeFrame()
   const peak=run.inspect()
   equal(peak.pages,2)
   h.release();h2.release()
   recorder?.disconnect()
   return {cold,peak,costs,after:run.inspect()}
  }
  window.probe={task,replay,ownerSample,hold,restart,invalidate,query,id,
   get current(){return isolated?.service??query},
   trace:()=>({live:run.inspect(),isolated:isolated?.inspect(),history})}
  return ()=>{invalidate();delete window.probe}
 }
}
