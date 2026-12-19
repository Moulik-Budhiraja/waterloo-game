export async function cases({catalogue,n}){
  const q=window.survey
  const equal=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify({n,a,b}))}
  const main='waterloo-public-library-main',mall='conestoga-mall',market='kitchener-market'
  const empty={people:[],households:[],fleet:[],edges:[]}
  const memory=()=>({rows:new Map(),getItem(k){return this.rows.get(k)??null},
    setItem(k,v){if(this.deny)throw Error('denied');this.rows.set(k,v)}})
  const config={catalogue,clock:q.now(),storage:memory(),batch:empty}
  await capture.prepare({'site-probe':config},12345)
  let {time,reader:r}=q.world()
  for(const p of catalogue.records)equal(r.publicView(p.id),q.live.publicView(p.id,q.now()))
  const at=(date,m)=>time.boundary(date,m)
  const start=(date,m,extra={})=>{
    q.prepare({...config,clock:at(date,m),storage:memory(),...extra})
    ;({time,reader:r}=q.world())
  }
  let serial=0
  function skip(minutes,preview=false){
    const result=time[preview?'preview':'skip']({owner:'qa',id:String(++serial),reason:'test',durationMs:minutes*60000})
    if(result.status!=='complete')throw Error(JSON.stringify(result))
  }
  const hours=(days,start,end)=>({url:'isolated',exceptions:{},week:Array.from({length:7},(_,i)=>days.includes(i)?[[start,end]]:[])})
  const log=[]
  if(n===3){
    const check=(expected,t=time.now().instant)=>{
      const s=r.status(main,'library',t)
      equal([s.open,r.publicView(main,t).services[0].open,r.access(main,'entry',{},t).allowed,
        r.approaches(main,'library',t).length===1,r.access(main,'entry',{},t,'out').allowed],
        [expected,expected,expected,expected,true])
      log.push([time.at(t).date,time.at(t).minute,s.open])
      return s
    }
    for(let d=14;d<=17;d++){
      start('2026-12-'+d,569)
      check(false);skip(1);check(true);skip(689);check(true);skip(1)
      equal(check(false).nextOpening,at('2026-12-'+(d+1),570))
    }
    for(const d of [18,19])for(const m of [1049,1050])check(m===1049,at('2026-12-'+d,m))
    for(const m of [779,780,959,960])check(m>=780&&m<960,at('2026-12-20',m))
    check(false,at('2026-10-11',780));check(true,at('2026-12-24',809))
    equal(check(false,at('2026-12-24',810)).nextOpening,at('2026-12-29',570))
  }
  if(n===4){
    start('2026-10-17',1080)
    for(const m of [599,600,1079,1080])equal(r.status(mall,'mall',at('2026-10-17',m)).open,m>=600&&m<1080)
    const cinema={place:mall,service:'cinema',hours:hours([6],1020,1380)}
    r.attach('cinema',1,[cinema])
    equal(r.status(mall,'cinema').open,false)
    const off=r.attach('side',1,[{...cinema,route:'independent',entrance:6646999043}])
    equal([r.approaches(mall,'cinema').length,r.access(mall,'entry',{}).allowed],[1,false])
    equal(r.approaches(mall,'cinema')[0].node,6646999043)
    equal(r.access(mall,'independent',{}).allowed,true)
    off();off();equal(r.status(mall,'cinema').open,false)
    const bar=(minute)=>{
      start('2026-10-16',minute)
      const h=hours([5],1200,1560)
      r.attach('night',1,[{place:mall,service:'bar',hours:h,late:true},{place:mall,service:'bar',hours:h,route:'street'}])
    }
    bar(1319)
    for(const delta of [0,1,120,119,1]){
      if(delta)skip(delta)
      const v=r.status(mall,'bar')
      log.push([v.open,v.late])
    }
    equal(log,[[true,false],[true,true],[true,true],[true,true],[false,false]])
    for(const preview of [false,true]){
      bar(1199)
      const batches=[]
      r.subscribe(mall,b=>batches.push(b))
      skip(361,preview)
      equal(batches.length,preview?0:1)
      if(!preview)equal(batches[0].crossed.filter(v=>v.service==='bar').map(v=>[v.open,v.late]),
        [[true,false],[true,true],[false,false]])
    }
    for(const [date,from,to,duration] of [['2026-03-08',150,240,60],['2026-11-01',90,150,120]]){
      start(date,0)
      const h=hours([0],from,to)
      r.attach('dst',1,[{place:mall,service:'dst',hours:h},{place:mall,service:'dst',route:'street',hours:h}])
      const batches=[]
      r.subscribe(mall,b=>batches.push(b))
      skip(360)
      const edges=batches[0].crossed.filter(c=>c.service==='dst')
      equal(edges.map(v=>v.open),[true,false])
      equal((edges[1].instant-edges[0].instant)/60000,duration)
      equal(edges[0].instant,at(date,from))
    }
  }
  if(n===5){
    const sat='2026-12-19',saveKey='waterloo.thing.1.landmark-register'
    for(const m of [419,420,839,840]){
      equal(['outdoor','hall'].map(z=>r.access(market,z,{},at(sat,m)).allowed),[m===420||m===839,false])
    }
    for(const z of ['outdoor','hall'])equal(r.access(market,z,{},at('2026-12-20',720)).allowed,false)
    const op={place:market,kind:'phase',phase:'operating',reason:'restored'}
    const plan=zone=>{
      equal(r.approaches(market,'market').map(a=>a.zone),[zone])
      equal(r.publicView(market).services.map(s=>[s.place,s.zone]),[[market,zone]])
      equal(['outdoor','hall'].map(z=>r.access(market,z,{}).allowed),[zone==='outdoor',zone==='hall'])
    }
    for(const deny of [false,true]){
      const storage=memory()
      start(sat,720,{storage});plan('outdoor')
      q.world().checkpoint()
      const before=storage.getItem(saveKey)
      storage.deny=deny
      const batches=[]
      r.subscribe(market,b=>batches.push(b))
      equal(r.change(market,1,0,op).status,'committed');plan('hall')
      equal(r.change(market,1,0,op).status,'duplicate')
      equal(r.change(market,1,0,{...op,reason:'different'}).status,'conflict')
      equal(batches.length,1)
      if(deny){
        equal(r.persistence().status,'pending');equal(storage.getItem(saveKey),before)
        storage.deny=false
      }
      q.world().checkpoint();equal(r.persistence().status,'durable')
      start(sat,720,{storage});plan('hall')
      equal(r.change(market,1,0,op).status,'duplicate')
      log.push(r.persistence())
    }
    const storage=memory(),raw='{"version":2,"data":{"future":true}}'
    storage.setItem(saveKey,raw);start(sat,720,{storage})
    equal(r.persistence().status,'newer');q.world().checkpoint();equal(storage.getItem(saveKey),raw)
  }
  if(n===6){
    const data=structuredClone(catalogue),p=data.records.find(p=>p.id===main)
    p.zones[1]={...p.zones[1],id:'desk',wholeFloor:true,kind:'staff',portal:'staff',role:'librarian'}
    const source='library-test',storage=memory(),id='A',role='librarian',provider='employers-and-workplaces'
    const batch={...empty,people:[{id,role,household:'H',age:30,name:'A',languages:['en'],appearance:{},
      duty:role,work:main,shift:[540,1080]}],households:[{id:'H',members:[id],vehicles:[],incomeBand:0,home:null}],
      aliases:[[source,id,id]]}
    const setup=()=>{
      start('2026-12-19',720,{catalogue:data,storage,batch,source})
      r.attach(provider,1,[{place:main,service:'library',positions:[{role,provider,zone:'desk',key:'post',source,
        person:id,shift:hours([6],540,1080)}]}])
      return q.world().residents
    }
    const people=setup(),h=await r.near([1360,420,1450,490])
    try{
      for(const [level,kinds] of [[0,['public']],[1,['staff']],[undefined,['public','staff']]]){
        const zones=r.zoneAt(h,main,level,1404,453)
        equal(zones.map(z=>z.kind),kinds);equal(zones.some(z=>z.grant),false)
      }
    }finally{h.release()}
    equal(r.access(main,'window',{}).allowed,false)
    equal(people.resolve(source,id),id)
    const minute=people.minute(),assignment={provider,key:'post',place:main,duty:role,primary:true,start:minute-180,end:null}
    const presence=(zone,level)=>({kind:'fact',id,provider,key:'presence',version:1,value:{place:main,zone,level,x:1404,z:453}})
    const commit=(serial,...ops)=>equal(people.commit(provider,serial,{A:serial-1},ops).status,'committed')
    commit(1,{kind:'commitment',id,provider,key:'post',version:1,value:true},{kind:'assignment',id,value:assignment},{kind:'activity',id,value:{decision:'work',reason:'shift',
      place:main,goal:'serve',obstacle:'',start:minute,end:null}},presence('desk',1))
    const staff=()=>r.staff(main,role)
    equal(staff().people,[id])
    const w=staff().positions[0]
    equal([w.scheduled,w.duty,w.presence,w.eligible],[true,true,'present',true])
    equal([r.access(main,'staff',{id}).allowed,r.access(main,'staff',{}).allowed],[true,false])
    equal(r.staff(main,role,time.now().instant+60000).positions[0].presence,'unknown')
    commit(2,presence('public',0));equal(staff().people,[id]);equal(staff().positions[0].eligible,false)
    commit(3,{kind:'assignment',id,value:{...assignment,end:minute}})
    equal([staff().vacancies,r.access(main,'staff',{id}).allowed],[1,false])
    equal(people.register(source,1,batch),false)
    equal(q.world().saved.snapshot('resident-model').status,'durable')
    q.world().checkpoint()
    const restored=setup()
    equal([restored.resolve(source,id),restored.size(),staff().vacancies,r.access(main,'staff',{id}).allowed],[id,1,1,false])
    // An existing save can reject the replay because signatures are session-local.
    try{equal(restored.register(source,1,batch),false)}catch(error){equal(error.message,'Invalid resident data')}
    equal([restored.size(),restored.get(id).assignments.length,staff().people],[1,1,[]])
    log.push(staff())
  }
  equal(q.observe().readers,0)
  q.dispose()
  return log
}
