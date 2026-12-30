import {readFileSync} from 'node:fs'

// Reuse the independent airless data without importing a running test suite.
export function horizons(){
  const weather=readFileSync(new URL('../../../tests/weather.test.mjs',import.meta.url),'utf8')
  return JSON.parse(weather.match(/const horizons\s*=\s*(\[[\s\S]*?\n\])/)[1])
}

// This function runs unchanged in the feature host and in the Node regressions.
export function verify({n,rows},qa=walk.ephemerisQA,clock=walk.clockQA.live()){
  const UW={x:161.84,z:0},K={x:4207.84,z:2222.2},campus={x:-72.828,z:-44.444}
  const service=qa.service(),{at,day}=service,rad=Math.PI/180
  const readings=[],dates=[],before=clock.now()
  let assertions=0
  function ok(value,detail){
    if(!value)throw Error('Ephemeris '+n+' '+JSON.stringify(detail))
    assertions++
  }
  function near(a,b,tolerance){ok(Math.abs(a-b)<=tolerance,{a,b,tolerance})}
  function sample(p,t){
    const r=at(p,t)
    for(const v of [r.sun,r.moonDirection]){
      near(Math.hypot(...v),1,1e-6)
      ok(Object.isFrozen(v),v)
    }
    ok(Object.isFrozen(r)&&r.moonPhase>=0&&r.moonPhase<1&&r.illuminated>=0&&r.illuminated<=1,r)
    readings.push(r)
    return r
  }
  function date(p,d){
    const record=day(p,d),{start,end}=record
    dates.push({p,d,record})
    ok(Object.isFrozen(record)&&start<end,record)
    const seen=new Set()
    for(const kind of ['sunrise','sunset','civilDawn','civilDusk','moonrise','moonset']){
      const lunar=kind.startsWith('moon'),rising=/rise|Dawn/.test(kind)
      const residual=t=>{
        const r=at(p,t)
        return (lunar?r.moonAltitude+34/60+r.moonDiameterDeg/2:r.altitude+(kind.startsWith('civil')?6:50/60))*(rising?1:-1)
      }
      let prev=start-1
      ok(Object.isFrozen(record[kind]),kind)
      for(const event of record[kind]){
        const {instant:t,minute,fold,offset}=event
        ok(Object.isFrozen(event)&&t>prev&&t<end&&!seen.has(t),event)
        seen.add(t)
        prev=t
        const r=at(p,t),local=clock.at(t)
        ok(r.date===d&&event.date===d&&offset===r.offset&&fold===r.fold&&minute===local.minute,event)
        ok(clock.resolve(d,local.minuteOfDay,local.second,local.millisecond)[fold]===t,event)
        near(event.azimuth,lunar?r.moonAzimuth:r.azimuth,1e-10)
        ok(residual(t-1000)<0&&residual(t+1000)>0&&residual(t-1)<0&&residual(t)>=0,{event,kind})
      }
    }
    return record
  }
  const june='2026-06-21',winter='2026-12-21'
  if(n===1){
    const j=date(UW,june),w=date(UW,winter),k=date(K,june)
    for(const [r,rise,set,dawn,dusk,east,west,seconds] of [
      [j,341,1266,305,1302,56,304,55510],[w,471,1008,439,1041,122,238,32222]]){
      for(const [kind,minute] of Object.entries({sunrise:rise,sunset:set,civilDawn:dawn,civilDusk:dusk})){
        ok(r[kind].length===1,kind)
        near(r[kind][0].minute,minute,2)
      }
      near(r.sunrise[0].azimuth,east,1)
      near(r.sunset[0].azimuth,west,1)
      near(r.daylightMs/1000,seconds,30)
      near(r.daylightMs,r.sunset[0].instant-r.sunrise[0].instant,0)
    }
    near(k.daylightMs/1000,55503,30)
    near((j.daylightMs-k.daylightMs)/1000,8.98,1)
  }
  if(n===2){
    for(const [p,d,rise,set] of [[UW,'2026-12-16',725,null],[UW,'2026-12-17',744,17],[UW,winter,856,312],[K,winter,856,311]]){
      const r=date(p,d)
      ok(r.moonrise.length===1&&r.moonset.length===Number(set!==null),r)
      near(r.moonrise[0].minute,rise,3)
      if(set!==null){
        near(r.moonset[0].minute,set,3)
        ok(r.moonset[0].instant<r.moonrise[0].instant,r)
      }
      if(d===winter){
        near(r.moonset[0].azimuth,303,1)
        near(r.moonrise[0].azimuth,55,1)
      }
    }
    const transit=sample(UW,Date.parse('2026-12-22T03:18Z'))
    near(transit.moonAltitude,71.9,.2)
    near(transit.illuminated,.943,.01)
  }
  if(n===3){
    const phases=['09T00:52','17T05:42','24T01:28','30T18:59'].map(s=>Date.parse('2026-12-'+s+'Z'))
    for(const [i,t] of phases.entries()){
      const a=sample(UW,t),b=sample(K,t),error=Math.abs(a.moonPhase-i/4)
      near(Math.min(error,1-error),0,.001)
      near(a.moonPhase,b.moonPhase,0)
      if(i)for(const p of [UW,K]){
        const r=sample(p,(phases[i-1]+t)/2)
        ok(r.phaseState===(i<3?'waxing':'waning'),r)
      }
    }
    for(const id of [10,301])ok(rows.filter(r=>r[0]===id).length===15,id)
    for(const [body,when,a,h,illumination] of rows){
      const r=sample(campus,Date.parse(when+'Z')),v=body===10?r.sun:r.moonDirection
      const expected=[Math.sin(a*rad)*Math.cos(h*rad),Math.sin(h*rad),-Math.cos(a*rad)*Math.cos(h*rad)]
      const angle=Math.acos(Math.min(1,v.reduce((s,n,i)=>s+n*expected[i],0)))/rad
      const error=body===301?Math.abs(100*r.illuminated-illumination):0
      ok(angle<(body===10?.025:.098)&&error<.26,{body,when,angle,error})
      readings.push({body,when,angle,error})
    }
  }
  if(n===4){
    for(const [d,h,span] of [['2026-03-08',7,23],['2026-11-01',6,25]]){
      const shift=days=>new Date(Date.parse(d)+days*86400000).toISOString().slice(0,10)
      const prev=date(UW,shift(-1)),r=date(UW,d),next=date(UW,shift(1))
      ok(r.start===prev.end&&r.end===next.start&&r.end-r.start===span*3600000,d)
      const t=Date.parse(d+'T0'+h+':00Z'),a=sample(UW,t-1),b=sample(UW,t)
      near(clock.at(t-1).minute,7200000/60000-1/60000,1e-12)
      near(clock.at(t).minute,h===7?180:60,0)
      for(const field of ['sun','moonDirection']){
        const u=a[field],v=b[field],dot=u.reduce((s,x,i)=>s+x*v[i],0)
        const cross=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3])
        ok(Math.atan2(Math.hypot(...cross),dot)/rad<.00001,field)
      }
    }
    ok(clock.resolve('2026-03-08',150).length===0,'gap')
    const matches=clock.resolve('2026-11-01',90)
    const a=sample(UW,matches[0]),b=sample(UW,matches[1])
    ok(matches.length===2&&a.fold===0&&b.fold===1&&a.offset===-240&&b.offset===-300&&
      a.instant===Date.parse('2026-11-01T05:30Z')&&b.instant-a.instant===3600000,matches)
    near(b.moonAltitude-a.moonAltitude,10.374,.1)
  }
  if(n===5){
    const low=946702800000,high=253402318799999
    for(const p of [{x:-37061.36,z:52221.7},{x:43858.64,z:-58888.3}]){
      for(const t of [low,high]){
        const r=sample(p,t),d=date(p,r.date)
        ok(t===low?d.start===t&&r.accuracy==='modelled':d.end===t+1&&r.accuracy==='extrapolated',r)
      }
    }
    date(UW,'2028-02-29')
    const original=JSON.stringify(qa.stats())
    for(const fn of [()=>at({x:-37062.36,z:0}),()=>at({x:43859.64,z:0}),()=>at({x:0,z:52222.7}),
      ()=>at({x:0,z:-58889.3}),()=>at(UW,low-1),()=>at(UW,high+1),()=>at(UW,NaN),()=>at(UW,Infinity),
      ()=>day(UW,'2100-02-29'),()=>at({...UW,y:NaN}),()=>day({...UW,z:Infinity},june)]){
      let error
      try{fn()}catch(e){error=e}
      ok(error instanceof RangeError&&JSON.stringify(qa.stats())===original,String(fn))
    }
    const consecutive=Array.from({length:17},(_,i)=>date(UW,'2026-06-'+String(i+1).padStart(2,'0')))
    const {dayEntries,searches}=qa.stats()
    const again=day(UW,'2026-06-01')
    ok(dayEntries===16&&qa.stats().searches===searches+1&&again!==consecutive[0]&&
      JSON.stringify(again)===JSON.stringify(consecutive[0]),'day cache')
  }
  ok(clock.now()===before&&dates.length+readings.length>0,'query affected clock or missing reading')
  return {assertions,readings,dates,stats:qa.stats()}
}
