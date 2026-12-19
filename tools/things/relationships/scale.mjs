export function scale(create,attach,clockQA,measure){
  const U=29827983,week=10080
  function check(ok,label){if(!ok)throw Error(label)}
  const groups=[['Waterloo',121436],['Kitchener',256885],['term',62179]]
  const r=create(U),ids=[]
  for(const [city,count] of groups){
    check(r.range(city,count),'range '+city)
    for(let i=0;i<count;i++){
      const id=r.resolve(city,i)
      check(id===JSON.stringify([city,i])&&r.get(id)?.id===id,'identity '+city+' '+i)
      if(!i)ids.push(id)
    }
  }
  check(r.size()===440500&&r.size()*(r.size()+1)/2===97020345250,'population')
  const [a,b,c]=ids,s=attach(r)
  check(!s.snapshot().length&&ids.every(id=>!r.current(id).present),'unloaded')
  if(measure)return measure(s,[a,b])
  const owner='off-screen-resident-simulation'
  for(const [i,actor,subject] of [[1,a,b],[2,b,c]]){
    const expected={[actor]:r.get(actor).revision,[subject]:0}
    const event={kind:'visit',actor,subject,minute:U,receipt:'visit'+i,fact:'visit'+i}
    check(s.apply(owner,i,expected,[event]).status==='committed','visit')
    check(s.apply(owner,i,expected,[event]).status==='duplicate','visit replay')
  }
  const before=s.snapshot()
  check(before.length===4&&before.every(e=>e.tuple.join()==='1,2,1,0,0'),'four directed visits')
  r.unit('Kitchener/new',-45,1,'Kitchener')
  check(r.commit('housing-registry',1,{[a]:1},[{kind:'move',id:a,household:'Kitchener/new'}]).status==='committed','move')
  const body={},unbind=r.bind(a,'walk',body)
  check(r.forBody(body)===a,'bind')
  unbind()
  const release=r.bind(c,'walk',body)
  check(r.forBody(body)===c&&s.read(c,a).stage==='stranger','reuse')
  release()
  const data=r.save(),social=s.save()
  s.stop();r.stop()
  const next=create(U,undefined,data),t=attach(next,social)
  check(next.members('Kitchener/new').includes(a)&&JSON.stringify(t.snapshot())===JSON.stringify(before),'restore')
  const clock=clockQA.create(U*60000)
  clock.subscribe('resident-model',e=>next.advanceTo(Math.floor(('reached' in e?e.reached:e.instant)/60000)))
  const request={owner:'travel',id:'week',reason:'visit',durationMs:week*60000}
  check(clock.preview(request).status==='complete','preview')
  const abort=clock.participate('travel',{snapshot:()=>({}),advance(){},reduce(){},nextBoundary:()=>null,
    validate:()=>false,commit(){},restore(){}})
  check(clock.skip(request).status==='failed','abort')
  abort()
  check(next.minute()===U&&JSON.stringify(t.snapshot())===JSON.stringify(before),'draft leaked')
  const rows=JSON.stringify(t.save().rows)
  check(clock.skip(request).status==='complete'&&next.minute()===U+week,'skip')
  check(rows===JSON.stringify(t.save().rows)&&t.snapshot().every(e=>e.tuple.join()==='0,1,0,0,0'),'lazy cooling')
  const regular=create(U,undefined,data),ordinary=attach(regular,social)
  for(let i=1;i<=week;i++)regular.advanceTo(U+i)
  check(JSON.stringify(ordinary.snapshot())===JSON.stringify(t.snapshot()),'ordinary advance')
  const notices=[]
  t.subscribe({id:a},e=>notices.push(e))
  check(next.commit('life-events-and-ageing',1,{[a]:2},[{id:a,kind:'death'}]).status==='committed','death')
  check(clock.step(week*60).status==='complete','second week')
  check(notices.length===1&&notices[0].changes.length===2&&notices[0].reasons[0]==='death','death notification')
  const restored=attach(create(U,undefined,next.save()),t.save())
  for(const service of [t,restored]){
    for(const [x,y] of [[a,b],[b,a]])check(service.read(x,y).liking===1&&service.read(x,y).frozenAt===U+week,'frozen')
    for(const [x,y] of [[b,c],[c,b]])check(service.read(x,y).liking===0,'living')
    check(service.contacts(b,{living:false})[0]?.to===a&&!service.contacts(b,{stage:'friend'}).length,'filters')
    check(!service.decide('hire',b,a,{open:true,eligible:true,qualified:true,referral:true}).allowed,'deceased hire')
  }
  clock.stop()
  return {people:440500,directions:before.length,frozen:t.read(b,a).liking,living:t.read(b,c).liking}
}

export function benchmark(s,ids){
  if(!ids[0]||!ids[1]||ids[0]===ids[1])throw Error('unresolved identities')
  const entries=Array.from({length:100000},(_,i)=>ids[i%2]),times=[],before=s.snapshot().length
  for(let j=0;j<6;j++){
    let hits=0
    const start=performance.now()
    for(const id of entries)if(s.read(id,'player').trust===0)hits++
    const elapsed=performance.now()-start
    if(hits!==100000||s.snapshot().length!==before)throw Error('read mismatch')
    if(j)times.push(elapsed)
  }
  const median=[...times].sort((a,b)=>a-b)[2]
  if(median>50)throw Error('slow reads '+times)
  return {times,median,before}
}
