// Run with page.evaluate. Move only on the existing path and Traffic lanes.
export async function stage(kind){
 const w=walk,j=w.junctionQA,c=j.service,n=w.navigation,s=n.service,t=w.traffic
 j.reset(kind==='phase'?0:1)
 const a=[468.41,-244.42],b=[478.12,-224.54],end=[478.41,-220.64]
 const point=([x,z])=>({x,z,support:'ground'})
 const cross='cross:1356',lane='stop:9:4',side='stop:17:1'
 const req={actor:'7',trip:'crossing',start:point(a),goal:point(b),profile:{mode:'walk',pace:1.25},departure:0}
 t.cars.length=0;t.cells.cells.clear();w.motors.group.visible=w.cabins.group.visible=false
 n.setCase(actor)
 const resident=w.crowd.selected.find(r=>r.id===actor),npc=resident.actor.person
 npc.group.visible=false
 const clear=(x,z)=>{if(Math.hypot(w.p.x-x,w.p.z-z)<3)throw Error('Player overlap')}
 const rider={...j.place(side,'C'),role:'ride'},walker=j.place(cross,'7')
 let sample
 if(kind==='phase'){
  j.request(cross,'7')
  const waits=[]
  for(const [start,goal] of [[a,b],[b,a]]){
   const route=await s.quote({...req,start:point(start),goal:point(goal)})
   if(!route||route.unknownWait)throw Error('Missing crossing forecast')
   waits.push(route.sections.map(e=>e.wait))
  }
  const handle=s.plan(req)
  if(!await handle.result)throw Error('Missing live route')
  const l=t.lanes[17],bar=l.line.stops[1][0]
  const bike={id:'C',at:bar,position:l.at(bar),angle:l.headings[l.find(bar)],velocity:0}
  clear(...bike.position)
  sample=ms=>{
   j.advanceTo(ms)
   if(ms===44000)j.occupancy(lane,'intruder',true)
   if(ms===45000)j.occupancy(lane,'intruder',false)
   const ride=c.aspect(side,'ride'),action=s.next(handle,handle.pose,ms/1000).action
   if(ms===80000)s.cancel(handle)
   return {action,waits,bike,ride:ride.bicycle,cycleEntry:c.requestEntry(rider,side,true),
    unknown:c.aspect(cross,'ride'),entry:c.requestEntry(walker,cross,true),gate:c.gate(cross),
    drive:c.permit(lane,0,0)}
  }
 }else if(kind==='walk'||kind==='cancel'){
  j.request(cross,'7')
  const h=s.plan({...req,goal:point(end)}),route=await h.result
  if(!route||route.sections.filter(e=>e.gate===cross).length!==2)throw Error('Missing footway')
  const l=t.lanes[9],hold=l.entries[4]-.8
  const driver=kind==='walk'?t.spawn(l,hold):null
  if(driver){
   Object.assign(driver,{velocity:0,ratio:1,turn:undefined,acceleration:1.5,priority:0})
   clear(driver.x,driver.z)
  }
  let previous=0,travel=0,tick=0
  const length=Math.hypot(b[0]-a[0],b[1]-a[1])
  function move(dt,time){
   let rest=dt*1.25
   while(rest>1e-9){
    const e=route.sections[h.index]
    const current=travel<length?0:1
    const from=current?b:a,to=current?end:b,along=current?travel-length:travel
    const len=Math.hypot(to[0]-from[0],to[1]-from[1])
    let d=Math.min(len-along,rest)
    if(!h.abort.signal.aborted)d=Math.min(d,Math.hypot(h.pose.x-e.b[0],h.pose.z-e.b[1]))
    if(d<1e-10)throw Error('Stalled walk')
    const pos=from.map((v,i)=>v+(to[i]-v)*(along+d)/len)
    const [x,z]=pos
    if(w.phys.blocked(x,w.plan.floor(x,z)+.08,z,.3,1.74,false,true))throw Error('Obstructed walk')
    const ok=s.advance(h,{x,z,support:'ground',time,tick:++tick,generation:h.generation,revision:h.revision})
    if(!ok&&!h.abort.signal.aborted)throw Error('Navigation refused walk at '+time)
    travel+=d;rest-=d
    if(Math.abs(travel-length)<1e-8)travel=length
   }
  }
  sample=ms=>{
   // Each input precedes the decision at that exact boundary. Hold for nine
   // seconds by intent, then let the live gate and collision sweep decide.
   for(let from=previous;from<ms;){
    const to=Math.min(ms,from+1000/60)
    j.advanceTo(Math.round(to))
    if(kind==='walk'&&(from>=9000&&from<11000||from>=37000))move((to-from)/1000,to/1000)
    if(driver){
     t.advance((to-from)/1000,to/1000,w.p,w.transit)
     if(to<52940&&driver.s!==hold)throw Error('Entered occupied ladder')
    }
    from=to
   }
   previous=ms
   if(ms===8000&&kind==='cancel'||ms===11000&&kind==='walk')s.cancel(h)
   if(ms===9000&&kind==='cancel')j.request(cross,'late')
   if(driver){
    t.tick(0,w.p,w.transit);w.cabins.update(t,w.p,w.city,w.avatar,false)
    w.motors.drive(t.visible,w.p.x,w.p.z,ms/1000)
   }
   const decision=ms===9000?s.next(h,h.pose,9).action:null
   const current=travel<length?0:1,from=current?b:a,to=current?end:b
   const f=(travel-(current?length:0))/Math.hypot(to[0]-from[0],to[1]-from[1])
   const [x,z]=from.map((v,i)=>v+(to[i]-v)*f)
   clear(x,z)
   const y=w.plan.floor(x,z),heading=Math.atan2(from[0]-to[0],from[1]-to[1])
   npc.group.visible=true
   npc.pose({x,y,z,heading,phase:travel*2*Math.PI/1.62,moving:0,elapsed:ms/1000,land:0,vy:0,grounded:true,running:0},(x,z)=>w.plan.floor(x,z),true,'walk',false)
   return {travel,x,z,decision,driver:driver?driver.s-hold:null,status:h.status,reserved:!!h.occupied,main:c.permit(lane,0,0),
    second:c.requestEntry(j.place(cross,'8'),cross,true),events:n.trace().events.map(e=>e.event)}
  }
 }else{
  const i=Number(kind),l=t.lanes[i],index=i===9?4:5,bar=l.line.stops[index][0]
  const start=Math.min(bar-2.958,(l.entries[index]??Infinity)-.8),id='stop:'+i+':'+index
  const d=t.spawn(l,start)
  Object.assign(d,{velocity:0,ratio:1,turn:undefined,acceleration:1.5,priority:0})
  clear(d.x,d.z)
  if(d.body!==0)throw Error('Driver fixture changed')
  let tick=0,entries=0,first=null
  c.setExit(id,false)
  sample=ms=>{
   while(tick*1000<=ms*60){
    const time=tick/60
    j.advanceTo(Math.round(time*1000))
    if(tick===37*60)c.setExit(id,true)
    const prior=d.s
    t.advance(1/60,time,w.p,w.transit)
    if(d.s<prior)throw Error('Backwards')
    if(d.s>prior&&!first)first=[tick,d.s-prior]
    if(prior<=bar&&d.s>bar)entries++
    tick++
   }
   j.advanceTo(ms)
   t.tick(0,w.p,w.transit)
   w.cabins.update(t,w.p,w.city,w.avatar,false);w.motors.drive(t.visible,w.p.x,w.p.z,ms/1000)
   return {s:d.s,start,entries,first,allowed:c.permit(id,0,0),lamp:c.aspect(id,'drive').circle}
  }
 }
 window.sample=ms=>{
  const result=sample(ms)
  return {...frame(),ms,state:j.inspect(),result}
 }
}
