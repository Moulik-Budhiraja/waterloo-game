// These execute in the frozen game. No actors, persistent decisions or
// deposits are manufactured for the acceptance checks.
export function departure(){
  const qa=walk.comfortQA,p={x:57.8,y:5.207,z:58.1}
  const outside=qa.at({...p,enclosure:{exposure:'open'}})
  const first=qa.resident(outside,false,.5)
  const env=walk.environmentQA.sandbox(outside.instant),child=qa.attach(env)
  try{
    child.setDraw(.5)
    const read=exposure=>child.at({...p,enclosure:{exposure}})
    env.replacePins('check',{celsius:-10,humidityPct:85})
    const inside=read('inside'),covered=read('covered')
    const coat=child.resident(inside,false,.5),parka=child.resident(covered,false,.5)
    env.replacePins('check',{celsius:8,humidityPct:85})
    const student=read('covered'),before=child.current()
    const proposals=[.049,.05].map(r=>child.resident(student,true,r))
    if(child.current()!==before)throw Error('Resident query changed the revision')
    // The unreserved proposal is discarded. Read a new destination after
    // the door crossing and a change of local conditions.
    env.replacePins('check',{local:[{surface:'room/foyer',values:{celsius:21,humidityPct:40}}]})
    const retry=child.resident(child.at({...p,surface:'room/foyer',enclosure:{exposure:'inside'}}),true,.049)
    const original={accessible:true,waitMs:0}
    const stops=[{accessible:false,sheltered:true,waitMs:1},{accessible:true,sheltered:true,waitMs:60000},
      {accessible:true,sheltered:true,waitMs:30000}]
    const choice=child.chooseWait(first.wait,original,stops)
    return {outside,first,inside,coat,covered,parka,proposals,retry,before:before.revision,
      shortest:stops.indexOf(choice),fallback:child.chooseWait(first.wait,original,[stops[0]])===original,
      writes:env.bytes().writes,failures:env.trace().failures}
  }finally{child.stop();env.stop()}
}

export function water(){
  const qa=walk.comfortQA,s=qa.current()
  const air=walk.environmentQA.sandbox(s.instant),child=qa.attach(air)
  try{
    const freeze=qa.film(s,{contactC:-4,liquidMm:1,iceMm:0,hours:1})
    const thaw=qa.film(s,{...freeze,contactC:4,hours:1})
    air.replacePins('check',{celsius:20,humidityPct:50})
    const dry=child.current()
    const result=child.film(dry,{...thaw,contactC:20,hours:1})
    const zero=child.film(dry,{...result,hours:0})
    const boundary=child.film(dry,{...result,contactC:0,hours:1})
    let rejected=false
    try{child.film(dry,{...result,hours:1,liquidMm:-1})}
    catch(e){rejected=e instanceof RangeError&&child.current()===dry}
    return {freeze,thaw,result,zero,boundary,rejected,writes:air.bytes().writes}
  }finally{child.stop();air.stop()}
}

export function measure({keys,timed}){
  const qa=walk.comfortQA,s=qa.current()
  const points=keys.map(key=>{
    const [x,z]=key.split('_').map(n=>Number(n)*256+128)
    return {x,y:0,z,enclosure:{exposure:'open'}}
  })
  function budget(){
    let nodes=0
    walk.scene.traverse(()=>nodes++)
    const {calls,triangles,textures,geometries}=walk.info()
    return {nodes,calls,triangles,textures,geometries,loaded:walk.terrain.all.size,pending:walk.terrain.pending.size}
  }
  const before=budget(),times=[]
  let sum=0,count=0
  if(timed){
    const batch=points.slice(0,141)
    for(let i=0;i<110;i++){
      const t=performance.now()
      for(const p of batch)sum+=qa.at(p).celsius
      if(i>=10)times.push(performance.now()-t)
    }
    times.sort((a,b)=>a-b)
  }else for(const p of [...points,...points.toReversed()]){
    const local=qa.at(p)
    for(const field of ['revision','instant','celsius','humidityPct','windKmh','apparent','humidex','windChill','dewPointC','vapourHPa']){
      if(local[field]!==s[field])throw Error(field+' mismatch at '+JSON.stringify(p))
    }
    if(local.exposure!=='open'||local.wind[0]!==3||local.wind[1]!==4)throw Error('Exposure or vector changed')
    count++
  }
  return {before,after:budget(),stable:s===qa.current(),revision:s.revision,count,sum,
    p50:times[49],p95:times[94],times,failures:walk.environmentQA.trace().failures}
}

export function consumers(){
  const qa=walk.comfortQA,p={x:57.8,y:5.207,z:58.1}
  const s=qa.at(p),hit=walk.surfaceWeatherQA.probe(p)
  const {wind,exposure,celsius,humidityPct,windChill,humidex,dewPointC,vapourHPa}=s
  const body={wind,exposure,celsius,humidityPct,windChill,humidex}
  const film=qa.film(s,{liquidMm:1,iceMm:0,hours:1,contactC:null})
  const decision=qa.resident(s,true,{residentId:'student-1'})
  const thermal={celsius,hours:1}
  return {hit,s,example:{
    'seasonal-phenology':qa.anchors(s.date),'snow-cover-accumulation':thermal,'lake-and-pond-ice':thermal,
    'ice-and-black-ice':film,'surface-weather-layer':film,'frost-and-dew':{dewPointC,condensation:film.condensation},
    'summer-heat-and-drought':{humidex,celsius,humidityPct,driedMm:film.driedMm},'steam-and-breath':{celsius,vapourHPa},
    'wardrobe-generator':decision,'weather-body-responses':body,'body-temperature':body,
    'weather-reactions':decision.wait,'resident-scheduler':decision.wait
  }}
}
