export async function readers({chain,request}){
 const nav=walk.navigation.service,initial=walk.streaming.stats()
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 let provider,subscribers=0,closed=false
 const pending=[]
 const point=x=>({x,z:1,support:'lane:0'})
 const slice=k=>{
  if(!chain)return {edges:nav.pages.get(k),ports:nav.ports.get(k)}
  const i=Number(k.split('_')[0]),x=256*i
  const ports={},id=v=>'lane:0@'+v.toFixed(8)+',1.00000000'
  if(i>0)ports[id(x)]=[(i-1)+'_0']
  if(i<11)ports[id(x+256)]=[(i+1)+'_0']
  return {edges:[{id:'drive:'+i,row:0,kind:'drive',surface:'asphalt',support:'lane:0',oneWay:true,a:[x,1],b:[x+256,1],width:3.3,limit:8,start:x,end:x+256,closed:closed&&i===10}],ports}
 }
 const key=chain?'0_0':'1_-1'
 let wake
 const world={
  register(p){provider=p;return ()=>{provider=null}},
  current(){return {keys:[key],version:'private'}},key:walk.streaming.key,
  on(){subscribers++;return ()=>subscribers--},
  previewPage(k){
   const gate=Promise.withResolvers()
   const t={k,staged:gate.promise,sample:()=>slice(k),cancel(){t.disposed=true},...gate}
   if(chain||k!=='1_-2')gate.resolve()
   else{pending.push(t);wake?.()}
   return t
  }
 }
 function create(){
  const s=new nav.constructor(world,walk.phys),page=slice(key)
  provider.stage({key,navigation:page.edges,navigationPorts:page.ports},new AbortController().signal).publish()
  return s
 }
 const s=create(),baseline=s.stats(),events=[]
 const remove=s.on('*',e=>events.push(e))
 if(chain){
  request={actor:'test',trip:'chain',profile:{mode:'drive'},departure:0,start:point(0),goal:point(3072)}
  const route=await s.quote(request)
  check(route?.metres===3072&&route.seconds===384,'Chain length')
  check(route.more&&route.sections.length<=8,'Whole corridor retained')
  const c=s.cursor('offscreen',request.start,route)
  check(c.advance('offscreen',1,point(1536),1536,192)&&c.transfer('offscreen',1,'live'),'Handoff')
  check(!c.advance('offscreen',1,point(1544),1544,193)&&c.current().remaining===192,'Late revision')
  closed=true;check(!await s.quote(request),'Broken cut')
  closed=false;check((await s.quote(request)).metres===3072,'Restored cut')
  const stats=s.stats()
  check(stats.evictions>=4&&stats.peakBytes===2097152,'Cache bound '+JSON.stringify(stats))
  remove();s.stop();s.stop()
  check(!subscribers&&initial.keys.join()===walk.streaming.stats().keys.join(),'Leaked world change')
  return {stats,progress:c.current(),initial,route}
 }
 const wait=async()=>{if(!pending.length)await new Promise(resolve=>wake=resolve);wake=null;return pending.shift()}
 const old=s.plan(request),late=await wait()
 s.elapsed=1;s.cancel(old)
 const replacement=s.plan(request),current=await wait()
 s.elapsed=2;current.resolve()
 const route=await replacement.result
 check(route&&replacement.status==='ready','Replacement '+JSON.stringify(events))
 late.resolve();await old.result
 check(events.filter(e=>e.event==='ready').length===1,'Stale result')
 s.cancel(replacement)
 const bad=s.plan(request);(await wait()).reject(Error('Bad page'));await bad.result
 check(bad.status==='failed','Bad page')
 const retry=s.plan(request);(await wait()).resolve();await retry.result
 check(retry.status==='ready','Retry');s.cancel(retry)
 const set=window.setTimeout,clear=window.clearTimeout
 let timeout,deadline
 try{
  window.setTimeout=(fn,ms,...args)=>{if(ms!==45000)return set(fn,ms,...args);timeout=fn;deadline=ms;return -1}
  window.clearTimeout=id=>{if(id!==-1)clear(id)}
  const stall=s.plan(request);await wait()
  const clock=ms=>{if(ms>=deadline)timeout()}
  clock(44999);check(stall.status==='pending','Early timeout')
  clock(45000);await stall.result;check(stall.status==='failed','Timeout')
 }finally{window.setTimeout=set;window.clearTimeout=clear}
 remove();s.stop();s.stop()
 const fresh=create(),after=fresh.stats()
 check(subscribers===1&&after.reservations===baseline.reservations&&after.subscriptions===baseline.subscriptions,'Restart')
 fresh.stop()
 return {route,events,after,baseline}
}
