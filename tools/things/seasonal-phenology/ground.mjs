// These functions run in the frozen game with recorder seconds independent
// of game time. The detached instance only replaces the two upstream readers.
export function water(second){
  const qa=walk.phenologyQA,s=qa.service,clock=walk.clockQA
  const check=(value,label)=>{if(!value)throw Error(label)}
  const near=(a,b)=>check(Math.abs(a-b)<1e-6,a+' expected '+b)
  if(second<4){
    const mm=[0,5,12.5,20][second],stress=[1,1,.5,0][second]
    qa.setWater(mm)
    const g=s.ground('turf')
    near(g.U,1);near(g.V,1);near(g.S,stress);near(g.growth,1-stress)
    check(g.source==='fixture'&&g.dry===(stress>=.5)&&g.state===(stress>=.5?'dry':'growing'),'stress threshold')
    return g
  }
  if(second===4){
    qa.setWater(5)
    const a=s.ground('turf',s.current(),{irrigationMm:15}),b=s.ground('turf')
    const sedge=s.ground('sedge',s.current(),{inundated:true}),sealed=s.ground('sealed')
    near(a.waterMm,20);near(b.waterMm,5);near(a.growth,1);near(b.growth,0)
    near(sedge.S,0);near(sealed.growth,0)
    return {a,b,sedge,sealed}
  }
  const previous=s.current()
  let error
  try{qa.setWater(-1)}catch(e){error=e.name}
  check(error==='RangeError'&&s.current()===previous&&s.ground('turf').waterMm===5,'invalid water published')
  qa.clearOverrides()
  const august=s.current().instant,july=Date.UTC(2026,6,26,16),span=336*3600000
  const child=qa.attach(clock.create(august)),d=child.service
  const a=d.ground('turf'),b=d.ground('turf',d.at(july))
  near(a.liquidMm,28);near(b.liquidMm,0)
  check(a.inferred&&b.inferred,'unlabelled fallback')
  const calls=[]
  const off=d.supplyHistory('rain-test',(from,through)=>{
    calls.push([from,through])
    return {liquidMm:through===august?28:0}
  })
  const supplied=[d.ground('turf'),d.ground('turf',d.at(july))]
  check(calls.length===2&&calls.every(([from,to])=>to-from===span),'wrong interval')
  check(supplied.every(x=>x.source==='rain-test'&&!x.inferred),'provider ignored')
  near(supplied[0].S,a.S);near(supplied[1].S,b.S)
  off();off()
  check(d.ground('turf').inferred&&child.notifications===2,'history cleanup')
  child.stop();clock.stop()
  // Natural history is independent of the instantaneous QA rain pin.
  const w=walk.weatherQA,env=walk.environmentQA
  const natural=s.ground('turf'),observed=w.service.totals(august-span,august)
  near(natural.liquidMm,observed.liquidMm)
  check(natural.source==='weather-system','missing installed weather')
  env.replacePins('season-check',{wind:[0,0],celsius:15,humidityPct:60,sky:'Rain',
    precipitation:'rain',rateMmH:3,cloud:1,storm:false})
  check(env.current().rateMmH===3,'rain pin absent')
  near(s.ground('turf').liquidMm,natural.liquidMm)
  env.replacePins('season-check',{wind:[0,0],celsius:15,humidityPct:60,sky:'Clear',
    precipitation:'none',rateMmH:0,cloud:0,storm:false})
  // Change the actual planner, retaining the same projection and pins.
  w.bind({'*':{1:.999,2:.5}})
  let changed
  try{
    changed=s.ground('turf')
    near(changed.liquidMm,w.service.totals(august-span,august).liquidMm)
    near(changed.liquidMm,0)
  }finally{w.unbind()}
  near(s.ground('turf').liquidMm,natural.liquidMm)
  return {error,a,b,supplied,calls,natural,observed,changed}
}

export function ground(second){
  const qa=walk.phenologyQA,s=qa.service,c=walk.clockQA
  const check=(value,label)=>{if(!value)throw Error(label)}
  const near=(a,b)=>check(Math.abs(a-b)<1e-6,a+' expected '+b)
  if(second<3){
    const g=s.ground('turf')
    near(g.G,[0,31/37,1][second]);near(g.U,[0,0,4/14][second])
    near(g.V,g.G)
    if(second===0)check(g.state==='inactive','winter growth')
    if(second===1)near(g.growth,31/37)
    check(g.melt===(second===1),'melt')
    return g
  }
  const clock=c.create(s.current().instant)
  const noon=(m,d,y=2026)=>clock.resolve(new Date(Date.UTC(y,m-1,d)).toISOString().slice(0,10),720)[0]
  let child=qa.attach(clock)
  function sweep(q){
    q.setDepartures(0,0)
    const r=q.service
    const keys=r.keys().filter(key=>!['deciduous','evergreen'].includes(r.profile(key).form))
    const values=[]
    for(const mm of [0,20]){
      q.setWater(mm)
      for(const key of keys){
        const p=r.profile(key)
        for(const [m,d] of [p.B,p.F,p.C,p.P,p.E,[6,1],[6,8],[6,15],[9,1],[9,8],[9,15],[1,15]]){
          const when=r.at(noon(m,d)),g=r.ground(key,when)
          check(g.growth>=0&&g.growth<=1&&g.S>=0&&g.S<=g.U,key+' bounds')
          near(g.S,mm?0:g.U)
          near(g.growth,g.V*(1-g.S))
          if((m===6||m===9)&&d===8)near(g.U,.5)
          if(m===1)check(g.state==='inactive',key+' dormancy')
          const local=r.ground(key,when,{liquidMm:20-mm})
          near(local.S,mm?g.U:0)
          near(r.ground(key,when).S,g.S)
          values.push([g.growth,g.S,g.V,local.growth])
        }
      }
    }
    return {keys:keys.length,values}
  }
  try{
    if(second===3){
      const a=sweep(child)
      child=child.restart()
      const b=sweep(child)
      check(JSON.stringify(a)===JSON.stringify(b),'restart drift')
      return {profiles:a.keys,samples:a.values.length,recovered:true}
    }
    const from=noon(1,15),through=noon(1,15,2027)
    const totals={}
    for(const key of ['oak','sugar-maple']){
      const p=s.profile(key),cuts=[from,...[p.B,p.F,p.C,p.P,p.E,...p.flowers.flat(),...p.release.flat()]
        .map(([m,d])=>noon(m,d)),through].sort((a,b)=>a-b)
      for(const condition of [{fertility:'fertile'},{dead:true}]){
        const direct=s.between(key,from,through,condition)
        const segments=cuts.slice(1).map((end,i)=>[cuts[i],end])
        for(const order of [segments,segments.toReversed()]){
          const sum={leaf:0,petal:0,seed:0}
          for(const [start,end] of order){
            const interval=s.between(key,start,end,condition)
            for(const k in sum)sum[k]+=interval[k]
          }
          for(const k in sum){
            near(sum[k],direct[k]);near(sum[k],condition.dead?0:1)
          }
          totals[key+(condition.dead?'-dead':'')]=sum
        }
      }
    }
    return totals
  }finally{child.stop();c.stop()}
}
