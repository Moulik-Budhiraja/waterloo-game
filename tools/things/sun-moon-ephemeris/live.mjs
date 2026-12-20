// Playwright serializes each function into the game's own execution context.
export function lighting({E,t,index}){
  const w=walk,q=w.ephemerisQA,s=q.service(),air=w.gfx.air
  const a=s.at(E,t),env=w.environmentQA.at(E),view=q.effective(E),city=w.environmentQA.current()
  const sun=air.toSun.value.toArray(),moon=air.toMoon.value.toArray(),phase=air.moonPhase.value
  const light=w.sun.position.clone().sub(w.sun.target.position).normalize().toArray()
  const rod=a.sun[1]>0?Math.hypot(a.sun[0],a.sun[2])/a.sun[1]:null
  let assertions=0
  function near(x,y,limit=1e-6){
    if(!(Math.abs(x-y)<=limit))throw Error('Light '+x+' vs '+y)
    assertions++
  }
  function vector(x,y){for(let i=0;i<3;i++)near(x[i],y[i])}
  if(JSON.stringify(a)!==JSON.stringify(s.current())||city.instant!==t||city.season!==(index?'winter':'summer'))
    throw Error('Incorrect publication')
  for(const v of [sun,env.sun,[view.east,view.up,view.south]])vector(v,a.sun)
  for(const v of [moon,env.moonDirection,[view.lunar.x,view.lunar.y,view.lunar.z]])vector(v,a.moonDirection)
  for(const value of [phase,env.moonPhase,view.moon,view.lunar.phase])near(value,a.moonPhase)
  near(view.altitude,a.altitude)
  near(a.altitude,[70,23.1,-7.367][index],.2)
  const d=s.day(E,a.date)
  near(view.sunrise,d.sunrise[0].minute,0)
  near(view.sunset,d.sunset[0].minute,0)
  if(index<2){
    vector(light,sun)
    near(rod,[.364,2.344][index],.03)
    if(!(light[2]>0&&Math.abs(light[0])<.01))throw Error('Transit direction')
  }else{
    near(city.light,0)
    if(rod!==null||air.twilight.value<=.78)throw Error('Unexpected solar beam')
    vector(light,moon)
  }
  if(w.environmentQA.trace().failures.length)throw Error('Failed provider')
  const wind=w.windQA.sample(E),weather=w.weatherQA.service.current(),season=w.phenologyQA?.service.current()
  near(wind.instant,t,0);near(weather.effective.instant,t,0)
  if(season)near(season.instant,t,0)
  wind.wind.forEach((v,i)=>near(v,env.wind[i]))
  vector(weather.effective.sun,city.sun)
  return {assertions,sun,moon,phase,light,rod,view,a,env,city,wind,season,twilight:air.twilight.value}
}

export function survey({points,epoch}){
  const w=walk,q=w.ephemerisQA,s=q.service(),env=w.environmentQA
  const city=env.current(),initial=s.current(),before=q.trace()
  let assertions=0
  function near(a,b,tol=1e-6){
    if(!(Math.abs(a-b)<=tol))throw Error('Survey '+a+' vs '+b)
    assertions++
  }
  const sites=points.map(([x,z])=>({x,y:6.002,z}))
  const readings=sites.map(p=>{
    const a=s.at(p,epoch),r=env.at(p),v=q.effective(p)
    near(a.latitude,43.47-p.z/111110);near(a.longitude,-80.542+p.x/80920)
    near(r.instant,epoch,0);near(r.revision,city.revision,0)
    for(const value of [r.moonPhase,v.moon,v.lunar.phase])near(value,a.moonPhase)
    for(const vector of [r.sun,[v.east,v.up,v.south]])vector.forEach((x,i)=>near(x,a.sun[i]))
    for(const vector of [r.moonDirection,[v.lunar.x,v.lunar.y,v.lunar.z]])vector.forEach((x,i)=>near(x,a.moonDirection[i]))
    return {p,a,sun:r.sun,moon:r.moonDirection,ray:r.sun.map(n=>-n),exposure:r.exposure}
  })
  if(s.current()!==initial||env.current()!==city)throw Error('Observer changed player or city')
  if(readings.length<148)throw Error('Missing manifest observers')
  for(const k of ['sun','moon'])near(new Set(readings.map(r=>r[k].join(','))).size,sites.length,0)
  const uw=readings[1].a
  for(const [i,seconds] of [[2,12],[5,4.2216],[6,11.419968]])
    near((readings[i].a.localSiderealDeg-uw.localSiderealDeg)*240,seconds,.001)
  near(readings[2].a.altitude-uw.altitude,.02,.001)
  for(const i of [3,5,6])readings[i].ray.forEach((x,j)=>near(x,-readings[i].a.sun[j]))
  const dc=sites[4],above=env.at({...dc,y:dc.y+4})
  above.sun.forEach((x,i)=>near(x,readings[4].sun[i],0))
  const box=env.sandbox(epoch,{sky:'Clear'}),indoor=[]
  try{
    q.register(box)
    for(const clearSky of [true,false]){
      const sample=box.at({...dc,enclosure:{exposure:'inside',clearSky}})
      sample.sun.forEach((x,i)=>near(x,above.sun[i]))
      near(sample.light,+clearSky,0);indoor.push(sample)
    }
  }finally{box.stop()}
  const flight=[]
  try{
    for(const [i,p] of sites.slice(0,7).entries()){
      q.flight({...p,y:450})
      const a=s.current()
      w.gfx.air.toSun.value.toArray().forEach((x,j)=>near(x,readings[i].sun[j]))
      w.gfx.air.toMoon.value.toArray().forEach((x,j)=>near(x,readings[i].moon[j]))
      near(a.longitude,readings[i].a.longitude,0)
      flight.push(a)
    }
  }finally{q.flight()}
  w.render()
  const after=q.trace()
  if(env.current()!==city||JSON.stringify(s.current())!==JSON.stringify(initial)||after.local<=before.local||
    after.city!==before.city||env.trace().failures.length)throw Error('Flight cancellation or provider count')
  w.gfx.air.toSun.value.toArray().forEach((x,i)=>near(x,initial.sun[i]))
  return {assertions,readings,indoor,flight,before,after}
}

export function pins({E,epoch}){
  const env=walk.environmentQA,q=walk.ephemerisQA,s=q.service(),p={...E,surface:'test'}
  const a=s.at(E,epoch),log=[]
  let assertions=0
  function ok(result,message){
    if(!result)throw Error('Sandbox '+message)
    assertions++
  }
  function near(x,y){ok(Math.abs(x-y)<=1e-6,x+' vs '+y)}
  function same(v,r=a){
    const {lunar}=v
    ;[v.east,v.up,v.south].forEach((x,i)=>near(x,r.sun[i]))
    ;[lunar.x,lunar.y,lunar.z].forEach((x,i)=>near(x,r.moonDirection[i]))
    near(v.moon,r.moonPhase);near(lunar.phase,r.moonPhase);near(v.altitude,r.altitude)
  }
  for(const sky of ['Clear','Partly cloudy','Overcast','Fog','Rain','Snow']){
    const b=env.sandbox(epoch,{sky})
    try{
      b.supply('test',{exposure:'open',shadow:false})
      const off=q.register(b),original=q.effective(p,b)
      same(original)
      b.replacePins('debug',{global:{sun:[0,1,0],moonPhase:.5},local:[{surface:'test',values:{moonDirection:[1,0,0]}}]})
      const pinned=q.effective(p,b)
      same(pinned,{sun:[0,1,0],altitude:90,moonPhase:.5,moonDirection:[1,0,0]})
      same(q.effective(E,b),{...a,sun:[0,1,0],altitude:90,moonPhase:.5})
      ok(b.at(p).origins.altitude==='pin','sun provenance')
      b.capture({sun:[0,-1,0]});b.refresh()
      const held=q.effective(p,b)
      near(held.altitude,-90);near(b.at(p).light,0)
      for(const v of [pinned,held])ok(v.sunrise===original.sunrise&&v.sunset===original.sunset,'pinned events')
      b.release();b.clearPins('debug')
      same(q.effective(p,b))
      ok(JSON.stringify(a)===JSON.stringify(s.at(E,epoch)),'astronomy mutated')
      let rejected=false
      try{q.register(b)}catch(e){rejected=e.name==='RangeError'}
      ok(rejected,'duplicate')
      const old=b.deferred('sun-moon-ephemeris')
      off();off()
      const next=b.restart()
      try{
        q.register(next)
        const prior=next.current()
        old()
        ok(prior===next.current()&&!next.trace().failures.length,'late callback')
        same(q.effective(E,next))
      }finally{next.stop()}
      log.push({sky,original,pinned,held})
    }finally{b.stop()}
  }
  const automatic=env.sandbox(epoch)
  try{
    q.register(automatic)
    automatic.inject({source:'Open-Meteo',time:epoch,celsius:19,code:0,cloud:0,wind:9,direction:257,rate:0})
    const sample=q.effective(E,automatic)
    same(sample)
    ok(sample.reported===true&&automatic.current().source==='report','automatic report')
    log.push({sample})
  }finally{automatic.stop()}
  for(const bad of [null,()=>{throw Error('fault')},()=>({sun:[1,0,0],moonPhase:1})]){
    const b=env.sandbox(epoch,{sky:'Clear'})
    try{
      if(bad)b.register('fault','sun-moon-ephemeris',bad)
      same(q.effective(E,b),s.at({x:-72.828,z:-44.444},epoch))
      ok(b.trace().failures.length===Number(!!bad),'fallback')
    }finally{b.stop()}
  }
  return {assertions,log}
}

// Additional live boundary checks, after the ordinary walk. No clock
// cursor writes or travel beyond the streamed map.
export async function boundaries(){
  const w=walk,q=w.ephemerisQA,s=q.service(),c=w.clockQA.live()
  const before=c.now().instant
  const run={x:303.506,z:667.09},d=s.day(run,'2026-12-21')
  const steps=[]
  const sample=(t,open)=>{
    w.clockQA.pin(t,'Clear')
    w.update(0,true)
    const {x,y,z}=w.p,a=s.at({x,y,z},t),v=q.effective({x,y,z})
    if(JSON.stringify(a)!==JSON.stringify(s.current())||a.offset!==v.offset||w.waterloo.projection()!==t||
      w.site.westOpen!==w.pets.westOpen||open!==undefined&&open!==w.site.westOpen)throw Error('Boundary '+t)
    for(const [key,dir] of [['toSun',a.sun],['toMoon',a.moonDirection]]){
      const vector=w.gfx.air[key].value.toArray()
      if(!dir.every((n,i)=>Math.abs(n-vector[i])<=1e-6))throw Error(key+' drift')
    }
    steps.push({t,x,y,z,fold:a.fold,offset:a.offset,moon:a.moonAltitude,open:w.site.westOpen})
  }
  for(const [name,opening] of [['sunrise',true],['sunset',false]]){
    const t=d[name][0].instant
    sample(t-1,!opening);sample(t,opening)
  }
  if(!await w.go(170.55,123.83,1.4,.16))throw Error('Ring Road snap')
  if(s.current().longitude!==s.at({x:170.55,z:123.83}).longitude)throw Error('Stale observer')
  const folds=c.resolve('2026-11-01',90)
  for(const t of folds)sample(t)
  const [first,second]=steps.slice(-2)
  if(first.fold!==0||second.fold!==1||Math.abs(second.moon-first.moon-10.374)>.1)throw Error('Fold lost')
  for(const t of [Date.parse('2026-03-08T06:59:59.999Z'),Date.parse('2026-03-08T07:00Z')])sample(t)
  if(steps.at(-2).offset!==-300||steps.at(-1).offset!==-240||before!==c.now().instant)throw Error('Gap or cursor')
  w.clockQA.unpin()
  if(s.current().instant!==before)throw Error('Unpin')
  return steps
}
