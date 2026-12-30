// This function also runs unmodified inside the frozen game document.
export function verify(n,qa=window.walk.weatherQA){
  const Q=1791306000000,H=3600000,largest=1-1/4294967296
  const output={check:n},samples=[]
  function ok(condition,message){if(!condition)throw Error('Weather '+n+' '+message)}
  const eq=(a,b)=>ok(JSON.stringify(a)===JSON.stringify(b),JSON.stringify(a)?.slice(0,280)+' != '+JSON.stringify(b)?.slice(0,280))
  function near(a,b){ok(Math.abs(a-b)<=1e-6,a+' != '+b)}
  function rejects(fn,name='RangeError'){
    try{fn()}catch(e){if(e.name===name)return;throw e}
    throw Error('Missing '+name)
  }
  const around=x=>[x-1e-6,x,x+1e-6].filter(y=>y>=0&&y<1)
  let s=qa.sandbox(17,Q)
  const date=m=>'2026-'+String(m).padStart(2,'0')+'-06'
  const O={1:.2,2:.2,8:.6}
  function force(all,days={}){qa.force({'*':all,...days})}
  function at(t){const r=s.at(t);samples.push(r);return r}
  function eventKeys(a,b){
    const events=[...s.between(a,b)].filter(x=>x.type==='boundary')
    let prior=a
    for(const event of events){
      const t=event.instant
      ok(t>prior&&t<=b,'event order')
      eq(s.at(prior).nextBoundary,t)
      eq(s.at(t-1).nextBoundary,t)
      eq(s.at(t-1).state,event.previousState)
      eq(s.at(t).state,event.state)
      ok(s.at(t+1).nextBoundary>t,'exhausted early')
      prior=t
    }
    ok(s.at(prior).nextBoundary>b,'missed key')
    return events
  }
  if(n===1){
    output.initial=qa.read()
    const wet=[17.7,12.9,13.2,13.5,13.4,12.7,13.2,11.2,12,14.7,14.8,15]
    const snow=[16.1,11.9,9,3.3,.18,0,0,0,0,.91,6.5,14.4]
    const rain=[5.6,5,6.9,11.5,13.22,12.7,13.2,11.2,12,13.79,11.6,6.9]
    const cm=[43.7,30.3,26.5,7.3,.4,0,0,0,0,1.4,13,37.2]
    const water=[66.3,46.1,57,81.2,80.2,80.5,96.2,67.2,75.2,71,74.9,54.9]
    const dates=[2026,2028].flatMap(y=>Array.from({length:y===2026?365:366},(_,i)=>new Date(Date.UTC(y,0,1+i)).toISOString().slice(0,10)))
    const future=()=>dates.slice(279,287).map(d=>{
      const p=s.plan(d)
      return [p,p.phases.map(f=>s.at(f.peakStart).rateMmH)]
    })
    const runs=output.runs=[]
    for(const seed of [17,0,4294967295]){
      s=qa.sandbox(seed,Q)
      const plans=dates.map(d=>s.plan(d))
      eq(new Set(plans.map(p=>p.dayKey)).size,731)
      for(const order of [dates,dates.toReversed()]){
        qa.clear()
        const forward=order===dates
        for(const [i,d] of order.entries()){
          const p=s.plan(d)
          if(JSON.stringify(p)!==JSON.stringify(plans[forward?i:plans.length-1-i]))throw Error('Plan mismatch '+d)
        }
        eq(s.stats().cached,10)
      }
      const monthly=[],annual=Array(6).fill(0)
      for(let i=0;i<12;i++){
        const d=date(i+1),D=new Date(Date.UTC(2026,i+1,0)).getUTCDate()
        const W=Math.round(100*wet[i]),S=Math.round(100*snow[i]),R=Math.round(100*rain[i]),B=S+R-W
        const count=[0,0,0,0]
        function probe(u){
          force({1:u})
          const phases=s.plan(d).phases
          return phases.length===2?0:!phases.length?3:phases[0].family==='snow'?1:2
        }
        for(let j=0;j<100*D;j++)count[probe((j+.5)/(100*D))]++
        eq(count,[B,S-B,W-S,100*D-W])
        for(const u of [0,largest,...[B,S,W].flatMap(b=>around(b/(100*D)))])
          eq(probe(u),[B,S,W].filter(b=>u>=b/(100*D)).length)
        let h=0,r=0
        for(const [draw,weight] of [[.1,.45],[.45,.35],[.8,.15],[.95,.05]]){
          force({1:0,3:draw})
          const a=s.plan(d).phases.find(x=>x.family==='snow')
          if(a)h+=weight*a.amountMm*S/100
          force({1:S/(100*D),4:draw})
          const b=s.plan(d).phases.find(x=>x.family==='liquid')
          r+=weight*b.amountMm*R/100
        }
        near(h,cm[i]);near(h+r,water[i])
        const measured=[(count[0]+count[1]+count[2])/100,(count[0]+count[1])/100,(count[0]+count[2])/100,count[0]/100,h,r+h]
        measured.forEach((v,j)=>annual[j]+=v)
        monthly.push({d,count,measured})
      }
      eq(monthly[0].count,[400,1210,160,1330])
      ;[164.3,62.29,123.61,21.6,159.8,850.7].forEach((v,j)=>near(annual[j],v))
      const old=s.plan(date(1))
      for(const u of [1,NaN,-1]){
        rejects(()=>force({1:0},{[date(1)]:{11:u}}))
        ok(s.plan(date(1))===old,'failed override evicted a plan')
      }
      qa.clear()
      const forecast=future()
      s=qa.restart()
      eq(future(),forecast)
      eq(qa.trace().writes,1)
      const history=plans.map(p=>[p.date,p.dayKey,p.airMassId,p.u,p.background,p.phases.map(f=>[f.id,f.kind,f.start,f.amountMm])])
      runs.push({seed,annual,monthly,forecast,history})
    }
    const signature=r=>r.forecast.map(([p])=>[p.background,p.phases.map(f=>[f.kind,f.amountMm,f.start])])
    ok(JSON.stringify(signature(runs[1]))!==JSON.stringify(signature(runs[2])),'unchanged weather across seeds')
  }

  if(n===2){
    force(O)
    const p=s.plan(date(10)).phases[0],a=Q-H,amount=69.6/13.79*.75
    eq([p.start,p.peakStart,p.peakEnd,p.end,p.retreatEnd],[a,Q,Q+2*H,Q+3*H,Q+4*H])
    const events=eventKeys(a-H-1,a+5*H)
    output.keys=events.map(x=>[x.instant,x.state,x.stage])
    for(const [hours,state,cloud,rate] of [
      [-1,'clear',.04,0],[-.5,'overcast',.52,0],[0,'overcast',1,0],[.5,'rain',1,amount/6],
      [1,'rain',1,amount/3],[3,'rain',1,amount/3],[3.5,'drizzle',1,amount/6],
      [4,'overcast',1,0],[4.5,'overcast',.52,0],[5,'clear',.04,0]
    ]){
      const t=a+hours*H,r=at(t)
      eq(r.state,state);near(r.cloud,cloud);near(r.rateMmH,rate)
      if(hours===-.5)near(r.wind[0],13.4/3.6)
      if(hours!==4.5)ok(events.some(x=>x.instant===t),'missing key '+hours)
      for(const ms of [-1,1]){
        const v=at(t+ms),h=hours+ms/H
        eq(v.stage,h< -1?'background':h<0?'approach':h<1?'rise':h<3?'peak':h<4?'fall':h<5?'retreat':'background')
        eq(v.precipitation,h<=0||h>=4?'none':h<.5||h>=3.5?'drizzle':'rain')
      }
    }
    eq(at(a+1).state,'drizzle')
    ok(at(a+1).rateMmH>0&&at(a+4*H-1).rateMmH>0,'tiny positive flow')
    const total=(x,y)=>s.totals(x,y).waterMm
    const left=total(a,a+H/2),right=total(a+H/2,a+4*H)
    near(left,.118292);near(left+right,amount);near(total(a,a+4*H),amount)
    output.integrals=[left,right,left+right]
    const sixth=date(10),seventh='2026-10-07',m=s.plan(sixth).end
    const joined={...O,11:.1}
    output.joins=[]
    for(const draw of [.5,.9]){
      force(O,{[sixth]:joined,[seventh]:{...O,4:draw}})
      const first=s.plan(sixth).phases[0],last=s.plan(seventh).phases[0]
      eq([first.start,last.end,first.id],[m-4*H,m+4*H,last.id])
      const b=69.6/13.79*(draw===.5?.75:2.5)
      for(const ms of [-1,0,1]){
        const r=at(m+ms)
        near(r.rateMmH,amount/3.5);eq([r.phaseId,r.state,r.stage],[first.id,'rain','peak'])
      }
      const keys=eventKeys(m-6*H,m+6*H)
      eq(keys.filter(e=>e.instant===m).length,1)
      for(const h of [-1,0,1])ok(keys.some(e=>e.instant===m+h*H),'missing rate knot')
      near(total(m-24*H,m),amount);near(total(m,m+24*H),b);near(total(m-24*H,m+24*H),amount+b)
      eq([...new Set([...s.between(m-6*H,m+6*H)].filter(e=>e.type==='segment').map(e=>e.phaseId))],[first.id])
      output.joins.push([first.id,amount,b,total(m-24*H,m+24*H)])
    }
    for(const u of around(.35)){
      force(O,{[sixth]:{...O,11:u}})
      eq(s.plan(sixth).phases[0].midnight,u<.35?m:null)
    }
    for(const override of [{[sixth]:joined,[seventh]:joined},{[sixth]:{...O,11:.35}},
      {[sixth]:joined,'2026-10-08':{...O,0:.1,1:.99}}]){
      force(O,override)
      eq(s.plan(sixth).phases[0].midnight,null)
    }
  }
  if(n===3){
    const labels=[]
    for(const u of [0,.085,.2,.45,.65,.99]){
      force({1:.99,2:u})
      const t=s.plan(date(10)).start
      labels.push(at(t+6*H).state)
      if(u===0){
        const weights=[4,4.5,5,8,8.5,9].map(h=>at(t+h*H).fog)
        eq(weights,[0,.5,1,1,.5,0])
        const changes=eventKeys(t+3*H,t+10*H).filter(e=>e.changed)
        eq(changes.map(e=>e.instant),[t+4.5*H,t+8.5*H+1])
      }
    }
    for(const [m,row] of [[1,{3:.2}],[1,{3:.9}],[1,{3:.9,5:0}],[1,{1:.55,6:0}],[7,{4:.2}],[7,{4:.5}],[7,{4:.9}]]){
      force({1:.2,...row})
      const f=s.plan(date(m)).phases[0]
      const peak=at(f.start+2*H)
      labels.push(peak.state)
      eq(peak.storm,f.kind==='thunderstorm')
      const timeline=eventKeys(f.start-1,f.end)
      const edges=timeline.filter(e=>e.changed).map(e=>e.state)
      const heavy=f.kind==='blowing snow'||f.kind==='thunderstorm'
      const light=f.family==='snow'?'flurries':'drizzle',middle=f.family==='snow'?'steady snow':'rain'
      eq(edges,heavy?[light,middle,f.kind,middle,light,'overcast']:f.kind===middle?[light,middle,light,'overcast']:[f.kind,'overcast'])
      const totals=s.totals(f.start,f.end)
      near(totals.freezingLiquidMm,f.kind==='freezing rain'?f.amountMm:0)
    }
    eq(labels,['fog','haze','clear','few clouds','broken','overcast','flurries','steady snow','blowing snow','freezing rain','drizzle','rain','thunderstorm'])
    output.labels=labels
    let checks=0
    for(let m=1;m<=12;m++){
      const d=date(m),{row,days}=s.plan(d)
      const ice=[.16,.16,.10,.02,0,0,0,0,0,.01,.06,.14][m-1]
      const storm=[0,0,.05,.2,.5,.8,.9,.8,.5,.15,.02,0][m-1]
      const fog=m>=3&&m<=5||m>=9&&m<=11?8:4,other=fog+(m>=6&&m<=9?6:1)
      const D=100*days,W=Math.round(row.wetDays*100)
      const thresholds=[fog/100,other/100,...[D-W,2*D-2*W,2*D-W].map(num=>(other*2*D+(100-other)*num)/(200*D))]
      for(const u of thresholds.flatMap(around)){
        force({1:.99,2:u})
        eq(s.plan(d).background,['fog','haze','clear','few clouds','broken','overcast'][thresholds.filter(b=>u>=b).length]);checks++
      }
      function phase(family,draws){
        force({1:family==='snow'?0:(row.wetDays+row.snowDays)/(2*days),...draws})
        checks++
        return s.plan(d).phases.find(p=>p.family===family)
      }
      for(const x of around(ice))eq(phase('liquid',{6:x}).kind,x<ice?'freezing rain':'rain')
      for(const x of around(storm))eq(phase('liquid',{4:.9,7:x}).kind,x<storm?'thunderstorm':'rain')
      if(row.snowDays)for(const x of around(.12)){
        eq(phase('snow',{3:.9,5:x}).kind,x<.12&&(m<=3||m>=11)?'blowing snow':'steady snow')
      }
      for(const x of [.45,.8,.95].flatMap(around)){
        const v=x<.45?.25:x<.8?.75:x<.95?2.5:5
        const liquid=phase('liquid',{4:x,7:.99})
        near(liquid.amountMm,(row.waterMm-row.snowCm)/row.liquidDays*v)
        eq(liquid.kind,v===.25?'drizzle':'rain')
        if(row.snowDays){
          const snow=phase('snow',{3:x,5:.99})
          near(snow.amountMm,row.snowCm/row.snowDays*v);eq(snow.kind,v<1?'flurries':'steady snow')
        }
      }
    }
    for(const d of ['2026-03-08',date(10),'2026-11-01']){
      const p=s.plan(d),length=(p.end-p.start)/H
      for(let i=1;i<length-5;i++)for(const u of around(i/(length-5))){
        force({1:.3,8:u})
        eq((s.plan(d).phases[0].start-p.start)/H,u<i/(length-5)?i:i+1)
        checks++
      }
    }
    output.conditionalChecks=checks
  }
  if(n===4){
    const zero=Object.fromEntries(Array.from({length:12},(_,i)=>[i,0]))
    force(zero)
    function mixed(d,late){
      const p=s.plan(d)
      eq(p.phases.map(x=>[(x.start-p.start)/H,(x.end-p.start)/H,x.family]),[[1,5,'snow'],[late,late+4,'liquid']])
      ok(p.phases[0].retreatEnd<p.phases[1].start-H,'overlap')
      const events=eventKeys(p.start,p.end)
      eq(events.filter(e=>e.stage==='peak'&&s.at(e.instant-1).stage!=='peak').length,2)
      return p
    }
    const jan=mixed(date(1),14),totals=s.totals(jan.start,jan.end)
    near(totals.newSnowCm,.678571);near(totals.liquidMm,1.008929);near(totals.waterMm,1.6875)
    for(const u of around(.5)){
      force({...zero,10:u})
      eq(s.plan(date(1)).phases.map(p=>p.family),u<.5?['snow','liquid']:['liquid','snow'])
    }
    force(zero)
    const march=mixed('2026-03-08',13),nov=mixed('2026-11-01',15)
    eq([(march.end-march.start)/H,(nov.end-nov.start)/H],[23,25])
    eq(march.start,Date.parse('2026-03-08T05:00Z'))
    eq(at(Date.parse('2026-03-08T07:00Z')).stage,'peak')
    const folded=s.clock.resolve(nov.date,90)
    eq(folded.map(t=>at(t).e),[.5,1])
    near(s.at(folded[0]).rateMmH*2,s.at(folded[1]).rateMmH)
    for(const d of ['2026-03-08','2026-11-01']){
      force({1:.99,2:0})
      eq(at(s.clock.resolve(d,270)[0]).fog,.5)
      eq(at(s.clock.resolve(d,480)[0]).fog,1)
    }
    force(zero)
    const min=946702800000,max=253402318799999
    eq(at(min).date,'2000-01-01');eq(at(max).date,'9999-12-31');eq(at(max).nextBoundary,null)
    rejects(()=>s.at(min-1));rejects(()=>s.at(max+1));rejects(()=>s.plan('2100-02-29'))
    for(const day of ['2028-02-29','2026-12-31','2026-05-31']){
      const d=s.plan(day),b=d.end
      eq(at(b-1).date,day);eq(at(b).date,d.next.date)
      const x=(H-1)/(2*H)
      near(s.at(b-1).celsius,d.row.celsius+(d.next.row.celsius-d.row.celsius)*x*x*(3-2*x))
      near(s.at(b).celsius,(d.row.celsius+d.next.row.celsius)/2)
      for(const field of ['cloud','humidityPct','visibilityM','rateMmH'])near(s.at(b-1)[field],s.at(b)[field])
      eventKeys(b-2*H,b+2*H)
    }
    for(const m of [6,7,8,9])eq(s.plan(date(m)).phases.map(p=>p.family),['liquid'])
    const front={...O,0:.9},sixth={[date(10)]:{...O,0:.1}}
    force(front,sixth)
    const winner=s.plan(date(10)).dayKey
    const mass=['2026-10-07',date(10),'2026-10-05'].map(d=>s.plan(d))
    eq(mass.map(p=>p.airMassId),[winner,winner,winner])
    s=qa.sandbox(0,Q-H/2)
    force(front,sixth)
    const before=qa.read()
    eq(before.reading.stage,'rise')
    const stale=s
    s=qa.restart()
    rejects(()=>stale.current(),'AbortError')
    eq(qa.read().forced,0)
    force(front,sixth)
    eq(qa.read(),before);eq(qa.trace().writes,1)
    for(const stage of ['before','after']){
      qa.fault(stage)
      rejects(()=>qa.restart(),'Error')
      eq(qa.trace().registrations,0)
      qa.fault('none');s=qa.restart()
      eq(qa.trace().registrations,1)
    }
    for(const data of [{seed:-1,model:1},{seed:42,model:2}]){
      const bytes=JSON.stringify({version:1,data})
      s=qa.sandbox(17,Q,{bytes})
      s.flush();eq(qa.trace().bytes,bytes);eq(qa.trace().writes,0);eq(s.durability(),'session')
    }
    for(const config of [{denied:true},{failWrite:true}]){
      s=qa.sandbox(4294967295,Q,config)
      const original=s.plan(date(10))
      eq(s.durability(),'session');eq(qa.trace().writes,0)
      s=qa.restart();eq(s.plan(date(10)),original)
      qa.fault('none');s.flush()
      eq(s.durability(),'durable');eq(qa.trace().writes,1)
      eq(JSON.parse(qa.trace().bytes),{version:1,data:{seed:4294967295,model:1}})
    }
    qa.stop();qa.stop()
    eq(qa.trace().registrations,0);rejects(()=>s.at(Q),'AbortError')
    // Extra case: stop inside a front, resume after it and repeat with a changed preset.
    s=qa.sandbox(17,Q-2*H)
    force(O)
    const seen=[]
    s.subscribe('observer',p=>seen.push([p.natural.state,p.effective.sky]))
    s.clock.registerSchedule('wake','alarm',{once:[{id:'bell',kind:'interrupt',instant:Q}]})
    const request={owner:'traveller',id:'1',reason:'wait',untilMs:Q+5*H}
    eq(s.clock.preview(request).status,'interrupted')
    eq(seen,[])
    const fault=s.clock.participate('fault',{snapshot:()=>0,nextBoundary:()=>null,advance(){throw Error('rollback')},
      reduce(){},validate(){},commit(){},restore(){}})
    eq(s.clock.skip(request).status,'failed');eq(seen,[]);fault()
    eq(s.clock.skip(request).reached,Q);eq(s.clock.skip(request).reached,Q)
    eq(seen,[['rain','Clear']])
    s.select('Snow')
    const snapshot=s.snapshotOverrides()
    eq(s.clock.skip({...request,id:'2'}).status,'complete')
    eq(seen,[['rain','Clear'],['rain','Snow'],['clear','Snow']])
    near(s.effectiveTotals(Q,Q+5*H,snapshot).newSnowCm,5*3.6792175370199374)
    s.select('Clear')
    eq(s.effectiveAt(Q,snapshot).sky,'Snow')
    eq(s.effectiveAt(Q,s.snapshotOverrides()).sky,'Clear')
    output.recovery={totals,winner,seen,trace:qa.trace()}
  }
  qa.stop()
  return {...output,samples}
}
