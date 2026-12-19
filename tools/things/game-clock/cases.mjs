// Run inside the frozen game and in the focused Node regressions.
export function cases(n,qa=window.walk.clockQA){
  let assertions=0
  const eq=(a,b)=>{
    if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify({n,actual:a,expected:b}).slice(0,800))
    assertions++
  }
  const rejects=fn=>{let caught=false;try{fn()}catch{caught=true}eq(caught,true)}
  const E=Date.parse('2026-12-17T14:59:59Z'),day=86400000
  const c=qa.create(E,{calendarId:'uw'})
  const date=d=>c.calendar('uw',d,d)[0]
  const req=(id,untilMs)=>({owner:'test',id,untilMs,reason:'wait'})
  const fields=r=>[r.minuteOfDay,r.second,r.millisecond,r.offset]
  if(n===1){
    const r=c.now()
    eq([r.dayOfWeek,r.season,r.term,r.phase,r.minuteOfDay],[4,'winter','fall','exams',599])
    for(const [ms,m,s,f] of [[999,599,59,999],[1,600,0,0],[60000,601,0,0]]){
      c.step(ms/1000);eq(fields(c.now()),[m,s,f,-300])
    }
    for(const [t,d,m,s,f] of [[946702800000,'2000-01-01',0,0,0],[253402318799999,'9999-12-31',1439,59,999]]){
      eq(c.at(t).date,d);eq(fields(c.at(t)),[m,s,f,-300])
    }
    rejects(()=>c.at(946702799999));rejects(()=>c.at(253402318800000));eq(c.now().instant,E+61000)
    const a=qa.create(E)
    for(let i=0;i<60;i++)a.step(1/60)
    eq(a.now().instant,E+1000)
  }
  if(n===2){
    for(const [d,h,start,end,span] of [['2026-03-08',7,-300,-240,23],['2026-11-01',6,-240,-300,25]]){
      const t=Date.parse(d+'T0'+h+':00Z')
      eq(fields(c.at(t-1)),[119,59,999,start]);eq(fields(c.at(t)),[h===7?180:60,0,0,end])
      eq(c.boundary(new Date(Date.parse(d)+day).toISOString().slice(0,10),0)-c.boundary(d,0),span*3600000)
    }
    eq(c.resolve('2026-03-08',150),[]);eq(c.boundary('2026-03-08',150),Date.parse('2026-03-08T07:00Z'))
    const d='2026-11-01',a=Date.parse(d+'T05:30Z'),b=a+3600000
    eq(c.resolve(d,90),[a,b]);eq(c.at(b).fold,1);eq(c.nextOccurrence(d,90,a),b)
    const clock=qa.create(a-1)
    clock.registerSchedule('fold','times',{first:d,last:d,weekly:[{id:'wall',minute:90}],once:[{id:'first',instant:a},{id:'second',instant:b}]})
    eq(clock.skip(req('fold',b)).crossed.map(x=>x.instant),[a,a,b])
  }
  if(n===3){
    const rows=[
      [2026,105,406,214,222,409,424],[2026,511,805,0,0,807,820],[2026,909,1208,1010,1018,1210,1223],
      [2027,111,412,213,221,415,430],[2027,510,805,0,0,809,821],[2027,908,1207,1009,1017,1209,1223],
      [2028,110,407,219,227,412,429],[2028,508,801,0,0,804,819]]
    for(const [y,a,b,r,s,e,f] of rows){
      const when=(v,i)=>new Date(Date.UTC(y,Math.floor(v/100)-1,v%100+i)).toISOString().slice(0,10)
      for(const [v,before,on,after] of [[a,'between','classes','classes'],[b,'classes','classes','preparation'],
        [r,'classes','reading','reading'],[s,'reading','reading','classes'],[e,'preparation','exams','exams'],[f,'exams','exams','between']]){
        if(v)eq([-1,0,1].map(i=>date(when(v,i)).phase),[before,on,after])
      }
      eq(date(when(f,0)).emergency,true)
    }
    for(const [d,w] of Object.entries({'2026-04-06':5,'2026-08-04':1,'2026-08-05':3,'2027-04-12':5,'2027-08-03':1,
      '2027-08-04':5,'2027-08-05':4,'2028-07-31':1,'2028-08-01':1}))eq(date(d).teachingWeekday,w)
    eq(date('2027-08-03').dayOfWeek,2)
    const oct=c.calendar('uw','2026-10-09','2026-10-19')
    eq(oct.filter(x=>x.reading).length,9);eq(oct[3].holidays,['Thanksgiving'])
    eq([0,1,3,9,10].map(i=>[oct[i].dayOfWeek,oct[i].teachingWeekday]),[[5,5],[6,null],[1,null],[0,null],[1,1]])
    const year=c.calendar('uw','2026-01-01','2026-12-31')
    eq(year.flatMap(x=>x.holidays).length,9);eq(date('2026-08-03').observances,['Civic Holiday'])
    for(const [m,prev,next] of [['03','winter','spring'],['06','spring','summer'],['09','summer','autumn'],['12','autumn','winter']]){
      const t=c.boundary('2026-'+m+'-01',0)
      eq([c.at(t-1).season,c.at(t).season],[prev,next])
    }
    for(const y of [2028,2100])eq(c.at(c.boundary(y+'-02-28',0)+day).day,y===2028?29:1)
    eq(c.at(E+1500*day).source,'estimated');eq(c.at(E,'other').source,'unknown')
  }
  if(n===4){
    const thu='2026-12-17',fri='2026-12-18',call=c.boundary(fri,10),end=c.boundary(fri,180),target=c.boundary(fri,240)
    function run(split){
      const a=qa.create(E)
      a.registerSchedule('shop','hours',{weekly:[{id:'open',start:660,end:1620}],replace:[{date:fri,entries:[]}]})
      a.registerSchedule('bus','trip',{first:thu,last:thu,weekly:[{id:'ride',seconds:87000}]})
      a.registerSchedule('phone','call',{once:[{id:'ring',instant:call,kind:'interrupt',reason:'call'}]})
      const before=a.save(),preview=a.preview(req('1',target))
      eq(preview.reached,call);eq(a.save(),before);eq(qa.read().saves,0);eq(qa.trace(),[])
      if(split)a.skip(req('open',a.boundary(thu,660)))
      const r=a.skip(req('1',split?call:target))
      eq([r.status,r.reached,r.reasons],['interrupted',call,['call']])
      eq(r.crossed.at(-2).serviceDate,thu);eq(a.active('shop/hours').length,1)
      if(split)a.skip(req('2',end-1))
      eq(a.active('shop/hours',end-1).length,1);eq(a.active('shop/hours',end).length,0)
      a.skip(req('3',split?end:target))
      if(split)a.skip(req('4',target))
      eq(a.between('shop/hours',end,c.boundary(fri,1439)),[])
      return qa.trace().filter(e=>e.kind).map(e=>[e.kind,e.instant])
    }
    const events=run(false)
    eq(events,[['start',c.boundary(thu,660)],['departure',call],['interrupt',call],['end',end]])
    eq(run(true),events)
    const a=qa.create(E)
    a.registerSchedule('edge','list',{once:[{id:'old',instant:E},{id:'end',instant:E+1}]})
    eq(a.skip(req('edge',E+1)).crossed.map(x=>x.instant),[E+1])
  }
  if(n===5){
    const states={a:0,b:0},request=req('1',E+3000)
    let remove,attempts=0
    for(const owner of ['b','a']){
      remove=c.participate(owner,{
        snapshot:()=>({count:states[owner]}),advance(){},validate(){},
        nextBoundary:after=>after<E+1000?{id:'first',instant:E+1000}:null,
        reduce(e,d,v){
          d.count++
          if(owner==='a'&&e.instant===E+1000){
            v.schedule({id:'later',instant:E+2000})
            rejects(()=>c.skip(request));attempts++
          }
        },
        commit:d=>states[owner]=d.count,restore:d=>states[owner]=d.count
      })
    }
    qa.fault('reduce','b')
    eq(c.skip(request).status,'failed');eq(states,{a:0,b:0});eq(c.now().instant,E);eq(qa.trace(),[])
    qa.clearFault()
    const r=c.skip(request)
    eq(r.crossed.map(x=>[x.owner,x.instant-E]),[['a',1000],['b',1000],['a',2000]])
    eq(attempts,2);eq(c.skip(request),r);eq(states,{a:2,b:1})
    remove();remove()
    const next=req('2',E+5000),p=c.preview(next)
    c.registerSchedule('a','more',{once:[{instant:E+4000,id:'new'}]})
    eq(c.skip({...next,revision:p.revision}).status,'stale');eq(c.now().instant,E+3000)
    rejects(()=>c.registerSchedule('a','more',{}));rejects(()=>c.registerSchedule('a','x',{mask:[true]}))
    rejects(()=>c.resolve('2026-02-30',0));rejects(()=>c.skip(req('3',E)));rejects(()=>c.step(NaN))
    rejects(()=>c.at(0));rejects(()=>c.skip(req('1',E+4000)))
    const old=c.step
    c.stop();c.stop()
    const fresh=qa.create(E,{restart:true})
    rejects(()=>old(1));eq(fresh.now().instant,E+3000);eq(qa.trace(),[])
  }
  if(n===10){
    let sum=0
    const times=[]
    for(let i=0;i<6;i++){
      const t=performance.now()
      for(let j=0;j<100000;j++)sum+=c.now().minute+c.now().dayKey+c.now().dayOfWeek
      times.push(performance.now()-t)
    }
    const median=times.slice(1).sort((a,b)=>a-b)[2]
    eq(sum>0&&median<=10,true);eq(qa.read().saves,0);eq(c.now()===c.now(),true)
    return {assertions,median,sum,times}
  }
  if(n===11){
    for(const count of [1000,0]){
      const a=qa.create(E)
      const once=Array.from({length:count},(_,i)=>({id:String(i),instant:E+(i+1)*60000})).reverse()
      a.registerSchedule('long','list',{once})
      const r=a.skip(req('1',E+30*day))
      eq((r.reached-E)/60000,43200);eq(r.crossed.length,count)
      eq(qa.trace().filter(x=>x.kind).length,count)
      eq(r.crossed.every((x,i)=>x.instant===E+(i+1)*60000),true)
    }
  }
  if(!assertions)throw Error('Missing assertions')
  return {assertions}
}
