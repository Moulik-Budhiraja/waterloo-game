import {Music,radioClip} from '../../../src/things/original-music-pipeline/index.ts'
import {unpack} from '../../../src/things/original-music-pipeline/pages.ts'
import {ScopeIndex} from '../../../src/things/sound-asset-pipeline/scopes.ts'
import {Leases} from '../../../src/things/sound-asset-pipeline/leases.ts'

const check=(ok,why)=>{if(!ok)throw Error(why)}
const same=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b),JSON.stringify({a,b}).slice(0,500))
const wait=n=>new Promise(done=>setTimeout(done,n))
async function reject(fn){
  try{await fn()}catch(e){return String(e)}
  throw Error('Expected rejection: '+fn)
}
export async function catalogue({pack,report,scenario}){
  const draw=()=>{
    walk.render()
    const {calls,triangles}=walk.info()
    return {calls,triangles}
  }
  const before=draw(),host=new AbortController()
  const index=await unpack(pack)
  const music=new Music({revision:index.sound,subscribe:()=>()=>{}},host.signal,index,async hash=>pack.details[hash])
  const after=draw()
  same(before,after)
  const ids=index.rows.map(s=>s.id)
  same(ids,Array.from({length:512},(_,i)=>'qa-'+String(i+1).padStart(4,'0')))
  if(scenario==='capacity'){
    const field=walk.audioQA.bench(),times=[]
    check(field.median<10&&field.sums.every(n=>Math.abs(n-1190)<.00001),'field')
    for(let k=0;k<6;k++){
      let hits=0
      const t=performance.now()
      for(let j=0;j<10000;j++)if(music.summary(ids[j%512]).id)hits++
      times.push(performance.now()-t)
      same(hits,10000)
    }
    const median=times.slice(1).sort((a,b)=>a-b)[2]
    check(median<=50,'lookup time')
    host.abort()
    return {before,after,field,times,median}
  }
  const read=(filter,limit)=>{
    let cursor,pages=0
    const rows=[]
    do{
      const {rows:batch,next}=music.find(filter,cursor,limit)
      rows.push(...batch);pages++;cursor=next
    }while(cursor)
    return {rows,pages}
  }
  const counts=[]
  for(const limit of [32,64]){
    const {rows,pages}=read({},limit)
    same(rows.map(s=>s.id),ids);same(pages,512/limit);counts.push(pages)
  }
  const first=index.rows.find(s=>s.stations.length)
  same(first.languages.length,2)
  for(const language of first.languages)same(read({language},64).rows.filter(s=>s.id===first.id).length,1)
  const contracts={},dials={}
  for(const consumer of [...Object.keys(report.allocations),'radio-broadcast-system','music-and-dancing']){
    const {rows}=read({consumer},64)
    const works=new Set(rows.map(s=>s.work))
    same(works.size,report.allocations[consumer]??(consumer==='music-and-dancing'?8:456))
    const s=rows[0],route=s.routes.find(r=>r.consumer===consumer)
    const r=await music.resolve(s.id,1,route)
    check(r.track.credits.length&&r.track.grid.length&&r.track.markers.length&&s.tags.length,consumer)
    if(consumer==='dynamic-score'){
      same(new Set(rows.map(s=>s.theme)).size,8)
      same((await music.resolve(s.id,1,{...route,combination:'duo'})).variant.clips.length,2)
    }
    if(consumer==='venue-and-event-music')await music.resolve(s.id,1,{...route,cut:'backing'})
    contracts[consumer]={works:works.size,tags:s.tags,role:s.role}
  }
  for(const [station,consumer] of report.dials){
    const {rows}=read({consumer},64)
    for(const s of rows){
      const clip=radioClip(await music.resolve(s.id,1,s.routes[0]),station)
      if(s.routes[0].use==='song')same(clip.frames,10368000)
    }
    dials[station]=rows.length
  }
  const r=await music.resolve(first.id,1,first.routes[0])
  const project=seconds=>radioClip({...r,variant:{...r.variant,clips:[{...r.variant.clips[0],frames:seconds*48000}]}},first.stations[0])
  for(const n of [129,506])same(project(n).frames,n*48000)
  const cities=['Waterloo','Kitchener'].map(owner=>({owner,ids:read({},64).rows.map(s=>s.id)}))
  same(cities[0].ids,cities[1].ids)
  const failures=[await reject(()=>project(128)),await reject(()=>project(507)),
    await reject(()=>music.find({},{release:'old',id:first.id})),await reject(()=>music.find({},undefined,65)),
    await reject(()=>music.resolve(first.id,1,{...first.routes[0],cut:'full'}))]
  const bad=new Music({revision:index.sound,subscribe:()=>()=>{}},host.signal,index,async hash=>pack.details[hash]+'!')
  failures.push(await reject(()=>bad.track(first.id,1)))
  host.abort()
  return {counts,contracts,dials,failures,cities:cities.map(c=>[c.owner,c.ids.length])}
}

export async function transport({rows,scenario,pack}){
  const host=new AbortController(),bank=new Leases(host.signal,new ScopeIndex([],rows),d=>{
    check(d.status==='reviewed'&&d.assetId.startsWith('qa-'),'fixture')
  },(d,why)=>bank.withdraw(d.assetId,why))
  const stats=()=>({...bank.store.stats(),leases:bank.active})
  const events=[],requests=[],snapshots=[],failures=[]
  const api={revision:pack.sound,subscribe:fn=>bank.subscribe(fn),prepare:(...args)=>bank.prepare(...args),
    release:(...args)=>bank.release(...args),stats,verifyRights:()=>({approved:true}),
    lookup:id=>({available:true,deliveries:rows.filter(d=>d.assetId===id)})}
  const index=await unpack(pack)
  let now=Date.now(),stops=0
  const music=new Music(api,host.signal,index,async key=>pack.details[key],()=>now)
  const at=t=>{now=Date.now()+t;snapshots.push({t,...stats()})}
  music.subscribe(e=>events.push([now-Date.now(),e.event,e.token,e.reason]))
  bank.subscribe(e=>events.push([now-Date.now(),e.event,e.assetId,e.chunk,e.reason]))
  const real=window.fetch,gate=Promise.withResolvers(),begun=Promise.withResolvers()
  const hold=['survive','late-success','late-failure'].includes(scenario)
  window.fetch=async(url,options)=>{
    requests.push(url)
    if(hold&&requests.length===1){
      begun.resolve()
      await gate.promise
      if(scenario==='late-failure')throw Error('late failure')
      return real(url)
    }
    if(scenario==='partial'&&url.includes('layer-1-'))return new Response(null,{status:503})
    return real(url,options)
  }
  const resolve=(offset=192000,combination)=>music.resolve('qa-control',1,{consumer:'qa',use:'music',offset,combination})
  const stopped=[]
  const start=(r,id,controller=new AbortController())=>music.acquire(r,{id,generation:id==='new'?2:1,
    current:()=>!host.signal.aborted,stop:()=>{stops++;stopped.push(id)}},controller.signal)
  const drain=async()=>{
    await wait(30)
    for(let i=0;i<250&&stats().jobs;i++)await wait(10)
    const s=stats()
    same([s.jobs,s.leases,s.pins,s.reserved,s.resident,s.encoded,s.fetches,s.decodes,music.stats().groups],Array(9).fill(0))
    return s
  }
  const live=walk.sound.assets.stats()
  at(0)
  if(hold){
    const r=await resolve(),a=new AbortController(),b=new AbortController()
    const p=start(r,'a',a),q=start(r,'b',b)
    const settled=Promise.allSettled([p,q])
    await begun.promise
    at(100);a.abort()
    let replacement
    if(scenario!=='survive'){
      b.abort();at(150);replacement=start(r,'new')
    }
    at(200);gate.resolve()
    const results=await settled
    same(results.map(x=>x.status),['rejected',replacement?'rejected':'fulfilled'])
    const group=replacement?await replacement:results[1].value
    group.check()
    const first=group.leases[0].first
    same([requests.length,first.index,r.offset-first.first,stats().leases,stats().pins],[replacement?2:1,1,0,1,1])
    at(300);group.dispose();group.dispose()
  }else if(scenario==='partial'){
    at(1000)
    failures.push(await reject(async()=>start(await resolve(0,'duo'),'duo')))
    same(stops,0)
  }else if(scenario==='revoke'){
    at(2000)
    const r=await resolve(),groups=await Promise.all(['one','two'].map(id=>start(r,id)))
    groups.forEach(g=>g.check())
    at(3000);music.withdraw('qa-control')
    same(stops,2);same(stats().pins,2)
    for(const g of groups)failures.push(await reject(g.check))
    await wait(30)
    same(stats().pins,0)
    bank.reset()
    failures.push(await reject(()=>start(r,'new')),await reject(()=>resolve()))
  }else if(scenario==='last'){
    const r=await resolve(575999),g=await start(r,'end')
    same(r.offset-g.leases[0].first.first,191999);g.dispose()
  }else if(scenario==='end'){
    failures.push(await reject(()=>resolve(576000)));same(requests.length,0)
  }else if(scenario==='capacity'){
    const group=await start(await resolve(0,'eight'),'score')
    await Promise.all(group.leases.map(l=>l.chunk(1)))
    same(stats().local,24576000);at(2000)
    const extra=i=>bank.prepare('qa-layer-'+i,{owner:'extra',generation:1,revision:1,scope:'programme:qa'})
    const extras=await Promise.all([8,9,10,11].map(extra))
    same(stats().local,30720000);at(2001)
    failures.push(await reject(()=>extra(12)))
    same(requests.length,20);same(stats().maxLocal,30720000)
    check(stats().maxFetch<=4&&stats().maxDecode<=2&&stats().maxEncoded<=6000000,'limits')
    extras.forEach(l=>l.dispose());group.dispose()
  }else if(scenario==='fallback'){
    const decode=OfflineAudioContext.prototype.decodeAudioData
    let attempts=0
    OfflineAudioContext.prototype.decodeAudioData=function(...args){
      if(++attempts===1)throw Error('unsupported codec')
      return decode.apply(this,args)
    }
    const loop=await bank.prepare('qa-loop',{owner:'loop',generation:1,revision:1,scope:'programme:qa'})
    same(requests.map(p=>p.split('.').at(-1)),['ogg','mp3'])
    loop.dispose()
    attempts=0
    failures.push(await reject(async()=>start(await resolve(),'linear')))
    same(attempts,1)
    OfflineAudioContext.prototype.decodeAudioData=decode
  }
  const drained=await drain()
  window.fetch=real;host.abort()
  return {live,snapshots,events,requests,failures,stopped,drained,after:walk.sound.assets.stats()}
}
